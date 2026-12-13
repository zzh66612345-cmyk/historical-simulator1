"""Offline scenario slots, historic seat details and rendered atlas at landscape sizes."""

import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

from check_web import button, choose, server


def start(page, scenario):
    button(page, '开始游戏').click()
    expect(button(page, '选择历史年份')).to_be_visible()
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


def check_frontier_changes(page, screenshots):
    panel = page.locator('#panel')

    def approve_decision(date, decision, title, wars=()):
        page.evaluate('''({date, decision, wars}) => {
          S.date = date;
          S.wars = wars;
          S.events.forEach(event => { event.done = true; });
          for (const rule of TangHistory22.records) {
            if (rule.id === decision) delete S.history22.statuses[rule.id];
            else S.history22.statuses[rule.id] = {status: '测试已裁'};
          }
          $('step').value = 'day';
        }''', {'date': date, 'decision': decision, 'wars': list(wars)})
        button(page, '推进时间').tap()
        submission = panel.locator('article').filter(has=page.get_by_role('heading', name=title, exact=True))
        button(submission, '批准处置').tap()

    page.locator('#map-coverage23').tap()
    button(panel, '盐州').tap()
    expect(panel.locator('tr').filter(has_text='治所参考')).to_contain_text('灵州')
    expect(panel.locator('tr').filter(has_text='军事控制')).to_have_count(0)
    expect(page.locator('[data-historical-seat="yan-ling"]')).to_have_count(0)
    button(panel, '定位参考地').tap()
    expect(page.locator('#map')).to_have_attribute('data-zoom-tier', '地方')
    if screenshots:
        page.locator('#map-coverage23').tap()
        button(panel, '盐州').tap()
        page.screenshot(path=str(screenshots / 'tang-626-yanzhou-relocated.png'), animations='disabled')
        button(panel, '×').tap()

    page.locator('#map-coverage23').tap()
    button(panel, '燕州').tap()
    expect(panel.locator('tr').filter(has_text='行政管理')).to_contain_text('羁縻')
    expect(panel.locator('tr').filter(has_text='治所参考')).to_contain_text('幽州')
    expect(panel.locator('tr').filter(has_text='政治归属')).to_have_count(0)
    expect(button(panel, '怀远县')).to_be_visible()
    if screenshots:
        button(panel, '定位参考地').tap()
        page.locator('#map-coverage23').tap()
        button(panel, '燕州').tap()
        page.screenshot(path=str(screenshots / 'tang-626-yan-liaoxi.png'), animations='disabled')
    button(panel, '×').tap()

    page.evaluate('window.frontierFixtureOriginal = S; S = structuredClone(S); S.foreign[7].power = 52')
    expect(page.locator('path[data-realm="7"]')).to_have_count(1)
    approve_decision('0627-09-30', 'yan-liaoxi-abolition', '寄治燕州罢府省县议')
    button(panel, '×').tap()
    page.locator('#map-coverage23').tap()
    button(panel, '燕州').tap()
    expect(button(panel, '辽西县')).to_be_visible()
    expect(button(panel, '怀远县')).to_have_count(0)
    button(panel, '×').tap()
    approve_decision('0627-10-31', 'yan-abolition', '寄治盐州省罢议')
    assert page.evaluate("!S.world23.districts['yan-ling']")
    button(panel, '×').tap()
    approve_decision('0627-11-30', 'liao-ying-reform', '辽州改威州议')
    button(panel, '×').tap()
    assert page.evaluate("""S.world23.districts['liao-ying'].name === '威州' &&
        S.world23.districts['you-governorate'].commandedDistricts.includes('liao-ying') &&
        !S.world23.districts['ying-governorate'].commandedDistricts.includes('liao-ying')""")
    approve_decision('0628-06-30', 'shuofang', '朔方归附之议', [7])
    expect(page.locator('path[data-realm="7"]')).to_have_count(0)
    assert page.evaluate('''() => {
      const saved = readSave(JSON.stringify(S)).world23;
      return saved.seats.xia.sovereign === 'tang' && saved.districts.xia.administrator === 'tang' &&
        saved.districts['kaiguang-yin'].parent === 'sui-north' && saved.nations.liang.active === false;
    }''')
    button(panel, '×').tap()
    page.locator('#map-coverage23').tap()
    button(panel, '夏州').tap()
    expect(panel.locator('tr').filter(has_text='行政管理')).to_contain_text('大唐')
    button(panel, '督州关系 · 夏州都督府').tap()
    expect(panel.get_by_role('heading', name='所督州 (3)')).to_be_visible()
    expect(button(panel, '绥州')).to_be_visible()
    expect(button(panel, '银州')).to_be_visible()
    if screenshots:
        page.screenshot(path=str(screenshots / 'tang-626-xia-after-submission.png'), animations='disabled')
    button(panel, '×').tap()

    approve_decision('0628-06-30', 'chang-liao-command', '营州督领昌州议')
    button(panel, '×').tap()
    page.locator('#map-coverage23').tap()
    button(panel, '昌州').tap()
    expect(panel.locator('tr').filter(has_text='行政管理')).to_contain_text('契丹松漠部')
    expect(button(panel, '定位参考地')).to_have_count(0)
    button(panel, '督州关系 · 营州都督府').tap()
    expect(button(panel, '昌州')).to_be_visible()
    button(panel, '×').tap()

    approve_decision('0628-07-31', 'yan-restore', '盐州还治旧城议')
    assert page.evaluate("S.world23.districts['xia-governorate'].commandedDistricts.includes('yan-ling')")
    button(panel, '×').tap()
    approve_decision('0628-10-31', 'yan-transfer', '盐州改隶灵州都督议')
    assert page.evaluate('''() => {
      const {districts} = readSave(JSON.stringify(S)).world23;
      return districts['ling-governorate'].commandedDistricts.includes('yan-ling') &&
        !districts['xia-governorate'].commandedDistricts.includes('yan-ling') &&
        districts['wuyuan-yan'].parent === 'yan-ling' && !districts['yan-ling'].seatAt;
    }''')
    button(panel, '×').tap()
    page.locator('#map-coverage23').tap()
    button(panel, '盐州').tap()
    expect(button(panel, '兴宁县')).to_be_visible()
    button(panel, '督州关系 · 灵州都督府').tap()
    expect(button(panel, '盐州')).to_be_visible()
    if screenshots:
        page.screenshot(path=str(screenshots / 'tang-626-lingzhou-after-transfer.png'), animations='disabled')
    button(panel, '×').tap()

    expect(page.locator('path[data-realm="0"]')).to_have_count(1)
    page.evaluate('S.foreign[0].power = 52')
    approve_decision('0630-03-01', 'steppe', '漠南格局之议', [0])
    expect(page.locator('path[data-realm="0"]')).to_have_count(0)
    assert page.evaluate('''() => ![...document.querySelectorAll('.tang-realm211')].some(path =>
      [realms211.get(0).path, realms211.get(7).path].includes(path.getAttribute('d')))''')
    button(panel, '×').tap()
    page.evaluate('center211(...realms211.get(0).point, 3)')
    relation = page.get_by_role('button', name='漠南诸部 · 羁縻')
    expect(relation).to_be_in_viewport()
    if screenshots:
        page.screenshot(path=str(screenshots / 'tang-626-steppe-autonomy.png'), animations='disabled')
    relation.tap()
    expect(panel.locator('tr').filter(has_text='对唐政治关系')).to_contain_text('羁縻 · 部落自治')
    expect(panel.locator('tr').filter(has_text='活动范围')).to_contain_text('界线待考')

    page.evaluate('''() => {
      S = window.frontierFixtureOriginal;
      delete window.frontierFixtureOriginal;
      refresh();
      $('panel').hidden = true;
      persistGame();
    }''')


