'use strict';

const assert = require('node:assert/strict');
const {test} = require('node:test');
const Scenarios = require('../scenarios-23.js');
const World = require('../world-23.js');

test('two histories provide different seats, dates and administrative hierarchy', () => {
  const early = World.create('tang-626');
  const late = World.create('tang-639');
  assert.equal(Scenarios.get('tang-626').date, '0626-09-04');
  assert.equal(Scenarios.get('tang-639').date, '0639-12-31');
  assert.equal(Scenarios.get('tang-626').circuits, 0);
  assert.equal(Scenarios.get('tang-639').circuits, 10);
  assert.equal(early.seats.liang.sovereign, 'liang');
  assert.equal(early.districts.xia, undefined);
  assert.equal(early.districts['ningshuo-xia'].parent, 'south-xia');
  assert.equal(late.seats.liang, undefined);
  assert.equal(late.seats.xia.sovereign, 'tang');
  assert.deepEqual(late.districts['xia-governorate'].commandedDistricts, ['xia', 'sui-north', 'yin-north']);
  assert.equal(late.districts['ningshuo-xia'].parent, 'xia');
  assert.equal(late.districts['funing-yin'].parent, 'yin-north');
  assert.equal(late.districts['kaiguang-yin'].parent, 'yin-north');
  assert.equal(late.seats.qiong, undefined);
  assert.equal(late.districts.qiongshan.parent, 'ya');
  assert.equal(late.seats.taiwan.sovereign, null);
  assert.notEqual(late.seats.taiwan.geographyId, late.seats.ya.geographyId);
  assert.ok(World.valid(early, 'tang-626'));
  assert.ok(World.valid(late, 'tang-639'));
  assert.equal(World.valid(late, 'tang-626'), false);
});

test('Lingzhou distinguishes the two Huizhou lineages and Yanzhou relocation', () => {
  const early = World.create('tang-626');
  const late = World.create('tang-639');
  assert.equal(early.districts['ming-hui'].name, '会州');
  assert.equal(early.districts['huining-hui'].name, '西会州');
  assert.equal(early.districts['mingsha-ling'].parent, 'ming-hui');
  assert.equal(early.districts['huining-county'].parent, 'huining-hui');
  assert.equal(late.districts['ming-hui'], undefined);
  assert.equal(late.districts['mingsha-ling'].parent, 'ling');
  assert.equal(late.districts['huining-hui'].name, '会州');
  assert.equal(early.districts['yan-ling'].seatAt, 'ling');
  assert.equal(early.districts['wuyuan-yan'].seatAt, 'ling');
  assert.equal(late.districts['yan-ling'].seatAt, undefined);
  assert.equal(late.districts['xingning-yan'].parent, 'yan-ling');
  assert.equal(late.districts['xia-governorate'].seatAt, 'xia');
  assert.deepEqual(late.districts['ling-governorate'].commandedDistricts, ['ling', 'yan-ling']);
  assert.equal(late.districts['yan-ling'].parent, null);
  assert.equal(late.seats['yan-ling'], undefined);
  assert.ok(early.seats.ling.geographyId && early.seats['huining-hui'].geographyId);
  assert.ok(World.valid(early, 'tang-626') && World.valid(late, 'tang-639'));

  early.districts['yan-ling'].seatAt = 'missing-seat';
  assert.equal(World.valid(early, 'tang-626'), false);
});

test('Lingzhou reforms retain alternate county assignments and keep the Huining lineage distinct', () => {
  const History = require('../history-22.js');
  const id = 'tang-626';
  const state = {date: '0630-07-01', world23: World.create(id), history22: {statuses: {}}, foreign: []};
  assert.ok(History.action(state, 'hui-establish', true));
  assert.equal(state.world23.districts['fengan-ling'].parent, 'hui-ling');
  assert.ok(state.world23.districts['ling-governorate'].commandedDistricts.includes('hui-ling'));
  state.date = '0632-09-01';
  assert.ok(History.action(state, 'huan-establish', true));
  assert.equal(state.world23.districts['mingsha-ling'].parent, 'huan-ling');
  assert.equal(state.world23.districts['ming-hui'], undefined);
  assert.equal(state.world23.districts['huining-county'].parent, 'huining-hui');
  state.date = '0634-10-01';
  assert.ok(History.action(state, 'huining-name', true));
  assert.equal(state.world23.districts['huining-hui'].name, '会州');
  state.date = '0635-09-01';
  assert.ok(History.action(state, 'huan-abolition', true));
  assert.equal(state.world23.districts['mingsha-ling'].parent, 'ling');

  state.date = '0639-08-01';
  const alternative = structuredClone(state);
  assert.ok(World.apply(alternative, {type: 'reattach-district', target: 'fengan-ling', parent: 'huining-hui'}));
  const before = alternative.world23;
  assert.equal(History.action(alternative, 'hui-abolition', true), false);
  assert.equal(alternative.world23, before);
  assert.equal(alternative.world23.districts['fengan-ling'].parent, 'huining-hui');
  assert.ok(History.action(state, 'hui-abolition', true));
  assert.equal(state.world23.districts['fengan-ling'], undefined);
  assert.equal(state.world23.districts['hui-ling'], undefined);
  assert.deepEqual(state.world23.districts['ling-governorate'].commandedDistricts, ['ling']);
});

test('Liaoxi maintains separate host seats, county hierarchy and locally governed records', () => {
  const early = World.create('tang-626');
  const late = World.create('tang-639');
  for (const world of [early, late]) {
    const {seats, districts} = world;
    assert.equal(seats['ying-liao'].sovereign, 'tang');
    assert.equal(districts['liucheng-ying'].seatAt, 'ying-liao');
    assert.equal(districts['liucheng-ying'].parent, 'ying-liao');
    assert.equal(districts['lulong-ping'].parent, 'ping-liao');
    assert.equal(districts['yan-liaoxi'].seatAt, 'you');
    assert.equal(districts['liaoxi-yan'].parent, 'yan-liaoxi');
    assert.equal(districts['liaoxi-yan'].administrator, null);
    assert.ok(districts['you-governorate'].commandedDistricts.includes('yan-liaoxi'));
    assert.notEqual(districts['yan-liaoxi'].name, districts['gui-you'].name);
    assert.equal(seats['yan-liaoxi'], undefined);
    assert.equal(seats['liao-ying'], undefined);
    assert.equal(districts['liao-ying'].administrator, null);
    assert.ok(World.valid(world, world.scenarioId));
  }
  assert.equal(early.districts['liao-ying'].name, '辽州');
  assert.equal(early.districts['liao-ying'].seatAt, 'ying-liao');
  assert.equal(early.districts['huaiyuan-yan'].parent, 'yan-liaoxi');
  assert.equal(late.districts['yan-liaoxi-governorate'], undefined);
  assert.equal(late.districts['huaiyuan-yan'], undefined);
  assert.equal(late.districts['liao-ying'].name, '威州');
  assert.equal(late.districts['liao-ying'].seatAt, undefined);
  assert.deepEqual(late.districts['ying-governorate'].commandedDistricts,
    ['ying-liao', 'chang-liao', 'shi-liao', 'shun-liao', 'chong-ying', 'xian-ying']);
  assert.equal(late.districts['chang-liao'].localCommunity, '契丹松漠部');
  assert.equal(late.districts['chang-liao'].administrator, null);
  assert.equal(late.seats['chang-liao'], undefined);
});

