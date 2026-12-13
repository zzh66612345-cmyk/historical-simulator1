'use strict';

const {test} = require('node:test');
const assert = require('node:assert/strict');
const MapModel = require('../warring-map.js');
const base = require('../assets/warring-361/base.js');
const atlas = require('../assets/warring-361/atlas.js');
const prototype = require('../assets/warring-361/prototype.js');
const rivers = require('../assets/warring-361/hydrography.js');
const terrain = require('../assets/warring-361/terrain.js');
const nationalData = require('../assets/warring-361/national.js');
const frontierData = require('../assets/warring-361/frontiers.js');
const originalMap = MapModel.compile({
  ...base, version: 'warring-361-prototype.4',
  geometry: Object.fromEntries(prototype.cells.map(({id, rings}) => [id, {...base.geometry[id], rings}]))
});

test('the reconstructed map keeps the exterior, original neighbors, cell IDs and palette', () => {
  assert.equal(prototype.states.length, 16);
  assert.equal(prototype.cells.length, 45);
  assert.equal(originalMap.topology.edges.size, 157);
  assert.equal(base.topology.edges.size, 179);
  assert.deepEqual(MapModel.boundaries(base, MapModel.create(base)).exterior,
    MapModel.boundaries(originalMap, MapModel.create(originalMap)).exterior);
  assert.equal(base.opening.countries.qin.capital, 'yueyang');
  assert.equal(base.opening.sites.yueyang.evidence.kind, 'historical');
  const reconstructed = new Set(Object.values(base.gameplayFrontiers).flatMap(({members}) => members));
  for (const cell of prototype.cells) {
    assert.deepEqual([...base.topology.neighbors[cell.id]].sort(), [...cell.neighbors].sort());
    assert.equal(base.opening.cells[cell.id].sovereign, cell.country);
    assert.equal(base.opening.regions[cell.id].level, '游戏地理单元');
    assert.equal(base.opening.regions[cell.id].administrator, null);
    assert.equal(base.geometry[cell.id].evidence.kind, 'game-unit');
    if (reconstructed.has(cell.id)) assert.notDeepEqual(base.geometry[cell.id].rings, cell.rings);
    else assert.deepEqual(base.geometry[cell.id].rings, cell.rings);
  }
  for (const {id, color} of prototype.states) assert.equal(base.opening.countries[id].color, color);
  assert.equal(base.geometry.r019.rings.length, 2);
});

test('opening borders and hit regions follow four documented reconstruction sections', () => {
  const sections = Object.keys(base.gameplayFrontiers);
  assert.equal(sections.length, 4);
  const {political, exterior} = MapModel.boundaries(base, MapModel.create(base));
  for (const {frontier, edge, cells, route} of frontierData.gameplayEdges) {
    const oldKey = edge.map(String).sort().join('|');
    assert.ok(!political.includes(oldKey));
    const points = [edge[0], ...route, edge[1]];
    assert.equal(base.frontierSketches[frontier].confidence, 'low');
    for (const point of route) assert.ok(MapModel.contains(point, [base.frontierSketches[frontier].corridor]));
    for (let i = 1; i < points.length; i++) {
      const key = [String(points[i - 1]), String(points[i])].sort().join('|');
      assert.ok(political.includes(key));
      assert.ok(!exterior.includes(key));
      assert.deepEqual(base.topology.edges.get(key).map(({id}) => id).sort(), [...cells].sort());
    }
  }
  for (const [point, before, after] of [
    [[665.91, 285.72], 'r037', 'r012'], [[814.50, 350.61], 'r020', 'r035'],
    [[661.15, 470.31], 'r027', 'r022'], [[436.16, 616.34], 'r039', 'r032']
  ]) {
    assert.ok(MapModel.contains(point, originalMap.geometry[before].rings));
    assert.ok(!MapModel.contains(point, base.geometry[before].rings));
    assert.ok(MapModel.contains(point, base.geometry[after].rings));
  }
});

test('v4 migration preserves region administration and marching armies across reconstructed edges', () => {
  const old = MapModel.create(originalMap);
  old.sites['old-post'] = {...structuredClone(old.sites.qufu), name: '旧存档测试城邑', cell: 'r020',
    point: [814.5, 350.61], sovereign: 'qi', controller: 'qi'};
  old.regions.r020.seat = 'old-post';
  old.regions.r020.administrator = 'qi';
  delete old.sites.ye;
  const state = MapModel.apply(originalMap, old, [
    {type: 'occupy-cell', target: 'r035', country: 'qi'},
    {type: 'create-army', target: 'frontier-army', name: '测试军', country: 'qi', cell: 'r020'},
    {type: 'march', target: 'frontier-army', next: 'r035'},
    {type: 'march-progress', target: 'frontier-army', progress: .65}
  ]);
  const raw = JSON.stringify(state);
  const migrated = MapModel.readSave(base, {getItem: () => raw, setItem: () => assert.fail('unexpected write')});
  assert.equal(migrated.atlasVersion, base.version);
  assert.deepEqual(migrated.cells, state.cells);
  assert.deepEqual(migrated.regions, state.regions);
  assert.deepEqual(migrated.armies, state.armies);
  assert.deepEqual(migrated.countries, state.countries);
  assert.equal(migrated.sites.ye, undefined);
  assert.deepEqual(migrated.sites['old-post'], {...old.sites['old-post'], point: base.geometry.r020.point});
  assert.equal(MapModel.apply(base, migrated,
    [{type: 'march-progress', target: 'frontier-army', progress: 1}]).armies['frontier-army'].cell, 'r035');
});

