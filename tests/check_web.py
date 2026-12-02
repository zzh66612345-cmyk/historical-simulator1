"""Regression tests for the web build and the app's shared WebView interface."""
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
import re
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
    for path in ("interface.js", "save-system.js", "sw.js", "historical-626.js", "simulation-21.js", "controls-21.js", "map-21.js", "governance-21.js",
                 "court-ai-21.js", "court-dialog-21.js", "resource-update.js", "frontiers-211.js", "atlas-ui-211.js",
                 "assets/atlas-211/data.js", "state-22.js", "history-22.js", "works-22.js", "court-22.js", "interface-22.js"):
        subprocess.run(["node", "--check", str(ROOT / path)], check=True)
    version = json.loads((ROOT / "version.json").read_text())
    manifest = json.loads((ROOT / "manifest.webmanifest").read_text())
    assert version["name"] == manifest["name"] == "历史模拟器(V2.3)"
    assert version["versionCode"] == 26
    assert manifest["orientation"] == "landscape"


def button(page, name):
    return page.get_by_role("button", name=name, exact=True)


def settings(page, title):
    button(page, "设置").click()
    page.get_by_role("tab", name=title, exact=True).click()


def choose(page, selector, name):
    page.locator(selector).click()
    button(page.locator("dialog.choice21"), name).click()
    expect(page.locator("dialog.choice21")).to_have_count(0)


def confirm_change(page, message):
    prompt = page.get_by_role("dialog", name="确认操作")
    expect(prompt).to_contain_text(message)
    button(prompt, "确认").click()


def read_slot(page):
    return page.evaluate("JSON.parse(localStorage.getItem('historySimV1.tang-626'))")


def assert_mobile_menu(page):
    menu = page.locator("#menu")
    assert menu.evaluate("(menu) => menu.scrollWidth <= window.innerWidth")
    close = button(page, "退出")
    expect(close).to_be_in_viewport()