test('Liaoxi decisions honor host control, alternate local administration and atomic changes', () => {
  const History = require('../history-22.js');
  const id = 'tang-626';
  const state = {date: '0627-10-01', world23: World.create(id), history22: {statuses: {}}, foreign: []};
  const record = id => History.records.find(row => row.id === id);
  const district = id => state.world23.districts[id];
  const rival = structuredClone(state);
  assert.ok(World.apply(rival, {type: 'appoint-administration', target: 'huaiyuan-yan', nation: 'tang'}));
  assert.equal(History.evaluate(rival, record('yan-liaoxi-abolition')), '本局分歧');
  const unchanged = rival.world23;
  assert.equal(History.action(rival, 'yan-liaoxi-abolition', true), false);
  assert.equal(rival.world23, unchanged);
  assert.ok(rival.world23.districts['yan-liaoxi-governorate']);

  assert.equal(History.evaluate(state, record('yan-liaoxi-abolition')), '按期呈报');
  assert.ok(History.action(state, 'yan-liaoxi-abolition', false));
  assert.ok(district('huaiyuan-yan'));
  assert.equal(History.evaluate(state, record('yan-liaoxi-abolition')), null);

  state.date = '0627-12-01';
  const blocked = structuredClone(state);
  assert.ok(World.apply(blocked, {type: 'occupation', target: 'ying-liao', nation: 'goguryeo'}));
  assert.equal(History.evaluate(blocked, record('liao-ying-reform')), '本局分歧');
  assert.equal(History.action(blocked, 'liao-ying-reform', true), false);
  assert.equal(blocked.world23.districts['liao-ying'].name, '辽州');
  assert.ok(History.action(state, 'liao-ying-reform', true));
  assert.equal(district('liao-ying').name, '威州');
  assert.equal(district('liao-ying').seatAt, undefined);
  assert.ok(district('you-governorate').commandedDistricts.includes('liao-ying'));
  assert.deepEqual(district('ying-governorate').commandedDistricts, ['ying-liao']);

  for (const [date, key] of [['0628-07-01', 'chang-liao'], ['0629-07-01', 'shi-liao'], ['0632-07-01', 'shun-liao']]) {
    state.date = date;
    const decision = key + '-command';
    assert.equal(History.evaluate(state, record(decision)), '按期呈报');
    assert.ok(History.action(state, decision, true));
    assert.equal(district(key).administrator, null);
    assert.ok(district('ying-governorate').commandedDistricts.includes(key));
    assert.equal(state.world23.seats[key], undefined);
  }
  assert.ok(World.valid(state.world23, id));
});

test('the 639 catalog introduces earlier names, ten-circuit links and separate governorate supervision', () => {
  const early = World.create('tang-626');
  const late = World.create('tang-639');
  const {districts, seats} = late;
  assert.equal(Scenarios.versionFor('tang-626'), 'tang-sources-2026-12-03.8');
  assert.ok(Scenarios.valid({scenario: {id: 'tang-639', dataVersion: 'tang-sources-2026-12-03.8'}, date: '0640-01-01'}));
  assert.equal(Scenarios.valid({scenario: {id: 'tang-626', dataVersion: Scenarios.versionFor('tang-639')},
    date: '0640-01-01'}), false);
  assert.equal(Object.keys(early.districts).length, 253);
  assert.equal(Object.keys(early.seats).length, 40);
  assert.equal(early.districts['yi-shu'], undefined);
  assert.equal(early.districts['liang-han'], undefined);
  assert.equal(early.seats['qiong-shu'], undefined);
  assert.equal(new Set(Object.values(districts).map(row => row.area).filter(Boolean)).size, 10);
  assert.equal(districts['shi-shu'].name, '始州');
  assert.equal(districts['long-lang'].name, '隆州');
  assert.equal(districts['yizheng-qiong-shu'].seatAt, 'qiong-shu');
  assert.equal(districts['linqiong-qiong-shu'].seatAt, undefined);
  assert.equal(districts['song-min'].area, '陇右道');
  assert.equal(districts['mao-shu'].area, '剑南道');
  assert.equal(districts['mao-shu-office'].parent, 'yi-shu-office');
  assert.equal(districts['wenshan-mao-shu'].parent, 'mao-shu');
  assert.ok(districts['mao-shu-office'].commandedDistricts.includes('wei-mao'));
  assert.equal(districts['wei-mao'].administrator, null);
  assert.equal(districts['dinglian-wei-mao'].administrator, null);
  assert.equal(seats['wei-mao'], undefined);
  assert.equal(districts['liang-han'].area, '山南道');
  assert.ok(districts['liang-han-office'].commandedDistricts.includes('bi-han'));
  assert.equal(districts['sanquan-li-han'].parent, 'li-han');
  assert.equal(districts['baocheng-liang-han'].parent, 'liang-han');
  assert.equal(districts['nanzheng-liang-han'].seatAt, 'liang-han');
  assert.ok(districts['jing-han-office'].commandedDistricts.includes('yue-chu'));
  assert.equal(districts['yue-chu'].area, '江南道');
  assert.equal(districts['kui-ba-office'], undefined);
  assert.equal(Scenarios.seatForFrontier('阆州', 'tang-639'), 'long-lang');
  assert.equal(Scenarios.seatForFrontier('阆州', 'tang-626'), undefined);
  assert.notEqual(seats['qiong-shu'].lon, 103.47);
  assert.ok(World.valid(late, 'tang-639'));
});

test('639 gazetteer points extend independent civil records and preserve the frozen opening catalog', () => {
  const prior = World.create('tang-639', false);
  const current = World.create('tang-639');
  assert.deepEqual(current.districts, prior.districts);
  assert.equal(World.create('tang-626').seats.haozhi, undefined);
  const supplemental = Object.entries(current.seats).filter(([, seat]) => seat.gazetteerRef);
  assert.ok(supplemental.length > 100);
  const coordinates = supplemental.map(([, seat]) => [seat.lon, seat.lat].join(','));
  assert.equal(new Set(coordinates).size, coordinates.length);
  assert.ok(supplemental.every(([key, seat]) =>
    seat.jurisdiction === key && seat.parent === prior.districts[key].parent &&
    !prior.districts[key].localCommunity && seat.geographyId));
  assert.equal(current.seats.haozhi.gazetteerRef, 'hvd_70265');
  assert.equal(current.districts.haozhi.source, 'qianzhou');
  assert.equal(current.seats.haozhi.confidence, '地名库约定位');
  assert.ok(World.valid(current, 'tang-639'));
  assert.ok(Scenarios.valid({scenario: {id: 'tang-639', dataVersion: 'tang-sources-2026-12-03.9'}, date: '0640-01-01'}));
  assert.ok(Scenarios.valid({scenario: {id: 'tang-639', dataVersion: 'tang-sources-2026-12-03.10'}, date: '0640-01-01'}));
  assert.equal(Scenarios.valid({scenario: {id: 'tang-626', dataVersion: 'tang-sources-2026-12-03.9'}, date: '0640-01-01'}), false);
});

test('the 639 Lingnan changes preserve dated civil names and independent military control', () => {
  const world = World.create('tang-639');
  const {districts, seats} = world;
  assert.equal(districts['baoan-guang-ling'].parent, 'guang-ling');
  assert.equal(districts['hainan-rongqiong'].parent, 'ya');
  assert.equal(districts['yijun-yi-guan'].parent, 'yi-guan');
  assert.equal(districts['huaihua-dai'].parent, 'dai-bing');
  assert.equal(districts['huoshan-shou'].parent, 'shou-huai');
  assert.equal(districts['xinhui-gang-ling'].parent, 'gang-ling');
  assert.ok(districts['guang-ling-office'].commandedDistricts.includes('lei-ling'));
  assert.ok(districts['guang-ling-office'].commandedDistricts.includes('dan'));
  assert.equal(districts['nanhai-guang-ling'].seatAt, 'guang-ling');
  assert.equal(districts['bolin-duan-ling'], undefined);
  assert.equal(districts['rong-ling-office'], undefined);
  assert.equal(Scenarios.seatForPlace(10, 'tang-626'), undefined);
  assert.equal(World.create('tang-626').districts['guang-ling'], undefined);

  const state = {scenario: {id: 'tang-639'}, date: '0640-01-01', world23: world, foreign: [{name: '百济'}]};
  assert.equal(seats['guang-ling'].military, 'tang');
  assert.ok(World.recordBattleControl(state, 10, 0));
  assert.equal(state.world23.seats['guang-ling'].military, 'baekje');
  assert.equal(state.world23.seats['guang-ling'].sovereign, 'tang');
  assert.equal(state.world23.districts['nanhai-guang-ling'].administrator, 'tang');
  assert.ok(World.recordBattleControl(state, 10, null));
  assert.equal(state.world23.seats['guang-ling'].military, 'tang');
});

