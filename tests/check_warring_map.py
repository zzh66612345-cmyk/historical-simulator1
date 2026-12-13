"""Landscape touch, map render, dynamic controls and save isolation in Chromium."""

import os

from playwright.sync_api import expect, sync_playwright

from check_web import button, server


def run(browser, url, native=False):
    context = browser.new_context(viewport={"width": 920, "height": 410}, has_touch=True, is_mobile=True,
                                  device_scale_factor=2, service_workers="block")
    if native:
        context.add_init_script("""window.NativeGame = {
            supportsNativeMapTouch: () => true,
            setMapTouchRegions: regions => { window.warringTouchRegions = JSON.parse(regions); }
        };""")
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(url + '/index.html')
    button(page, '开始游戏').click()
    button(page, '战国 · 地图开发预览').click()
    expect(page.locator('#warring-screen')).to_be_visible()
    expect(page.locator('#warring-world .warring-land [data-cell]')).to_have_count(104)
    expect(page.locator('[data-reconstructed-boundary]')).to_have_count(7)
    expect(page.locator('#warring-legend button')).to_have_count(18)
    page.locator('#warring-legend').get_by_role('button', name='巴', exact=True).click()
    expect(page.locator('#warring-detail')).to_contain_text('当前 5 个辖区')
    button(page, '开局建制与治地 · 5 条').click()
    expect(page.locator('#warring-query-count')).to_contain_text('巴 · 建制与治地 5 条 · 城邑 4 处')
    page.get_by_label('检索战国政区').fill('鱼复 战国策')
    expect(page.locator('#warring-register-list li:visible')).to_have_count(1)
    expect(page.locator('#warring-register-list li:visible')).to_contain_text('扞水关')
    page.get_by_label('检索战国政区').fill('临晋')
    expect(page.locator('#warring-query-count')).to_contain_text('无匹配记录')
    page.locator('#warring-query-reset').click()
    expect(page.locator('#warring-query-count')).to_contain_text('全部势力 · 建制与治地 58 条 · 城邑 41 处')
    button(page, '关闭政区名录').click()
    button(page, '长江上游巴地').click()
    expect(page.locator('#warring-detail')).to_contain_text('绘制边线可信度 较低')
    expect(page.locator('#warring-detail a').first).to_have_attribute('href', 'https://zh.wikisource.org/wiki/華陽國志/卷一')
    button(page, '关闭详情').click()
    if native:
        page.wait_for_function('window.warringTouchRegions?.length === 2')
    page.get_by_label('今河谷参考').check()
    expect(page.locator('.warring-rivers path')).to_have_count(6)
    expect(page.locator('.warring-rivers path').first).to_be_visible()
    page.get_by_label('今河谷参考').uncheck()
    expect(page.locator('.warring-terrain')).to_be_hidden()
    page.get_by_label('今地势参考').check()
    expect(page.locator('.warring-terrain path')).to_have_count(5)
    expect(page.locator('.warring-terrain [data-elevation="1600"]')).to_be_visible()
    page.get_by_label('今地势参考').uncheck()
    expect(page.locator('.warring-terrain')).to_be_hidden()
    borders = page.locator('[data-boundary="political"]').get_attribute('d')
    button(page, '古地理证据').click()
    expect(button(page, '古地理证据')).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('#warring-screen')).to_have_attribute('data-zoom', 'city')
    expect(page.locator('.warring-paleogeography path[data-basin]')).to_have_count(2)
    expect(page.locator('.warring-paleogeography [data-basin="west"]')).to_be_in_viewport()
    expect(page.locator('.warring-paleogeography [data-basin="east"]')).to_be_in_viewport()
    expect(page.locator('.warring-paleogeography [data-remnant="wei-huayin"]')).to_be_in_viewport()
    expect(page.locator('.warring-paleogeography [data-channel="old-luo"]')).to_be_in_viewport()
    expect(page.locator('.warring-paleogeography [data-channel="modern-luo"]')).to_be_hidden()
    page.get_by_label('今洛河对照').check()
    expect(page.locator('.warring-paleogeography [data-channel="modern-luo"]')).to_be_in_viewport()
    page.get_by_label('今洛河对照').uncheck()
    expect(page.locator('.warring-paleogeography [data-channel="modern-luo"]')).to_be_hidden()
    expect(page.locator('.warring-paleogeography circle')).to_have_count(9)
    expect(page.locator('#warring-detail')).to_contain_text('前361年水岸与秦魏界线仍待考证')
    assert page.locator('[data-boundary="political"]').get_attribute('d') == borders
    button(page, '古地理证据').click()
    expect(page.locator('.warring-paleogeography')).to_be_hidden()
    button(page, '全图').click()
    expect(page.locator('#warring-screen')).to_have_attribute('data-zoom', 'country')
    button(page, '政区名录').click()
    expect(page.locator('#warring-register-list li')).to_have_count(58)
    button(page, '关闭政区名录').click()
    if native:
        page.wait_for_function('window.warringTouchRegions?.length === 2')
    cdp = context.new_cdp_session(page)
    timestamp = 0
    previous = []

    def touch(kind, points=()):
        nonlocal timestamp, previous
        timestamp += 40
        if native:
            events = {'touchStart': 5 if previous else 0, 'touchMove': 2, 'touchEnd': 1}
            changed = (previous[-1][0] if kind == 'touchEnd' else points[-1][0])
            page.evaluate('args => receiveNativeMapTouch(...args)', [
                events[kind], changed, timestamp, 1840, 820,
                [[i, x * 2, y * 2] for i, x, y in (points or previous)]
            ])
        else:
            cdp.send('Input.dispatchTouchEvent', {'type': kind,
                     'touchPoints': [{'id': i, 'x': x, 'y': y} for i, x, y in points]})
        previous = points

    def svg_point(x, y):
        p = page.locator('#warring-world').evaluate(
            '(svg, [x, y]) => new DOMPoint(x, y).matrixTransform(svg.getScreenCTM()).toJSON()', [x, y])
        return p['x'], p['y']

    button(page, '政区名录').click()
    button(page, '定位考证点 · 晋阳').click()
    expect(page.locator('#warring-screen')).to_have_attribute('data-zoom', 'city')
    expect(page.locator('#warring-detail h2')).to_have_text('晋阳')
    expect(page.locator('#warring-detail')).to_contain_text('112.471106，37.743231')
    expect(page.locator('#warring-detail')).to_contain_text('实际辖境待考')
    expect(page.locator('circle.warring-selection')).to_have_attribute('visibility', 'visible')
    button(page, '疆域考证').click()
    expect(page.locator('.warring-administration-layer [data-jurisdiction]')).to_have_count(51)
    expect(page.locator('[data-jurisdiction="zhao-jinyang"]')).to_be_in_viewport()
    button(page, '关闭详情').click()
    point = svg_point(52 * 112.471106 - 5269, 2239 - 52 * 37.743231)
    touch('touchStart', [(1, *point)])
    touch('touchEnd')
    expect(page.locator('#warring-detail')).to_contain_text('《国语·晋语九》')
    button(page, '关闭详情').click()
    button(page, '疆域考证').click()
    button(page, '政区名录').click()
    button(page, '定位考证点 · 巩').click()
    expect(page.locator('#warring-detail')).to_contain_text('周 · 封地 · 开局归属有争议')
    expect(page.locator('#warring-detail')).to_contain_text('当前游戏地图位置 · 韩北部（韩）')
    button(page, '关闭详情').click()
    button(page, '全图').click()

    expect(page.locator('[data-estimated-border]')).to_have_count(4)
    button(page, '政区名录').click()
    page.locator('#warring-register-list').get_by_role('button', name='查看推定分区 · 邺', exact=True).click()
    expect(page.locator('#warring-detail h2')).to_have_text('邺')
    expect(page.locator('#warring-detail')).to_contain_text('推定游戏分区 · wei-ye')
    expect(page.locator('#warring-detail')).to_contain_text('地势与城邑推定')
    expect(page.locator('[data-cell="wei-ye"]').first).to_have_attribute('fill', '#7299c4')
    button(page, '关闭详情').click()
    point = svg_point(661.82, 358.22)
    touch('touchStart', [(1, *point)])
    touch('touchEnd')
    expect(page.locator('#warring-detail h2')).to_have_text('邺')
    button(page, '查看建制 · 邺').click()
    expect(page.locator('#warring-detail')).to_contain_text('西门豹')
    assert page.locator('path.warring-selection').get_attribute('d')
    button(page, '关闭详情').click()
    button(page, '全图').click()

    frontier_layer = page.locator('.warring-frontier-layer')
    expect(frontier_layer).to_be_hidden()
    button(page, '接界范围').click()
    expect(frontier_layer.locator('.warring-frontier-corridor')).to_have_count(7)
    expect(frontier_layer.locator('.warring-frontier-comparison')).to_have_count(1)
    button(page, '齐鲁之间 · 泰山山地').click()
    expect(page.locator('#warring-detail')).to_contain_text('前361年 · 接界候选范围 · 可信度较低')
    expect(page.locator('#warring-detail')).to_contain_text('高亮段已用于开局游戏疆界')
    expect(page.locator('#warring-detail a').first).to_have_attribute(
        'href', 'https://commons.wikimedia.org/wiki/File:战国形势图（前350年）（简）.png')
    button(page, '关闭详情').click()
    point = frontier_layer.locator('[data-frontier="qi-lu-taishan"]').evaluate("""path => {
        const point = path.getPointAtLength(path.getTotalLength() / 2).matrixTransform(path.getScreenCTM());
        return {x: point.x, y: point.y};
    }""")
    touch('touchStart', [(1, point['x'], point['y'])])
    touch('touchEnd')
    expect(page.locator('#warring-detail h2')).to_have_text('齐鲁之间 · 泰山山地')
    button(page, '返回接界范围').click()
    button(page, '秦魏河西 · 前350年对照').click()
    expect(page.locator('#warring-detail')).to_contain_text('前350年形势对照')
    expect(page.locator('#warring-detail')).not_to_contain_text('考证范围。宽度')
    assert page.locator('[data-boundary="political"]').get_attribute('d') == borders
    button(page, '接界范围').click()
    expect(frontier_layer).to_be_hidden()
    button(page, '全图').click()
    expect(page.locator('#warring-screen')).to_have_attribute('data-zoom', 'country')
    corrected = svg_point(814.50, 350.61)
    touch('touchStart', [(1, *corrected)])
    touch('touchEnd')
    expect(page.locator('#warring-detail h2')).to_have_text('曲阜')
    expect(button(page, '查看复原段 · 齐鲁之间 · 泰山山地')).to_be_visible()
    button(page, '关闭详情').click()

    for coords, expected in [((700, 204), '灵寿'), ((725, 474), '陈'), ((855, 649), '巢湖一带')]:
        point = svg_point(*coords)
        touch('touchStart', [(1, *point)])
        touch('touchEnd')
        expect(page.locator('#warring-detail h2')).to_have_text(expected)
        button(page, '关闭详情').click()

    point = svg_point(1010, 199)
    touch('touchStart', [(1, *point)])
    touch('touchEnd')
    expect(page.locator('#warring-detail')).to_be_hidden()
    point = svg_point(1010, 280)
    touch('touchStart', [(1, *point)])
    touch('touchEnd')
    expect(page.locator('#warring-detail h2')).to_have_text('半岛东部')
    expect(page.locator('#warring-detail')).to_contain_text('海岸参照前350年形势图概化')
    button(page, '关闭详情').click()

    origin = svg_point(380, 450)
    touch('touchStart', [(1, *origin)])
    touch('touchMove', [(1, origin[0] + 38, origin[1] - 25)])
    touch('touchEnd')
    page.wait_for_function("""document.getElementById('warring-world').getAttribute('transform') !==
        'translate(0 0) scale(1)'""")
    moved = svg_point(380, 450)
    assert abs(moved[0] - origin[0] - 38) < 2
    assert abs(moved[1] - origin[1] + 25) < 2
    expect(page.locator('#warring-detail')).to_be_hidden()

    button(page, '全图').click()
    page.wait_for_function("document.querySelector('#warring-world').getAttribute('transform') === 'translate(0 0) scale(1)'")
    expect(page.locator('#warring-screen')).to_have_attribute('data-zoom', 'country')
    (x, y) = svg_point(590, 440)
    touch('touchStart', [(1, x - 34, y)])
    touch('touchStart', [(1, x - 34, y), (2, x + 34, y)])
    touch('touchMove', [(1, x - 70, y), (2, x + 70, y)])
    touch('touchEnd')
    expect(page.locator('#warring-screen')).to_have_attribute('data-zoom', 'region')
    expect(page.locator('#warring-detail')).to_be_hidden()
    if native:
        # Android sends ACTION_POINTER_UP followed by ACTION_UP.
        page.evaluate('([x, y]) => receiveNativeMapTouch(1, 1, 1000, 1840, 820, [[1, x*2, y*2]])', [x-70,y])

    button(page, '全图').click()
    expect(page.locator('#warring-screen')).to_have_attribute('data-zoom', 'country')
    qin = svg_point(418.51, 432.25)
    button(page, '疆域考证').click()
    expect(page.locator('.warring-national-lines path')).to_have_count(2)
    touch('touchStart', [(1, *qin)])
    touch('touchEnd')
    expect(page.locator('#warring-detail h2')).to_have_text('渭北与栎阳')
    expect(page.locator('#warring-detail')).to_contain_text('原型开局归属 秦')
    button(page, '疆域考证').click()
    touch('touchStart', [(1, *qin)])
    touch('touchEnd')
    expect(page.locator('#warring-detail h2')).to_have_text('栎阳')
    expect(page.locator('#warring-detail summary')).to_have_text('秦魏河西与上郡')
    page.locator('#warring-detail summary').click()
    expect(page.locator('#warring-detail details')).to_have_attribute('open', '')
    expect(button(page, '定位阳华古湖')).to_be_visible()
    original_path = page.locator('path.warring-selection').get_attribute('d')
    expect(page.locator('[data-cell="r002"]').first).to_have_attribute('fill', '#b59a69')

    southern = page.locator('[data-reconstructed-boundary="song-chu-suiyang"]')
    before = southern.get_attribute('d')
    assert page.evaluate("""() => {
        localStorage.setItem('historySimV1.tang-626', '{"old":626}');
        localStorage.setItem('historySimV1.tang-639', '{"old":639}');
        return WarringMapView.apply([{type:'cede-cell', target:'r002', country:'wei'},
          {type:'cede-cell', target:'r035', country:'qi'},
          {type:'cede-cell', target:'wei-ye', country:'zhao'},
          {type:'cede-cell', target:'song-pengcheng', country:'chu'}]);
    }""")
    expect(page.locator('[data-cell="r002"]').first).to_have_attribute('fill', '#7299c4')
    expect(page.locator('[data-reconstructed-boundary="qi-lu-taishan"]')).to_have_count(0)
    expect(page.locator('[data-estimated-border="wei-ye"]')).to_have_count(0)
    expect(page.locator('[data-estimated-border]')).to_have_count(2)
    assert 0 < len(southern.get_attribute('d')) < len(before)
    expect(page.locator('[data-cell="qin-lantian"]').first).to_have_attribute('fill', '#b59a69')
    assert page.locator('path.warring-selection').get_attribute('d') == original_path
    page.reload()
    button(page, '开始游戏').click()
    button(page, '战国 · 地图开发预览').click()
    expect(page.locator('[data-cell="r002"]').first).to_have_attribute('fill', '#7299c4')
    button(page, '政区名录').click()
    expect(page.locator('#warring-register-list')).to_contain_text('《秦本纪》秦孝公元年 · 开局当年见于史料')
    button(page, '查看分区 · 上郡南部').click()
    expect(page.locator('#warring-detail h2')).to_have_text('上郡南部')
    expect(page.locator('#warring-detail')).to_contain_text('游戏地理单元')
    button(page, '政区名录').click()
    expect(page.locator('#warring-location-list li')).to_have_count(41)
    button(page, '定位雍').click()
    expect(page.locator('#warring-screen')).to_have_attribute('data-zoom', 'city')
    expect(page.locator('#warring-detail h2')).to_have_text('雍')
    expect(page.locator('#warring-detail')).to_contain_text('城邑 · r004')
    expect(page.locator('circle.warring-selection')).to_have_attribute('visibility', 'visible')
    assert not page.locator('path.warring-selection').get_attribute('d')
    p = page.locator('[data-site="yong"] circle.warring-city-target')
    center = p.bounding_box()
    painted = svg_point(315.207772, 443.317228)
    assert abs(center['x'] + center['width'] / 2 - painted[0]) < 2
    assert abs(center['y'] + center['height'] / 2 - painted[1]) < 2
    button(page, '政区名录').click()
    button(page, '定位重泉').click()
    expect(page.locator('#warring-detail h2')).to_have_text('重泉')
    expect(page.locator('#warring-detail')).to_contain_text('后世县治比对')
    expect(page.locator('#warring-detail dt').filter(has_text='政治归属').locator('xpath=following-sibling::dd[1]')).to_have_text('未定')
    expect(page.locator('.warring-land [data-cell="r002"]').first).to_have_attribute('fill', '#7299c4')
    assert page.evaluate("""() => ['tang-626','tang-639'].map(id =>
        JSON.parse(localStorage.getItem('historySimV1.' + id)).old)""") == [626, 639]
    button(page, '返回剧本').click()
    expect(page.locator('#scenario')).to_be_visible()
    expect(page.locator('#scenario-year23 option')).to_have_count(2)
    assert not errors, errors
    context.close()
    print('PASS: landscape pan, pinch, tap, live cession, saved state and Tang isolation'
          + (' (native bridge dispatch)' if native else ' (touchscreen pointer dispatch)'))


