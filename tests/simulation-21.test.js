'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const history = require('../historical-626.js');
const sim = require('../simulation-21.js');
const manifest = require('../scenarios-23.js');
const world = require('../world-23.js');

function scenario(date = '0626-09-04') {
  const state = {
    date, difficulty: '困难', cash: 810000, silk: 95000, grain: 900000, ruler: '李世民',
    tax: {rent: 2, cloth: 2, labor: 20, market: 2}, history: [], events: [], orders: [], wars: [],
    regions: history.places.filter(place => place.simulated).map(({name, seat}) => ({
      name, city: seat, pop: 250000, land: 900000, army: 7000, cash: 40000, grain: 90000,
      morale: 75, order: 75, births: 0, deaths: 0, disaster: null, occupier: null
    })),
    people: [
      {name: '李世民', job: '皇帝', born: 598, ability: 95, loyalty: 100, alive: true, health: 90},
      ...Array.from({length: 16}, (_, i) => ({name: '官员' + i, job: '刺史', born: 590, ability: 79,
        loyalty: 82, alive: true, health: 90}))
    ],
    foreign: Array.from({length: 48}, (_, i) => ({name: '势力' + i, population: 160000, cash: 250000,
      army: 6500, grain: 70000, relation: i ? 0 : -65, power: 55})),
    armies: Array.from({length: 12}, (_, i) => ({name: '驻军' + i, size: 7000, at: i, to: null,
      total: 0, left: 0, supply: 90, training: 66}))
  };
  sim.initialize(state);
  return state;
}

test('all seats have historical-road routes, distance and intermediate points', () => {
  for (const place of history.places.filter(item => item.simulated && item.id !== 1)) {
    const road = history.route(1, place.id);
    assert.ok(road.km > 90);
    assert.equal(road.legs[0].from, 1);
    assert.equal(road.legs.at(-1).to, place.id);
  }
  const road = history.route(1, 0);
  assert.ok(road.legs.some(leg => history.places[leg.to].seat === '汧源'));
  assert.notDeepEqual(history.project(history.places[0]), history.project(history.places[1]));
});

test('civil calendar enables day, ten-day, month, quarter, half-year and year', () => {
  assert.equal(sim.targetDate('0626-09-04', 'day'), '0626-09-05');
  assert.equal(sim.targetDate('0626-09-25', 'decad'), '0626-10-05');
  assert.equal(sim.targetDate('0626-01-31', '1'), '0626-02-28');
  assert.equal(sim.targetDate('0626-09-04', '3'), '0626-12-04');
  assert.equal(sim.targetDate('0626-09-04', '6'), '0627-03-04');
  assert.equal(sim.targetDate('0626-09-04', '12'), '0627-09-04');
});