test('639 Asian historical sites remain distinct from the current capitals', () => {
  const world = World.create('tang-639');
  assert.equal(world.seats.mireuksa.sovereign, 'baekje');
  assert.equal(world.nations.baekje.capital, 'baekje');
  assert.equal(world.seats.ctesiphon.sovereign, 'caliphate');
  assert.equal(world.nations.caliphate.capital, 'medina');
  assert.equal(world.seats.ctesiphon.locationSource, 'ctesiphonLocation');
  assert.ok(world.seats.ctesiphon.geographyId);
  assert.ok(world.seats.mireuksa.geographyId);
  assert.equal(world.seats.medina.sovereign, 'caliphate');
  assert.equal(world.seats['my-son'].sovereign, 'champa');
  assert.equal(world.nations.champa.capital, null);
  assert.equal(world.seats['kibi-ike'].sovereign, 'yamato');
  assert.equal(world.seats['kibi-ike'].confidence, '遗址存在 · 古名推定');
  assert.equal(world.nations.yamato.capital, null);
  assert.ok(['medina', 'my-son', 'kibi-ike'].every(key => world.seats[key].geographyId));
  assert.ok(Scenarios.valid({scenario: {id: 'tang-639', dataVersion: 'tang-sources-2026-12-04.14'}, date: '0640-01-01'}));
  assert.equal(World.create('tang-626').seats.ctesiphon, undefined);
  assert.ok(Scenarios.get('tang-639').archives.some(row => row[1] === '泰西封陷落'));

  const state = {scenario: {id: 'tang-639'}, date: '0640-01-01', world23: world};
  assert.ok(World.apply(state, {type: 'occupation', target: 'mireuksa', nation: 'silla'}));
  assert.equal(state.world23.seats.mireuksa.sovereign, 'baekje');
  assert.equal(state.world23.seats.mireuksa.military, 'silla');
  assert.equal(state.world23.nations.baekje.capital, 'baekje');
  assert.equal(state.world23.seats.baekje.military, 'baekje');
});

test('639 Jiaozhou and the southern frontier distinguish resident and host administrations', () => {
  const world = World.create('tang-639');
  assert.equal(world.districts['jiao-ling-office'].name, '交州都督府');
  assert.equal(world.districts['songping-jiao-ling'].seatAt, 'jiao-ling');
  assert.equal(world.seats['jiao-ling'].locationSource, 'jiaozhouSite');
  assert.equal(world.districts['lin-ling-south'].administrator, null);
  assert.equal(world.seats['lin-ling-south'], undefined);
  assert.ok(world.districts['huan-ling-office'].commandedDistricts.includes('lin-ling-south'));
  assert.equal(World.create('tang-626').seats['jiao-ling'], undefined);
  assert.ok(Scenarios.valid({scenario: {id: 'tang-639', dataVersion: 'tang-sources-2026-12-04.11'}, date: '0640-01-01'}));
});

test('the Yan prefecture reform follows approval and current control without removing its geographic seat', () => {
  const History = require('../history-22.js');
  const id = 'tang-639';
  const reform = History.records.find(row => row.id === 'yan-ling-integrate');
  const state = {date: reform.date, world23: World.create(id), history22: {statuses: {}}, foreign: []};
  const oldSeat = state.world23.seats['yan-ling-south'];
  const occupied = structuredClone(state);
  assert.ok(World.apply(occupied, {type: 'occupation', target: 'yan-ling-south', nation: 'baekje'}));
  assert.equal(History.evaluate(occupied, reform), '本局分歧');
  assert.equal(History.action(occupied, reform.id, true), false);
  assert.ok(occupied.world23.districts['yan-ling-south']);
  const rejected = structuredClone(state);
  assert.ok(History.action(rejected, reform.id, false));
  assert.ok(rejected.world23.districts['yan-ling-south']);
  assert.equal(History.evaluate(state, reform), '按期呈报');
  assert.ok(History.action(state, reform.id, true));
  const {districts, seats} = state.world23;
  assert.equal(districts['yan-ling-south'], undefined);
  assert.equal(districts['anren-yan-ling-south'], undefined);
  assert.equal(districts['xianhuan-huan-ling'].parent, 'huan-ling');
  assert.ok(!districts['huan-ling-office'].commandedDistricts.includes('yan-ling-south'));
  assert.deepEqual(seats['yan-ling-south'], {...oldSeat, jurisdiction: 'huan-ling'});
  assert.ok(World.valid(state.world23, id));
});

test('the 639 Henan register records early names and keeps the later coastal prefecture out of the opening', () => {
  const world = World.create('tang-639');
  const {districts, seats} = world;
  assert.deepEqual(districts['xu-xuchang-office'].commandedDistricts,
    ['xu-xuchang', 'tang-biyang', 'chen-henan', 'yin-henan']);
  assert.equal(districts['tang-biyang'].area, '河南道');
  assert.equal(districts['xianggang-tang-biyang'], undefined);
  assert.deepEqual(districts['qi-henan-office'].commandedDistricts,
    ['qi-henan', 'qing-henan', 'zi-henan', 'lai-henan', 'mi-henan']);
  assert.equal(districts['zhongmu-bian-henan'].parent, 'bian-henan');
  assert.equal(districts['kaifeng-bian-henan'], undefined);
  assert.equal(districts['wendeng-lai-henan'].parent, 'lai-henan');
  assert.equal(seats['wendeng-lai-henan'].gazetteerRef, 'hvd_85428');
  assert.ok(seats['wendeng-lai-henan'].geographyId);
  assert.equal(districts['yan-henan-office'], undefined);
  assert.equal(Scenarios.seatForPlace(5, 'tang-639'), 'qi-henan');
  assert.equal(Scenarios.seatForPlace(5, 'tang-626'), undefined);
  assert.equal(World.create('tang-626').districts['wendeng-lai-henan'], undefined);
  assert.ok(World.valid(world, 'tang-639'));
});

test('the 639 Hebei register retains distinct military supervision and county affiliation', () => {
  const world = World.create('tang-639');
  const {districts, seats} = world;
  assert.deepEqual(districts['xiang-hebei-office'].commandedDistricts,
    ['xiang-hebei', 'wei-jiujun', 'li-liyang', 'wei-ji', 'ming-hebei', 'xing-hebei', 'bei-hebei']);
  assert.equal(districts['neihuang-li-liyang'].parent, 'li-liyang');
  assert.equal(districts['chanshui-li-liyang'].parent, 'li-liyang');
  assert.equal(districts['husu-guan-hebei'].parent, 'guan-hebei');
  assert.equal(districts['anping-shen-hebei'].parent, 'shen-hebei');
  assert.equal(districts['bairen-xing-hebei'].name, '柏仁县');
  assert.equal(seats['xing-hebei'].jurisdiction, 'xing-hebei');
  assert.equal(Scenarios.seatForPlace(17, 'tang-626'), undefined);
  assert.ok(Scenarios.valid({scenario: {id: 'tang-639', dataVersion: 'tang-sources-2026-12-04.13'}, date: '0640-01-01'}));
  assert.ok(World.valid(world, 'tang-639'));
});

