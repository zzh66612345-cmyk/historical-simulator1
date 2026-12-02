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
