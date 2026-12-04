'use strict';

const assert = require('node:assert/strict');

const World = require('../world-23.js');
const Scenarios = require('../scenarios-23.js');
const History = require('../historical-626.js');

const nationalRegister639 = {prefectures: 358, counties: 1551};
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
  const located = Object.entries(world.districts).filter(([key, district]) =>
    world.seats[key]?.geographyId || world.seats[district.seatAt]?.geographyId);
  const circuits = {};
  for (const row of districts) {
    if (row.area) circuits[row.area] = (circuits[row.area] ?? 0) + 1;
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
    recordedGeographicPoints: seats.length,
    tangAdministrativeRecordsWithOwnPoint: seats.filter(seat => seat.sovereign === 'tang' && seat.jurisdiction).length,
    catalogRecordsWithSharedReferencePoint: districts.filter(row => row.seatAt).length,
    catalogRecordsWithLocatedSeat: located.length,
    locatedSeatPctOfCatalog: coveragePct(located.length, districts.length),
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