test('the 639 Hedong register distinguishes adjoining prefectures and dated county affiliations', () => {
  const {districts, seats} = World.create('tang-639');
  assert.equal(districts['xihe-jin-pingyang'].parent, 'jin-pingyang');
  assert.equal(districts['lingshi-luu-hedong'].parent, 'luu-hedong');
  assert.equal(districts['xicheng-fen-bing'].parent, 'fen-bing');
  assert.equal(districts['xichuan-xi-hedong'].parent, 'xi-hedong');
  assert.equal(districts['xiang-han-hedong'].parent, 'han-hedong');
  assert.equal(districts['tongdi-han-hedong'].parent, 'han-hedong');
  assert.equal(districts['huoze-ze-hedong'].name, '濩泽县');
  assert.equal(districts['yanmen-dai'].seatAt, 'dai-bing');
  assert.equal(districts['dai-bing'].area, '河东道');
  assert.ok(seats['dai-bing'].geographyId);
  assert.deepEqual(districts['dai-bing-office'].commandedDistricts,
    ['dai-bing', 'xin-hedong', 'yu-hedong', 'shuo-hedong', 'ling']);
  assert.equal(Scenarios.seatForFrontier('潞州', 'tang-639'), 'lu-hedong');
  assert.ok(Scenarios.valid({scenario: {id: 'tang-639', dataVersion: 'tang-sources-2026-12-04.16'}, date: '0640-01-01'}));
});

test('the 639 Jiangnan register records dated county names and separate Hong and Tan commands', () => {
  const world = World.create('tang-639');
  const {districts, seats} = world;
  assert.equal(districts['shifeng-tai-linhai'].name, '始丰县');
  assert.equal(districts['longqiu-wu-jinhua'].parent, 'wu-jinhua');
  assert.equal(districts['yongjia-kuo-kuocang'].area, '江南道');
  assert.equal(districts['yiyang-rao-poyang'].name, '弋阳县');
  assert.equal(districts['leping-rao-poyang'], undefined);
  assert.equal(districts['hengshan-tan-changsha'].parent, 'tan-changsha');
  assert.equal(districts['xiangtan-heng-linzheng'].parent, 'heng-linzheng');
  assert.equal(districts['linzheng-heng-linzheng'].seatAt, 'heng-linzheng');
  assert.equal(districts['yuzhang-hong'].seatAt, 'hong');
  assert.equal(districts['hong-governorate'].commandedDistricts.length, 8);
  assert.equal(districts['tan-changsha-office'].commandedDistricts.length, 7);
  assert.ok(districts['tan-changsha-office'].commandedDistricts.includes('lian-guiyang'));
  assert.ok(seats['shifeng-tai-linhai'].geographyId);
  assert.ok(seats['mu-zhishan'].geographyId);
  assert.equal(Scenarios.seatForPlace(26, 'tang-639'), 'heng-linzheng');
  assert.ok(Scenarios.valid({scenario: {id: 'tang-639', dataVersion: 'tang-sources-2026-12-04.17'}, date: '0640-01-01'}));
  assert.ok(World.valid(world, 'tang-639'));
});

test('the 639 Qian and Huai register separates local governance, civil jurisdiction and same-named places', () => {
  const world = World.create('tang-639');
  const {districts, seats} = world;
  assert.equal(districts['suiyang-yi-suiyang'].parent, 'yi-suiyang');
  assert.equal(districts['suiyang-past-lao-yiquan'].name, '绥养县');
  assert.equal(districts['lao-yiquan'].administrator, null);
  assert.equal(districts['yiquan-lao-yiquan'].administrator, null);
  assert.equal(districts['qian-pengshui-office'].seatAt, 'qian-pengshui');
  assert.ok(districts['qian-pengshui-office'].commandedDistricts.includes('lao-yiquan'));
  assert.equal(districts['gongshui-bo-gongshui'].seatAt, 'bo-gongshui');
  assert.equal(districts['santing-chen-yuanling'].parent, 'chen-yuanling');
  assert.equal(districts['an-anlu-office'], undefined);
  assert.equal(districts['mian-hanyang'].area, '淮南道');
  assert.equal(districts['lanxi-qi-qichun'].name, '兰溪县');
  assert.equal(districts['quan-min'].area, '岭南道');
  assert.equal(districts['longxi-quan-min'].parent, 'quan-min');
  assert.ok(seats['longxi-quan-min'].gazetteerRef);
  assert.equal(districts['changxi-quan-min'], undefined);
  assert.equal(Scenarios.seatForFrontier('黄州', 'tang-639'), 'huang-huanggang');
  assert.equal(Scenarios.seatForFrontier('泉州', 'tang-639'), 'quan-min');
  assert.ok(Scenarios.valid({scenario: {id: 'tang-639', dataVersion: 'tang-sources-2026-12-04.18'}, date: '0640-01-01'}));
  assert.ok(World.valid(world, 'tang-639'));
});

test('the 639 Guannei register preserves early county names and border governance', () => {
  const world = World.create('tang-639');
  const {districts, seats} = world;
  assert.equal(districts['xiagui-tong-fengyi'].area, '关内道');
  assert.equal(districts['xinfeng-yong'].parent, 'yong');
  assert.equal(districts['huayin-hua-zheng'].parent, 'hua-zheng');
  assert.equal(districts['yong-qi-yong'].seatAt, 'qi-yong');
  assert.equal(districts['bin-xinping'].name, '豳州');
  assert.equal(districts['guiyi-ning-dingan'].name, '归义县');
  assert.equal(districts['yuan-pinggao-local'].administrator, null);
  assert.equal(districts['fu-luojiao-office'].seatAt, 'fu-luojiao');
  assert.deepEqual(districts['yuan-pinggao-office'].commandedDistricts,
    ['yuan-pinggao', 'qing-honghua', 'huining-hui', 'yin-north']);
  assert.equal(districts['anmin-yan-fushi'].parent, 'yan-fushi');
  assert.equal(districts['menshan-dan-yichuan'].parent, 'dan-yichuan');
  assert.equal(districts['hebin-sheng-yulin'].parent, 'sheng-yulin');
  assert.ok(seats['long-qianyuan'].geographyId);
  assert.equal(Scenarios.seatForPlace(12, 'tang-639'), 'long-qianyuan');
  assert.ok(Scenarios.valid({scenario: {id: 'tang-639', dataVersion: 'tang-sources-2026-12-04.19'}, date: '0640-01-01'}));
  assert.ok(World.valid(world, 'tang-639'));
});

test('the 639 Longyou and Shannan register distinguishes early names, county transfers and seats', () => {
  const world = World.create('tang-639');
  const {districts, seats} = world;
  assert.equal(districts['meixiang-tao-lintan'].parent, 'tao-lintan');
  assert.equal(districts['jicheng-min-yile'].name, '基城县');
  assert.equal(districts['michuan-he'].parent, 'he-long');
  assert.equal(seats['anxiang-he'].gazetteerRef, 'hvd_70128');
  assert.equal(seats['anxiang-he'].parent, 'he-long');
  assert.ok(districts['die-hechuan-office'].commandedDistricts.includes('min-yile'));
  assert.ok(districts['lan-governorate'].commandedDistricts.includes('liang-hex'));
  assert.equal(districts['shan-long-office'].seatAt, 'shan-long');
  assert.equal(seats['fang-changfen'], undefined);
  assert.equal(districts['fuyang-ji-han'].parent, 'ji-han');
  assert.ok(seats['ji-han'].geographyId);
  assert.equal(districts['fuyang-ji-nanjiang'], undefined);
  assert.deepEqual(districts['liang-han-office'].commandedDistricts, ['liang-han', 'yang-han', 'ji-han', 'bi-han']);
  assert.equal(districts['wuning-wan-nanpu'].parent, 'wan-nanpu');
  assert.equal(districts['qingshui-zhong-linjiang'].name, '清水县');
  assert.equal(districts['longhua-fu-fuling'].name, '隆化县');
  assert.ok(seats['shang-shangluo'].geographyId);
  assert.equal(Scenarios.seatForFrontier('商州', 'tang-639'), 'shang-shangluo');
  assert.ok(Scenarios.valid({scenario: {id: 'tang-639', dataVersion: 'tang-sources-2026-12-04.20'}, date: '0640-01-01'}));
  assert.ok(World.valid(world, 'tang-639'));
});

