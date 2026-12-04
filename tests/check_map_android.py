"""Measure rendered SVG camera coordinates after Android touchscreen input."""
from contextlib import contextmanager
import json
from math import isclose
import struct
import subprocess
from time import monotonic, sleep
from urllib.request import urlopen

from websocket import create_connection


@contextmanager
def webview(adb, package):
    pid = adb("shell", "pidof", "-s", package).strip()
    port = adb("forward", "tcp:0", "localabstract:webview_devtools_remote_" + pid).strip()
    socket = None
    try:
        deadline = monotonic() + 20
        while monotonic() < deadline:
            try:
                with urlopen("http://127.0.0.1:" + port + "/json/list", timeout=3) as response:
                    pages = json.load(response)
                page = next(target for target in pages if target["url"].endswith("/index.html")
                            and target["url"].startswith("https://appassets.androidplatform.net/"))
                socket = create_connection(page["webSocketDebuggerUrl"], timeout=25, suppress_origin=True)
                break
            except (OSError, StopIteration):
                sleep(.4)
        if socket is None:
            raise AssertionError("The debuggable APK's WebView did not expose a DevTools page")
        yield socket
    finally:
        if socket is not None:
            socket.close()
        adb("forward", "--remove", "tcp:" + port)


def check_map_gestures(adb, package, pinch_jar):
    with webview(adb, package) as socket:
        command_id = 0

        def command(method, **params):
            nonlocal command_id
            command_id += 1
            socket.send(json.dumps({"id": command_id, "method": method, "params": params}))
            while True:
                reply = json.loads(socket.recv())
                if reply.get("id") == command_id:
                    assert "error" not in reply, reply
                    return reply["result"]

        def evaluate(expression):
            reply = command("Runtime.evaluate", expression=expression, returnByValue=True)
            assert "exceptionDetails" not in reply, reply
            return reply["result"]["value"]

        assert evaluate("""(() => {
          const original = window.receiveNativeMapTouch;
          if (typeof original !== 'function') return false;
          window.lastMapInputs = [];
          window.receiveNativeMapTouch = (...args) => {
            lastMapInputs.push([args[0], args[5]]);
            if (lastMapInputs.length > 8) lastMapInputs.shift();
            return original(...args);
          };
          return true;
        })()"""), "The native map touch bridge was not loaded"

        def state():
            return evaluate("""(() => {
              const rendered = document.getElementById('world').getScreenCTM();
              return {x: rendered.e, y: rendered.f, zoom: rendered.a,
                renderedScale: rendered.a / svg.getScreenCTM().a, scale, region: selectedRegion211};
            })()""")

        def wait_for(predicate, message):
            deadline = monotonic() + 20
            while monotonic() < deadline:
                value = state()
                if predicate(value):
                    return value
                sleep(.15)
            inputs = evaluate("lastMapInputs")
            raise AssertionError(f"{message}: {value}. Most recent native actions: {inputs}")

        def wait_for_view(at_scale, message):
            return wait_for(lambda value: at_scale(value["scale"])
                            and isclose(value["renderedScale"], value["scale"], rel_tol=.001), message)

        png = subprocess.check_output(["adb", "exec-out", "screencap", "-p"], timeout=20)
        assert png[:8] == b"\x89PNG\r\n\x1a\n"
        screen_x, screen_y = struct.unpack(">II", png[16:24])
        view_x, view_y = evaluate("[innerWidth, innerHeight]")
        ratio_x, ratio_y = screen_x / view_x, screen_y / view_y
        assert isclose(ratio_x, ratio_y, rel_tol=.04), (screen_x, screen_y, view_x, view_y)

        def hit(on_district):
            # Choose an exposed SVG hit target with room for swipes on both axes.
            return evaluate("""(() => {
              const box = svg.getBoundingClientRect();
              const district = """ + json.dumps(on_district) + """;
              for (let y = Math.round(box.top + box.height * .34); y < box.top + box.height * .65; y += 5) {
                for (let x = Math.round(box.left + box.width * .36); x < box.left + box.width * .64; x += 5) {
                  const point = document.elementFromPoint(x, y);
                  if (!svg.contains(point)) continue;
                  const id = point.closest('.district211')?.dataset.region;
                  if (!district || (id != null && Number(id) !== selectedRegion211)) return [x, y, Number(id ?? -1)];
                }
              }
              return null;
            })()""")

        def physical(x, y):
            return str(round(x * ratio_x)), str(round(y * ratio_y))

        def tap_control(label):
            point = evaluate("""(() => {
              const label = """ + json.dumps(label) + """;
              for (const button of document.querySelectorAll('#map button')) {
                if (button.getAttribute('aria-label') !== label && button.textContent.trim() !== label) continue;
                const rect = button.getBoundingClientRect();
                const x = (rect.left + rect.right) / 2, y = (rect.top + rect.bottom) / 2;
                if (button.contains(document.elementFromPoint(x, y))) return [x, y];
              }
              return null;
            })()""")
            assert point, f"Map control {label} is obscured"
            adb("shell", "input", "touchscreen", "tap", *physical(*point))

        def swipe(start, delta, minimum):
            x, y = start[:2]
            mx, my = delta
            before = state()
            print(f"Android touchscreen swipe {delta} from {physical(x, y)} with rendered matrix {before}", flush=True)
            adb("shell", "input", "touchscreen", "swipe", *physical(x, y), *physical(x + mx, y + my), "720")
            sleep(.4)
            after = wait_for(lambda current: (current["x"] - before["x"]) * (1 if mx > 0 else -1) >= minimum[0]
                             and (current["y"] - before["y"]) * (1 if my > 0 else -1) >= minimum[1],
                             f"Android swipe {delta} did not move the rendered SVG from {before}")
            assert isclose(before["zoom"], after["zoom"], rel_tol=.001), (before, after)
            assert before["region"] == after["region"], (before, after)
            print(f"PASS: Android touchscreen swipe {delta} moved rendered SVG "
                  f"({before['x']:.1f}, {before['y']:.1f}) -> ({after['x']:.1f}, {after['y']:.1f})", flush=True)

        tap_control("定位长安")
        wait_for_view(lambda scale: scale > 2, "Initial map did not center")
        point = hit(True)
        assert point, "Could not find an exposed administrative area"
        swipe(point, (80, 45), (63, 36))
        point = hit(False)
        assert point
        swipe(point, (-72, -55), (56, 44))

        tap_control("亚洲全图")
        wait_for_view(lambda scale: scale == 1, "Asia overview did not open")
        point = hit(False)
        assert point
        swipe(point, (40, 28), (28, 19))

        tap_control("定位长安")
        wait_for_view(lambda scale: scale > 2, "Map did not return to Chang'an")
        point = hit(True)
        assert point, "Could not find an unselected administrative area"
        x, y, region = point
        before = state()
        adb("shell", "input", "touchscreen", "tap", *physical(x, y))
        after = wait_for(lambda value: value["region"] == region, "Android tap did not select the tapped SVG district")
        assert all(isclose(before[key], after[key], abs_tol=.2) for key in ("x", "y", "zoom")), (before, after)
        print(f"PASS: Android touchscreen tap selected region {region} without camera movement", flush=True)

        x, y, _ = hit(False)
        before = state()
        destination = "/data/local/tmp/historical-map-input.jar"
        adb("push", pinch_jar, destination)
        try:
            adb("shell", "CLASSPATH=" + destination, "app_process", "/system/bin", "AndroidPinchInput",
                *physical(x, y), str(round(22 * ratio_x)), str(round(47 * ratio_x)))
        finally:
            adb("shell", "rm", "-f", destination)
        after = wait_for(lambda value: value["zoom"] > before["zoom"] * 1.65,
                         "Android multi-touch did not change the rendered SVG scale")
        assert before["region"] == after["region"], (before, after)
        print(f"PASS: Android touchscreen pinch changed rendered SVG scale "
              f"{before['zoom']:.3f} -> {after['zoom']:.3f} without selecting a district", flush=True)
        if evaluate("S.scenario.id === 'tang-639'"):
            assert evaluate("S.world23.seats.haozhi?.gazetteerRef === 'hvd_70265'")
            evaluate("locateSeat23('haozhi'); true")
            wait_for_view(lambda scale: scale == 9, "The 639 county did not come into view")
            point = evaluate("""(() => {
              const marker = svg.querySelector('[data-historical-seat="haozhi"] circle');
              const rect = marker.getBoundingClientRect();
              return [(rect.left + rect.right) / 2, (rect.top + rect.bottom) / 2];
            })()""")
            adb("shell", "input", "touchscreen", "tap", *physical(*point))
            wait_for(lambda _: evaluate("""!$('panel').hidden &&
              $('panel').textContent.includes('TGAZ 坐标出处 · hvd_70265')"""),
                     "The 639 county tap did not open the sourced record")
            print("PASS: the offline Android WebView located and opened the 639 gazetteer county record.", flush=True)
            evaluate("$('panel').hidden = true")
            evaluate("locateSeat23('jiao-ling'); true")
            wait_for_view(lambda scale: scale == 8, "The 639 Jiaozhou seat did not come into view")
            point = evaluate("""(() => {
              const marker = svg.querySelector('.landmarks211 [aria-label="宋平 · 交州"] use');
              const rect = marker.getBoundingClientRect();
              return [(rect.left + rect.right) / 2, (rect.top + rect.bottom) / 2];
            })()""")
            adb("shell", "input", "touchscreen", "tap", *physical(*point))
            wait_for(lambda _: evaluate("""!$('panel').hidden && $('panel').textContent.includes('宋平县') &&
              $('panel').textContent.includes('TGAZ · 交州参考点')"""),
                     "The 639 Jiaozhou tap did not open the sourced civil register")
            print("PASS: the offline Android WebView tapped the shared Jiaozhou marker and opened the civil register.", flush=True)
            evaluate("$('panel').hidden = true")
        tap_control("定位长安")
