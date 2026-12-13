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

test('Nationwide administrative coverage, seats, cession and regrouping', () => {
  const state = map.create(atlas);
  assert.equal(Object.keys(state.cells).length,104);
  assert.equal(Object.keys(atlas.districts).length,48);
  assert.equal(new Set(Object.values(state.cells).map(c=>c.region)).size,104);
  for (const country of Object.keys(state.countries)) {
    assert.ok(Object.values(state.cells).filter(c=>c.sovereign===country).length>=2);
  }
  for (const [id,cell] of Object.entries(state.cells)) {
    assert.equal(cell.controller,cell.sovereign);
    assert.equal(state.regions[id].administrator,cell.sovereign);
    assert.ok(atlas.geometry[id].anchor.every(Number.isFinite));
    assert.equal(atlas.geometry[id].evidence.confidence,'low');
    assert.equal(Object.keys(atlas.geometry).filter(k =>
      map.contains(atlas.geometry[id].point,atlas.geometry[k].rings)).join(','),id);
  }
  for (const site of Object.values(state.sites)) assert.ok(map.contains(site.point,atlas.geometry[site.cell].rings));
  assert.equal(state.sites.yong.cell,'r004');
  assert.equal(state.sites.yong.cell,atlas.siteLocations.yong.matchingCells[0]);
  const merged=map.apply(atlas,state,[{type:'assign-cell',target:'qin-long',region:'r001'},
    {type:'remove-region',target:'qin-long'}]);
  assert.ok(merged && !merged.regions['qin-long']);
  const split=map.apply(atlas,merged,[{type:'create-region',target:'new',level:'地理单元',name:'新分区',
    parent:null,country:'qin',seat:null},{type:'assign-cell',target:'qin-long',region:'new'},
    {type:'occupy-cell',target:'qin-long',country:'wei'}]);
  assert.ok(map.regionBoundary(atlas,split,'new').length);
  assert.equal(split.cells.r001.controller,'qin');
  assert.equal(split.cells['qin-long'].sovereign,'qin');
  assert.equal(split.cells['qin-long'].controller,'wei');
});

test('Legacy split retains custom rule, seat, army in transit and storage, then saves new mesh', () => {
  const old=map.apply(previous,map.create(previous),[
    {type:'rename-region',target:'r035',name:'旧封地'},
    {type:'occupy-cell',target:'r035',country:'song'},
    {type:'cede-cell',target:'r035',country:'qi'},
    {type:'move-seat',target:'r001',site:'yong'},
    {type:'create-army',target:'column',country:'qin',cell:'r001',name:'旧部'},
    {type:'march',target:'column',next:'r041'},{type:'march-progress',target:'column',progress:.6}]);
  assert.ok(old);
  const raw=JSON.stringify(old);
  const storage={raw,getItem(){return this.raw;},setItem(key,v){assert.equal(key,map.saveKey);this.raw=v;}};
  const state=map.readSave(atlas,storage);
  assert.equal(storage.raw,raw);
  for (const id of atlas.families.r035) assert.deepEqual(state.cells[id],old.cells.r035);
  assert.equal(state.regions.r035.name,'旧封地');
  assert.equal(state.regions.r001.seat,'yong');
  assert.equal(state.armies.column.progress,.6);
  assert.ok(state.armies.column.retiredLeg);
  const arrived=map.apply(atlas,state,[{type:'march-progress',target:'column',progress:1}]);
  assert.equal(arrived.armies.column.cell,'r041');
  assert.equal(map.apply(atlas,arrived,[{type:'march',target:'column',next:'r001'}]),null);
  map.writeSave(atlas,arrived,storage);
  assert.deepEqual(map.readSave(atlas,storage),arrived);
  old.sites.yong.point=[0,0];
  assert.equal(atlas.migrate(old),null);
});

test('Stage II physical layer covers all districts and shares water junctions', () => {
  const landscape = require('../assets/warring-361/landscape.js');
  const hydro = Object.fromEntries(landscape.features.filter(r=>r.kind==='river').map(r=>[r.name,r.points]));
  assert.deepEqual(Object.keys(hydro).slice(0,6),['黄河','长江','淮河','渭河','汉水','济水']);
  const classes = new Set(Object.values(atlas.geometry).map(shape=>landscape.classify(shape.anchor)));
  assert.deepEqual(classes,new Set(landscape.names));
  assert.match(landscape.relief,/^data:image\/webp;base64,UklGR/);
  for (const [k,n] of Object.entries({river:13,wetland:6,ridge:9,landform:7,pass:3,crossing:2,road:13})) {
    assert.equal(landscape.features.filter(f=>f.kind===k).length,n);
  }
  for (const f of landscape.features) {
    assert.ok(f.sources.length && f.sources.every(s=>atlas.sources[s] || landscape.sources[s]),f.name);
    assert.ok(f.points.every(atlas.insideMap) && f.confidence && f.note,f.name);
    if (f.at) assert.ok(Object.values(atlas.geometry).some(g=>map.contains(f.at,g.rings)),f.name);
  }
  for (const [branch,river] of Object.entries({汉水:'长江',渭河:'黄河',泾水:'渭河',汾水:'黄河',
    泗水:'淮河',湘水:'长江',赣水:'长江',岷江:'长江',嘉陵江:'长江'})) {
    assert.ok(hydro[river].some(p=>String(p)===String(hydro[branch].at(-1))),branch);
  }
  for (const name of ['黄河','长江','淮河','济水']) {
    const inland=p=>Object.values(atlas.geometry).some(g=>map.contains(p,g.rings));
    assert.ok(inland(hydro[name].at(-2)) && !inland(hydro[name].at(-1)),name);
  }
});

test('Disambiguate both .9 development saves, reject missing cells and retain small-state occupations', () => {
  const early = map.create(atlas);
  early.atlasVersion='warring-361-prototype.9';
  early.cells.teng.controller='lu';
  assert.equal(atlas.migrate(early).cells['teng-hills'].controller,'teng');
  for (const id of Object.keys(early.cells)) {
    if (previous.geometry[id] || ['zou','teng'].includes(id)) continue;
    delete early.cells[id];
    delete early.regions[id];
  }
  assert.equal(Object.keys(early.cells).length,71);
  const upgraded=map.readSave(atlas,{getItem:()=>JSON.stringify(early)});
  assert.equal(upgraded.cells['teng-hills'].controller,'lu');
  assert.equal(upgraded.cells['teng-hills'].sovereign,'teng');
  assert.equal(upgraded.cells['zou-si'].sovereign,'zou');
  assert.equal(upgraded.cells.r035.sovereign,'lu');
  delete early.cells.r035;
  assert.equal(atlas.migrate(early),null);
});