test('the 639 Lingnan interior register keeps dated affiliations while Guilin receives military outcomes', () => {
  const world = World.create('tang-639');
  const {districts, seats} = world;
  assert.equal(districts['lingui-gui-ling'].name, '临桂县');
  assert.equal(districts['chongren-gui-ling'].parent, 'gui-ling');
  assert.equal(districts['changfeng-xiang-wuhua'].parent, 'xiang-wuhua');
  assert.equal(districts['ruhe-qin-qinjiang'].parent, 'qin-qinjiang');
  assert.equal(districts['yong-xuanhua-office'].parent, 'gui-ling-office');
  assert.equal(Scenarios.seatForFrontier('南晋州', 'tang-639'), 'yong-xuanhua');
  assert.ok(seats['gui-ling'].geographyId);
  const state = {world23: world, scenario: {id: 'tang-639'}, date: '0640-01-01', foreign: [{name: '高昌'}]};
  assert.equal(World.recordBattleControl(state, 11, 0), true);
  assert.equal(state.world23.seats['gui-ling'].military, 'gao');
  assert.equal(state.world23.seats['gui-ling'].sovereign, 'tang');
  assert.equal(state.world23.districts['gui-ling'].administrator, 'tang');
  assert.equal(World.recordBattleControl(state, 11, null), true);
  assert.equal(state.world23.seats['gui-ling'].military, 'tang');
  assert.ok(Scenarios.valid({scenario: {id: 'tang-639', dataVersion: 'tang-sources-2026-12-04.21'}, date: '0640-01-01'}));
  assert.ok(World.valid(state.world23, 'tang-639'));
});

test('the 639 Lingnan frontier register distinguishes county transfers and pre-Enzhou capitals', () => {
  const world = World.create('tang-639');
  const {districts, seats} = world;
  assert.equal(districts['wulin-gong-wulin'].parent, 'gong-wulin');
  assert.equal(districts['huanghua-gong-wulin'].parent, 'gong-wulin');
  assert.equal(districts['xiping-gao-xiping'].seatAt, 'gao-xiping');
  assert.equal(districts['yongning-yao-nanjian'].parent, 'yao-nanjian');
  assert.equal(districts['yongping-teng-yongping'].parent, 'teng-yongping');
  assert.ok(districts['gao-xiping-office'].commandedDistricts.includes('bian-shilong'));
  assert.equal(districts['gong-wulin-office'].parent, 'gui-ling-office');
  assert.ok(districts['gong-wulin-office'].commandedDistricts.includes('yan-anji'));
  assert.ok(seats['gao-xiping'].geographyId);
  assert.ok(Scenarios.valid({scenario: {id: 'tang-639', dataVersion: 'tang-sources-2026-12-04.22'}, date: '0640-01-01'}));
  assert.ok(Scenarios.valid({scenario: {id: 'tang-639', dataVersion: 'tang-sources-2026-12-04.23'}, date: '0640-01-01'}));
  assert.ok(World.valid(world, 'tang-639'));
});

test('the 639 Central Plains register keeps historical seats and late reforms distinct', () => {
  const world = World.create('tang-639');
  const {districts, seats} = world;
  assert.equal(districts['xiao-shan-shanxian'].name, '崤县');
  assert.equal(districts['guo-hongnong'].area, '河南道');
  assert.equal(districts['changqing-ji-lu'].parent, 'ji-lu');
  assert.equal(districts['juye-dai-shanfu'].parent, 'dai-shanfu');
  assert.equal(districts['jingxing-jing-jingxing'].parent, 'jing-jingxing');
  assert.equal(districts['xie-yu-anyi'].parent, 'yu-anyi');
  assert.equal(districts['yuxiang-pu'].parent, 'pu');
  assert.equal(districts['jiachuan-jing-diping'].parent, 'jing-diping');
  assert.equal(districts['xincheng-deng-rang'].name, '新城县');
  assert.equal(Scenarios.seatForPlace(18, 'tang-639'), 'hua-baima');
  assert.equal(Scenarios.seatForFrontier('恒州', 'tang-639'), 'heng-zhending');
  assert.ok(seats['heng-zhending'].geographyId);
  assert.ok(Scenarios.valid({scenario: {id: 'tang-639', dataVersion: 'tang-sources-2026-12-04.24'}, date: '0640-01-01'}));
  assert.ok(World.valid(world, 'tang-639'));
});

test('the 639 southern circuit register separates frontier counties and early Shannan seats', () => {
  const world = World.create('tang-639');
  const {districts, seats} = world;
  assert.equal(districts['qiao-bo-qiao'].parent, 'bo-qiao');
  assert.equal(districts['zaoyang-sui-suixian'].parent, 'sui-suixian');
  assert.equal(districts['changshou-wen-jingshan'].parent, 'wen-jingshan');
  assert.equal(districts['mianyang-fu-mianyang'].seatAt, 'fu-mianyang');
  assert.equal(districts['hanyang-mian-hanyang'].parent, 'mian-hanyang');
  assert.equal(districts['chaoyang-chao-haiyang'].parent, 'chao-haiyang');
  assert.equal(districts['funan-long-wuqin'].name, '扶南县');
  assert.equal(districts['zhengping-huan-zhengping'].seatAt, 'huan-zhengping');
  assert.equal(districts['leyu-gu-leyu'].name, '乐预县');
  assert.ok(seats['rang-rangjiang'].geographyId);
  assert.ok(Scenarios.valid({scenario: {id: 'tang-639', dataVersion: 'tang-sources-2026-12-04.25'}, date: '0640-01-01'}));
  assert.ok(World.valid(world, 'tang-639'));
});

test('the 639 affiliated register keeps military supervision separate from resident civil authority', () => {
  const world = World.create('tang-639');
  const {districts, seats} = world;
  assert.equal(districts['yucheng-gui-song'].parent, 'gui-song');
  assert.equal(districts['gui-song'].administrator, null);
  assert.equal(districts['gui-song-office'].administrator, 'tang');
  assert.deepEqual(districts['gui-song-office'].commandedDistricts, ['gui-song']);
  assert.ok(districts['song-min-office'].commandedDistricts.includes('peng-song'));
  assert.equal(districts['xian-ying'].administrator, null);
  assert.equal(districts['changli-chong-ying'].parent, 'chong-ying');
  assert.equal(districts['wei-lang-rong'].parent, 'lang-rong');
  assert.equal(districts['kun-rong'].administrator, null);
  assert.ok(districts['rong-bodao-office'].commandedDistricts.includes('lang-rong'));
  assert.deepEqual(districts['yao-rong-office'].commandedDistricts, ['yao-rong']);
  assert.equal(districts['suogong-chun-tao'].parent, 'chun-tao');
  assert.ok(!districts['song-min-office'].commandedDistricts.includes('chun-tao'));
  assert.equal(districts['bincong-xian-ying'], undefined);
  assert.equal(seats['chong-ying'], undefined);
  assert.ok(Scenarios.valid({scenario: {id: 'tang-639', dataVersion: 'tang-sources-2026-12-04.26'}, date: '0640-01-01'}));
  assert.ok(Scenarios.valid({scenario: {id: 'tang-639', dataVersion: 'tang-sources-2026-12-04.29'}, date: '0640-01-01'}));
  assert.ok(World.valid(world, 'tang-639'));
});