test('national reference divisions cover all polities and dissolve shared internal edges', () => {
  const {divisions, countryProfiles, divisionByCell, districtEdges} = atlas.national;
  assert.deepEqual(Object.keys(countryProfiles).sort(), Object.keys(atlas.opening.countries).sort());
  assert.deepEqual(Object.keys(divisionByCell).sort(), Object.keys(atlas.geometry).sort());
  assert.equal(Object.keys(divisions).length, 42);
  const shared = [...atlas.topology.edges].find(([, edge]) =>
    edge.length === 2 && edge.every(({id}) => id === 'r038' || id === 'ba-pingdu'))[0];
  assert.equal(divisionByCell.r038, divisionByCell.r039);
  assert.ok(!divisions[divisionByCell.r038].edges.includes(shared));
  assert.ok(![...districtEdges.medium, ...districtEdges.low].includes(shared));
  assert.ok(Object.values(divisions).every(({boundaryConfidence}) => boundaryConfidence === 'low'));

  const opening = MapModel.create(atlas);
  const weiBorder = state => MapModel.cellBoundary(atlas, id => state.cells[id].sovereign === 'wei');
  const ceded = MapModel.apply(atlas, opening, [{type: 'cede-cell', target: 'r038', country: 'wei'}]);
  assert.notDeepEqual(weiBorder(ceded), weiBorder(opening));
  assert.equal(divisionByCell.r038, 'ba-valley');
  assert.equal(divisions[divisionByCell.r038].country, 'ba');
});

test('georeferenced frontier ranges require opening-year evidence and keep later comparisons distinct', () => {
  assert.equal(frontierData.calibration.anchors, 13);
  assert.ok(frontierData.calibration.maxLeaveOneOutKm < 15);
  const sketches = Object.values(atlas.frontierSketches);
  const opening = sketches.filter(row => row.openingYearBce === 361);
  assert.equal(opening.length, 7);
  assert.equal(new Set(opening.flatMap(row => row.countries)).size, 10);
  for (const {line, corridor, radiusKm, sources, confidence} of opening) {
    assert.equal(confidence, 'low');
    assert.ok(radiusKm >= 40);
    assert.deepEqual(corridor[0], corridor.at(-1));
    assert.ok(line.every(point => MapModel.contains(point, [corridor])));
    assert.ok(sources.every(id => Object.hasOwn(atlas.sources, id)));
  }
  const hexi = atlas.frontierSketches['qin-wei-comparison'];
  assert.equal(hexi.sourceYearBce, 350);
  assert.equal(hexi.openingYearBce, null);
  assert.equal(hexi.corridor, null);
  assert.equal(MapModel.create(atlas).frontierSketches, undefined);
});

test('occupying a capital city leaves sovereignty, its enclosing cell and all national borders intact', () => {
  const opening = MapModel.create(atlas);
  const occupied = MapModel.apply(atlas, opening, [{type: 'occupy-site', target: 'yueyang', country: 'wei'}]);
  assert.equal(occupied.sites.yueyang.controller, 'wei');
  assert.equal(occupied.sites.yueyang.sovereign, 'qin');
  assert.equal(occupied.countries.qin.capital, 'yueyang');
  assert.equal(occupied.countries.qin.active, true);
  assert.deepEqual(occupied.cells, opening.cells);
  assert.deepEqual(MapModel.boundaries(atlas, occupied), MapModel.boundaries(atlas, opening));
  assert.equal(opening.sites.yueyang.controller, 'qin');

  const ceded = MapModel.apply(atlas, occupied, [{type: 'cede-site', target: 'yueyang', country: 'wei'},
    {type: 'move-capital', target: 'qin', site: 'yong'}]);
  assert.equal(ceded.sites.yueyang.sovereign, 'wei');
  assert.equal(ceded.countries.qin.capital, 'yong');
  assert.equal(ceded.cells.r002.sovereign, 'qin');
});

test('occupation updates the military boundary while cession changes political boundaries', () => {
  const state = MapModel.create(atlas);
  const original = MapModel.boundaries(atlas, state);
  const occupied = MapModel.apply(atlas, state, [{type: 'occupy-cell', target: 'r002', country: 'wei'}]);
  const after = MapModel.boundaries(atlas, occupied);
  assert.equal(occupied.cells.r002.controller, 'wei');
  assert.equal(occupied.cells.r002.sovereign, 'qin');
  assert.deepEqual(after.political, original.political);
  assert.ok(after.occupation.length > 0);
  const ceded = MapModel.apply(atlas, state, [{type: 'cede-cell', target: 'r002', country: 'wei'}]);
  assert.equal(ceded.cells.r002.controller, 'qin');
  assert.notDeepEqual(MapModel.boundaries(atlas, ceded).political, original.political);
});