def check_battle_control(page, screenshots):
    panel = page.locator('#panel')
    page.evaluate('''() => {
      window.frontierFixtureOriginal = S;
      S = structuredClone(S);
      S.date = '0626-09-30';
      S.foreign[3].army = 180000;
      S.wars = [3];
      for (const event of S.events) event.done = true;
      for (const rule of TangHistory22.records) S.history22.statuses[rule.id] = {status: '测试已裁'};
      for (let seed = 1; seed <= 32; seed++) {
        const fixture = structuredClone(S);
        fixture.sim21.seed = seed;
        TangSimulation.advance(fixture, 'day');
        if (fixture.regions[3].occupier) {
          S.sim21.seed = seed;
          $('step').value = 'day';
          return;
        }
      }
      throw new Error('The battle fixture did not find an occupation');
    }''')
    button(page, '推进时间').tap()
    if panel.is_visible():
        button(panel, '×').tap()
    page.locator('#map-coverage23').tap()
    button(panel, '幽州').tap()
    expect(panel.locator('tr').filter(has_text='军事控制')).to_contain_text('高句丽')
    expect(panel.locator('tr').filter(has_text='政治归属')).to_contain_text('大唐')
    expect(panel.locator('tr').filter(has_text='行政管理')).to_contain_text('大唐')
    expect(button(panel, '蓟县')).to_be_visible()
    if screenshots:
        button(panel, '定位治所').tap()
        page.locator('#map-coverage23').tap()
        button(panel, '幽州').tap()
        page.screenshot(path=str(screenshots / 'tang-626-youzhou-occupied.png'), animations='disabled')
    assert page.evaluate('''() => {
      const saved = readSave(JSON.stringify(S));
      return saved.regions[3].occupier === '高句丽' && saved.world23.seats.you.military === 'goguryeo' &&
        saved.world23.seats.you.sovereign === 'tang' && saved.world23.districts['ji-you'].parent === 'you';
    }''')
    page.evaluate('''() => {
      S = window.frontierFixtureOriginal;
      delete window.frontierFixtureOriginal;
      refresh();
      $('panel').hidden = true;
      persistGame();
    }''')


