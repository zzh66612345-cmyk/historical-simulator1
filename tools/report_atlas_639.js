'use strict';

const World = require('../world-23.js');
const Scenarios = require('../scenarios-23.js');
const History = require('../historical-626.js');

const nationalRegister639 = {prefectures: 358, counties: 1551};

function catalog(id) {
  const world = World.create(id);
  const districts = Object.values(world.districts);
  const seats = Object.values(world.seats);
  const civil = districts.filter(row => !row.localCommunity);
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
    simulationProvincesLinkedToASeat: History.places.filter(
      place => place.simulated && world.seats[Scenarios.seatForPlace(place.id, id)]
    ).map(place => place.name),
    simulationProvinceCount: History.places.filter(place => place.simulated).length
  };
}

const early = catalog('tang-626');
const late = catalog('tang-639');
console.log(JSON.stringify({
  nationalRegister639,
  'tang-626': early,
  'tang-639': {
    ...late,
    prefectureRegisterCoveragePct: Number((late.civilPrefectures * 100 / nationalRegister639.prefectures).toFixed(1)),
    countyRegisterCoveragePct: Number((late.civilCounties * 100 / nationalRegister639.counties).toFixed(1))
  }
}, null, 2));