test('administrative groups can be merged, split and moved between parents as atomic transactions', () => {
  const state = MapModel.create(atlas);
  const fused = MapModel.apply(atlas, state, [{type: 'assign-cell', target: 'r003', region: 'r002'},
    {type: 'remove-region', target: 'r003'}, {type: 'move-seat', target: 'r002', site: 'yueyang'}]);
  assert.ok(fused);
  assert.notEqual(MapModel.boundaries(atlas, fused).administrative.length,
    MapModel.boundaries(atlas, state).administrative.length);
  assert.ok(MapModel.adjacentRegions(atlas, fused, 'r002').includes('r005'));
  assert.ok(!MapModel.adjacentRegions(atlas, fused, 'r002').includes('r003'));
  const join = [...atlas.topology.edges].find(([, edge]) => edge.length === 2 &&
    edge.every(({id}) => id === 'r002' || id === 'r003'))[0];
  assert.ok(MapModel.regionBoundary(atlas, state, 'r002').includes(join));
  assert.ok(!MapModel.regionBoundary(atlas, fused, 'r002').includes(join));
  const divided = MapModel.apply(atlas, fused, [
    {type: 'create-region', target: 'new-division', name: '测试区域', level: '游戏地理单元', country: 'qin',
      parent: 'r002', seat: null},
    {type: 'assign-cell', target: 'r003', region: 'new-division'}
  ]);
  assert.equal(divided.regions['new-division'].parent, 'r002');
  assert.equal(divided.regions['new-division'].evidence.kind, 'simulation');
  assert.equal(MapModel.apply(atlas, divided, [{type: 'assign-parent', target: 'r002', parent: 'new-division'}]), null);
  assert.equal(MapModel.apply(atlas, divided, [{type: 'move-seat', target: 'new-division', site: 'yueyang'}]), null);
  assert.equal(MapModel.apply(atlas, divided, [{type: 'remove-region', target: 'r002'}]), null);
});

test('founding, dependencies and annexation preserve sovereign state and can change separately', () => {
  const opening = MapModel.create(atlas);
  const founded = MapModel.apply(atlas, opening, [
    {type: 'create-country', target: 'test-country', name: '测试国', color: '#223344'},
    {type: 'cede-cell', target: 'r003', country: 'test-country'},
    {type: 'set-overlord', target: 'test-country', country: 'qin'}
  ]);
  assert.equal(founded.countries['test-country'].overlord, 'qin');
  assert.equal(founded.cells.r003.sovereign, 'test-country');
  assert.equal(founded.cells.r003.controller, 'qin');
  assert.equal(MapModel.apply(atlas, founded, [{type: 'set-overlord', target: 'qin', country: 'test-country'}]), null);
  const annexed = MapModel.apply(atlas, founded, [{type: 'merge-country', target: 'test-country', successor: 'qin'}]);
  assert.equal(annexed.countries['test-country'].active, false);
  assert.equal(annexed.cells.r003.sovereign, 'qin');
  assert.equal(MapModel.apply(atlas, founded, [{type: 'abolish-country', target: 'qin'}])
    .countries['test-country'].overlord, null);
});

test('army moves use shared edges and its state saves independently of the two Tang scenarios', () => {
  const initial = MapModel.create(atlas);
  const created = MapModel.apply(atlas, initial, [{type: 'create-army', target: 'fixture', name: '测试军',
    country: 'qin', cell: 'r002'}]);
  assert.equal(MapModel.apply(atlas, created, [{type: 'march', target: 'fixture', next: 'r012'}]), null);
  const marching = MapModel.apply(atlas, created, [{type: 'march', target: 'fixture', next: 'r003'},
    {type: 'march-progress', target: 'fixture', progress: .6}]);
  assert.equal(marching.armies.fixture.next, 'r003');
  assert.equal(marching.armies.fixture.progress, .6);
  assert.equal(MapModel.apply(atlas, marching, [{type: 'march-progress', target: 'fixture', progress: .2}]), null);

  const tang = {
    historySimV1: '{"fixture":626}',
    'historySimV1.tang-626': '{"fixture":626}',
    'historySimV1.tang-639': '{"fixture":639}'
  };
  const rows = new Map(Object.entries(tang));
  const storage = {getItem: key => rows.get(key) ?? null, setItem: (key, value) => rows.set(key, value)};
  assert.equal(MapModel.readSave(atlas, storage), null);
  MapModel.writeSave(atlas, marching, storage);
  const loaded = MapModel.readSave(atlas, storage);
  assert.deepEqual(loaded, marching);
  assert.deepEqual(Object.fromEntries([...rows].filter(([key]) => key !== MapModel.saveKey)), tang);
  assert.equal(MapModel.apply(atlas, loaded, [{type: 'march-progress', target: 'fixture', progress: 1}])
    .armies.fixture.cell, 'r003');
  assert.throws(() => MapModel.writeSave(atlas, {...loaded, atlasVersion: 'unknown'}, storage), /引用有误/);
  assert.deepEqual(MapModel.readSave(atlas, storage), marching);
});