def run(browser, url):
    context = browser.new_context(viewport={'width': 1170, 'height': 540}, has_touch=True, is_mobile=True)
    context.route('https://**/*', lambda route: route.abort())
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(url + '/index.html')
    start(page, 'tang-626')
    expect(page.locator('#date')).to_have_attribute('data-iso', '0626-09-04')
    expect(page.locator('#map-caption23')).to_contain_text('626年剧本')
    page.wait_for_function('navigator.serviceWorker.controller !== null')
    screenshots = Path(os.environ['HISTSIM_V23_SCREENSHOTS']) if os.getenv('HISTSIM_V23_SCREENSHOTS') else None
    shots(page, screenshots, 'tang-626')
    check_frontier_changes(page, screenshots)
    check_battle_control(page, screenshots)
    page.locator('#map-coverage23').click()
    page.locator('#atlas-search23').fill('好畤')
    expect(page.locator('#atlas-catalog23 button:visible')).to_have_count(1)
    button(page.locator('#panel'), '好畤县').click()
    expect(page.locator('#panel')).to_contain_text('稷州')
    expect(page.locator('#panel')).to_contain_text('未核定，暂不标图')
    expect(button(page.locator('#panel'), '定位治所')).to_have_count(0)
    if screenshots:
        page.screenshot(path=str(screenshots / 'tang-626-haozhi.png'), animations='disabled')
    button(page.locator('#panel'), '查上级 · 稷州').click()
    expect(page.locator('#panel')).to_contain_text('已录下辖 (3)')
    button(page, '×').click()
    assert page.evaluate('''() => {
      const previous = structuredClone(S);
      const {districts, seats} = previous.world23;
      const removeSources = sources => {
        for (const [key, row] of Object.entries(districts)) if (sources.includes(row.source)) delete districts[key];
        for (const [key, row] of Object.entries(seats)) if (sources.includes(row.source)) delete seats[key];
      };
      removeSources(['yingzhou', 'yanLiaoxi', 'weizhou', 'pingzhou', 'changLiao', 'shiLiao', 'shunLiao']);
      delete districts['you-governorate'];
      previous.scenario.dataVersion = 'tang-sources-2026-12-03.7';
      const seventh = readSave(JSON.stringify(previous));
      TangWorld23.init(seventh);
      if (Object.keys(seventh.world23.districts).length !== 242 || seventh.world23.seats['ying-liao']) return false;
      removeSources(['lingzhou', 'lingzhouNew', 'yanzhou', 'yanzhouNew', 'huizhou']);
      delete districts['yang-governorate'].seatAt;
      previous.scenario.dataVersion = 'tang-sources-2026-12-03.6';
      const sixth = readSave(JSON.stringify(previous));
      TangWorld23.init(sixth);
      if (Object.keys(sixth.world23.districts).length !== 228 || sixth.world23.districts['yan-ling']) return false;
      removeSources(['suizhou', 'xiazhou', 'ningshuo']);
      previous.scenario.dataVersion = 'tang-sources-2026-12-03.5';
      const fifth = readSave(JSON.stringify(previous));
      TangWorld23.init(fifth);
      if (Object.keys(fifth.world23.districts).length !== 219 || fifth.world23.districts['sui-north']) return false;
      removeSources(['longyou', 'hexi', 'hexiNew', 'yizhou', 'yiwuChronicle']);
      previous.scenario.dataVersion = 'tang-sources-2026-12-03.4';
      const fourth = readSave(JSON.stringify(previous));
      TangWorld23.init(fourth);
      if (Object.keys(fourth.world23.districts).length !== 177 || fourth.world23.seats.yiwu) return false;
      removeSources(['yangzhou', 'huainan', 'runzhou', 'jiangnan', 'yuezhou', 'xuanzhou', 'hongzhou']);
      previous.scenario.dataVersion = 'tang-sources-2026-12-02.3';
      const third = readSave(JSON.stringify(previous));
      TangWorld23.init(third);
      if (Object.keys(third.world23.districts).length !== 89 || third.world23.districts['yang-governorate']) return false;
      removeSources(['youzhou', 'bingzhou', 'luozhou', 'puzhou']);
      previous.scenario.dataVersion = 'tang-sources-2026-12-02.2';
      const loaded = readSave(JSON.stringify(previous));
      TangWorld23.init(loaded);
      if (Object.keys(loaded.world23.districts).length !== 29 || loaded.world23.districts.you) return false;
      for (const key of Object.keys(districts)) if (!seats[key]) delete districts[key];
      previous.scenario.dataVersion = 'tang-sources-2026-12-02.1';
      return Object.keys(readSave(JSON.stringify(previous)).world23.districts).length === 8;
    }''')
    page.evaluate('region(3)')
    button(page.locator('#panel'), '查州县名录').click()
    expect(page.locator('#panel h2')).to_have_text('幽州')
    expect(button(page.locator('#panel'), '潞县')).to_have_count(0)
    button(page, '×').click()
    page.evaluate('region(8)')
    panel = page.locator('#panel')
    button(panel, '查州县名录').click()
    button(panel, '督州关系 · 扬州大都督府').click()
    expect(panel.get_by_role('heading', name='所督州 (7)')).to_be_visible()
    expect(button(panel, '楚州')).to_be_visible()
    expect(button(panel, '润州')).to_have_count(0)
    if screenshots:
        page.screenshot(path=str(screenshots / 'tang-626-yang-command.png'), animations='disabled')
    button(page, '×').click()
    page.locator('#map-coverage23').click()
    button(panel, '伊吾').click()
    expect(panel).to_contain_text('地方城主')
    expect(panel.locator('tr').filter(has_text='政治归属')).to_contain_text('未定')
    button(panel, '定位治所').click()
    page.locator('[data-historical-seat="yiwu"]').locator('circle').tap()
    expect(panel.get_by_role('heading', name='伊吾')).to_be_in_viewport()
    if screenshots:
        page.screenshot(path=str(screenshots / 'tang-626-yiwu.png'), animations='disabled')
    button(page, '×').click()
    assert page.evaluate("""() => {
      const trial = structuredClone(S);
      trial.date = '0630-09-30';
      trial.history22.frontiers[0] = '羁縻';
      trial.events.forEach(event => { event.done = true; });
      for (const rule of TangHistory22.records) {
        if (rule.id !== 'yiwu-accession') trial.history22.statuses[rule.id] = {status: '测试已裁'};
      }
      govt.advance(trial, 'day');
      const index = trial.events.findIndex(event => event.decision === 'yiwu-accession');
      if (index < 0 || !govt.resolve(trial, index, true)) return false;
      const {districts, seats} = readSave(JSON.stringify(trial)).world23;
      return districts.yiwu.name === '西伊州' && districts['nazhi-yi'].parent === 'yiwu' &&
        seats.yiwu.sovereign === 'tang' && seats.yiwu.jurisdiction === 'yiwu' && S.world23.seats.yiwu.sovereign === null;
    }""")
    assert page.evaluate("""() => {
      const alternate = structuredClone(S);
      alternate.date = '0627-06-30';
      alternate.events.forEach(event => { event.done = true; });
      for (const rule of TangHistory22.records) {
        if (rule.id !== 'you-reform') alternate.history22.statuses[rule.id] = {status: '测试已裁'};
      }
      govt.advance(alternate, 'day');
      const index = alternate.events.findIndex(event => event.decision === 'you-reform');
      if (index < 0 || !govt.resolve(alternate, index, true)) return false;
      const after = readSave(JSON.stringify(alternate)).world23;
      return after.districts['lu-you'].parent === 'you' && !after.districts.beiyi &&
        S.world23.districts['lu-you'].parent === 'xuan-you';
    }""")
    assert page.evaluate("""() => {
      const trial = structuredClone(S);
      trial.date = '0636-05-31';
      trial.events.forEach(event => { event.done = true; });
      for (const rule of TangHistory22.records) {
        if (rule.id !== 'yang-command-reform') trial.history22.statuses[rule.id] = {status: '测试已裁'};
      }
      govt.advance(trial, 'day');
      const index = trial.events.findIndex(event => event.decision === 'yang-command-reform');
      if (index < 0 || !govt.resolve(trial, index, true)) return false;
      const districts = readSave(JSON.stringify(trial)).world23.districts;
      return districts['yang-governorate'].name === '扬州都督府' && districts['yang-governorate'].commandedDistricts.includes('run') &&
        districts.run.parent === null && districts['dantu-run'].parent === 'run';
    }""")
    assert page.evaluate("""() => {
      const trial = structuredClone(S);
      trial.date = '0627-05-31';
      trial.events.forEach(event => { event.done = true; });
      for (const rule of TangHistory22.records) {
        if (rule.id !== 'ji-reform') trial.history22.statuses[rule.id] = {status: '测试已裁'};
      }
      govt.advance(trial, 'day');
      const index = trial.events.findIndex(event => event.decision === 'ji-reform');
      if (index < 0 || trial.world23.districts.wugong.parent !== 'ji') return false;
      if (!govt.resolve(trial, index, true)) return false;
      return trial.world23.districts.wugong.parent === 'yong' &&
        S.world23.districts.wugong.parent === 'ji';
    }""")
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
    expect(page.locator('#era211')).to_have_text('贞观十三年')
    expect(page.locator('#map-caption23')).to_contain_text('639年剧本')
    assert page.evaluate("S.foreign.find(row => row.name === '林邑').source === 'linyi'")

    button(page, '后宫').tap()
    expect(panel.locator('tr').filter(has_text='长孙氏')).to_contain_text('已故')
    expect(panel.locator('tr').filter(has_text='韦珪')).to_contain_text('贵妃')
    button(panel, '韦珪').tap()
    expect(panel.get_by_role('link', name='《唐太宗贵妃纪国太妃韦氏墓志铭》墓志考证')).to_be_attached()
    if screenshots:
        page.screenshot(path=str(screenshots / 'tang-639-consort.png'), animations='disabled')
    button(panel, '×').tap()
    button(page, '宗室').tap()
    expect(panel.locator('tr').filter(has_text='李渊')).to_contain_text('已故')
    expect(panel.locator('tr').filter(has_text='李治')).to_contain_text('晋王')
    button(panel, '李治').tap()
    expect(panel.locator('tr').filter(has_text='生年')).to_contain_text('628年')
    expect(panel.get_by_role('link', name='《旧唐书》卷四·高宗本纪')).to_be_attached()
    button(panel, '×').tap()
    assert page.evaluate("S.people.find(person => person.name === '长孙无忌').job === '司空'")
    assert page.evaluate("S.people.find(person => person.name === '长孙无忌').office21.grade === 1")
    page.evaluate('''() => {
      window.beforeSuccession = S;
      S = structuredClone(S);
      S.people.find(person => person.name === S.ruler).alive = false;
      $('step').value = 'day';
    }''')
    button(page, '推进时间').tap()
    expect(panel.get_by_role('heading', name='皇位继承')).to_be_visible()
    button(panel, '李治继位').tap()
    assert page.evaluate("S.ruler === '李治' && S.people.find(person => person.name === '李治').job === '皇帝'")
    page.evaluate('''() => {
      S = window.beforeSuccession;
      delete window.beforeSuccession;
      refresh();
      $('panel').hidden = true;
    }''')

    page.locator('#map-coverage23').tap()
    button(panel, '邛州').tap()
    expect(panel.locator('tr').filter(has_text='开局十道框架')).to_contain_text('剑南道')
    expect(button(panel, '依政县')).to_be_visible()
    button(panel, '定位治所').tap()
    marker = page.get_by_role('button', name='依政 · 邛州', exact=True)
    expect(marker).to_have_count(1)
    expect(page.get_by_role('button', name='临邛 · 邛州', exact=True)).to_have_count(0)
    marker.locator('use').tap()
    expect(panel.get_by_role('heading', name='邛州', exact=True)).to_be_visible()
    if screenshots:
        page.screenshot(path=str(screenshots / 'tang-639-qiong-yizheng.png'), animations='disabled')
    button(panel, '×').tap()

    page.locator('#map-coverage23').tap()
    button(panel, '益州都督府').tap()
    expect(panel.get_by_role('heading', name='所督州 (8)')).to_be_visible()
    expect(button(panel, '茂州都督府')).to_be_visible()
    if screenshots:
        page.screenshot(path=str(screenshots / 'tang-639-yi-governorate.png'), animations='disabled')
    button(panel, '茂州都督府').tap()
    button(panel, '维州').tap()
    expect(panel.locator('tr').filter(has_text='行政管理')).to_contain_text('入附羌部自理')
    expect(panel.locator('tr').filter(has_text='政治归属')).to_have_count(0)
    expect(button(panel, '定廉县')).to_be_visible()
    if screenshots:
        page.screenshot(path=str(screenshots / 'tang-639-wei-autonomy.png'), animations='disabled')
    button(panel, '×').tap()

    page.locator('#map-coverage23').tap()
    button(panel, '梁州').tap()
    expect(panel.locator('tr').filter(has_text='开局十道框架')).to_contain_text('山南道')
    expect(button(panel, '南郑县')).to_be_visible()
    expect(button(panel, '三泉县')).to_have_count(0)
    button(panel, '督州关系 · 梁州都督府').tap()
    expect(button(panel, '壁州')).to_be_visible()
    if screenshots:
        page.screenshot(path=str(screenshots / 'tang-639-liang-governorate.png'), animations='disabled')
    button(panel, '×').tap()
    page.locator('#map-coverage23').tap()
    button(panel, '营州').tap()
    expect(button(panel, '柳城县')).to_be_visible()
    button(panel, '定位治所').tap()
    expect(page.locator('#map')).to_have_attribute('data-zoom-tier', '地方')
    page.locator('#map-coverage23').tap()
    button(panel, '营州都督府').tap()
    for name in ['营州', '昌州', '师州', '顺州']:
        expect(button(panel, name)).to_be_visible()
    expect(button(panel, '威州')).to_have_count(0)
    if screenshots:
        page.screenshot(path=str(screenshots / 'tang-639-ying-governorate.png'), animations='disabled')
    button(panel, '师州').tap()
    expect(panel.locator('tr').filter(has_text='行政管理')).to_contain_text('契丹室韦部')
    button(panel, '×').tap()
    assert page.evaluate("S.history22.statuses['shi-liao-command'].status === '开局前已发生或已过时'")
    page.locator('#map-coverage23').tap()
    button(panel, '灵州').tap()
    expect(button(panel, '鸣沙县')).to_be_visible()
    expect(button(panel, '丰安县')).to_have_count(0)
    button(panel, '督州关系 · 灵州都督府').tap()
    expect(panel.locator('tr').filter(has_text='治所参考')).to_contain_text('灵州')
    expect(button(panel, '盐州')).to_be_visible()
    if screenshots:
        button(panel, '定位参考地').tap()
        expect(page.locator('#map')).to_have_attribute('data-zoom-tier', '地方')
        page.locator('#map-coverage23').tap()
        button(panel, '灵州都督府').tap()
        page.screenshot(path=str(screenshots / 'tang-639-lingzhou-governorate.png'), animations='disabled')
    button(panel, '×').tap()
    page.locator('#map-coverage23').tap()
    button(panel, '夏州').tap()
    expect(panel.locator('tr').filter(has_text='开局十道框架')).to_contain_text('关内道')
    expect(button(panel, '宁朔县')).to_be_visible()
    button(panel, '督州关系 · 夏州都督府').tap()
    expect(panel.get_by_role('heading', name='所督州 (3)')).to_be_visible()
    if screenshots:
        page.screenshot(path=str(screenshots / 'tang-639-xia-governorate.png'), animations='disabled')
    button(panel, '银州').tap()
    expect(button(panel, '开光县')).to_be_visible()
    expect(button(panel, '抚宁县')).to_be_visible()
    button(panel, '×').tap()
    page.evaluate('region(3)')
    button(page.locator('#panel'), '查州县名录').click()
    expect(page.locator('#panel')).to_contain_text('河北道')
    button(page.locator('#panel'), '潞县').click()
    expect(button(page.locator('#panel'), '查上级 · 幽州')).to_be_visible()
    if screenshots:
        page.screenshot(path=str(screenshots / 'tang-639-lu-county.png'), animations='disabled')
    button(page, '×').click()
    assert page.evaluate("""() => S.history22.system === 10 &&
        S.history22.statuses.circuits.status === '开局前已发生或已过时' &&
        S.foreign[7].active === false && S.people.find(p => p.name === '杜如晦').alive === false &&
        S.sim21.archive.some(item => item.title === '颉利汗廷瓦解')""")
    page.evaluate('region(8)')
    button(panel, '查州县名录').click()
    button(panel, '督州关系 · 扬州都督府').click()
    expect(panel.get_by_role('heading', name='所督州 (7)')).to_be_visible()
    expect(button(panel, '楚州')).to_have_count(0)
    if screenshots:
        page.screenshot(path=str(screenshots / 'tang-639-yang-command.png'), animations='disabled')
    button(panel, '润州').click()
    expect(panel.locator('tr').filter(has_text='记载上级')).to_contain_text('未录')
    expect(button(panel, '丹徒县')).to_be_visible()
    expect(button(panel, '江宁县')).to_be_visible()
    assert page.evaluate("S.history22.statuses['yang-command-reform'].status === '开局前已发生或已过时'")
    button(page, '×').click()
    page.locator('#map-coverage23').click()
    button(panel, '伊州').click()
    expect(panel.locator('tr').filter(has_text='政治归属')).to_contain_text('大唐')
    expect(panel).to_contain_text('陇右道')
    expect(panel.get_by_role('heading', name='已录下辖 (3)')).to_be_visible()
    button(panel, '定位治所').click()
    page.locator('[data-historical-seat="yiwu"]').locator('circle').tap()
    expect(panel.get_by_role('heading', name='伊州', exact=True)).to_be_in_viewport()
    if screenshots:
        page.screenshot(path=str(screenshots / 'tang-639-yizhou.png'), animations='disabled')
    button(panel, '纳职县').click()
    expect(panel.get_by_role('button', name='查上级 · 伊州')).to_be_visible()
    button(page, '×').click()
    assert page.evaluate("S.history22.statuses['yiwu-accession'].status === '开局前已发生或已过时'")
    assert page.evaluate("localStorage.getItem('historySimV1.tang-626')") == earlier
    assert page.evaluate("localStorage.getItem('historySimV1')") == old

    page.locator('#map-coverage23').tap()
    button(panel, '广州都督府').tap()
    expect(panel.get_by_role('heading', name='所督州 (8)')).to_be_visible()
    expect(button(panel, '儋州')).to_be_visible()
    button(panel, '广州').tap()
    expect(button(panel, '南海县')).to_be_visible()
    expect(button(panel, '宝安县')).to_be_visible()
    if screenshots:
        page.screenshot(path=str(screenshots / 'tang-639-guangzhou.png'), animations='disabled')
    button(panel, '×').tap()

    for seat, title, holder, coordinate_source in (
        ('mireuksa', '益山弥勒寺', '百济', '联合国教科文组织·百济历史遗迹坐标'),
        ('ctesiphon', '泰西封', '阿拉伯哈里发国', 'Pleiades · 泰西封古城与遗址'),
        ('medina', '麦地那', '阿拉伯哈里发国', '英国永久地名委员会·沙特阿拉伯地名资料'),
        ('my-son', '美山圣地', '林邑', '联合国教科文组织·美山遗址坐标'),
        ('kibi-ike', '吉备池废寺', '倭国', '日本国立信息学研究所 Geoshape · 吉备池废寺'),
    ):
        page.locator('#map-coverage23').tap()
        button(panel, title).tap()
        expect(panel.locator('tr').filter(has_text='政治归属')).to_contain_text(holder)
        expect(panel.get_by_role('link', name=coordinate_source)).to_be_attached()
        button(panel, '定位治所').tap()
        page.locator(f'[data-historical-seat="{seat}"] circle').tap()
        expect(panel.get_by_role('heading', name=title, exact=True)).to_be_visible()
        if screenshots:
            page.screenshot(path=str(screenshots / f'tang-639-{seat}.png'), animations='disabled')
        button(panel, '查所属势力').tap()
        expect(panel.get_by_role('heading', name=holder, exact=True)).to_be_visible()
        expect(panel.get_by_role('heading', name='独立势力动态')).to_be_visible()
        button(panel, title).tap()
        expect(panel.get_by_role('heading', name=title, exact=True)).to_be_visible()
        button(panel, '×').tap()

    page.locator('#map-coverage23').tap()
    button(panel, '交州都督府').tap()
    expect(panel.get_by_role('heading', name='所督州 (4)')).to_be_visible()
    button(panel, '交州').tap()
    expect(button(panel, '宋平县')).to_be_visible()
    expect(panel.get_by_role('link', name='TGAZ · 交州参考点')).to_be_attached()
    button(panel, '定位治所').tap()
    expect(page.locator('[data-historical-seat="jiao-ling"]')).to_have_count(0)
    page.get_by_role('button', name='宋平 · 交州', exact=True).locator('use').tap()
    expect(panel.get_by_role('heading', name='交州', exact=True)).to_be_visible()
    if screenshots:
        page.screenshot(path=str(screenshots / 'tang-639-jiaozhou.png'), animations='disabled')
    button(panel, '×').tap()

    page.locator('#map-coverage23').tap()
    button(panel, '齐州都督府').tap()
    expect(panel.get_by_role('heading', name='所督州 (5)')).to_be_visible()
    button(panel, '莱州').tap()
    button(panel, '文登县').tap()
    expect(panel.locator('tr').filter(has_text='记载上级')).to_contain_text('莱州')
    expect(panel.get_by_role('link', name='TGAZ 坐标出处 · hvd_85428')).to_be_attached()
    button(panel, '定位治所').tap()
    expect(page.get_by_role('button', name='文登 · 登州', exact=True)).to_have_count(0)
    page.locator('[data-historical-seat="wendeng-lai-henan"] circle').tap()
    expect(panel.get_by_role('heading', name='文登县', exact=True)).to_be_visible()
    if screenshots:
        page.screenshot(path=str(screenshots / 'tang-639-wendeng.png'), animations='disabled')
    button(panel, '×').tap()

    page.locator('#map-coverage23').tap()
    button(panel, '相州都督府').tap()
    expect(panel.get_by_role('heading', name='所督州 (7)')).to_be_visible()
    button(panel, '黎州').tap()
    expect(button(panel, '澶水县')).to_be_visible()
    button(panel, '×').tap()

    page.locator('#map-coverage23').click()
    button(page.locator('#panel'), '好畤县').click()
    expect(page.locator('#panel')).to_contain_text('雍州')
    expect(page.locator('#panel')).to_contain_text('关内道')
    expect(panel.locator('tr').filter(has_text='定位可信度')).to_contain_text('地名库约定位')
    expect(panel.get_by_role('link', name='TGAZ 坐标出处 · hvd_70265')).to_be_attached()
    expect(panel.get_by_role('link', name='陕西地方志《乾县志》，好畤县沿革')).to_be_attached()
    if screenshots:
        page.screenshot(path=str(screenshots / 'tang-639-haozhi.png'), animations='disabled')
    button(panel, '定位治所').tap()
    pin = page.locator('[data-historical-seat="haozhi"]').locator('circle')
    expect(page.locator('#map')).to_have_attribute('data-zoom-tier', '县城')
    pin.tap()
    expect(panel.get_by_role('heading', name='好畤县', exact=True)).to_be_visible()
    button(panel, '×').tap()
    button(page, '亚洲全图').tap()
    expect(pin).to_be_hidden()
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

    page.evaluate('''() => {
      window.southernCampaign = S;
      S = structuredClone(S);
      S.date = '0642-07-01';
      S.events.forEach(event => { event.done = true; });
      for (const rule of TangHistory22.records) {
        if (rule.id === 'yan-ling-integrate') delete S.history22.statuses[rule.id];
        else S.history22.statuses[rule.id] = {status: '测试已裁'};
      }
      $('step').value = 'day';
    }''')
    button(page, '推进时间').tap()
    proposal = panel.locator('article').filter(has=page.get_by_role('heading', name='演州与咸驩归并议', exact=True))
    expect(proposal).to_be_visible()
    button(proposal, '批准处置').tap()
    button(panel, '×').tap()
    page.locator('#map-coverage23').tap()
    button(panel, '演州旧治').tap()
    expect(panel.locator('tr').filter(has_text='分类')).to_contain_text('旧治参考点')
    button(panel, '查现辖 · 驩州').tap()
    expect(button(panel, '咸驩县')).to_be_visible()
    if screenshots:
        page.screenshot(path=str(screenshots / 'tang-639-yan-ling-integrated.png'), animations='disabled')
    button(panel, '×').tap()

    page.evaluate('''() => {
      S.date = '0643-07-01';
      delete S.history22.statuses['shen-hebei-division'];
      $('step').value = 'day';
    }''')
    button(page, '推进时间').tap()
    proposal = panel.locator('article').filter(has=page.get_by_role('heading', name='深州省撤与五县分隶议', exact=True))
    button(proposal, '批准处置').tap()
    button(panel, '×').tap()
    page.locator('#map-coverage23').tap()
    button(panel, '深州旧治').tap()
    expect(panel.locator('tr').filter(has_text='分类')).to_contain_text('旧治参考点')
    button(panel, '查现辖 · 瀛州').tap()
    expect(button(panel, '饶阳县')).to_be_visible()
    if screenshots:
        page.screenshot(path=str(screenshots / 'tang-639-shenzhou-integrated.png'), animations='disabled')
    page.evaluate('''() => {
      S = window.southernCampaign;
      delete window.southernCampaign;
      refresh();
      $('panel').hidden = true;
    }''')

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
