"""Regression tests for the web build and the app's shared WebView interface."""
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import subprocess
from threading import Thread

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


@contextmanager
def server():
    handler = partial(Handler, directory=ROOT)
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as http:
        Thread(target=http.serve_forever, daemon=True).start()
        try:
            yield f"http://127.0.0.1:{http.server_port}"
        finally:
            http.shutdown()


def test_syntax():
    html = (ROOT / "index.html").read_text()
    inline = html.split("<script>", 1)[1].split("</script>", 1)[0]
    subprocess.run(["node", "--check", "-"], input=inline, text=True, check=True)
    for path in ("interface.js", "save-system.js", "sw.js"):
        subprocess.run(["node", "--check", str(ROOT / path)], check=True)
    version = json.loads((ROOT / "version.json").read_text())
    manifest = json.loads((ROOT / "manifest.webmanifest").read_text())
    assert version["name"] == manifest["name"] == "历史模拟器(V2.0)"
    assert version["versionCode"] == 20
    assert manifest["orientation"] == "landscape"


def button(page, name):
    return page.get_by_role("button", name=name, exact=True)


def settings(page, title):
    button(page, "设置").click()
    page.get_by_role("tab", name=title, exact=True).click()


def read_slot(page):
    return page.evaluate("JSON.parse(localStorage.getItem('historySimV1'))")


def assert_mobile_menu(page):
    menu = page.locator("#menu")
    assert menu.evaluate("(menu) => menu.scrollWidth <= window.innerWidth")
    close = button(page, "退出")
    expect(close).to_be_in_viewport()


def test_game(browser, url):
    context = browser.new_context(viewport={"width": 784, "height": 360}, service_workers="block")
    context.route("https://**/*", lambda route: route.fulfill(json={"version": "2.0"}))
    page = context.new_page()
    page.set_default_timeout(6000)
    errors, dialogs = [], []

    def accept(dialog):
        dialogs.append(dialog.message)
        dialog.accept()

    page.on("dialog", accept)
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url + "/index.html")
    expect(page).to_have_title("历史模拟器(V2.0)")
    assert_mobile_menu(page)

    settings(page, "常规设置")
    tabs = page.get_by_role("tab")
    expect(tabs).to_have_count(8)
    expect(page.get_by_text("自动保存游戏进度")).to_be_visible()
    tabs.first.focus()
    tabs.first.press("End")
    expect(page.get_by_role("tab", name="关于游戏")).to_be_focused()
    page.get_by_role("tab", name="画面设置").click()
    page.get_by_label("界面缩放").fill("135")
    page.get_by_label("界面动画").uncheck()
    page.get_by_label("地图细节").select_option("low")
    expect(page.locator("html")).to_have_class("reduced-motion")
    assert page.evaluate("getComputedStyle(document.body).fontSize") == "20.25px"

    page.get_by_role("tab", name="游戏设置").click()
    page.get_by_label("默认难度").select_option("极难")
    page.get_by_label("默认时间推进").select_option("1")
    page.get_by_role("tab", name="音频设置").click()
    page.get_by_label("静音").check()
    page.get_by_label("音量").fill("35")
    button(page, "试听").click()
    expect(page.get_by_role("status").filter(has_text="音频当前")).to_be_visible()
    page.get_by_role("tab", name="游戏更新").click()
    button(page, "检测更新").click()
    expect(page.locator("#update-status")).to_have_text("当前已是最新版本 2.0")
    button(page, "返回").click()

    button(page, "开始游戏").click()
    expect(page.locator("#difficulty")).to_have_value("极难")
    button(page, "大唐 · 开放").click()
    button(page, "登基").click()
    expect(page.locator("#game")).to_be_visible()
    assert read_slot(page)["date"] == "0626-09-04"
    for width, height in ((420, 320), (784, 360)):
        page.set_viewport_size({"width": width, "height": height})
        expect(button(page, "设置")).to_be_in_viewport()
        expect(button(page, "退出")).to_be_in_viewport()
        expect(page.get_by_role("button", name="推进时间")).to_be_in_viewport()
    # Freeze random event generation to assert exact outcomes.
    page.evaluate("Math.random = () => 0.99")
    expect(page.locator("#step")).to_have_value("1")
    page.get_by_role("button", name="推进时间", exact=False).click()
    assert read_slot(page)["date"] == "0626-10-04"
    assert page.locator("#world .atlasarea").count() >= 12

    for feature in ("天下事件", "战事", "人物", "朝廷", "财政", "军事", "外交", "诏书", "后宫", "宗室", "史册"):
        button(page, feature).click()
        expect(page.locator("#panel h2")).to_be_visible()
    button(page, "朝廷").click()
    page.wait_for_function("""() => Array.from(document.querySelectorAll('#panel .portrait16'))
        .some(image => image.complete && image.naturalWidth > 0)""")
    button(page, "×").click()
    button(page, "亚洲全图").click()
    expect(page.locator("#world")).to_have_attribute("transform", "translate(0 0) scale(1)")
    button(page, "大唐").click()
    expect(page.locator("#world")).to_have_attribute("transform", "translate(-1210.25 -601.25) scale(3.15)")

    button(page, "军师").click()
    expect(page.locator("#panel h2")).to_have_text("军师建议")
    settings(page, "AI设置")
    page.get_by_label("显示军师入口").uncheck()
    button(page, "返回").click()
    expect(button(page, "军师")).to_have_count(0)
    button(page, "菜单").click()
    expect(page.locator("#menu")).to_be_visible()
    assert dialogs[-2:] == ["返回主菜单？", "是否保存当前游戏？"]

    page.reload()
    assert_mobile_menu(page)
    button(page, "继续游戏").click()
    expect(page.locator("#date")).to_contain_text("0626-10-04")
    assert page.evaluate("getComputedStyle(document.body).fontSize") == "20.25px"
    expect(button(page, "军师")).to_have_count(0)

    settings(page, "存档管理")
    button(page, "创建本地备份").click()
    expect(page.get_by_role("status").filter(has_text="已创建本地备份")).to_be_visible()
    with page.expect_download() as download:
        button(page, "导出当前存档").click()
    exported = json.loads(download.value.path().read_text())
    assert exported["schema"] == 1
    assert exported["state"]["date"] == "0626-10-04"

    # A raw pre-V2 save excludes fields introduced by later game revisions.
    legacy = {key: exported["state"][key] for key in (
        "date", "difficulty", "cash", "grain", "history", "orders", "regions", "foreign", "report"
    )}
    legacy["date"] = "0627-02-04"
    legacy["foreign"] = legacy["foreign"][:8]
    legacy["report"] = {"open": 100, "income": 40, "expense": 30, "close": 110}
    legacy["regions"][0]["name"] = '<img src=x onerror="window.importedMarkupRan=true">'
    with page.expect_file_chooser() as chooser:
        button(page, "导入存档").click()
    chooser.value.set_files({"name": "legacy.json", "mimeType": "application/json",
                             "buffer": json.dumps(legacy).encode()})
    expect(page.locator("#date")).to_contain_text("0627-02-04")
    button(page, "财政").click()
    expect(page.locator("#panel h2")).to_contain_text("财政总账")
    button(page, "军事").click()
    assert not page.evaluate("window.importedMarkupRan")
    assert page.locator("#panel img").count() == 0

    settings(page, "存档管理")
    with page.expect_file_chooser() as chooser:
        button(page, "导入存档").click()
    chooser.value.set_files({"name": "broken.json", "mimeType": "application/json",
                             "buffer": b'{"date":"bad"}'})
    expect(page.get_by_role("status").filter(has_text="导入失败")).to_be_visible()
    assert read_slot(page)["date"] == "0627-02-04"
    button(page, "恢复本地备份").click()
    expect(page.locator("#date")).to_contain_text("0626-10-04")

    settings(page, "常规设置")
    page.get_by_label("自动保存游戏进度").uncheck()
    button(page, "返回").click()
    page.evaluate("Math.random = () => 0.99")
    page.get_by_role("button", name="推进时间", exact=False).click()
    expect(page.locator("#date")).to_contain_text("0626-11-04")
    assert read_slot(page)["date"] == "0626-10-04"
    button(page, "存档").click()
    assert read_slot(page)["date"] == "0626-11-04"
    assert not errors, errors
    context.close()
    print("PASS: mobile menu, settings, gameplay tools, autosave, old save import, export, recovery, and preferences")