test('documented jurisdictions, archaeological anchors and modern river references remain distinct', () => {
  assert.equal(base.administration.length, 22);
  assert.equal(atlas.administration.length, 58);
  assert.equal(new Set(atlas.administration.map(row => row.id)).size, atlas.administration.length);
  for (const row of atlas.administration) {
    assert.ok(atlas.opening.countries[row.country]);
    assert.ok(row.sources.every(source => atlas.sources[source]));
    assert.equal(row.extent, null);
    if (row.referenceCell) {
      assert.equal(atlas.geometry[row.referenceCell].evidence.kind, 'game-unit');
      assert.equal(base.opening.regions[row.referenceCell].administrator, null);
    }
  }
  assert.deepEqual(atlas.administration.filter(row => row.openingStatus === 'attested').map(row => row.id), ['wei-shangjun']);
  assert.equal(atlas.administration.find(row => row.id === 'qin-zheng').openingStatus, 'disputed');
  assert.equal(atlas.administration.find(row => row.id === 'chu-xi').openingStatus, 'continuity');
  assert.notEqual(atlas.administration.find(row => row.id === 'qin-zheng').seat, 'zheng');
  assert.equal(atlas.opening.sites.zheng.coordinate.length, 2);
  assert.equal(rivers.length, 6);
  assert.ok(rivers.every(({lines}) => lines.length && lines.every(line => line.length >= 2 && line.every(atlas.insideMap))));
  for (const issue of atlas.frontierNotes) {
    assert.ok(issue.cells.every(cell => atlas.geometry[cell].evidence.kind === 'game-unit'));
    assert.ok(issue.sources.every(source => atlas.sources[source]));
  }
});

test('administrative references carry their source, evidence status and game-cell comparison separately', () => {
  const entries = atlas.administration.filter(row => row.placement);
  assert.equal(entries.length, 51);
  for (const {id, seat, placement} of entries) {
    assert.equal(atlas.administrationById[id].placement, placement);
    assert.ok(atlas.insideMap(placement.point));
    assert.ok(placement.sources.every(source => Object.hasOwn(atlas.sources, source)));
    assert.ok(placement.matchingCells.every(cell => MapModel.contains(placement.point, atlas.geometry[cell].rings)));
    if (seat) assert.deepEqual(placement.point, atlas.siteLocations[seat].point);
  }
  const {['qin-pu']: pu, ['qin-lantian']: lantian, ['qin-shanming']: shanming,
    ['zhou-gong']: gong, ['chu-yong']: yong, ['zhao-jinyang']: jinyang} = atlas.administrationById;
  for (const row of [pu, lantian, shanming]) assert.match(row.attestation, /前379年/);
  assert.equal(pu.placement, null);
  assert.equal(shanming.placement, null);
  assert.equal(lantian.placement.tgazId, 'hvd_70749');
  assert.equal(gong.openingStatus, 'disputed');
  assert.equal(gong.country, 'zhou');
  assert.equal(atlas.opening.cells[gong.placement.matchingCells[0]].sovereign, 'han');
  assert.equal(yong.level, '故国治地');
  assert.equal(jinyang.placement.kind, 'index');
  assert.deepEqual(jinyang.placement.matchingCells, ['r011']);
});

test('terrain contours use finite projected data without changing any game-unit geometry', () => {
  assert.deepEqual(terrain.map(band => band.level), [500, 1000, 1600, 2500, 3500]);
  for (const {lines} of terrain) {
    assert.ok(lines.length > 0);
    assert.ok(lines.every(line => line.length >= 2 && line.every(atlas.insideMap)));
  }
  assert.equal(terrain.reduce((sum, band) => sum + band.lines.length, 0), 812);
});

test('Yanghua basins, boreholes and the Huayin remnant remain separate research geometry', () => {
  const study = atlas.paleogeography;
  assert.equal(atlas.sources[study.source].license, 'CC BY 3.0');
  assert.match(study.period, /推定最大范围/);
  assert.equal(study.basins.length, 2);
  assert.equal(study.boreholes.length, 9);
  assert.equal(study.boreholes.filter(borehole => borehole.sediments).length, 5);
  assert.ok(study.boreholes.every(borehole => atlas.insideMap(borehole.point)));
  assert.equal(study.remnant.id, 'wei-huayin');
  assert.match(study.remnant.note, /渭河南岸/);
  assert.ok(study.remnant.points.length >= 3 && study.remnant.points.every(atlas.insideMap));
  const [west, east] = study.basins;
  for (const basin of study.basins) {
    assert.deepEqual(basin.points[0], basin.points.at(-1));
    assert.ok(basin.points.length > 4 && basin.points.every(atlas.insideMap));
    assert.ok(Math.abs(basin.digitizedAreaKm2 / basin.publishedAreaKm2 - 1) < .18);
  }
  assert.ok(Math.max(...west.ring.map(([lon]) => lon)) < Math.min(...east.ring.map(([lon]) => lon)));
  const [oldLuo, modernLuo] = study.channels;
  assert.deepEqual([oldLuo.id, modernLuo.id], ['old-luo', 'modern-luo']);
  assert.equal(modernLuo.era, '现代');
  assert.ok(study.channels.every(({points}) => points.length > 2 && points.every(atlas.insideMap)));
  assert.ok(MapModel.contains(oldLuo.points.at(-1), [west.points]));
  assert.ok(!MapModel.contains(modernLuo.points.at(-1), [west.points, east.points]));
  assert.ok(modernLuo.coordinates.at(-1)[0] > oldLuo.coordinates.at(-1)[0] + .4);
  const state = MapModel.create(atlas);
  assert.equal(state.paleogeography, undefined);
  assert.equal(state.cells.west, undefined);
  assert.equal(Object.keys(state.cells).length, 69);
});