test('Shuofang submission builds Xia from the recorded seat and follows alternate county changes', () => {
  const state = scenario('0628-06-30');
  world.init(state);
  const point = state.world23.seats.liang;
  for (const record of sim.history.records) {
    if (record.id !== 'shuofang') state.history22.statuses[record.id] = {status: '测试排除'};
  }
  state.wars = [7];
  sim.advance(state, 'day');
  const agenda = state.events.findIndex(event => event.decision === 'shuofang');
  assert.ok(agenda >= 0);
  const refused = structuredClone(state);
  assert.ok(sim.resolve(refused, agenda, false));
  assert.equal(refused.world23.nations.liang.active, true);
  assert.equal(refused.world23.districts.xia, undefined);

  assert.ok(sim.resolve(state, agenda, true));
  const {nations, seats, districts} = state.world23;
  assert.equal(seats.liang, undefined);
  assert.equal(nations.liang.active, false);
  assert.equal(nations.liang.capital, 'xia');
  assert.equal(state.foreign[7].active, false);
  assert.deepEqual(state.wars, []);
  assert.deepEqual([seats.xia.lon, seats.xia.lat, seats.xia.geographyId], [point.lon, point.lat, point.geographyId]);
  assert.deepEqual([seats.xia.sovereign, seats.xia.military, seats.xia.jurisdiction], ['tang', 'tang', 'xia']);
  assert.equal(districts.xia.administrator, 'tang');
  assert.deepEqual(districts['xia-governorate'].commandedDistricts, ['xia', 'sui-north', 'yin-north']);
  assert.equal(districts['sui-governorate'], undefined);
  assert.equal(districts['south-xia'], undefined);
  assert.equal(districts['ningshuo-xia'], undefined);
  assert.equal(districts['funing-yin'].parent, 'sui-north');
  assert.equal(districts['kaiguang-yin'].parent, 'sui-north');

  state.date = '0631-06-01';
  assert.ok(sim.history.action(state, 'ningshuo-restore', true));
  assert.equal(state.world23.districts['ningshuo-xia'].parent, 'xia');
  state.date = '0634-09-01';
  assert.ok(sim.history.action(state, 'yin-reform', true));
  assert.equal(state.world23.districts['funing-yin'].parent, 'yin-north');
  assert.equal(state.world23.districts['kaiguang-yin'].parent, 'zhe-north');
  state.date = '0639-07-01';
  assert.ok(sim.history.action(state, 'zhe-reform', true));
  assert.equal(state.world23.districts['zhe-north'], undefined);
  assert.equal(state.world23.districts['kaiguang-yin'].parent, 'yin-north');
  assert.ok(world.valid(JSON.parse(JSON.stringify(state.world23)), 'tang-626'));
});

test('Shuofang approval is atomic under occupation and still works from an earlier data snapshot', () => {
  const state = scenario('0628-07-01');
  const record = sim.history.records.find(record => record.id === 'shuofang');
  state.events = [{decision: record.id, title: record.title, done: false}];
  assert.ok(world.apply(state, {type: 'occupation', target: 'liang', nation: 'gao'}));
  const before = JSON.stringify(state);
  assert.equal(sim.history.evaluate(state, record), '待机');
  assert.equal(sim.resolve(state, 0, true), false);
  assert.equal(JSON.stringify(state), before);

  const old = scenario('0628-07-01');
  world.init(old);
  old.scenario.dataVersion = 'tang-sources-2026-12-03.5';
  assert.ok(manifest.valid(old));
  const later = ['suizhou', 'xiazhou', 'ningshuo', 'lingzhou', 'lingzhouNew', 'yanzhou', 'yanzhouNew', 'huizhou'];
  for (const group of [old.world23.districts, old.world23.seats]) {
    for (const [key, row] of Object.entries(group)) {
      if (later.includes(row.source)) delete group[key];
    }
  }
  assert.ok(world.valid(old.world23, 'tang-626'));
  assert.equal(sim.history.evaluate(old, record), '按期呈报');
  old.events = [{decision: record.id, title: record.title, done: false}];
  assert.ok(sim.resolve(old, 0, true));
  assert.equal(old.world23.districts['yanfu-sui'].parent, 'sui-north');
  assert.equal(old.world23.districts['kaiguang-yin'].parent, 'sui-north');
  assert.equal(old.scenario.dataVersion, 'tang-sources-2026-12-03.5');

  const changed = scenario('0628-07-01');
  world.init(changed);
  changed.scenario.dataVersion = 'tang-sources-2026-12-03.6';
  changed.events = [{decision: record.id, title: record.title, done: false}];
  assert.ok(world.apply(changed, {type: 'merge-district', target: 'sui-north', destination: 'yong'}));
  assert.equal(sim.resolve(changed, 0, true), false);
  assert.equal(changed.world23.districts['sui-north'], undefined);
  assert.equal(changed.world23.nations.liang.active, true);
});

