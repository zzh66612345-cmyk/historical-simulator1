'use strict';

// The .8 atlas is also the validation model for the last generation of saves.
const Warring361Second = (() => {
  const map = typeof module !== 'undefined' ? require('../../warring-map.js') : WarringStatesMap;
  const old = typeof module !== 'undefined' ? require('./atlas.js') : Warring361Atlas;
  const data = typeof module !== 'undefined' ? require('./mesh.js') : Warring361Mesh;
  const interim = 'warring-361-prototype.9';
  const version = 'warring-361-prototype.10';
  const sources = {...old.sources,
    'zuo-ai': {title: '《春秋左氏传·哀公》邾、滕与卫', url: 'https://zh.wikisource.org/wiki/春秋左氏傳/哀公'},
    'mengzi-liang': {title: '《孟子·梁惠王下》十二至十五章', url: 'https://zh.wikisource.org/wiki/孟子/梁惠王下'}
  };
  const opening = structuredClone(old.opening);
  const {countries, cells, regions, sites} = opening;
  const profiles = {...old.national.countryProfiles};
  const geometry = {}, families = {};
  const siteLocations = structuredClone(old.siteLocations);
  const administration = structuredClone(old.administration);
  const administrationById = Object.fromEntries(administration.map(row => [row.id, row]));
  const districts = structuredClone(old.districts);
  const minor = [
    ['zou', '邹', '#b78052', 'hvd_45190', '邾、邹地望', '《鲁周公世家》见哀公奔邹，《孟子》记邹鲁冲突。以邹县后世地望约束核心。'],
    ['teng', '滕', '#62968d', 'hvd_45292', '泗水东侧滕地', '《左传》载滕子来朝，《孟子》载滕文公问齐楚。以滕县后世地望约束核心。']
  ];
  for (const [id, name, color, tgazId, core, description] of minor) {
    const refs = ['zuo-ai','mengzi-liang','tgaz-2018'];
    if (id === 'zou') refs.push('lu-history');
    const note = description + '据较早和较晚材料推定开局延续，国都具体位置、独立程度与边界待考。';
    profiles[id] = {core, note, sources: refs};
    countries[id] = {name, color, active: true, capital: null, overlord: null};
    const coordinate = data.small[id];
    const point = [coordinate[0]*52-5269, 2239-coordinate[1]*52];
    siteLocations[id] = {coordinate, point, confidence: 'low', kind: 'retrospective', tgazId, note, sources: refs};
    sites[id] = {name, kind: 'settlement', cell: id, sovereign: id, controller: id, point, coordinate,
      evidence: {kind: 'reconstructed', confidence: 'low', note, sources: refs}};
  }
  for (const [id, {from, owner, ring, point, name, center}] of Object.entries(data.cells)) {
    (families[from] ??= []).push(id);
    const initial = old.opening.regions[from];
    const refs = [...new Set(['user-map', 'etopo', ...profiles[owner].sources, ...initial.evidence.sources,
      ...(administrationById[center]?.sources ?? []), ...(administrationById[center]?.placement?.sources ?? [])])];
    const coastal = old.geometry[from].evidence.sources.includes('frontier-map-350');
    if (coastal && !refs.includes('frontier-map-350')) refs.push('frontier-map-350');
    const evidence = {kind: 'game-unit', confidence: 'low', sources: refs,
      note: profiles[owner].note + ' 本区依地望与现代地势推定，行政层级另见名录。前361年实际辖境待考。'
        + (coastal ? '海岸参照前350年形势图概化，开局海陆位置可信度较低。' : '')};
    geometry[id] = {rings: [ring], point, anchor: [(point[0]+5269)/52,(2239-point[1])/52], evidence};
    cells[id] = {sovereign: owner, controller: owner, region: id};
    regions[id] = {name: name ?? (countries[id]?.name ? countries[id].name + '地' : initial.name),
      level: districts[id] || center ? '推定游戏分区' : '游戏地理单元',
      parent: null, administrator: owner, seat: from === id ? initial.seat : null, evidence};
    if (center) {
      districts[id] = {parent: from, center, crossBorder: false};
      administrationById[center].gameCell = id;
    }
  }
  // Only assign a settlement as the administrative anchor when it is in
  // that opening region. No settlement is synthesized at a relief seed.
  const locate = point => Object.keys(geometry).filter(id => map.contains(point, geometry[id].rings));
  for (const row of administration) {
    if (!row.placement) continue;
    row.placement.matchingCells = locate(row.placement.point);
    if (row.gameCell && !row.placement.matchingCells.includes(row.gameCell)) throw new Error('治地错接 ' + row.id);
  }
  for (const [id, loc] of Object.entries(siteLocations)) {
    loc.matchingCells = locate(loc.point);
    const site = sites[id];
    const target = loc.matchingCells.find(cell => families[site.cell]?.includes(cell)) ?? loc.matchingCells[0];
    if (!target || site.sovereign && cells[target].sovereign !== site.sovereign) throw new Error('城邑错接 ' + id);
    Object.assign(site, {cell:target, point:loc.point, coordinate:loc.coordinate});
  }
  for (const [id,site] of Object.entries(sites)) {
    if (site.sovereign && site.name === regions[site.cell].name) regions[site.cell].seat ??= id;
  }
  // The political-only branch snapshot and the first 104-cell build both
  // wrote .9. Dissolve daughter cells back to the 71-cell graph for that
  // snapshot only. Validate the whole graph before touching any save field.
  const interimGroups = {};
  for (const [id,{owner,from}] of Object.entries(data.cells)) {
    const key = data.small[owner] ? owner : from;
    (interimGroups[key] ??= []).push(id);
  }
  let politicalSnapshot;
  function interimMap() {
    if (politicalSnapshot) return politicalSnapshot;
    const parents = Object.fromEntries(Object.entries(interimGroups)
      .flatMap(([parent,ids]) => ids.map(id => [id,{sovereign:parent}])));
    const rings = map.countryRings(atlas,{cells:parents});
    const neighbors = {};
    for (const [parent,ids] of Object.entries(interimGroups)) {
      neighbors[parent] = new Set(ids.flatMap(id => [...atlas.topology.neighbors[id]].map(k=>parents[k].sovereign)));
      neighbors[parent].delete(parent);
    }
    politicalSnapshot = {...atlas,version:interim,topology:{neighbors},
      geometry:Object.fromEntries(Object.entries(rings).map(([id,outline])=>[id,{rings:outline}])),
      retiredEdge:(a,b)=>old.retiredEdge(a,b) || Boolean(old.topology.neighbors[a]?.has(b) && !neighbors[a].has(b))};
    return politicalSnapshot;
  }
  // Only a previous legal leg can finish once. New orders always use new adjacency.
  const retiredEdge = (a,b) => old.retiredEdge(a,b) || Boolean(b && !atlas.topology.neighbors[a]?.has(b)
    && (old.topology.neighbors[a]?.has(b) || interimMap().topology.neighbors[a]?.has(b)));
  function migrate(save) {
    if (save.atlasVersion === interim && map.valid({...atlas,version:interim},save)) {
      return {...structuredClone(save),atlasVersion:version};
    }
    const snapshot = save.atlasVersion === interim;
    const groups = snapshot ? interimGroups : families;
    const prev = snapshot || save.atlasVersion === old.version ? save : old.migrate(save);
    if (!map.valid(snapshot ? interimMap() : old,prev)) return null;
    const next = structuredClone(prev);
    for (const [from,children] of Object.entries(groups)) {
      // Keep player-created regions, their seats and old sovereignty. Additional
      // historical countries only enter new games, never rewrite a player's war.
      for (const id of children) if (from !== id) next.cells[id] = {...prev.cells[from]};
    }
    for (const [id, site] of Object.entries(next.sites)) {
      // Use corrected coordinates only if the seat can stay in its original
      // administrative unit. Player-assigned seats take precedence.
      const position = siteLocations[id]?.point;
      if (position && groups[site.cell].some(k => map.contains(position,geometry[k].rings))) {
        site.point = [...position];
        site.coordinate = [...siteLocations[id].coordinate];
      }
      const hit = groups[site.cell].find(id => map.contains(site.point,geometry[id].rings));
      if (hit) site.cell = hit;
      else site.point = [...geometry[site.cell].point];
    }
    for (const army of Object.values(next.armies)) {
      if (army.next && retiredEdge(army.cell,army.next)) army.retiredLeg = true;
    }
    next.atlasVersion = version;
    return map.valid(atlas,next) ? next : null;
  }

  const atlas = map.compile({...old, geometry, opening, version, sources, siteLocations, administration,
    administrationById, districts, migrate, retiredEdge, families, countryPoints:data.countries});
  const expand = ids => ids.flatMap(id => families[id]).filter(id => !data.small[cells[id].sovereign]);
  const rows = Object.values(old.national.divisions).map(d =>
    [d.id,d.name,expand(d.members),d.confidence,d.note,d.sources]);
  for (const [id] of minor) {
    const p = profiles[id];
    rows.push([id,p.core,Object.keys(cells).filter(key => cells[key].sovereign === id),'low',p.note,p.sources]);
  }
  atlas.national = old.indexDivisions(atlas,rows,profiles);
  atlas.frontierNotes = old.frontierNotes.map(row => ({...row,cells:expand(row.cells)}));
  atlas.gameplayFrontiers = {};
  for (const [id,{route,segments}] of Object.entries(old.gameplayFrontiers)) {
    const onLine = ([x,y],[a,b],[c,d]) =>
      Math.abs(Math.hypot(x-a,y-b)+Math.hypot(x-c,y-d)-Math.hypot(c-a,d-b)) < 1e-5;
    const parts = [];
    const lines = segments.map(s => s.key.split('|').map(pair => pair.split(',').map(Number)));
    for (const [key,sides] of atlas.topology.edges) {
      if (sides.length !== 2 || cells[sides[0].id].sovereign === cells[sides[1].id].sovereign) continue;
      const ends = key.split('|').map(pair => pair.split(',').map(Number));
      if (lines.some(([a,b]) => ends.every(pt => onLine(pt,a,b)))) parts.push({key,members:sides.map(side => side.id)});
    }
    if (parts.length < segments.length) throw new Error('考证段丢失 ' + id);
    atlas.gameplayFrontiers[id] = {route, segments:parts, members:[...new Set(parts.flatMap(p => p.members))]};
  }
  return atlas;
})();
if (typeof module !== 'undefined') module.exports = Warring361Second;