test('field and index coordinates remain independent of the prototype cell linked to each settlement', () => {
  assert.equal(Object.keys(atlas.siteLocations).length, 39);
  for (const location of Object.values(atlas.siteLocations)) {
    assert.ok(location.sources.every(source => atlas.sources[source]));
    assert.ok(location.matchingCells.length > 0);
    assert.ok(location.matchingCells.every(cell => MapModel.contains(location.point, atlas.geometry[cell].rings)));
  }
  assert.equal(atlas.siteLocations.zheng.kind, 'survey-point');
  assert.equal(atlas.siteLocations.ying.kind, 'candidate');
  assert.equal(atlas.opening.countries.chu.capital, null);
  assert.deepEqual(atlas.siteLocations.yong.matchingCells, ['r004']);
  assert.equal(atlas.opening.sites.yong.cell, 'r001');
  const state = MapModel.create(atlas);
  const changed = MapModel.apply(atlas, state, [
    {type: 'occupy-cell', target: 'r004', country: 'wei'},
    {type: 'move-capital', target: 'qin', site: 'yong'}
  ]);
  assert.equal(changed.sites.yong.controller, 'qin');
  assert.equal(changed.countries.qin.capital, 'yong');
});

test('batch location records keep marker provenance and preserve prior political play', () => {
  for (const [id] of nationalData.places) {
    const site = atlas.opening.sites[id];
    assert.ok(MapModel.contains(site.point, atlas.geometry[site.cell].rings));
    assert.match(atlas.siteLocations[id].tgazId, /^hvd_[0-9]+$/);
  }
  assert.equal(atlas.opening.sites.yangdi.cell, 'han-yangdi');
  assert.equal(atlas.opening.sites.ye.sovereign, 'wei');
  assert.deepEqual(base.siteLocations.ye.matchingCells, ['r012']);
  assert.equal(base.opening.sites.ye.cell, 'r010');
  assert.deepEqual(atlas.siteLocations.ye.matchingCells, ['wei-ye']);
  assert.equal(atlas.opening.sites.ye.cell, 'wei-ye');

  const older = MapModel.create(base);
  older.atlasVersion = 'warring-361-prototype.3';
  for (const [id] of nationalData.places) delete older.sites[id];
  older.cells.r010.controller = 'zhao';
  const migrated = MapModel.readSave(atlas, {getItem: () => JSON.stringify(older)});
  assert.equal(migrated.cells.r010.controller, 'zhao');
  assert.equal(migrated.sites.ye, undefined);
  assert.equal(migrated.sites.yangdi.sovereign, 'han');
});

test('retrospective Hexi reference points preserve the opening date and prior control', () => {
  const state = MapModel.create(base);
  assert.equal(atlas.siteLocations.shaoliang.kind, 'retrospective');
  assert.equal(atlas.siteLocations.zhongquan.kind, 'retrospective');
  assert.equal(state.sites.shaoliang.sovereign, 'wei');
  assert.equal(state.sites.zhongquan.kind, 'settlement');
  assert.equal(state.sites.zhongquan.sovereign, null);
  assert.equal(state.sites.zhongquan.controller, null);
  assert.equal(state.cells.r002.sovereign, 'qin');
  assert.ok(!atlas.administration.some(entry => entry.name === '重泉' && entry.level === '县'));

  state.atlasVersion = 'warring-361-prototype.2';
  const removed = state.sites.zhongquan;
  delete state.sites.zhongquan;
  state.sites.shaoliang.controller = 'qin';
  const read = () => MapModel.readSave(atlas, {getItem: () => JSON.stringify(state)});
  assert.deepEqual(read().sites.zhongquan, removed);
  assert.equal(read().sites.shaoliang.controller, 'qin');
  state.cells.r002.controller = 'wei';
  assert.equal(read().sites.zhongquan, undefined);
  assert.equal(read().cells.r002.controller, 'wei');
});

test('prototype save migration adds evidence without overwriting previous control or the stored bytes', () => {
  const older = MapModel.create(base);
  older.atlasVersion = 'warring-361-prototype.1';
  for (const [country, city] of [['yan', 'ji'], ['lu', 'qufu'], ['wey', 'diqiu']]) {
    delete older.sites[city];
    older.countries[country].capital = null;
  }
  delete older.sites.chen;
  delete older.sites.shangqiu;
  delete older.sites.zhongquan;
  older.cells.r035.controller = 'qi';
  older.sites.zheng.controller = 'wei';
  older.sites.zheng.coordinate = null;
  const raw = JSON.stringify(older);
  const updated = MapModel.readSave(atlas, {getItem: () => raw, setItem: () => assert.fail('unexpected write')});
  assert.equal(updated.atlasVersion, atlas.version);
  assert.equal(updated.sites.zheng.controller, 'wei');
  assert.deepEqual(updated.sites.zheng.coordinate, atlas.opening.sites.zheng.coordinate);
  assert.equal(updated.sites.ji.sovereign, 'yan');
  assert.equal(updated.countries.yan.capital, null);
  assert.equal(updated.sites.qufu, undefined);
  assert.equal(updated.sites.zhongquan.sovereign, null);
  assert.equal(updated.cells.r035.controller, 'qi');
});

const {patches, alignments, traces} = require('../assets/warring-361/districts.js');
const previousMap = MapModel.compile({...atlas, version: 'warring-361-prototype.6',
  geometry: Object.fromEntries(Object.entries(atlas.geometry).map(([id, geo]) =>
    [id, {...geo, ...(patches[id] ?? base.geometry[id]), evidence: geo.evidence}]))});