test('Yanzhou awaits Shuofang and transfers command without replacing civil records', () => {
  const state = scenario('0627-11-01');
  world.init(state);
  const resolve = id => {
    state.events = [{title: id, decision: id, done: false}];
    return sim.resolve(state, 0, true);
  };
  assert.ok(resolve('yan-abolition'));
  assert.equal(state.world23.districts['yan-ling'], undefined);
  assert.equal(state.world23.districts['huile-ling'].parent, 'ling');

  const petition = sim.history.records.find(row => row.id === 'yan-restore');
  state.date = petition.date;
  assert.equal(sim.history.evaluate(state, petition), '待机');
  assert.equal(resolve(petition.id), false);
  const alternative = structuredClone(state);
  sim.history.action(alternative, 'shuofang', false);
  assert.equal(sim.history.evaluate(alternative, petition), '本局分歧');
  assert.ok(resolve('shuofang'));
  state.date = '0628-08-02';
  assert.equal(sim.history.evaluate(state, petition), '延期呈报');
  assert.ok(resolve(petition.id));
  assert.ok(state.world23.districts['xia-governorate'].commandedDistricts.includes('yan-ling'));
  assert.equal(state.world23.districts['yan-ling'].seatAt, undefined);
  const beforeTransfer = structuredClone(state.world23.districts['yan-ling']);
  assert.equal(state.world23.districts['xingning-yan'].parent, 'yan-ling');

  state.date = '0628-11-01';
  const rival = structuredClone(state);
  assert.ok(world.apply(rival, {type: 'appoint-administration', target: 'ling-governorate', nation: 'gao'}));
  assert.equal(sim.history.action(rival, 'yan-transfer', true), false);
  assert.ok(rival.world23.districts['xia-governorate'].commandedDistricts.includes('yan-ling'));
  assert.ok(resolve('yan-transfer'));
  assert.deepEqual(state.world23.districts['xia-governorate'].commandedDistricts, ['xia', 'sui-north', 'yin-north']);
  assert.deepEqual(state.world23.districts['ling-governorate'].commandedDistricts, ['ling', 'yan-ling']);
  assert.deepEqual(state.world23.districts['yan-ling'], beforeTransfer);
  assert.equal(state.world23.districts['wuyuan-yan'].parent, 'yan-ling');
  assert.ok(world.valid(JSON.parse(JSON.stringify(state.world23)), 'tang-626'));
});

test('urgent historical news stops a long advance and choices affect diplomacy', () => {
  const state = scenario();
  assert.deepEqual(sim.advance(state, '12'), {days: 4, interrupted: true});
  assert.equal(state.date, '0626-09-08');
  assert.equal(state.events[0].decision, 'wei');
  assert.equal(sim.advance(state, 'decad').days, 0);
  const approved = structuredClone(state);
  assert.ok(sim.resolve(approved, 0, true));
  assert.ok(sim.resolve(state, 0, false));
  assert.ok(approved.foreign[0].relation > state.foreign[0].relation);
  assert.ok(state.wars.includes(0));
  assert.ok(!approved.wars.includes(0));
});

test('monthly battle outcomes change the linked seat without transferring sovereignty or its counties', () => {
  const opening = scenario('0626-09-30');
  world.init(opening);
  opening.foreign[3].name = '高句丽';
  opening.foreign[3].army = 180000;
  opening.wars = [3];
  for (const rule of sim.history.records) opening.history22.statuses[rule.id] = {status: '测试已裁'};

  for (let seed = 1; seed <= 30; seed++) {
    const state = structuredClone(opening);
    state.sim21.seed = seed;
    sim.advance(state, 'day');
    if (state.regions[3].occupier !== '高句丽') continue;
    assert.equal(state.world23.seats.you.military, 'goguryeo');
    assert.equal(state.world23.seats.you.sovereign, 'tang');
    assert.equal(state.world23.districts.you.administrator, 'tang');
    assert.equal(state.world23.districts['ji-you'].parent, 'you');
    const occupation = state.world23.log.find(entry => entry.type === 'occupation' && entry.target === 'you');
    assert.equal(occupation?.date, state.date);
    assert.ok(world.valid(state.world23, 'tang-626'));
    assert.equal(sim.history.action(state, 'yan-liaoxi-abolition', true), false);
    assert.ok(state.world23.districts['huaiyuan-yan']);

    state.armies[3].size = 160000;
    state.foreign[3].army = 10000;
    state.events.forEach(event => { event.done = true; });
    for (let recoverySeed = 1; recoverySeed <= 30; recoverySeed++) {
      const trial = structuredClone(state);
      trial.sim21.seed = recoverySeed;
      trial.date = '0626-10-31';
      sim.advance(trial, 'day');
      if (trial.regions[3].occupier !== null) continue;
      assert.equal(trial.world23.seats.you.military, 'tang');
      assert.equal(trial.world23.seats.you.sovereign, 'tang');
      assert.equal(trial.world23.districts['ji-you'].parent, 'you');
      assert.ok(world.valid(trial.world23, 'tang-626'));
      return;
    }
    assert.fail('the siege fixture never recovered Youzhou');
  }
  assert.fail('the siege fixture never occupied Youzhou');
});