def test_native_interface(browser, url):
    context = browser.new_context(service_workers="block")
    page = context.new_page()
    page.add_init_script("""window.calls = [];
        window.NativeGame = {
          setFullscreen: enabled => calls.push(['fullscreen', enabled]),
          checkUpdate: manual => calls.push(['update', manual]),
          requestExit: () => calls.push(['exit']),
          exportSave: (name, json) => calls.push(['export', name, JSON.parse(json).schema])
        };""")
    page.goto(url + "/index.html")
    assert page.evaluate("calls[0]") == ["fullscreen", True]
    settings(page, "画面设置")
    page.get_by_label("沉浸全屏").uncheck()
    assert page.evaluate("calls.at(-1)") == ["fullscreen", False]
    page.get_by_role("tab", name="游戏更新").click()
    button(page, "检测更新").click()
    assert page.evaluate("calls.some(call => call[0] === 'update' && call[1])")
    button(page, "返回").click()
    button(page, "退出").click()
    assert page.evaluate("calls.at(-1)") == ["exit"]
    context.close()
    print("PASS: WebView fullscreen, update and exit bridge contracts")


def test_offline(browser, url):
    context = browser.new_context()
    context.route("https://**/*", lambda route: route.fulfill(json={"version": "2.0"}))
    page = context.new_page()
    page.goto(url + "/index.html")
    page.evaluate("navigator.serviceWorker.ready")
    page.wait_for_function("navigator.serviceWorker.controller")
    context.set_offline(True)
    page.reload()
    expect(button(page, "开始游戏")).to_be_visible()
    settings(page, "关于游戏")
    expect(page.get_by_role("tabpanel")).to_contain_text("大唐 · 黑金版")
    context.close()
    print("PASS: offline reload including the V2.0 scripts and styles")


if __name__ == "__main__":
    test_syntax()
    with server() as url, sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.getenv("HISTSIM_CHROMIUM"))
        test_game(browser, url)
        test_native_interface(browser, url)
        test_offline(browser, url)
        browser.close()