const inland = MapModel.compile({...previousMap, version: 'warring-361-prototype.7',
  geometry: Object.fromEntries(Object.entries(previousMap.geometry).map(([id, geo]) =>
    [id, {...geo, ...alignments[id]}]))});
const parentOf = id => atlas.districts[id]?.parent ?? id;
const polygonArea = rings => rings.reduce((area, ring) => area + Math.abs(ring.slice(1)
  .reduce((sum, [x, y], i) => sum + ring[i][0] * y - x * ring[i][1], 0)) / 2, 0);
const segmentLength = key => {
  const [[x, y], [a, b]] = key.split('|').map(point => point.split(',').map(Number));
  return Math.hypot(x - a, y - b);
};

test('terrain districts cover each original footprint, preserve coast and align across all junctions', () => {
  assert.equal(Object.keys(atlas.geometry).length, 69);
  assert.equal(Object.keys(atlas.districts).length, 40);
  assert.equal(new Set(Object.values(atlas.districts).map(d => d.parent)).size, 16);
  assert.equal(new Set(Object.keys(atlas.districts).map(id => atlas.opening.cells[id].sovereign)).size, 14);
  for (const {id, color} of prototype.states) assert.equal(atlas.opening.countries[id].color, color);
  for (const [parent, original] of Object.entries(base.geometry)) {
    const members = Object.keys(atlas.geometry).filter(id => parentOf(id) === parent);
    assert.ok(members.includes(parent));
    const area = members.reduce((sum, id) => sum + polygonArea(previousMap.geometry[id].rings), 0);
    assert.ok(Math.abs(area - polygonArea(original.rings)) < .001, parent);
    const neighbors = new Set(members.flatMap(id => [...inland.topology.neighbors[id]].map(parentOf)));
    neighbors.delete(parent);
    assert.deepEqual(neighbors, base.topology.neighbors[parent]);
    const perimeter = MapModel.cellBoundary(previousMap, id => parentOf(id) === parent);
    const length = keys => keys.reduce((sum, key) => sum + segmentLength(key), 0);
    assert.ok(Math.abs(length(perimeter) - length(MapModel.cellBoundary(base, id => id === parent))) < .0001);
  }
  const coast = model => MapModel.boundaries(model, MapModel.create(model)).exterior
    .reduce((sum, key) => sum + segmentLength(key), 0);
  assert.ok(Math.abs(coast(inland) - coast(base)) < .0001);
  for (const [id, {center}] of Object.entries(atlas.districts)) {
    const record = atlas.administrationById[center];
    const {rings, point, evidence} = atlas.geometry[id];
    assert.equal(record.gameCell, id);
    assert.equal(record.extent, null);
    assert.deepEqual(record.placement.matchingCells, [id]);
    assert.ok(MapModel.contains(point, rings));
    assert.ok(evidence.sources.includes('etopo') && evidence.sources.every(key => atlas.sources[key]));
    assert.equal(evidence.confidence, 'low');
    assert.equal(atlas.opening.cells[id].sovereign, record.country);
    assert.equal(atlas.opening.regions[id].level, '推定游戏分区');
  }
});

test('documented cross-border towns are separately selectable and changes stay local after save', () => {
  const state = MapModel.create(atlas);
  for (const [id, [near]] of Object.entries(nationalData.crossBorder)) {
    const record = atlas.administrationById[id];
    assert.ok(atlas.districts[id].crossBorder);
    assert.notEqual(base.opening.cells[parentOf(id)].sovereign, record.country);
    assert.equal(state.sites[record.seat].cell, id);
    assert.ok([...atlas.topology.neighbors[id]].some(next => parentOf(next) === near &&
      state.cells[next].sovereign === record.country));
  }
  const occupied = MapModel.apply(atlas, state, [{type: 'occupy-site', target: 'ye', country: 'zhao'}]);
  assert.deepEqual(occupied.cells, state.cells);
  const changed = MapModel.apply(atlas, occupied, [
    {type: 'occupy-cell', target: 'wei-ye', country: 'zhao'},
    {type: 'cede-cell', target: 'song-pengcheng', country: 'chu'},
    {type: 'rename-region', target: 'lu-fei', name: '费邑'},
    {type: 'assign-admin', target: 'chu-xi', country: 'han'}
  ]);
  assert.equal(changed.cells['wei-ye'].sovereign, 'wei');
  assert.equal(changed.cells['wei-ye'].controller, 'zhao');
  assert.equal(changed.cells['song-pengcheng'].controller, 'song');
  assert.equal(changed.sites.pengcheng.sovereign, 'song');
  assert.equal(changed.regions['lu-fei'].name, '费邑');
  assert.equal(changed.regions['chu-xi'].administrator, 'han');
  assert.deepEqual(changed.cells.r035, state.cells.r035);
  let raw;
  MapModel.writeSave(atlas, changed, {setItem: (_, value) => { raw = value; }});
  assert.deepEqual(MapModel.readSave(atlas, {getItem: () => raw}), changed);
});