test('march deducts provincial grain, advances actual positions and arrives at correct garrison', () => {
  const state = scenario('0626-10-01');
  const fromGrain = state.regions[1].grain;
  assert.ok(sim.openMarch(state, 1, 4).ok);
  assert.equal(state.armies[1].march21.depart, '0626-10-01');
  assert.ok(state.armies[1].march21.eta > state.date);
  assert.ok(state.regions[1].grain < fromGrain);
  const before = sim.position(state.armies[1]);
  const food = state.armies[1].grain21;
  sim.advance(state, 'day');
  assert.notDeepEqual(sim.position(state.armies[1]), before);
  assert.ok(state.armies[1].grain21 < food);
  assert.ok(state.armies[1].fatigue21 > 0);
  for (let i = 0; i < 60 && state.armies[1].to !== null; i++) {
    for (const event of state.events) if (!event.done) event.done = true;
    sim.advance(state, 'day');
  }
  assert.equal(state.armies[1].at, 4);
  assert.equal(state.armies[1].to, null);
  assert.ok(state.armies[1].march21.arrival);
  assert.equal(state.regions[1].army, 0);
  assert.equal(state.regions[4].army, 14000);
});

test('valid edicts, projects, oversight and loans alter the economy and archive', () => {
  const state = scenario('0626-10-01');
  const initial = state.cash;
  assert.equal(sim.enact(state, {type: 'tax', rates: {...state.tax, rent: 999}}, 'invalid').ok, false);
  assert.equal(state.cash, initial);
  assert.ok(sim.enact(state, {type: 'tax', rates: {...state.tax, market: 8}}, '增加市税以筹民政。').ok);
  assert.equal(state.tax.market, 8);
  assert.ok(sim.enact(state, {type: 'law', kind: '通商关津', enabled: true}, '慎择关津，通商。').ok);
  assert.ok(sim.enact(state, {type: 'debt', kind: '借款', value: 15000}, '限额借贷。').ok);
  assert.equal(state.sim21.debt, 15000);
  assert.ok(sim.enact(state, {type: 'project', kind: '治安', region: 0}, '整顿州治。').ok);
  assert.equal(sim.enact(state, {type: 'project', kind: '治安', region: 0}, '重复申报。').ok, false);
  assert.ok(sim.enact(state, {type: 'discipline', kind: '申饬', person: 1}, '记其失职。').ok);
  assert.equal(state.people[1].office21.censure, 1);
  const earliest = state.regions[0].pop;
  for (let i = 0; i < 100; i++) {
    for (const event of state.events) if (!event.done) event.done = true;
    sim.advance(state, 'day');
  }
  const work = state.work22.items.find(project => project.type === 'project');
  assert.equal(work.status, 'ready');
  assert.equal(sim.manageWork(state, work.id, 'accept'), '');
  assert.equal(state.regions[0].local21.security, 1);
  assert.notEqual(state.regions[0].pop, earliest);
  assert.ok(state.foreign[0].realm21.trade > 0);
  assert.ok(state.report.exp['债息'] > 0);
  assert.ok(state.sim21.ledger.some(row => row.account === '地方'));
  assert.ok(state.sim21.archive.some(record => record.type === '工程'));
});

