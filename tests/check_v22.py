"""V2.2 gameplay across the account books, court, historical map and work desk."""

import os

from playwright.sync_api import expect, sync_playwright

from check_web import button, choose, server


def run(browser, base_url):
    mobile = browser.new_context(viewport={"width": 915, "height": 416}, has_touch=True, is_mobile=True)
    mobile.route("https://**/*", lambda route: route.abort())
    page = mobile.new_page()
    page_errors = []
    page.on("pageerror", lambda error: page_errors.append(str(error)))
    page.goto(base_url + "/index.html")
    button(page, "开始游戏").click()
    button(page, "登基").click()
    expect(page.locator("#game")).to_be_visible()
    page.wait_for_function("navigator.serviceWorker.controller !== null")
    mobile.set_offline(True)

    for unit in ("国库", "粮仓", "绢帛", "人口"):
        button(page, unit + "账簿").click()
        expect(page.locator("#panel h2")).to_have_text(unit + " · 历年账簿")
        expect(page.get_by_text("期末", exact=True)).to_be_visible()
        choose(page, '[data-select="book-period22"]', "本季度")
        expect(page.locator("#book-from22")).to_have_value("0626-07-01")
        choose(page, '[data-select="book-period22"]', "本年")
        expect(page.locator("#book-from22")).to_have_value("0626-01-01")
        page.locator("#book-from22").fill("0626-09-04")
        button(page, "查询").click()
        expect(page.locator("#book-period22")).to_have_value("custom")
        expect(page.get_by_text("期初", exact=True)).to_be_visible()
        button(page, "×").click()

    button(page, "上朝").click()
    expect(page.get_by_text("皇帝临朝，百官分班行礼。")).to_be_visible()
    button(page, "有事早奏").click()
    page.get_by_label("皇帝询问").fill("雍州人口与户籍如何？")
    button(page, "召百官议政").click()
    expect(page.get_by_text("登记户估计", exact=False)).to_be_visible()
    button(page, "自由颁诏").click()
    page.locator("#decree22").fill("务必筹谋国政")
    button(page, "审阅执行参数").click()
    expect(page.locator("#decree-review22")).to_contain_text("请补充")
    page.locator("#decree22").fill("令雍州修仓")
    button(page, "审阅执行参数").click()
    expect(page.locator("#decree-review22")).to_contain_text("仓储 · 雍州")
    button(page, "确认颁诏").click()
    button(page, "退朝").click()

    button(page, "工程").click()
    expect(page.locator("#panel h2")).to_have_text("政务与改革进程")
    page.locator(".project-row22").first.click()
    expect(page.locator("#panel h2")).to_have_text("御前诏令")
    page.locator("#work-goal22").fill("1")
    button(page, "调整目标").click()
    button(page, "监察").click()
    button(page, "暂停").click()
    expect(page.get_by_text("执行状态", exact=True)).to_be_visible()
    button(page, "恢复").click()
    button(page, "×").click()

    page.evaluate("() => { S.events.forEach(event => event.done = true); govt.advance(S,'day'); refresh(); save(false); }")
    button(page, "工程").click()
    page.locator(".project-row22").first.click()
    button(page, "验收").click()
    expect(page.get_by_text("已验收", exact=True)).to_be_visible()
    assert page.evaluate("S.regions[1].local21.storage") == 1
    button(page, "×").click()

    page.evaluate("""() => {
        S.history22.system = 10;
        S.history22.frontiers[7] = '唐';
        refresh();
        save(false);
    }""")
    expect(page.locator('[data-region="1"]')).to_have_attribute("data-circuit", "关内道")
    expect(page.get_by_text("唐 · 朔方", exact=True)).to_have_count(1)
    button(page, "上朝").click()
    button(page, "历次朝会").click()
    expect(page.get_by_text("自由颁诏", exact=False)).to_be_visible()
    page.reload()
    button(page, "继续游戏").click()
    expect(page.locator("#game")).to_be_visible()
    assert page.evaluate("S.work22.items[0].status") == "accepted"
    assert not page_errors, page_errors
    mobile.close()
    print("PASS: V2.2 landscape, full offline reload, account periods, court, executable decree, project acceptance and dynamic map")


if __name__ == "__main__":
    with server() as url, sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.getenv("HISTSIM_CHROMIUM"),
            args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
        run(browser, url)
        browser.close()