test('every older marching edge maps to a traversable pair while retaining orders, progress and government', () => {
  const old = MapModel.create(base);
  old.regions.r027.name = '本局陈地';
  old.regions.r027.administrator = 'han';
  old.regions.r027.seat = 'xi';
  old.cells.r027.controller = 'qi';
  old.cells.r035.sovereign = 'wei';
  old.sites.xi.controller = 'han';
  old.cells.r003.region = 'r002';
  delete old.regions.r003;
  for (const [cell, adjacent] of Object.entries(base.topology.neighbors)) {
    for (const next of adjacent) {
      old.armies['army-' + cell + '-' + next] = {name: '旧军', country: 'qi', cell, next, progress: .61};
    }
  }
  assert.ok(MapModel.valid(base, old));
  const raw = JSON.stringify(old);
  const result = MapModel.readSave(atlas, {getItem: () => raw, setItem: () => assert.fail('unexpected write')});
  for (const [id, cell] of Object.entries(result.cells)) {
    const ancestor = old.cells[parentOf(id)];
    assert.equal(cell.sovereign, ancestor.sovereign);
    assert.equal(cell.controller, ancestor.controller);
  }
  assert.equal(result.cells['qin-du'].region, 'r002');
  assert.equal(result.cells['chu-xi'].region, 'r027');
  assert.equal(result.regions.r027.seat, 'xi');
  assert.equal(result.sites.xi.cell, 'chu-xi');
  assert.equal(result.sites.xi.controller, 'han');
  assert.equal(result.regions.r027.name, '本局陈地');
  assert.equal(result.regions.r027.administrator, 'han');
  assert.deepEqual(result.countries, old.countries);
  assert.deepEqual(Object.keys(result.armies), Object.keys(old.armies));
  for (const [id, army] of Object.entries(result.armies)) {
    assert.equal(parentOf(army.cell), old.armies[id].cell);
    assert.equal(parentOf(army.next), old.armies[id].next);
    assert.equal(army.progress, .61);
    if (atlas.retiredEdge(army.cell, army.next)) {
      assert.equal(army.retiredLeg, true);
      assert.equal(atlas.topology.neighbors[army.cell].has(army.next), false);
    } else assert.ok(atlas.topology.neighbors[army.cell].has(army.next));
  }
  const done = MapModel.apply(atlas, result, Object.keys(result.armies).map(target =>
    ({type: 'march-progress', target, progress: 1})));
  for (const [id, army] of Object.entries(done.armies)) assert.equal(parentOf(army.cell), old.armies[id].next);
  assert.throws(() => MapModel.readSave(atlas, {getItem: () => JSON.stringify({...old, cells: {}})}), /损坏/);
});

test('all seven dated frontier fragments retain shared edges and exact total lengths', () => {
  assert.equal(Object.keys(atlas.gameplayFrontiers).length, 7);
  const {political} = MapModel.boundaries(atlas, MapModel.create(atlas));
  for (const [id, {route, segments}] of Object.entries(atlas.gameplayFrontiers)) {
    const sum = segments.reduce((length, {key, members}) => {
      assert.ok(political.includes(key));
      if (base.gameplayFrontiers[id]) {
        assert.deepEqual(new Set(members.map(parentOf)), new Set(base.gameplayFrontiers[id].members));
      }
      assert.deepEqual(new Set(members.map(member => atlas.opening.cells[member].sovereign)),
        new Set(atlas.frontierSketches[id].countries));
      return length + segmentLength(key);
    }, 0);
    const original = route.slice(1).reduce((total, pt, i) => total + segmentLength(route[i] + '|' + pt), 0);
    assert.ok(Math.abs(sum - original) < .0001);
  }
  for (const [point, owner] of [
    [[665.91, 285.72], 'r012'], [[814.50, 350.61], 'r035'],
    [[661.15, 470.31], 'r022'], [[436.16, 616.34], 'r032']
  ]) {
    const matches = Object.keys(atlas.geometry).filter(id => MapModel.contains(point, atlas.geometry[id].rings));
    assert.deepEqual(matches.map(parentOf), [owner]);
  }
});

test('north, Suiyang and southern revisions change hit tests without new gaps, lost towns or isolated cells', () => {
  assert.deepEqual(Object.keys(traces).sort(), ['chu-yue-south', 'song-chu-suiyang', 'yan-zhongshan-north']);
  for (const [point, before, after] of [
    [[700, 204], 'r017', 'r037'], [[855, 649], 'r043', 'r028'], [[725, 474], 'r034', 'r027'],
    [[800, 484], 'r028', 'song-xiao'], [[745, 469], 'r034', 'chu-xi']
  ]) {
    const hits = model => Object.keys(model.geometry).filter(id => MapModel.contains(point, model.geometry[id].rings));
    assert.deepEqual(hits(previousMap), [before]);
    assert.deepEqual(hits(atlas), [after]);
  }
  const delta = Object.keys(alignments).reduce((sum, id) => sum + polygonArea(inland.geometry[id].rings)
    - polygonArea(previousMap.geometry[id].rings), 0);
  assert.ok(Math.abs(delta) < .00001);
  assert.deepEqual(inland.topology.neighbors, previousMap.topology.neighbors);
  assert.deepEqual(new Set(MapModel.boundaries(previousMap, previousMap.opening).exterior),
    new Set(MapModel.boundaries(inland, inland.opening).exterior));
  assert.equal(atlas.gameplayFrontiers['qin-wei-comparison'], undefined);
  assert.equal(atlas.administrationById['chu-ku'].openingStatus, 'disputed');
  for (const site of ['shangqiu', 'xiao', 'pengcheng', 'chen', 'lingshou', 'xi']) {
    assert.ok(MapModel.contains(atlas.siteLocations[site].point, atlas.geometry[atlas.opening.sites[site].cell].rings));
  }
});