test('legacy marches are migrated while preserving old event and game state', () => {
  const state = scenario('0628-07-20');
  delete state.sim21;
  delete state.armies[0].march21;
  state.armies[0].to = 1;
  state.armies[0].left = 13;
  state.armies[0].total = 30;
  sim.initialize(state);
  assert.ok(state.armies[0].march21.km > 0);
  assert.ok(state.sim21.seen.includes('wei'));
  const snapshot = JSON.stringify(state);
  sim.initialize(state);
  assert.equal(JSON.stringify(state), snapshot);
});

test('scoped statutes override national defaults only while effective', () => {
  const state = scenario('0626-10-31');
  state.sim21.laws.commerce = true;
  assert.equal(sim.lawLevel(state, '通商关津', 1), 3);
  assert.ok(sim.enact(state, {type: 'law', kind: '通商关津', region: 1, level: 5, enabled: true}, '永启京畿两市。').ok);
  assert.ok(sim.enact(state, {type: 'law', kind: '通商关津', region: 1, months: 1, enabled: false}, '限期歇市。').ok);
  assert.equal(sim.lawLevel(state, '通商关津', 1), 0);
  assert.equal(sim.lawLevel(state, '通商关津', 2), 3);
  const beforeInvalid = JSON.stringify(state);
  assert.equal(sim.enact(state, {type: 'law', kind: '通商关津', region: 100, months: 2,
    level: 9, enabled: true}, '不可能执行的诏令。').ok, false);
  assert.equal(JSON.stringify(state), beforeInvalid);
  state.date = '0626-11-29';
  sim.advance(state, 'day');
  assert.equal(sim.lawLevel(state, '通商关津', 1), 5);
  assert.ok(state.sim21.archive.some(item => item.title === '通商关津到期'));
  const archived = structuredClone(state);
  sim.initialize(archived);
  assert.equal(sim.lawLevel(archived, '通商关津', 1), 5);
});

test('monthly output reflects the laws of each prefecture', () => {
  const baseline = scenario('0626-10-31');
  const governed = structuredClone(baseline);
  for (const kind of ['通商关津', '田亩核籍']) {
    assert.ok(sim.enact(governed, {type: 'law', kind, region: 1, level: 5, enabled: true}, '行于雍州。').ok);
  }
  const originalRegistry = baseline.regions[1].local21.registries;
  sim.advance(baseline, 'day');
  sim.advance(governed, 'day');
  assert.ok(governed.regions[1].local21.trade > baseline.regions[1].local21.trade);
  assert.ok(governed.regions[1].local21.registries > originalRegistry);
  assert.equal(governed.regions[0].local21.registries, baseline.regions[0].local21.registries);
  assert.equal(governed.regions[0].local21.trade, baseline.regions[0].local21.trade);
});

test('a local relief mandate decides whether routine damage requires imperial intervention', () => {
  const limited = scenario('0626-10-31');
  limited.regions[0].pop = 300000;
  sim.initialize(limited);
  // This fixture seed produces the first provincial disaster on the November settlement.
  limited.sim21.seed = 1973;
  const delegated = structuredClone(limited);
  assert.ok(sim.enact(delegated, {type: 'law', kind: '赈济常平', region: 0, level: 5, enabled: true},
    '凉州以州库救济，须留常平储粮。').ok);
  assert.ok(sim.reliefAuthority(delegated, 0).allowance > sim.reliefAuthority(limited, 0).allowance);
  sim.advance(limited, 'day');
  sim.advance(delegated, 'day');
  assert.ok(limited.events.some(event => event.region === 0 && event.urgent));
  assert.ok(!delegated.events.some(event => event.region === 0 && event.urgent));
  assert.ok(delegated.sim21.ledger.some(entry => entry.item.startsWith('凉州官署救济')));
});