def test_game(browser, url):
    context = browser.new_context(viewport={"width": 784, "height": 360}, service_workers="block")
    context.route("https://**/*", lambda route: route.fulfill(json={"version": "2.3"}))
    page = context.new_page()
    page.set_default_timeout(6000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url + "/index.html")
    expect(page).to_have_title("历史模拟器(V2.3)")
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
    choose(page, '[data-pref="detail"] + button.select-trigger21', "省电")
    expect(page.locator("html")).to_have_class("reduced-motion")
    assert page.evaluate("getComputedStyle(document.body).fontSize") == "20.25px"

    page.get_by_role("tab", name="游戏设置").click()
    choose(page, '[data-pref="difficulty"] + button.select-trigger21', "极难")
    choose(page, '[data-pref="step"] + button.select-trigger21', "每月")
    page.get_by_role("tab", name="音频设置").click()
    page.get_by_label("静音").check()
    page.get_by_label("音量").fill("35")
    button(page, "试听").click()
    expect(page.get_by_role("status").filter(has_text="音频当前")).to_be_visible()
    page.get_by_role("tab", name="游戏更新").click()
    button(page, "检测更新").click()
    expect(page.locator("#update-status")).to_have_text("当前已是最新版本 2.3")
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
        expect(button(page, "帮助")).to_be_in_viewport()
        expect(page.get_by_role("button", name="推进时间")).to_be_in_viewport()
    expect(page.locator("#step")).to_have_value("1")
    page.get_by_role("button", name="推进时间", exact=False).click()
    expect(page.locator("#date")).to_have_attribute("data-iso", "0626-09-08")
    expect(page.locator("#panel h2")).to_have_text("国家消息中心")
    assert read_slot(page)["events"][0]["decision"] == "wei"
    page.set_viewport_size({"width": 704, "height": 344})
    page.evaluate("""() => {
        document.documentElement.classList.add('native-game');
        document.documentElement.style.setProperty('--native-safe-top', '24px');
        document.documentElement.style.setProperty('--native-safe-bottom', '24px');
    }""")
    expect(button(page, "批准处置")).to_be_in_viewport(ratio=0.95)
    button(page, "批准处置").click()
    page.set_viewport_size({"width": 784, "height": 360})
    # Use a settlement seed with no provincial disaster so the remaining UI checks reach the planned date.
    page.evaluate("S.sim21.seed = 17")
    page.get_by_role("button", name="推进时间", exact=False).click()
    assert read_slot(page)["date"] == "0626-10-08"
    assert page.evaluate("JSON.parse(localStorage.getItem('historySimRecovery21.tang-626')).date") == "0626-09-08"
    assert page.locator("#world .district211").count() == 12

    for feature in ("消息", "事件", "官员", "上朝", "财政", "军事", "外交", "诏书", "后宫", "宗室", "科技", "工程", "档案",
                    "任务", "政策", "国策", "帮助"):
        button(page, feature).click()
        expect(page.locator("#panel h2")).to_be_visible()
    button(page, "官员").click()
    page.wait_for_function("""() => Array.from(document.querySelectorAll('#panel .portrait16'))
        .some(image => image.complete && image.naturalWidth > 0)""")
    button(page.locator("#court-menu211"), "诏书").click()
    choose(page, '[data-select="policy-type21"]', "工程")
    choose(page, '[data-select="policy-kind21"]', "道路")
    page.locator("#order").fill("修州县道路，工料由国家核拨。")
    button(page, "审核并颁布").click()
    confirm_change(page, "颁布这项工程诏令？")
    expect(page.locator("#panel h2")).to_have_text("国家历史档案")
    assert read_slot(page)["work22"]["items"][0]["kind"] == "道路"
    button(page.locator("#court-menu211"), "诏书").click()
    choose(page, '[data-select="policy-type21"]', "法令")
    choose(page, '[data-select="policy-kind21"]', "田亩核籍")
    choose(page, '[data-select="policy-region21"]', "雍州 · 长安")
    choose(page, '[data-select="policy-term21"]', "3个月")
    choose(page, '[data-select="policy-level21"]', "5级")
    page.locator("#order").fill("命雍州按期核实田籍。")
    button(page, "审核并颁布").click()
    confirm_change(page, "颁布这项法令？")
    expect(page.locator("#panel h2")).to_have_text("国家历史档案")
    statute = read_slot(page)["sim21"]["statutes"][0]
    assert (statute["region"], statute["level"], statute["until"]) == (1, 5, "0627-01-08")

    page.evaluate("region(1)")
    expect(page.locator("#panel")).to_contain_text("已核州县 · 长安、万年")
    expect(page.locator("#panel")).to_contain_text("州县赈济权限")
    button(page, "本州法令").click()
    expect(page.locator("#panel h2")).to_have_text("现行法令")
    expect(page.locator("#panel")).to_contain_text("命雍州按期核实田籍")
    button(page, "财政").click()
    expect(page.locator("#panel h2")).to_have_text("国库 · 历年账簿")

    button(page, "×").click()
    page.get_by_label("资源分布").check()
    expect(page.locator('[data-atlas-layer="resources"]')).to_be_visible()
    assert page.evaluate("S.sim21.view.layers.resources")
    button(page, "亚洲全图").click()
    expect(page.locator("#world")).to_have_attribute("transform", "translate(0 0) scale(1)")
    button(page, "定位长安").click()
    expect(page.locator("#world")).to_have_attribute("transform", re.compile(r"translate\([^)]+\) scale\(2\.64\)"))

    button(page, "帮助").click()
    button(page, "军师").click()
    expect(page.locator("#panel h2")).to_have_text("军师建议")
    settings(page, "AI设置")
    page.get_by_label("显示军师入口").uncheck()
    button(page, "返回").click()
    expect(button(page, "军师")).to_have_count(0)
    button(page, "帮助").click()
    expect(button(page, "军师")).to_have_count(0)
    button(page, "菜单").click()
    confirm_change(page, "返回主菜单？")
    confirm_change(page, "是否保存当前游戏？")
    expect(page.locator("#menu")).to_be_visible()

    page.reload()
    assert_mobile_menu(page)
    button(page, "继续游戏").click()
    expect(page.locator("#date")).to_have_attribute("data-iso", "0626-10-08")
    assert page.evaluate("getComputedStyle(document.body).fontSize") == "20.25px"
    expect(button(page, "军师")).to_have_count(0)

    settings(page, "存档管理")
    button(page, "创建本地备份").click()
    expect(page.get_by_role("status").filter(has_text="已创建本地备份")).to_be_visible()
    with page.expect_download() as download:
        button(page, "导出当前存档").click()
    exported = json.loads(download.value.path().read_text())
    assert exported["schema"] == 1
    assert exported["state"]["date"] == "0626-10-08"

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
    confirm_change(page, "导入此存档并替换对应剧本的存档？")
    expect(page.locator("#date")).to_have_attribute("data-iso", "0627-02-04")
    button(page, "财政").click()
    expect(page.locator("#panel h2")).to_contain_text("历年账簿")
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
    confirm_change(page, "恢复备份并替换当前游戏？")
    expect(page.locator("#date")).to_have_attribute("data-iso", "0626-10-08")

    settings(page, "常规设置")
    page.get_by_label("自动保存游戏进度").uncheck()
    button(page, "返回").click()
    page.evaluate("S.sim21.seed = 17")
    page.get_by_role("button", name="推进时间", exact=False).click()
    expect(page.locator("#date")).to_have_attribute("data-iso", "0626-11-08")
    assert read_slot(page)["date"] == "0626-10-08"
    button(page, "存档").click()
    button(page.get_by_role("dialog", name="游戏提示"), "确定").click()
    assert read_slot(page)["date"] == "0626-11-08"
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
          exportSave: (name, json) => calls.push(['export', name, JSON.parse(json).schema]),
          openHistoryReference: address => calls.push(['history', address]),
          requestCourtModel: (id, endpoint, body, token) => calls.push(['court', id, endpoint, JSON.parse(body), token]),
          downloadResources: snapshot => calls.push(['resource-download', JSON.parse(snapshot)]),
          downloadApk: snapshot => calls.push(['apk-download', JSON.parse(snapshot)])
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
    page.evaluate("start(); showSources21();")
    page.locator("#panel a[data-history-reference21]").first.click()
    assert page.evaluate("""calls.at(-1)[0] === 'history' && new URL(calls.at(-1)[1]).hostname === 'zh.wikisource.org'""")

    page.evaluate("audience21(S.people.findIndex(person => person.name === '房玄龄'))")
    button(page, "设置对话模型").click()
    page.get_by_label("模型接口地址").fill("https://model.example/v1")
    page.get_by_label("模型标识").fill("test-model")
    page.get_by_label("接口密钥（选填）").fill("one-session-token")
    button(page, "应用对话设置").click()
    assert "one-session-token" not in page.evaluate("localStorage.historySimCourtModel21")
    button(page.locator("#settings-center"), "返回").click()
    page.locator("#court-question21").fill("请拟议赈济凉州")
    button(page, "发送政务摘要和口谕").click()
    request = page.evaluate("calls.find(call => call[0] === 'court')")
    assert request[2] == "https://model.example/v1/chat/completions"
    assert "请拟议赈济凉州" in request[3]["messages"][-1]["content"]
    assert request[4] == "one-session-token"
    assert "one-session-token" not in json.dumps(request[3])
    body = {"reply": "<em>请赈济凉州</em>", "order": {"type": "relief", "region": 0}}
    response = {"choices": [{"message": {"content": json.dumps(body)}}]}
    page.evaluate("([id, body]) => window.completeCourtModel21(id, true, body)", [request[1], json.dumps(response)])
    expect(page.locator("#court-transcript21")).to_contain_text("<em>请赈济凉州</em>")
    expect(page.locator(".court-draft21")).to_contain_text("凉州")
    cash = page.evaluate("S.cash")
    button(page.locator(".court-draft21"), "审核并颁布这项政令").click()
    button(page.get_by_role("dialog", name="确认操作"), "取消").click()
    assert page.evaluate("S.cash") == cash

    def update(info):
        page.evaluate("info => window.receiveResourceUpdate(JSON.stringify(info))", info)

    update({"stage": "offer", "kind": "resource", "bytes": 1745, "resumed": 512, "files": 2, "notes": "地图更新说明"})
    dialog = page.get_by_role("dialog", name="游戏资源更新")
    expect(dialog).to_contain_text("地图更新说明")
    expect(dialog).to_contain_text("待下载 1.20 KB")
    button(dialog, "保存并下载").click()
    requested = page.evaluate("calls.at(-1)")
    assert requested[0] == "resource-download" and requested[1]["resume"]
    assert json.loads(requested[1]["storage"]["historySimV1.tang-626"])["cash"] == cash
    update({"stage": "progress", "kind": "resource", "bytes": 1745, "done": 1024, "speed": 512})
    expect(dialog).to_contain_text("下载进度 58.7% · 已下载 1.00 KB / 1.70 KB")
    expect(dialog).to_contain_text("512 B/秒")
    expect(dialog).to_contain_text("剩余时间 2 秒")
    update({"stage": "countdown", "kind": "resource"})
    expect(dialog).to_contain_text("3 秒后重新加载")
    update({"stage": "rollback", "kind": "resource", "message": "已恢复上一稳定资源"})
    button(dialog, "关闭").click()

    update({"stage": "offer", "kind": "apk", "bytes": 5000, "notes": "安卓原生组件升级"})
    apk = page.get_by_role("dialog", name="安卓组件更新")
    expect(apk).to_contain_text("需下载完整 APK · 4.88 KB")
    button(apk, "保存并下载").click()
    assert page.evaluate("calls.at(-1)[0]") == "apk-download"

    context.close()
    print("PASS: WebView interface, model approval, hot-update size and progress, countdown, and APK routing")


def test_offline(browser, url):
    context = browser.new_context()
    context.route("https://**/*", lambda route: route.fulfill(json={"version": "2.3"}))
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
    print("PASS: offline reload including the V2.1 scripts and styles")


if __name__ == "__main__":
    test_syntax()
    with server() as url, sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.getenv("HISTSIM_CHROMIUM"))
        test_game(browser, url)
        test_native_interface(browser, url)
        test_offline(browser, url)
        browser.close()