test('the 639 prefectural seats retain circuit membership and open from existing map markers', () => {
  const world = World.create('tang-639');
  const {districts, seats} = world;
  assert.equal(districts['she-south'].area, '江南道');
  assert.equal(districts['she-she'].seatAt, 'she-south');
  assert.equal(districts['lulong-ping'].seatAt, 'ping-liao');
  assert.equal(districts['ping-liao'].area, '河北道');
  assert.equal(districts['sui-north'].area, '关内道');
  assert.equal(districts['lang-chu'].area, '江南道');
  assert.equal(districts['fuchang-gu-luo'].parent, 'gu-luo');
  assert.ok(seats['cang-hebei'].geographyId);
  assert.equal(seats['cang-hebei'].lon, 117.02410);
  assert.ok(seats['pu-henan'].geographyId);
  assert.equal(districts['jingxing-jing-jingxing'].seatAt, 'jing-jingxing');
  assert.equal(districts['changyang-xia-han'].parent, 'xia-han');
  assert.equal(seats['xia-han'].locationSource, 'tgaz639');
  assert.equal(seats['long-wuqin'].jurisdiction, 'long-wuqin');
  assert.ok(seats['rong-ling'].geographyId);
  assert.equal(Scenarios.seatForFrontier('容州', 'tang-639'), 'rong-ling');
  assert.ok(Scenarios.valid({scenario: {id: 'tang-639', dataVersion: 'tang-sources-2026-12-04.27'}, date: '0640-01-01'}));
  assert.ok(Scenarios.valid({scenario: {id: 'tang-639', dataVersion: 'tang-sources-2026-12-04.28'}, date: '0640-01-01'}));
  assert.ok(World.valid(world, 'tang-639'));
});

test('Shenzhou reform transfers its five counties only if each original affiliation remains in force', () => {
  const History = require('../history-22.js');
  const reform = History.records.find(row => row.id === 'shen-hebei-division');
  const state = {date: reform.date, world23: World.create('tang-639'), history22: {statuses: {}}, foreign: []};
  assert.equal(History.evaluate(state, reform), '按期呈报');
  const alternative = structuredClone(state);
  assert.ok(World.apply(alternative, {type: 'reattach-district', target: 'raoyang-shen-hebei', parent: 'ding-hebei'}));
  assert.equal(History.action(alternative, reform.id, true), false);
  assert.equal(alternative.world23.districts['xiabo-shen-hebei'].parent, 'shen-hebei');
  const newDistrict = structuredClone(state);
  assert.ok(World.apply(newDistrict, {type: 'reattach-district', target: 'wuyi-ji-xindu', parent: 'shen-hebei'}));
  assert.equal(History.action(newDistrict, reform.id, true), false);
  assert.equal(newDistrict.world23.districts['wuyi-ji-xindu'].parent, 'shen-hebei');
  assert.ok(History.action(state, reform.id, true));
  const {districts, seats} = state.world23;
  assert.equal(districts['shen-hebei'], undefined);
  assert.equal(seats['shen-hebei'].jurisdiction, 'ying-hebei');
  assert.equal(districts['raoyang-shen-hebei'].parent, 'ying-hebei');
  assert.equal(districts['anping-shen-hebei'].parent, 'ding-hebei');
  for (const slug of ['lucheng', 'xiabo', 'wuqiang']) assert.equal(districts[slug + '-shen-hebei'].parent, 'ji-xindu');
  assert.ok(World.valid(state.world23, 'tang-639'));
});

test('a shared edge establishes adjacency while a common corner does not', () => {
  const {neighbors} = World.topology([
    ['left', [[[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]]]],
    ['right', [[[1, 0], [2, 0], [2, 1], [1, 1], [1, 0]]]],
    ['corner', [[[2, 1], [3, 1], [3, 2], [2, 2], [2, 1]]]]
  ]);
  assert.deepEqual([...neighbors.left], ['right']);
  assert.deepEqual([...neighbors.right], ['left']);
  assert.equal(neighbors.corner.size, 0);
  assert.throws(() => World.topology([
    ['left', [[[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]]]],
    ['overlap', [[[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]]]]
  ]), /重叠/);
});

test('coast reference is offline WGS84 with separate mainland, Hainan and Taiwan land', () => {
  const geography = World.geography;
  assert.equal(geography.crs, 'EPSG:4326');
  assert.equal(geography.land.length, 544);
  assert.equal(geography.lakes.length, 157);
  assert.equal(geography.rivers.length, 359);
  const locations = [World.landAt(108.94, 34.26), World.landAt(110.02, 19.77), World.landAt(120.99, 23.73)];
  assert.ok(locations.every(Boolean));
  assert.equal(new Set(locations).size, 3);
  assert.equal(World.landAt(147.5, 25), null);
  assert.equal(Object.keys(World.topology(geography.land).neighbors).length, geography.land.length);
});

test('occupation, cession and administration are independent and invalid reforms are atomic', () => {
  const id = 'tang-626';
  const state = {date: '0627-01-01', scenario: {id}, world23: World.create(id)};
  const apply = order => World.apply(state, order);
  assert.ok(apply({type: 'occupation', target: 'yong', nation: 'liang'}));
  assert.equal(state.world23.seats.yong.military, 'liang');
  assert.equal(state.world23.seats.yong.sovereign, 'tang');
  assert.equal(state.world23.districts.yong.administrator, 'tang');
  assert.equal(state.world23.seats.changan.military, 'tang');
  assert.equal(state.world23.nations.tang.active, true);
  const before = JSON.stringify(state.world23);
  assert.equal(apply({type: 'reattach-district', target: 'yong', parent: 'changan'}), false);
  assert.equal(JSON.stringify(state.world23), before);
  assert.ok(apply({type: 'cession', target: 'yong', nation: 'liang'}));
  assert.ok(apply({type: 'appoint-administration', target: 'yong', nation: 'liang'}));
  assert.ok(apply({type: 'create-country', target: 'breakaway', name: '朔方政权'}));
  assert.ok(apply({type: 'create-district', target: 'frontier', name: '边州', level: '州', nation: 'breakaway'}));
  assert.ok(apply({type: 'reassign-seat', target: 'wannian', destination: 'frontier'}));
  assert.ok(apply({type: 'rename-district', target: 'frontier', name: '本局新州'}));
  assert.ok(apply({type: 'merge-district', target: 'frontier', destination: 'yong'}));
  assert.ok(apply({type: 'merge-country', target: 'liang', destination: 'tang'}));
  assert.equal(state.world23.nations.liang.active, false);
  assert.equal(state.world23.seats.yong.sovereign, 'tang');
  assert.equal(state.world23.seats.wannian.jurisdiction, 'yong');
  assert.ok(World.valid(JSON.parse(JSON.stringify(state.world23)), id));
});

test('new historical orders alter the recorded hierarchy only after approval', () => {
  const History = require('../history-22.js');
  const id = 'tang-626';
  const initial = World.create(id);
  const late = World.create('tang-639');
  const event = History.records.find(row => row.id === 'ji-reform');
  const state = {date: '0627-06-01', scenario: {id}, world23: initial, history22: {statuses: {}}, foreign: []};
  assert.equal(initial.districts.wugong.parent, 'ji');
  assert.equal(initial.districts['hainan-pingchang'].name, '平昌县');
  assert.equal(initial.districts.yong.area, null);
  assert.equal(late.districts.ji, undefined);
  assert.equal(late.districts.luyuan, undefined);
  assert.equal(late.districts.wugong.parent, 'yong');
  assert.equal(late.districts.yong.area, '关内道');
  assert.equal(late.districts.yong.parent, null);
  assert.equal(late.districts['hainan-pingchang'].name, '文昌县');
  assert.equal(History.evaluate(state, event), '按期呈报');
  History.action(state, event.id, false);
  assert.equal(state.world23.districts.wugong.parent, 'ji');
  assert.equal(History.evaluate(state, event), null);
  History.action(state, event.id, true);
  assert.equal(state.world23.districts.ji, undefined);
  assert.equal(state.world23.districts.wugong.parent, 'yong');
  assert.equal(state.world23.log.at(-1).type, 'merge-district');
  assert.ok(World.valid(state.world23, id));
});