test('annual accounts and triennial census roll up without requesting a decree', () => {
  const state = scenario('0628-12-31');
  sim.advance(state, 'day');
  assert.equal(state.regions[0].local21.annualAccount.year, 629);
  assert.equal(state.regions[0].local21.census.year, 629);
  assert.ok(state.regions[0].local21.census.registered > 0);
  const snapshot = {...state.regions[0].local21.census};
  state.date = '0629-12-31';
  state.events.forEach(event => { event.done = true; });
  sim.advance(state, 'day');
  assert.equal(state.regions[0].local21.annualAccount.year, 630);
  assert.deepEqual(state.regions[0].local21.census, snapshot);
  assert.ok(state.sim21.archive.some(entry => entry.type === '户籍'));
  assert.ok(!state.events.some(event => event.category === '户籍' && event.urgent));
});

test('transferring a prefect ends the previous appointment', () => {
  const state = scenario('0626-10-01');
  const name = state.people[1].name;
  assert.equal(state.regions[0].local21.governor, name);
  assert.ok(sim.enact(state, {type: 'assignment', region: 4, person: 1}, '改任洛州。').ok);
  assert.equal(state.regions[0].local21.governor, '');
  assert.equal(state.regions[4].local21.governor, name);
});

test('court dialogue sends projected save data and accepts only valid model orders', () => {
  const ai = require('../court-ai-21.js');
  const state = scenario();
  const config = ai.configuration('https://model.example/api/v1/', 'court-model', 'test-token');
  assert.equal(config.endpoint, 'https://model.example/api/v1/chat/completions');
  assert.equal(ai.configuration('http://127.0.0.1:8112', 'court-model').endpoint,
    'http://127.0.0.1:8112/v1/chat/completions');
  for (const bad of ['http://model.example', 'file:///tmp', 'https://name:token@model.example/',
    'https://model.example/?key=token', 'https://model.example/#token']) {
    assert.throws(() => ai.configuration(bad, 'court-model'));
  }
  assert.throws(() => ai.configuration('https://model.example', 'court-model', 'abc\nheader'));
  state.history.push('PRIVATE ARCHIVE ENTRY');
  const payload = ai.request(config, state, 1, '请问国库情况', []);
  const transmitted = JSON.stringify(payload);
  assert.match(transmitted, /810000/);
  assert.match(transmitted, /官员0/);
  assert.match(transmitted, /请问国库情况/);
  assert.doesNotMatch(transmitted, /test-token|PRIVATE ARCHIVE ENTRY/);

  const body = order => JSON.stringify({choices: [{message: {content: JSON.stringify({reply: '诏曰，拨粮赈济。', order})}}]});
  assert.equal(ai.decode(body(null), state).order, null);
  assert.throws(() => ai.decode('invalid json', state));
  const relief = {type: 'relief', region: 0};
  const draft = ai.decode(body(relief), state);
  assert.deepEqual(draft.order, relief);
  assert.equal(state.cash, 810000);
  for (const invalid of [{type: 'relief', region: '0'}, {type: 'relief', region: 99}, {type: 'secret'},
    {...relief, value: 1}, {type: 'assignment', person: 0, region: 0}, {type: '__proto__'}]) {
    const rejected = ai.decode(body(invalid), state);
    assert.equal(rejected.order, null);
    assert.ok(rejected.reason);
  }
  state.grain = 20;
  assert.match(ai.decode(body(relief), state).reason, /中央粮仓不足/);
  assert.equal(sim.enact(state, draft.order, draft.reply).ok, false);
});

