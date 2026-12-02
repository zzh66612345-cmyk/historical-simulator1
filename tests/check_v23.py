"""Offline scenario slots, historic seat details and rendered atlas at landscape sizes."""

import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

from check_web import button, choose, server


def start(page, scenario):
    button(page, '开始游戏').click()
    choose(page, '[data-select="scenario-year23"]',
           {'tang-626': '626年 · 武德九年', 'tang-639': '639年 · 贞观十三年'}[scenario])
    button(page, '登基').click()
    expect(page.locator('#game')).to_be_visible()


def shots(page, directory, scenario):
    if not directory:
        return
    directory.mkdir(parents=True, exist_ok=True)
    button(page, '亚洲全图').click()
    page.screenshot(path=str(directory / f'{scenario}-asia.png'), animations='disabled')
    button(page, '定位长安').click()
    page.screenshot(path=str(directory / f'{scenario}-tang.png'), animations='disabled')
    for name, label in [('崖州', 'hainan'), ('平壤', 'goguryeo')]:
        page.locator('#map-coverage23').click()
        button(page.locator('#panel'), name).click()
        button(page, '定位治所').click()
        page.screenshot(path=str(directory / f'{scenario}-{label}.png'), animations='disabled')


def run(browser, url):
    context = browser.new_context(viewport={'width': 1170, 'height': 540}, has_touch=True, is_mobile=True)
    context.route('https://**/*', lambda route: route.abort())
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(url + '/index.html')
    start(page, 'tang-626')
    expect(page.locator('#date')).to_have_attribute('data-iso', '0626-09-04')
    page.wait_for_function('navigator.serviceWorker.controller !== null')
    screenshots = Path(os.environ['HISTSIM_V23_SCREENSHOTS']) if os.getenv('HISTSIM_V23_SCREENSHOTS') else None
    shots(page, screenshots, 'tang-626')
    # Recreate the untouched pre-V2.3 format and load it through the ordinary continue button.
    old = page.evaluate("""() => {
      const copy = structuredClone(S);
      delete copy.scenario;
      delete copy.world23;
      copy.cash = 771922;
      const raw = JSON.stringify(copy);
      localStorage.setItem('historySimV1', raw);
      localStorage.removeItem('historySimV1.tang-626');
      S = undefined;
      show('menu');
      return raw;
    }""")
    page.reload()
    button(page, '继续游戏').click()
    assert page.evaluate("S.cash === 771922 && S.scenario.id === 'tang-626'")
    page.evaluate("""() => {
      S.date = '0638-12-31';
      S.events.forEach(event => event.done = true);
      govt.advance(S, 'day');
      refresh();
      persistGame();
      show('menu');
    }""")
    assert page.evaluate("S.scenario.id === 'tang-626' && S.date.startsWith('0639')")
    assert page.evaluate("localStorage.getItem('historySimV1')") == old
    earlier = page.evaluate("localStorage.getItem('historySimV1.tang-626')")

    context.set_offline(True)
    page.reload()
    start(page, 'tang-639')
    expect(page.locator('#date')).to_have_attribute('data-iso', '0639-12-31')
    assert page.evaluate("""() => S.history22.system === 10 &&
        S.history22.statuses.circuits.status === '开局前已发生或已过时' &&
        S.foreign[7].active === false && S.people.find(p => p.name === '杜如晦').alive === false &&
        S.sim21.archive.some(item => item.title === '颉利汗廷瓦解')""")
    assert page.evaluate("localStorage.getItem('historySimV1.tang-626')") == earlier
    assert page.evaluate("localStorage.getItem('historySimV1')") == old

    page.locator('#map-coverage23').click()
    button(page.locator('#panel'), '琼山').click()
    expect(page.locator('#panel')).to_contain_text('崖州')
    expect(page.locator('#panel')).to_contain_text('政治归属')
    button(page, '定位治所').click()
    expect(page.locator('#map')).to_have_attribute('data-zoom-tier', '县城')
    page.locator('#layers211 input[value="geography"]').check()
    expect(page.locator('#geography23 .rivers23')).to_be_visible()
    page.locator('#layers211 input[value="terrain"]').uncheck()
    expect(page.locator('#relief-background23')).to_be_hidden()
    page.locator('#layers211 input[value="terrain"]').check()
    page.locator('#layers211 input[value="geography"]').uncheck()
    page.locator('#map-coverage23').click()
    button(page.locator('#panel'), '台湾岛一带').click()
    expect(page.locator('#panel')).to_contain_text('地方政治归属尚未复原')
    button(page, '×').click()
    shots(page, screenshots, 'tang-639')

    page.evaluate("persistGame()")
    page.reload()
    button(page, '继续游戏').click()
    expect(page.locator('#date')).to_have_attribute('data-iso', '0639-12-31')
    assert page.evaluate("S.world23.seats.taiwan.sovereign === null")
    page.evaluate("show('menu')")
    button(page, '开始游戏').click()
    choose(page, '[data-select="scenario-year23"]', '626年 · 武德九年')
    page.locator('#scenario-resume23').click()
    assert page.evaluate("S.scenario.id === 'tang-626' && S.date.startsWith('0639')")
    assert not errors, errors
    context.close()
    print('PASS: offline 626/639, continued 626 campaign, unmodified legacy save, 639 history and vector layers')


if __name__ == '__main__':
    with server() as url, sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.getenv('HISTSIM_CHROMIUM'),
            args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        run(browser, url)
        browser.close()
