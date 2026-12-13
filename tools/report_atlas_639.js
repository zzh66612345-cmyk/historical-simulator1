'use strict';

const assert = require('node:assert/strict');

const World = require('../world-23.js');
const Scenarios = require('../scenarios-23.js');
const History = require('../historical-626.js');

const nationalRegister639 = {
  prefectures: 358,
  counties: 1551,
  source: '《旧唐书》卷三十八与《初学记》卷八所引贞观十三年大簿',
  note: '州府、县总数用于历史参照。正州、正县与各道的完整分类分母仍待核实。'
};
const coveragePct = (count, total) => total ? Number((count * 100 / total).toFixed(1)) : null;

function catalog(id) {
  const world = World.create(id);
  const records = Scenarios.divisions(id);
  assert.equal(new Set(records.map(row => row.key)).size, records.length, '行政名录键应唯一');
  assert.ok(World.valid(world, id), '行政与地理引用应有效');
  const districts = Object.values(world.districts);
  const seats = Object.values(world.seats);
  const civil = districts.filter(row => !row.localCommunity);
  if (id === 'tang-639') {
    const names = new Set();
    for (const row of civil) {
      const key = JSON.stringify([row.level, row.area, row.parent, row.name]);
      assert.ok(!names.has(key), '同一道、同一上级下的正州县名录重复：' + row.name);
      names.add(key);
    }
  }
  const locatedKeys = new Set(Object.entries(world.districts).filter(([key, district]) =>
    world.seats[key]?.geographyId || world.seats[district.seatAt]?.geographyId).map(([key]) => key));
  const circuits = {};
  const coverageByCircuit = {};
  for (const [key, row] of Object.entries(world.districts)) {
    if (!row.area) continue;
    circuits[row.area] = (circuits[row.area] ?? 0) + 1;
    const coverage = coverageByCircuit[row.area] ??= {civilPrefectures: 0, civilCounties: 0, locatedRecords: 0};
    if (locatedKeys.has(key)) coverage.locatedRecords += 1;
    if (!row.localCommunity && row.level === '州') coverage.civilPrefectures += 1;
    if (!row.localCommunity && row.level === '县') coverage.civilCounties += 1;
  }
  return {
    dataVersion: Scenarios.versionFor(id),
    civilPrefectures: civil.filter(row => row.level === '州').length,
    civilCounties: civil.filter(row => row.level === '县').length,
    governorates: districts.filter(row => row.level === '都督府').length,
    locallyGovernedPrefectures: districts.filter(row => row.localCommunity && row.level === '州').length,
    locallyGovernedCounties: districts.filter(row => row.localCommunity && row.level === '县').length,
    catalogRecords: districts.length,
    recordsByCircuit: circuits,
    coverageByCircuit,
    recordedGeographicPoints: seats.length,
    tangAdministrativeRecordsWithOwnPoint: seats.filter(seat => seat.sovereign === 'tang' && seat.jurisdiction).length,
    catalogRecordsWithSharedReferencePoint: districts.filter(row => row.seatAt).length,
    catalogRecordsWithLocatedSeat: locatedKeys.size,
    locatedSeatPctOfCatalog: coveragePct(locatedKeys.size, districts.length),
    civilPrefecturesWithLocatedSeat: [...locatedKeys].filter(key => {
      const district = world.districts[key];
      return district.level === '州' && !district.localCommunity;
    }).length,
    simulationProvincesLinkedToASeat: History.places.filter(
      place => place.simulated && world.seats[Scenarios.seatForPlace(place.id, id)]
    ).map(place => place.name),
    simulationProvinceCount: History.places.filter(place => place.simulated).length
  };
}

const late = catalog('tang-639');
console.log(JSON.stringify({
  nationalRegister639,
  ...(process.argv.includes('--639-only') ? {} : {'tang-626': catalog('tang-626')}),
  'tang-639': {
    ...late,
    prefectureRegisterCoveragePct: coveragePct(late.civilPrefectures, nationalRegister639.prefectures),
    countyRegisterCoveragePct: coveragePct(late.civilCounties, nationalRegister639.counties)
  }
}, null, 2));