test('V2.2 accounts balance central, provincial, royal, military and demographic flows', () => {
  const state = scenario('0626-10-31');
  const account = sim.accounts;
  const start = state.date;
  const balances = Object.fromEntries(['cash', 'grain', 'silk', 'population'].map(unit =>
    [unit, account.statement(state, unit, start, start).close]));
  assert.ok(sim.enact(state, {type: 'transfer', kind: '国库拨内库', value: 8000}, '拨转内库').ok);
  assert.ok(sim.openMarch(state, 1, 4).ok);
  assert.equal(account.statement(state, 'cash', start, start).flow, 0);
  assert.equal(account.statement(state, 'cash', start, start).income, 0);
  assert.equal(account.statement(state, 'cash', start, start, 1).flow, 8000);
  assert.equal(account.statement(state, 'grain', start, start).flow, 0);
  sim.advance(state, 'day');
  for (const unit of Object.keys(balances)) {
    const view = account.statement(state, unit, start, state.date);
    assert.equal(view.open, balances[unit]);
    assert.equal(view.open + view.flow, view.close, unit);
    assert.equal(view.income - view.outgo, view.flow, unit);
  }
  const movements = state.accounts22.rows.filter(row => row.pair);
  for (const entry of movements) assert.ok(movements.some(row => row.id === entry.id && row.pair === entry.pair
    && row.unit === entry.unit && row.delta === -entry.delta && row.account !== entry.account));
  for (const place of state.regions) {
    const census = account.census(place);
    assert.equal(census.ages.reduce((sum, value) => sum + value, 0), place.pop);
    assert.equal(census.sexes.reduce((sum, value) => sum + value, 0), place.pop);
    assert.equal(census.jobs.reduce((sum, value) => sum + value, 0), census.ages[1]);
  }
  assert.throws(() => account.statement(state, 'cash', '0626-02-31', state.date), /日期/);
});

test('V2.2 calendar permits early, late, rejected and approved branches', () => {
  const early = scenario('0626-09-04');
  early.foreign[0].relation = -90;
  sim.advance(early, 'day');
  assert.equal(early.history22.statuses.wei.status, '提前呈报');
  assert.ok(sim.resolve(early, 0, false, {reject: true}));
  assert.equal(early.foreign[0].relation, -90);

  const delayed = scenario('0626-09-07');
  delayed.foreign[0].relation = -10;
  sim.advance(delayed, 'day');
  assert.equal(delayed.history22.statuses.wei.status, '待机');
  delayed.foreign[0].relation = -50;
  sim.advance(delayed, 'day');
  assert.equal(delayed.history22.statuses.wei.status, '延期呈报');

  const changed = scenario('0627-03-31');
  sim.advance(changed, 'day');
  assert.ok(sim.resolve(changed, changed.events.findIndex(event => event.decision === 'circuits'), true));
  assert.equal(sim.history.style(1, changed).name, '关内道');
  const keep = structuredClone(changed);
  for (const game of [changed, keep]) {
    game.date = '0732-12-31';
    game.regions.forEach(place => { place.order = 75; });
    game.history22.statuses = Object.fromEntries(sim.history.records.filter(event => event.id !== 'fifteen')
      .map(event => [event.id, {status: '旧档已记'}]));
    sim.advance(game, 'day');
  }
  assert.ok(sim.resolve(changed, changed.events.findIndex(event => event.decision === 'fifteen'), true));
  assert.ok(sim.resolve(keep, keep.events.findIndex(event => event.decision === 'fifteen'), false, {reject: true}));
  assert.equal(sim.history.style(1, changed).name, '京畿道');
  assert.equal(sim.history.style(1, keep).name, '关内道');
  assert.equal(history.places[16].seat, '河东');
  assert.ok(sim.history.records.every(event => sim.history.sources[event.source]));
});