test('v6 save retains custom seat, territory, city controller and in-flight crossing after a boundary moves', () => {
  const old = MapModel.create(previousMap);
  old.sites['old-town'] = {...structuredClone(old.sites.shangqiu), point: [725, 474], name: '旧档治所'};
  old.regions.r034.seat = 'old-town';
  const world = MapModel.apply(previousMap, old, [
    {type: 'occupy-site', target: 'old-town', country: 'lu'},
    {type: 'cede-cell', target: 'r034', country: 'han'},
    {type: 'create-army', target: 'marching', name: '行军', country: 'song', cell: 'r034'},
    {type: 'march', target: 'marching', next: 'r027'},
    {type: 'march-progress', target: 'marching', progress: .84}
  ]);
  const upgraded = MapModel.readSave(atlas, {getItem: () => JSON.stringify(world),
    setItem: () => assert.fail('unexpected write')});
  assert.deepEqual(upgraded.cells, world.cells);
  assert.deepEqual(upgraded.regions, world.regions);
  assert.deepEqual(upgraded.armies, world.armies);
  assert.deepEqual(upgraded.sites['old-town'], {...world.sites['old-town'], point: atlas.geometry.r034.point});
  world.sites['old-town'].point = [-1, 0];
  assert.throws(() => MapModel.readSave(atlas, {getItem: () => JSON.stringify(world)}), /损坏/);
});

test('period shoreline removes the spurious Qi triangle, keeps towns inland and has no internal rifts', () => {
  const shore = require('../assets/warring-361/shore.js');
  assert.equal(Object.keys(shore).length, 7);
  assert.equal(atlas.geometry.r019.rings.length, 1);
  for (const [id, neighbors] of Object.entries(inland.topology.neighbors)) {
    const unchanged = new Set([...neighbors].filter(other =>
      !(id === 'r016' && other === 'r019' || id === 'r019' && other === 'r016')));
    assert.deepEqual(atlas.topology.neighbors[id], unchanged);
  }
  const outer = new Map();
  for (const [key, sides] of atlas.topology.edges) {
    if (sides.length !== 1) continue;
    const [a, b] = key.split('|');
    for (const [u, v] of [[a, b], [b, a]]) {
      if (!outer.has(u)) outer.set(u, []);
      outer.get(u).push(v);
    }
  }
  const seen = new Set();
  const queue = [outer.keys().next().value];
  for (const vertex of queue) {
    if (seen.has(vertex)) continue;
    seen.add(vertex);
    assert.equal(outer.get(vertex).length, 2, vertex);
    queue.push(...outer.get(vertex));
  }
  assert.equal(seen.size, outer.size);
  assert.ok(MapModel.contains([1010, 199], inland.geometry.r019.rings));
  assert.equal(Object.values(atlas.geometry).some(cell => MapModel.contains([1010, 199], cell.rings)), false);
  assert.ok(!MapModel.contains([1010, 280], inland.geometry.r019.rings));
  assert.ok(MapModel.contains([1010, 280], atlas.geometry.r019.rings));
  for (const id of ['jimo', 'linzi', 'wu', 'kuaiji']) {
    const {cell} = atlas.opening.sites[id];
    assert.ok(MapModel.contains(atlas.siteLocations[id].point, atlas.geometry[cell].rings));
    assert.ok(atlas.geometry[cell].evidence.sources.includes('frontier-map-350'));
    assert.equal(atlas.geometry[cell].evidence.confidence, 'low');
  }
});

test('old crossing can finish exactly once, and new marches cannot traverse the Bohai', () => {
  const start = MapModel.create(inland);
  const orders = [{type: 'create-army', target: 'old', name: '旧档行军', country: 'qi', cell: 'r019'},
    {type: 'march', target: 'old', next: 'r016'}, {type: 'march-progress', target: 'old', progress: .35}];
  assert.equal(MapModel.apply(atlas, MapModel.create(atlas), orders), null);
  start.sites['legacy-port'] = {...structuredClone(start.sites.jimo), point: [1010, 199]};
  const earlier = MapModel.apply(inland, start, orders);
  const current = MapModel.readSave(atlas, {getItem: () => JSON.stringify(earlier)});
  assert.deepEqual(current.sites['legacy-port'].point, atlas.geometry.r019.point);
  assert.equal(current.sites['legacy-port'].cell, 'r019');
  assert.equal(current.armies.old.progress, .35);
  assert.equal(current.armies.old.retiredLeg, true);
  const stored = new Map();
  const storage = {getItem: key => stored.get(key), setItem: (key, value) => stored.set(key, value)};
  MapModel.writeSave(atlas, current, storage);
  const arrived = MapModel.apply(atlas, MapModel.readSave(atlas, storage),
    [{type: 'march-progress', target: 'old', progress: 1}]);
  assert.equal(arrived.armies.old.cell, 'r016');
  assert.equal(arrived.armies.old.retiredLeg, undefined);
  assert.equal(MapModel.apply(atlas, arrived, [{type: 'march', target: 'old', next: 'r019'}]), null);
  current.armies.old.next = 'r003';
  assert.equal(MapModel.valid(atlas, current), false);
});

require('./warring-stage2.test.js');
