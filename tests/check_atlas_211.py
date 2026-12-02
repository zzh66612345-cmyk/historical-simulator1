"""Map and landscape HUD regression against the running browser build."""
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

from check_web import button, server


def open_game(context, url):
    page = context.new_page()
    page.goto(url + "/index.html")
    button(page, "开始游戏").click()
    button(page, "登基").click()
    expect(page.locator("#game")).to_be_visible()
    page.wait_for_function("tileNodes211.size >= 8")
    page.wait_for_load_state("networkidle")
    page.evaluate("document.fonts.ready")
    return page


def capture(page, name):
    directory = os.getenv("HISTSIM_CAPTURE_DIR")
    if not directory:
        return
    target = Path(directory)
    target.mkdir(parents=True, exist_ok=True)
    page.screenshot(path=target / f"{name}.png", animations="disabled")


def desktop(browser, url):
    context = browser.new_context(viewport={"width": 1280, "height": 720}, service_workers="block")
    page = open_game(context, url)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    assert page.evaluate("AsiaRelief211.pixelWidth === 7680 && AsiaRelief211.pixelHeight === 4320")
    assert page.evaluate("tileNodes211.size") < 32
    expect(page.locator("#date")).to_have_attribute("data-iso", "0626-09-04")
    expect(page.locator("#region-card211 h2")).to_have_text("长安 · 雍州")
    expect(page.locator("#game > footer")).to_be_in_viewport(ratio=1)
    assert page.locator("#game #map").bounding_box()["height"] >= 570
    capture(page, "atlas-desktop")
    button(page, "亚洲全图").click()
    expect(page.locator("#relief-tiles211 image")).to_have_count(0)
    expect(page.locator(".tang-name211")).to_be_visible()
    expect(page.locator(".army-count211").first).to_be_hidden()
    capture(page, "atlas-asia-overview")
    button(page, "定位长安").click()
    page.wait_for_function("tileNodes211.size >= 8")
    button(page, "官员").click()
    expect(page.locator("#panel h2")).to_have_text("官员名册")
    expect(page.locator("#panel .portrait-real211").first).to_be_visible()
    capture(page, "officers-desktop")
    button(page, "×").click()

    for title, layer in [("势力疆域", "realms"), ("行政区域", "districts"), ("资源分布", "resources"),
                         ("军队部署", "armies"), ("受灾范围", "disaster")]:
        field = page.get_by_role("checkbox", name=title, exact=True)
        marker = page.locator(f'[data-atlas-layer="{layer}"]')
        baseline = field.is_checked()
        field.set_checked(not baseline)
        expect(marker).to_have_css("display", "none" if baseline else "inline")
        field.set_checked(baseline)
        assert page.evaluate("(id) => S.sim21.view.layers[id]", layer) == baseline
    expect(page.locator("#layers211 input")).to_have_count(7)

    # Use controlled game-state fixtures to cover rare changes in occupation, disaster and marching.
    page.evaluate("""() => {
        S.regions[0].occupier = S.foreign[0].name;
        S.regions[0].disaster = '旱灾';
        TangSimulation.openMarch(S, 1, 2);
        refresh();
    }""")
    page.get_by_role("checkbox", name="受灾范围").check()
    page.get_by_role("checkbox", name="资源分布").check()
    expect(page.locator("#world .occupied211 title")).to_have_text("东突厥占领")
    expect(page.locator("#world .disaster211 title")).to_have_text("凉州 · 旱灾")
    expect(page.locator("#world .march211")).to_have_count(1)
    expect(page.locator("#world .resource211")).to_have_count(12)

    district = page.locator('.district211[data-region="0"]')
    previous_boundary = district.get_attribute("d")
    page.evaluate("""() => {
        S.regions[0].boundary211 = [[99,36],[104,37],[103,39],[100,38]];
        draw();
    }""")
    assert district.get_attribute("d") != previous_boundary

    page.locator('.landmark211[aria-label="姑臧 · 凉州"] .poi-mark211').click()
    expect(page.locator("#region-card211 h2")).to_have_text("姑臧 · 凉州")
    expect(page.locator("#region-card211")).to_contain_text("东突厥")
    button(page.locator("#region-card211"), "详情").click()
    expect(page.locator("#panel h2")).to_contain_text("凉州")
    button(page, "×").click()
    button(page.locator("#region-card211"), "征调").click()
    expect(page.locator("#panel h2")).to_contain_text("凉州驻军")
    button(page, "×").click()

    old_camera = page.evaluate("({x:dx,y:dy,z:scale})")
    page.mouse.move(620, 490)
    page.mouse.down()
    page.mouse.move(745, 520, steps=8)
    page.mouse.up()
    assert page.evaluate("dx") != old_camera["x"]
    page.mouse.wheel(0, -240)
    page.wait_for_function("(old) => scale > old", arg=old_camera["z"])
    minimap = page.locator("#minimap211")
    old_position = page.evaluate("dx")
    minimap.click(position={"x": 40, "y": 48})
    assert page.evaluate("dx") != old_position
    button(page, "亚洲全图").click()
    expect(page.locator("#relief-tiles211 image")).to_have_count(0)
    button(page, "定位长安").click()
    page.wait_for_function("tileNodes211.size > 0")

    button(page, "暂停推进").click()
    expect(button(page, "推进时间")).to_be_disabled()
    button(page, "恢复推进").click()
    expect(button(page, "推进时间")).to_be_enabled()

    assert not errors, errors
    context.close()