test('V2.2 work is driven by delivered results and archives a real acceptance', () => {
  const state = scenario('0626-10-12');
  const result = sim.enact(state, {type: 'project', region: 1, kind: '仓储'}, '扩建雍州仓储');
  const work = state.work22.items.find(item => item.id === result.project);
  const step = game => {
    game.events.forEach(event => { event.done = true; });
    sim.advance(game, 'day');
  };
  assert.notEqual(sim.manageWork(state, work.id, 'accept'), '');
  step(state);
  const earned = work.result;
  assert.ok(earned > 0 && work.spent.cash > 0 && work.spent.grain > 0 && work.spent.silk > 0);
  assert.equal(sim.manageWork(state, work.id, 'pause'), '');
  step(state);
  assert.equal(work.result, earned);
  assert.equal(sim.manageWork(state, work.id, 'resume'), '');
  state.regions[1].disaster = '洪涝';
  state.cash = 0;
  step(state);
  assert.ok(work.result < earned);
  assert.equal(work.status, 'blocked');
  state.regions[1].disaster = null;
  state.cash = 80000;
  assert.equal(sim.manageWork(state, work.id, 'urge'), '');
  assert.equal(sim.manageWork(state, work.id, 'budget', 1000), '');
  assert.equal(sim.manageWork(state, work.id, 'manager', 2), '');
  assert.equal(sim.manageWork(state, work.id, 'inspect'), '');
  assert.equal(sim.manageWork(state, work.id, 'goal', earned), '');
  for (let day = 0; day < 20 && work.status !== 'ready'; day++) step(state);
  assert.equal(sim.manageWork(state, work.id, 'accept'), '');
  assert.equal(state.regions[1].local21.storage, 1);
  assert.equal(work.status, 'accepted');
  assert.ok(state.sim21.archive.some(entry => entry.title.includes('验收')));
  const candidate = sim.enact(state, {type: 'division', region: 1, kind: '河东'}, '改属河东道');
  sim.manageWork(state, candidate.project, 'goal', 1);
  step(state);
  assert.equal(sim.manageWork(state, candidate.project, 'accept'), '');
  assert.equal(sim.history.style(1, state).name, '河东道');
  const other = sim.enact(state, {type: 'training'}, '训练京军');
  assert.equal(sim.manageWork(state, other.project, 'cancel'), '');
  const save = JSON.parse(JSON.stringify(state));
  sim.initialize(save);
  assert.equal(save.work22.items.find(item => item.id === other.project).status, 'cancelled');
});

test('V2.2 offline court ties inquiries and authorized actions to the active save', () => {
  const court = require('../court-22.js');
  const state = scenario('0626-10-11');
  state.events.unshift({date: state.date, title: '凉州雨患', detail: '州仓告急', category: '灾害', region: 0, urgent: true});
  state.regions[0].disaster = '洪涝';
  assert.equal(court.start(state).stage, '礼');
  const report = court.pending(state)[0];
  assert.match(court.advise(state, '凉州灾情和粮仓', sim).detail, /洪涝/);
  assert.equal(court.parse(state, '尽快商议'), null);
  assert.equal(court.parse(state, '凉州和雍州皆修仓'), null);
  assert.deepEqual(court.parse(state, '令凉州修仓'), {type: 'project', region: 0, kind: '仓储'});
  assert.equal(court.decide(state, report.id, 'defer', sim), '');
  assert.equal(court.pending(state).length, 0);
  report.held22 = report.done = false;
  assert.equal(court.decide(state, report.id, 'approve', sim), '');
  assert.ok(state.work22.items.some(item => item.type === 'relief' && item.region === 0));
  court.adjourn(state, sim.archive);
  assert.equal(court.book(state).sessions[0].rulings.length, 2);
});

test('V2.2 distinguishes dependent steppe groups from a recognized realm', () => {
  const time = scenario('0628-11-30');
  time.foreign[0].power = 80;
  sim.advance(time, 'day');
  assert.equal(time.history22.frontiers[8], undefined);
  assert.equal(time.history22.statuses.xueyantuo.status, '待机');
  time.events.forEach(event => { event.done = true; });
  time.foreign[0].power = 35;
  sim.advance(time, 'day');
  const index = time.events.findIndex(event => event.decision === 'xueyantuo');
  assert.ok(sim.resolve(time, index, true));
  assert.equal(time.history22.frontiers[8], '自立');
});

test('V2.2 demography and tax query periods keep previous observations', () => {
  const state = scenario('0626-10-31');
  const last = sim.accounts.demographicsAt(state, state.date);
  sim.advance(state, 'day');
  const old = sim.accounts.demographicsAt(state, '0626-10-31');
  assert.deepEqual(old.regions, last.regions);
  sim.enact(state, {type: 'tax', rates: {...state.tax, market: 4}}, '改征市税');
  assert.equal(sim.accounts.rates(state, '0626-10-31').market, 2);
  assert.equal(sim.accounts.rates(state, '0626-11-01').market, 4);
});
