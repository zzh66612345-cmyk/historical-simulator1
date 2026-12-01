"""Exercise real signed fixture traffic through the Android WebView and native updater."""
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import re
import socket
from threading import Thread
from time import monotonic, sleep


@contextmanager
def update_endpoint(root):
    state = {"version": 1, "interrupted": False, "ranges": [], "completed": []}

    class Handler(BaseHTTPRequestHandler):
        def log_message(self, fmt, *args):
            pass

        def do_GET(self):
            version = state["version"]
            directory = root / str(version)
            if self.path == "/resource-update.txt":
                return self.send_data((directory / "resource-update.txt").read_bytes())
            if self.path != "/files/index.html":
                self.send_error(404)
                return
            file = (directory / "index.html").read_bytes()
            if version == 1 and not state["interrupted"]:
                state["interrupted"] = True
                self.send_response(200)
                self.send_header("Content-Length", str(len(file)))
                self.end_headers()
                self.wfile.write(file[:len(file) // 2])
                self.wfile.flush()
                self.connection.shutdown(socket.SHUT_WR)
                return
            header = self.headers.get("Range")
            if header:
                match = re.fullmatch(r"bytes=(\d+)-", header)
                if match is None:
                    self.send_error(400)
                    return
                offset = int(match.group(1))
                state["ranges"].append(offset)
                self.send_response(206)
                self.send_header("Content-Length", str(len(file) - offset))
                self.send_header("Content-Range", f"bytes {offset}-{len(file)-1}/{len(file)}")
                self.end_headers()
                self.wfile.write(file[offset:])
            else:
                self.send_data(file)
            state["completed"].append(version)

        def send_data(self, data):
            self.send_response(200)
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)

    with ThreadingHTTPServer(("127.0.0.1", 0), Handler) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            yield server.server_port, state
        finally:
            server.shutdown()
            thread.join()


def hot_update_check(root, adb, tap, control, package, activity):
    def offer():
        tap("设置")
        tap("游戏更新")
        tap("检测更新")
        control("游戏资源更新")

    with update_endpoint(root) as (port, state):
        adb("reverse", f"tcp:{port}", f"tcp:{port}")
        try:
            adb("shell", "am", "force-stop", package)
            result = adb("shell", "am", "start", "-W", "-n", activity,
                         "--es", "resource_update_fixture", f"http://127.0.0.1:{port}/")
            assert "Status: ok" in result
            tap("继续游戏")
            offer()
            tap("保存并下载")
            control("资源下载或校验失败。已保留可续传的文件，可重新检测更新。")
            tap("关闭")
            assert state["interrupted"]

            offer()
            tap("保存并下载")
            control("热更新资源已生效")
            control("存档")
            assert state["ranges"] == [(root / "1" / "index.html").stat().st_size // 2]
            assert state["completed"] == [1]
            print("PASS: emulator resumed HTTP Range transfer, reloaded automatically and retained the active save", flush=True)

            state["version"] = 2
            offer()
            tap("保存并下载")
            deadline = monotonic() + 25
            while 2 not in state["completed"] and monotonic() < deadline:
                sleep(.25)
            assert 2 in state["completed"], "broken test candidate never downloaded"
            # Observe the rollback notification before it disappears.
            control("新版未能启动，已恢复上一稳定资源及更新前存档。")
            tap("关闭")
            control("热更新资源已生效")
            control("存档")
            print("PASS: emulator rejected a broken candidate and restored the pre-update active save", flush=True)
        finally:
            adb("reverse", "--remove", f"tcp:{port}")

    adb("shell", "am", "force-stop", package)
    assert "Status: ok" in adb("shell", "am", "start", "-W", "-n", activity)
    control("热更新资源已生效")
    tap("继续游戏")
    control("存档")
    print("PASS: emulator activated cached resources offline and reopened the migrated save", flush=True)