test('Hebei, Hedong and Henan rosters have date-specific names and county memberships', () => {
  const early = World.create('tang-626');
  const late = World.create('tang-639');
  assert.equal(early.districts['gui-you'].name, '北燕州');
  assert.equal(late.districts['gui-you'].name, '妫州');
  assert.equal(early.districts['lu-you'].parent, 'xuan-you');
  assert.equal(late.districts['lu-you'].parent, 'you');
  assert.equal(late.districts['guan-you'].parent, 'you');
  assert.equal(late.districts['wuzhong-xuan'], undefined);
  assert.equal(early.districts['shiai-bing'].parent, 'shou-bing');
  assert.equal(late.districts['shiai-bing'].parent, 'bing');
  assert.equal(late.districts['sangquan-pu'].parent, 'pu');
  assert.equal(early.districts['xinan-luo'].parent, 'gu-luo');
  assert.equal(late.districts['xinan-luo'].parent, 'luo');
  assert.equal(early.districts['yangcheng-luo'].parent, 'song-luo');
  assert.equal(late.districts['yangcheng-luo'].parent, 'luo');
  assert.equal(early.districts.you.area, null);
  assert.equal(late.districts.you.area, '河北道');
  assert.equal(late.districts['guiyi-you'].parent, 'you');
  for (const key of ['bing', 'you', 'luo', 'pu']) assert.ok(late.seats[key].geographyId);
  assert.equal(late.seats['liangxiang-you'], undefined);
});

test('Youzhou and Shouzhou decisions can diverge and restore a documented county', () => {
  const History = require('../history-22.js');
  const id = 'tang-626';
  const state = {date: '0627-07-01', scenario: {id}, world23: World.create(id), history22: {statuses: {}}, foreign: []};
  const record = key => History.records.find(row => row.id === key);
  const commit = (key, approve) => History.action(state, key, approve);
  const inspect = key => History.evaluate(state, record(key));

  assert.equal(inspect('you-reform'), '按期呈报');
  assert.equal(commit('you-reform', true), true);
  for (const key of ['xuan-you', 'beiyi', 'linju-xuan', 'wuzhong-xuan', 'guiyi-you']) assert.equal(state.world23.districts[key], undefined);
  for (const key of ['lu-you', 'yuyang-you', 'guan-you']) assert.equal(state.world23.districts[key].parent, 'you');
  state.date = '0634-06-01';
  assert.equal(inspect('shou-reform'), '按期呈报');
  assert.equal(commit('shou-reform', false), true);
  assert.equal(state.world23.districts['yu-bing'].parent, 'shou-bing');
  assert.equal(inspect('shou-reform'), null);
  state.date = '0634-07-01';
  assert.equal(inspect('guiyi-restore'), '按期呈报');
  assert.equal(commit('guiyi-restore', true), true);
  assert.equal(state.world23.districts['guiyi-you'].parent, 'you');
  assert.equal(state.world23.districts['guiyi-you'].source, 'youzhou');
  assert.ok(World.valid(state.world23, id));

  const alternative = {...state, history22: {statuses: {}}, world23: World.create(id)};
  assert.equal(History.evaluate(alternative, record('guiyi-restore')), '本局分歧');
  assert.equal(alternative.world23.districts['guiyi-you'].parent, 'beiyi');
  assert.equal(History.action(alternative, 'shou-reform', true), true);
  for (const key of ['shouyang-bing', 'yu-bing', 'leping-bing', 'shiai-bing']) {
    assert.equal(alternative.world23.districts[key].parent, 'bing');
  }
});

test('a change midway through a regional reform leaves the entire administration unchanged', () => {
  const History = require('../history-22.js');
  const id = 'tang-626';
  const state = {date: '0627-07-01', scenario: {id}, world23: World.create(id), history22: {statuses: {}}, foreign: []};
  const reform = History.records.find(row => row.id === 'you-reform');
  assert.equal(History.evaluate(state, reform), '按期呈报');
  // A decision that changes the third target while this proposal is open invalidates the batch.
  assert.equal(World.apply(state, {type: 'abolish-district', target: 'guiyi-you'}), true);
  const world = state.world23;
  assert.equal(History.action(state, reform.id, true), false);
  assert.equal(state.world23, world);
  assert.equal(state.world23.districts['linju-xuan'].parent, 'xuan-you');
  assert.equal(state.history22.statuses[reform.id], undefined);
});

test('historical administration proposals respect political divergence', () => {
  const History = require('../history-22.js');
  const id = 'tang-626';
  const state = {date: '0627-07-01', scenario: {id}, world23: World.create(id), history22: {statuses: {}}, foreign: []};
  const reform = History.records.find(row => row.id === 'you-reform');
  assert.equal(World.apply(state, {type: 'appoint-administration', target: 'lu-you', nation: 'liang'}), true);
  assert.equal(History.evaluate(state, reform), '本局分歧');
  assert.equal(History.action(state, reform.id, true), false);
  assert.equal(state.world23.districts['lu-you'].administrator, 'liang');
});

test('the two lower-Yangtze snapshots retain the dated county affiliations and office lists', () => {
  const early = World.create('tang-626');
  const late = World.create('tang-639');
  assert.equal(early.districts['liuhe-yang'].parent, 'fang-yang');
  assert.equal(late.districts['liuhe-yang'].parent, 'yang');
  assert.equal(early.districts['nanling-xuan'].parent, 'chi-xuan');
  assert.equal(late.districts['nanling-xuan'].parent, 'xuan-south');
  assert.equal(late.districts['qiupu-xuan'].parent, 'xuan-south');
  assert.equal(early.districts['ning-run'].name, '白下县');
  assert.equal(late.districts['ning-run'].name, '江宁县');
  assert.equal(early.districts['yanguan-hang'], undefined);
  assert.equal(late.districts['yanguan-hang'].parent, 'hang-south');
  assert.equal(early.districts['jiaxing-su'], undefined);
  assert.equal(late.districts['jiaxing-su'].parent, 'su-south');
  assert.equal(early.districts['yang-governorate'].name, '扬州大都督府');
  assert.equal(late.districts['yang-governorate'].name, '扬州都督府');
  assert.ok(early.districts['yang-governorate'].commandedDistricts.includes('chu-huai'));
  assert.deepEqual(late.districts['yang-governorate'].commandedDistricts,
    ['yang', 'chu-ting', 'chang-south', 'run', 'he-huai', 'xuan-south', 'she-south']);
  assert.equal(late.districts.run.parent, null);
  assert.equal(late.districts.run.area, '江南道');
  assert.equal(late.districts['dantu-run'].parent, 'run');
  for (const key of ['yang', 'run', 'hang-south', 'hong']) assert.ok(late.seats[key].geographyId);
});

test('lower-Yangtze precedents perform county merges, restorations and renaming on approval', () => {
  const History = require('../history-22.js');
  const id = 'tang-626';
  const state = {date: '0627-08-01', scenario: {id}, world23: World.create(id), history22: {statuses: {}}, foreign: []};
  const decide = (event, date, approve) => {
    state.date = date;
    assert.equal(History.evaluate(state, History.records.find(row => row.id === event)), '按期呈报');
    assert.equal(History.action(state, event, approve), true);
  };
  decide('fang-reform', '0627-08-01', true);
  assert.equal(state.world23.districts['fang-yang'], undefined);
  assert.equal(state.world23.districts['shiliang-yang'], undefined);
  assert.equal(state.world23.districts['liuhe-yang'].parent, 'yang');

  decide('chi-reform', '0627-09-01', true);
  assert.equal(state.world23.districts['qiupu-xuan'].parent, 'xuan-south');
  assert.equal(state.world23.districts['nanling-xuan'].parent, 'xuan-south');
  assert.equal(state.world23.districts['danyang-xuan'], undefined);

  decide('yanguan-restore', '0630-06-01', true);
  decide('jiaxing-restore', '0634-08-01', false);
  decide('jiangning-name', '0635-06-01', true);
  assert.equal(state.world23.districts['yanguan-hang'].parent, 'hang-south');
  assert.equal(state.world23.districts['jiaxing-su'], undefined);
  assert.equal(state.world23.districts['ning-run'].name, '江宁县');
  assert.equal(state.world23.districts['ning-run'].parent, 'run');
});

