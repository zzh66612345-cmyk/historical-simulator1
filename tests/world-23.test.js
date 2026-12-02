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
  assert.equal(late.seats.liang, undefined);
  assert.equal(late.seats.xia.sovereign, 'tang');
  assert.equal(late.seats.qiong, undefined);
  assert.equal(late.districts.qiongshan.parent, 'ya');
  assert.equal(late.seats.taiwan.sovereign, null);
  assert.notEqual(late.seats.taiwan.geographyId, late.seats.ya.geographyId);
  assert.ok(World.valid(early, 'tang-626'));
  assert.ok(World.valid(late, 'tang-639'));
  assert.equal(World.valid(late, 'tang-626'), false);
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