if __name__ == '__main__':
    with server() as url, sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.getenv('HISTSIM_CHROMIUM'), args=['--no-sandbox'])
        run(browser, url)
        run(browser, url, native=True)
        context = browser.new_context(viewport={"width": 920, "height": 410}, has_touch=True)
        page = context.new_page()
        page.goto(url + '/index.html')
        page.wait_for_function('navigator.serviceWorker.controller !== null')
        context.set_offline(True)
        page.reload()
        button(page, '开始游戏').click()
        button(page, '战国 · 地图开发预览').click()
        page.get_by_label('今河谷参考').check()
        page.get_by_label('今地势参考').check()
        expect(page.locator('#warring-world .warring-land [data-cell]')).to_have_count(104)
        expect(page.locator('.warring-rivers path').first).to_be_visible()
        expect(page.locator('.warring-terrain [data-elevation="1600"]')).to_be_visible()
        button(page, '古地理证据').click()
        expect(page.locator('.warring-paleogeography [data-basin="east"]')).to_be_visible()
        page.get_by_label('今洛河对照').check()
        expect(page.locator('.warring-paleogeography [data-channel="modern-luo"]')).to_be_visible()
        button(page, '古地理证据').click()
        button(page, '政区名录').click()
        button(page, '定位雍').click()
        expect(page.locator('#warring-detail h2')).to_have_text('雍')
        button(page, '接界范围').click()
        button(page, '楚与巴 · 鱼复、巫山纵谷').click()
        expect(page.locator('#warring-detail')).to_contain_text('前361年 · 接界候选范围 · 可信度较低')
        button(page, '政区名录').click()
        page.get_by_label('检索战国政区').fill('秦 蓝田 县')
        # The Pu entry mentions Lantian in the same initial establishment record.
        results = page.locator('#warring-register-list li:visible strong')
        expect(results).to_have_text(['秦 · 蒲 · 县', '秦 · 蓝田 · 县'])
        page.get_by_label('检索战国政区').fill('秦蓝田 县')
        expect(results).to_have_text(['秦 · 蓝田 · 县'])
        page.locator('#warring-register-list').get_by_role('button', name='定位考证点 · 蓝田', exact=True).click()
        expect(page.locator('#warring-detail')).to_contain_text('秦献公六年')
        expect(page.locator('#warring-detail')).to_contain_text('hvd_70749')
        button(page, '地理').click()
        expect(page.locator('.warring-ground')).to_be_visible()
        expect(page.locator('g[data-type="river"]')).to_have_count(13)
        assert page.evaluate('Warring361Landscape.relief.startsWith("data:image/webp;")')
        page.evaluate('''async () => {
          const img=new Image();
          img.src=document.querySelector('.warring-ground').getAttribute('href');
          await img.decode();
          if (img.naturalWidth !== 1792 || img.naturalHeight !== 1440) throw Error('Offline relief dimensions');
        }''')
        context.close()
        print('PASS: Warring map and reference layer reopen from the offline cache')
        browser.close()