test('governorate reforms are atomic and independent of county hierarchy and seat control', () => {
  const History = require('../history-22.js');
  const id = 'tang-626';
  const state = {date: '0636-06-01', scenario: {id}, world23: World.create(id), history22: {statuses: {}}, foreign: []};
  const plan = History.records.find(row => row.id === 'yang-command-reform');
  assert.equal(History.evaluate(state, plan), '按期呈报');
  assert.equal(World.apply(state, {type: 'occupation', target: 'run', nation: 'liang'}), true);
  assert.equal(History.action(state, plan.id, true), true);
  assert.equal(state.world23.districts['yang-governorate'].name, '扬州都督府');
  assert.ok(state.world23.districts['yang-governorate'].commandedDistricts.includes('run'));
  assert.equal(state.world23.districts['dantu-run'].parent, 'run');
  assert.equal(state.world23.seats.run.military, 'liang');
  assert.equal(state.world23.seats.run.sovereign, 'tang');
  assert.ok(World.valid(JSON.parse(JSON.stringify(state.world23)), id));

  const blocked = {...state, history22: {statuses: {}}, world23: World.create(id)};
  assert.equal(World.apply(blocked, {type: 'appoint-administration', target: 'run', nation: 'liang'}), true);
  assert.equal(History.action(blocked, plan.id, true), false);
  assert.equal(blocked.world23.districts['yang-governorate'].name, '扬州大都督府');
  assert.equal(blocked.history22.statuses[plan.id], undefined);
});

test('governorate rosters reject invalid targets and release references to dissolved prefectures', () => {
  const id = 'tang-626';
  const state = {date: '0636-06-01', scenario: {id}, world23: World.create(id)};
  const order = commandedDistricts => ({type: 'set-governorate-command', target: 'yang-governorate', commandedDistricts});
  const original = state.world23;
  assert.equal(World.apply(state, order(['yang', 'yang'])), false);
  assert.equal(World.apply(state, order(['jiangdu-yang'])), false);
  assert.equal(World.apply(state, order(['unknown-state'])), false);
  assert.equal(state.world23, original);

  assert.equal(World.apply(state, {type: 'merge-district', target: 'chu-huai', destination: 'lu-huai'}), true);
  assert.ok(!state.world23.districts['yang-governorate'].commandedDistricts.includes('chu-huai'));
  assert.equal(state.world23.districts['anyi-chu'].parent, 'lu-huai');
  assert.ok(World.valid(state.world23, id));
});

test('Hexi and Longyou register the two opening states without importing later institutions', () => {
  const early = World.create('tang-626');
  const late = World.create('tang-639');
  assert.deepEqual(early.districts['su-governorate'].commandedDistricts, ['su-hex', 'gua-hex', 'sha-hex']);
  assert.equal(late.districts['su-governorate'], undefined);
  assert.equal(early.districts['yumen-su'].parent, 'su-hex');
  assert.equal(late.districts['yumen-su'], undefined);
  assert.equal(early.districts['sha-hex'].name, '西沙州');
  assert.equal(late.districts['sha-hex'].name, '沙州');
  assert.equal(early.districts['gua-hex'].area, null);
  assert.equal(late.districts['gua-hex'].area, '陇右道');
  assert.ok(late.seats['gua-hex'].lon > 96 && late.seats['gua-hex'].geographyId);
  assert.equal(early.seats.yiwu.sovereign, null);
  assert.equal(early.districts.yiwu, undefined);
  assert.equal(late.seats.yiwu.sovereign, 'tang');
  assert.equal(late.districts['nazhi-yi'].parent, 'yiwu');
  assert.equal(late.seats.gao.sovereign, 'gao');
  assert.equal(Object.values(late.districts).some(row => /西州|安西|北庭/.test(row.name)), false);
});

test('Hexi reforms close the office and counties without dismissing prefectures or changing a held seat', () => {
  const History = require('../history-22.js');
  const id = 'tang-626';
  const state = {date: '0627-10-01', world23: World.create(id), history22: {statuses: {}}, foreign: []};
  const event = History.records.find(row => row.id === 'hexi-reform');
  assert.equal(History.evaluate(state, event), '按期呈报');
  assert.ok(World.apply(state, {type: 'occupation', target: 'su-hex', nation: 'liang'}));
  assert.equal(History.action(state, event.id, true), true);
  for (const key of ['su-governorate', 'shenwu-liang', 'yumen-su']) {
    assert.equal(state.world23.districts[key], undefined);
  }
  assert.equal(state.world23.districts['fulu-su'].parent, 'su-hex');
  assert.equal(state.world23.seats['su-hex'].military, 'liang');
  state.date = '0633-06-01';
  assert.equal(History.action(state, 'shazhou-name', true), true);
  assert.equal(state.world23.districts['sha-hex'].name, '沙州');
  assert.equal(state.world23.districts['dunhuang-sha'].parent, 'sha-hex');
  assert.ok(World.valid(state.world23, id));
});

test('Yiwu submits after a Steppe divergence, then binds the prefecture to the existing map point', () => {
  const History = require('../history-22.js');
  const id = 'tang-626';
  const state = {date: '0630-10-01', world23: World.create(id),
    history22: {statuses: {}, frontiers: {}}, foreign: [{active: true}]};
  const event = History.records.find(row => row.id === 'yiwu-accession');
  assert.equal(History.evaluate(state, event), '待机');
  assert.equal(History.action(state, event.id, true), false);
  state.history22.statuses[event.id] = {status: '待机', date: state.date};
  state.date = '0630-10-02';
  state.history22.frontiers[0] = '羁縻';
  assert.equal(History.evaluate(state, event), '延期呈报');
  const initial = state.world23.seats.yiwu;
  assert.equal(History.action(state, event.id, true), true);
  const {seats, districts} = state.world23;
  assert.deepEqual([seats.yiwu.lon, seats.yiwu.lat, seats.yiwu.geographyId], [initial.lon, initial.lat, initial.geographyId]);
  assert.deepEqual([seats.yiwu.level, seats.yiwu.sovereign, seats.yiwu.military, seats.yiwu.jurisdiction],
    ['州', 'tang', 'tang', 'yiwu']);
  assert.equal(districts.yiwu.name, '西伊州');
  for (const key of ['yiwu-county', 'rouyuan-yi', 'nazhi-yi']) assert.equal(districts[key].parent, 'yiwu');
  state.date = '0632-06-01';
  assert.equal(History.action(state, 'yizhou-name', true), true);
  assert.equal(state.world23.districts.yiwu.name, '伊州');
  assert.ok(World.valid(JSON.parse(JSON.stringify(state.world23)), id));
});

test('Yiwu choices preserve alternate military control and rejected or expired accession', () => {
  const History = require('../history-22.js');
  const id = 'tang-626';
  const state = {date: '0630-10-01', scenario: {id}, world23: World.create(id),
    history22: {statuses: {}, frontiers: {0: '羁縻'}}, foreign: []};
  const event = History.records.find(row => row.id === 'yiwu-accession');
  const initial = state.world23;
  assert.equal(History.action(state, 'yizhou-name', true), false);
  assert.equal(History.action(state, event.id, false), true);
  assert.equal(state.world23, initial);
  assert.equal(History.evaluate(state, event), null);

  state.history22.statuses = {};
  assert.ok(World.apply(state, {type: 'occupation', target: 'yiwu', nation: 'gao'}));
  const occupied = state.world23;
  assert.equal(History.evaluate(state, event), '本局分歧');
  assert.equal(History.action(state, event.id, true), false);
  assert.equal(state.world23, occupied);
  assert.equal(occupied.seats.yiwu.sovereign, null);
  assert.equal(occupied.seats.yiwu.military, 'gao');

  state.world23 = initial;
  state.history22.frontiers = {};
  state.date = '0632-06-01';
  assert.equal(History.evaluate(state, event), '本局分歧');
  assert.equal(state.world23.districts.yiwu, undefined);
});
