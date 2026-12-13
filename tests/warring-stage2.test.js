'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const map = require('../warring-map.js');
const previous = require('../assets/warring-361/atlas.js');
const atlas = require('../assets/warring-361/second.js');
const area = rings => rings.reduce((sum, ring) => sum + ring.slice(1)
  .reduce((s, [x,y],i) => s + (ring[i][0]*y - ring[i][1]*x)/2, 0),0);

function checkRings(state) {
  const countries = map.countryRings(atlas,state);
  for (const [country,rings] of Object.entries(countries)) {
    let measured = 0;
    for (const ring of rings) assert.deepEqual(ring.at(-1),ring[0]);
    for (const [id,{point,rings:cell}] of Object.entries(atlas.geometry)) {
      const mine = String(state.cells[id].sovereign) === country;
      assert.equal(map.contains(point,rings),mine,id);
      if (mine) measured += area(cell);
    }
    assert.ok(Math.abs(area(rings)-measured)<1e-5,country);
  }
  return countries;
}

test('Stage II national coverage, both Wei components, no Qin–Ba or Qin–Shu link', () => {
  const state = map.create(atlas), shapes = checkRings(state);
  assert.equal(Object.keys(shapes).length,18);
  assert.equal(shapes.wei.length,2);
  for (const [id,shape] of Object.entries(shapes)) {
    assert.ok(map.contains(atlas.countryPoints[id],shape));
    const profile = atlas.national.countryProfiles[id];
    assert.ok(profile.note && profile.sources.every(ref => atlas.sources[ref]));
  }
  for (const [id,neighbors] of Object.entries(atlas.topology.neighbors)) {
    assert.ok(neighbors.size);
    for (const other of neighbors) {
      assert.ok(atlas.topology.neighbors[other].has(id));
      if (state.cells[id].sovereign === 'qin') assert.ok(!['ba','shu'].includes(state.cells[other].sovereign));
    }
  }
  const occupied = map.apply(atlas,state,[{type:'occupy-cell',target:'r002',country:'wei'}]);
  assert.deepEqual(map.countryRings(atlas,occupied),shapes);
  assert.ok(map.boundaries(atlas,occupied).occupation.length);
  const changed = map.apply(atlas,occupied,[{type:'cede-cell',target:'r002',country:'wei'}]);
  assert.notDeepEqual(checkRings(changed).qin,shapes.qin);
  assert.equal(changed.sites.yueyang.sovereign,'qin');
});