def oneplus(browser, url):
    context = browser.new_context(viewport={"width": 915, "height": 416}, device_scale_factor=2,
                                  is_mobile=True, has_touch=True, service_workers="block")
    page = open_game(context, url)
    page.evaluate("""() => {
        document.documentElement.style.setProperty('--native-safe-left','22px');
        document.documentElement.style.setProperty('--native-safe-right','6px');
        document.documentElement.style.setProperty('--native-safe-bottom','8px');
        transform();
    }""")
    expect(button(page, "设置")).to_be_in_viewport(ratio=1)
    expect(button(page, "推进时间")).to_be_in_viewport(ratio=1)
    assert page.locator("#court-menu211").bounding_box()["x"] >= 22
    assert page.locator("#map-rail211").bounding_box()["width"] < 170
    expect(page.locator(".tang-name211")).to_be_visible()
    assert page.evaluate("""() => [...document.querySelectorAll('.army-count211')].every(text => {
        const rect = text.parentElement.querySelector('rect').getBoundingClientRect();
        const label = text.getBoundingClientRect();
        return label.left >= rect.left && label.right <= rect.right && label.height >= 8;
    })""")
    capture(page, "atlas-oneplus13-landscape")

    button(page, "收起朝政栏").tap()
    button(page, "收起地图栏").tap()
    expect(page.locator("#court-menu211")).to_be_hidden()
    expect(page.locator("#map-rail211")).to_be_hidden()
    capture(page, "atlas-oneplus13-expanded-map")
    button(page, "展开朝政栏").tap()
    button(page, "展开地图栏").tap()

    old_scale = page.evaluate("scale")
    cdp = context.new_cdp_session(page)
    points = [{"x": 420, "y": 210, "id": 1}, {"x": 480, "y": 210, "id": 2}]
    cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": points})
    cdp.send("Input.dispatchTouchEvent", {"type": "touchMove",
             "touchPoints": [{"x": 380, "y": 210, "id": 1}, {"x": 520, "y": 210, "id": 2}]})
    cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    page.wait_for_function("(before) => scale > before", arg=old_scale)
    page.get_by_role("checkbox", name="受灾范围").check()
    page.wait_for_function("""() => JSON.parse(localStorage['historySimV1.tang-626'])?.sim21?.view?.layers?.disaster""")
    new_camera = page.evaluate("({scale, dx, dy})")
    page.reload()
    button(page, "继续游戏").tap()
    expect(page.get_by_role("checkbox", name="受灾范围")).to_be_checked()
    assert page.evaluate("({scale, dx, dy})") == new_camera
    context.close()


if __name__ == "__main__":
    with server() as url, sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.getenv("HISTSIM_CHROMIUM"))
        desktop(browser, url)
        oneplus(browser, url)
        browser.close()
    print("PASS: tiled terrain, map movement, pinch zoom, independent layers, province details, mini-map, saved view and landscape HUD")
