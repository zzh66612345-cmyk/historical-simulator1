'use strict';

// Version 5 remains the immutable geometry for decoding and checking old saves.
const Warring361Atlas = (() => {
  const map = typeof module !== 'undefined' ? require('../../warring-map.js') : WarringStatesMap;
  const base = typeof module !== 'undefined' ? require('./base.js') : Warring361Base;
  const data = typeof module !== 'undefined' ? require('./national.js') : Warring361National;
  const {patches, alignments, traces} = typeof module !== 'undefined' ? require('./districts.js') : Warring361Districts;
  const shore = typeof module !== 'undefined' ? require('./shore.js') : Warring361Shore;
  const version = 'warring-361-prototype.8';
  const retiredEdge = (from, to) => from === 'r016' && to === 'r019' || from === 'r019' && to === 'r016';
  const sources = {...base.sources, etopo: {title: 'NOAA NCEI · ETOPO 2022 地势参考',
    url: 'https://oceanwatch.pifsc.noaa.gov/erddap/griddap/ETOPO_2022_v1_60s.html'}};
  const opening = structuredClone(base.opening);
  const {countries, cells, regions, sites} = opening;
  const geometry = {...base.geometry};
  const siteLocations = structuredClone(base.siteLocations);
  const administration = structuredClone(base.administration);
  const districts = {};
  const families = {};
  const parentOf = id => patches[id]?.parent ?? id;
  const membersOf = id => families[id] ?? [id];
  const cited = refs => refs.length > 0 && refs.every(key => Object.hasOwn(sources, key));
  const pointAt = ([lon, lat]) => [52 * lon - 5269, 2239 - 52 * lat];

  for (const [id, country, name, level, attestation, location, refs, seat,
    coordinate, tgazId, origin, openingStatus = 'continuity'] of data.survey) {
    const placement = coordinate ? {
      coordinate, point: pointAt(coordinate), kind: tgazId ? 'gazetteer' : id === 'yan-wuyang' ? 'index' : 'vicinity', tgazId,
      confidence: 'low', sources: tgazId ? ['tgaz-2018'] : refs,
      note: origin + '地望参考。坐标不证明前361年的行政等级或控制范围。'
    } : siteLocations[seat];
    if (!placement || !Object.hasOwn(countries, country) || !cited(refs) || !cited(placement.sources)) {
      throw new Error('战国地方史料缺失 · ' + id);
    }
    if (seat && coordinate) siteLocations[seat] = placement;
    administration.push({id, name, country, level, attestation, location, sources: refs, seat, placement,
      establishmentConfidence: openingStatus === 'disputed' ? 'medium' : 'high',
      openingStatus, extent: null, parent: null});
  }
  const administrationById = Object.fromEntries(administration.map(row => [row.id, row]));
  if (Object.keys(administrationById).length !== administration.length) throw new Error('战国建制标识重复');

  for (const [id, patch] of Object.entries(patches)) {
    const {parent, center, rings, point} = patch;
    const original = base.geometry[parent];
    if (!center) {
      // The neighboring ring needs the same extra junction on each cut edge.
      geometry[id] = {...original, rings};
      continue;
    }
    const row = administrationById[center];
    const group = data.groups[parent];
    const crossing = data.crossBorder[center];
    if (!group?.includes(center) || (group[0] === center ? id !== parent : id !== center)
        || !row?.placement || !map.contains(row.placement.point, rings)
        || !map.contains(point, rings) || !map.contains(point, original.rings)
        || Boolean(crossing) !== (row.country !== base.opening.cells[parent].sovereign)) {
      throw new Error('战国分区与地望不符 · ' + id);
    }
    const refs = new Set(['user-map', 'etopo']);
    for (const key of group) {
      const record = administrationById[key];
      for (const source of [...record.sources, ...record.placement.sources]) refs.add(source);
    }
    const note = (crossing?.[1] ?? '') + '按' + group.map(key => administrationById[key].name).join('、')
      + '等地的位置及地势通行成本试划。分界可信度较低，前361年实际辖境待考。';
    const evidence = {kind: 'game-unit', confidence: 'low', sources: [...refs], note};
    geometry[id] = {rings, point, anchor: row.placement.coordinate, evidence};
    districts[id] = {parent, center, crossBorder: Boolean(crossing)};
    row.gameCell = id;
    cells[id] = {sovereign: row.country, controller: row.country, region: id};
    const uncertain = row.openingStatus === 'disputed' || row.level === '陵墓地望';
    regions[id] = {name: row.name + (uncertain ? '一带' : ''), parent: null, level: '推定游戏分区',
      administrator: uncertain ? null : row.country, seat: uncertain ? null : row.seat, evidence};
  }
  for (const [parent, centers] of Object.entries(data.groups)) {
    families[parent] = centers.map(key => administrationById[key].gameCell);
    if (families[parent].some(id => !id)) throw new Error('战国分区数据需要重新生成 · ' + parent);
  }

  // The prototype names a much later capital here. Use a geographic label
  // in the 361 opening only. Never rename a player's saved region.
  regions.r028.name = '淮水中游';
  const previousGeometry = {...geometry};
  for (const [id, alignment] of Object.entries(alignments)) {
    const center = administrationById[districts[id]?.center];
    const original = geometry[id];
    if (!original || !map.contains(alignment.point, alignment.rings) ||
        center && !map.contains(center.placement.point, alignment.rings)) {
      throw new Error('接界复原偏离已知地方中心 · ' + id);
    }
    const evidence = {...original.evidence, confidence: 'low',
      sources: [...new Set([...original.evidence.sources, 'frontier-map-350'])],
      note: (center ? original.evidence.note : '保留原型游戏地块。') + '部分边线依接界地望和前350年图推定。'};
    geometry[id] = {...original, ...alignment, evidence};
  }

  const earlierMaps = new Map([
    ['warring-361-prototype.6', previousGeometry],
    ['warring-361-prototype.7', {...geometry}]
  ]);
  for (const [id, coast] of Object.entries(shore)) {
    const original = geometry[id];
    const center = administrationById[districts[id]?.center];
    if (!original || !map.contains(coast.point, coast.rings) ||
        center && !map.contains(center.placement.point, coast.rings)) throw new Error('海岸线偏离地望 · ' + id);
    const evidence = {...original.evidence, confidence: 'low',
      sources: [...new Set([...original.evidence.sources, 'frontier-map-350'])],
      note: original.evidence.note + '海岸参照前350年形势图概化，开局海陆位置可信度较低。沿海势力范围另须考证。'};
    geometry[id] = {...original, ...coast, evidence};
  }

  const matching = point => Object.keys(geometry).filter(id => map.contains(point, geometry[id].rings));
  for (const location of Object.values(siteLocations)) location.matchingCells = matching(location.point);
  for (const record of administration) {
    const {id, placement, name, seat, country, gameCell, sources: refs, location} = record;
    if (!placement) continue;
    placement.matchingCells = matching(placement.point);
    if (!base.insideMap(placement.point) || !placement.matchingCells.length) {
      throw new Error('治地参考点在地图范围之外 · ' + id);
    }
    if (!seat) continue;
    if (gameCell || !sites[seat] || !base.siteLocations[seat]) {
      const cell = gameCell ?? placement.matchingCells.find(key => cells[key].sovereign === country);
      if (!cell || sites[seat] && sites[seat].sovereign !== country) throw new Error('治地归属冲突 · ' + id);
      sites[seat] = {name, kind: 'settlement', sovereign: country, controller: country,
        evidence: {kind: 'reconstructed', confidence: 'low', sources: refs, note: location},
        ...sites[seat], cell, point: placement.point, coordinate: placement.coordinate};
    }
  }
  for (const site of Object.values(sites)) {
    if (!map.contains(site.point, geometry[site.cell].rings)) {
      site.cell = membersOf(site.cell).find(id => map.contains(site.point, geometry[id].rings));
    }
  }

  // An old political transaction covered the whole parent. Never replace a
  // transferred city, edited region or army with the revised opening state.
  function migrate(save) {
    const earlier = earlierMaps.get(save.atlasVersion);
    if (earlier) {
      // The .6 and .7 meshes shared the same graph, including a false
      // land bridge across the Bohai. Validate before adapting old orders.
      const neighbors = {...model.topology.neighbors};
      for (const [from, to] of [['r016', 'r019'], ['r019', 'r016']]) {
        neighbors[from] = new Set([...neighbors[from], to]);
      }
      if (!map.valid({...model, version: save.atlasVersion, geometry: earlier, topology: {neighbors}}, save)) return null;
      const revision = structuredClone(save);
      for (const site of Object.values(revision.sites)) {
        const cell = geometry[site.cell];
        if (!map.contains(site.point, cell.rings)) site.point = [...cell.point];
      }
      for (const army of Object.values(revision.armies)) {
        if (retiredEdge(army.cell, army.next)) army.retiredLeg = true;
      }
      revision.atlasVersion = version;
      return revision;
    }
    const old = save.atlasVersion === base.version ? save : base.migrate(save);
    if (!map.valid(base, old)) return null;
    const result = structuredClone(old);
    for (const [parent, members] of Object.entries(families)) {
      const original = old.cells[parent];
      const region = old.regions[original.region];
      const pristine = original.region === parent && region.name === base.opening.regions[parent].name
        && region.level === base.opening.regions[parent].level && !region.seat && !region.parent
        && !region.administrator && region.evidence.kind === 'game-unit'
        && !Object.values(old.regions).some(row => row.parent === parent)
        && !Object.values(old.cells).some(cell => cell !== original && cell.region === parent);
      for (const id of members.slice(1)) {
        result.cells[id] = {...original};
        if (pristine && !Object.hasOwn(result.regions, id)) {
          result.cells[id].region = id;
          result.regions[id] = {...structuredClone(regions[id]), seat: null, administrator: region.administrator};
        }
      }
    }
    for (const site of Object.values(result.sites)) {
      const child = membersOf(site.cell).find(id => map.contains(site.point, geometry[id].rings));
      if (child) site.cell = child;
      else site.point = [...geometry[site.cell].point];
    }
    for (const army of Object.values(result.armies)) {
      if (!army.next || model.topology.neighbors[army.cell].has(army.next)) continue;
      if (retiredEdge(army.cell, army.next)) {
        army.retiredLeg = true;
        continue;
      }
      const destination = membersOf(army.next);
      const source = membersOf(army.cell).find(id => destination.some(next => model.topology.neighbors[id].has(next)));
      if (!source) return null;
      army.cell = source;
      army.next = destination.find(id => model.topology.neighbors[source].has(id));
    }
    result.atlasVersion = version;
    return result;
  }

  const model = map.compile({...base, version, sources, opening, geometry, administration, administrationById,
    siteLocations, districts, migrate, retiredEdge});
  for (const [parent, neighbors] of Object.entries(base.topology.neighbors)) {
    const adjacent = new Set(membersOf(parent).flatMap(id => [...model.topology.neighbors[id]].map(parentOf)));
    adjacent.delete(parent);
    const surviving = [...neighbors].filter(id => !retiredEdge(parent, id));
    if (surviving.length !== adjacent.size || surviving.some(id => !adjacent.has(id))) {
      throw new Error('分区破坏原图相邻关系 · ' + parent);
    }
  }
  const divisionRows = data.divisions.map(([id, name, parents, ...rest]) => {
    const members = parents.flatMap(membersOf).filter(key => !districts[key]?.crossBorder);
    return [id, name, members, ...rest];
  });
  for (const [center, [adjacent, reason]] of Object.entries(data.crossBorder)) {
    const {name, gameCell, country, sources: refs} = administrationById[center];
    if (!membersOf(adjacent).some(id => model.topology.neighbors[gameCell].has(id) && cells[id].sovereign === country)) {
      throw new Error('跨界复原与本国不相邻 · ' + center);
    }
    divisionRows.push(['border-' + center, name + '一带', [gameCell], 'low', reason, refs]);
  }
  model.national = base.indexDivisions(model, divisionRows);
  model.frontierNotes = base.frontierNotes.map(row => ({...row, cells: row.cells.flatMap(membersOf)}));
  const luoyi = model.frontierNotes.find(row => row.cells.includes('r033'));
  luoyi.note = '王城与成周按地望划分游戏区域。东周封巩的时间及东西周的政治分治仍待考证。';

  // A traced frontier may now have several neighbors. Retain the original
  // trace for research, and highlight only still-applicable segments in play.
  function onSegment([x, y], [a, b], [c, d]) {
    return Math.abs(Math.hypot(x - a, y - b) + Math.hypot(x - c, y - d) - Math.hypot(c - a, d - b)) < 1e-6;
  }
  model.gameplayFrontiers = {};
  for (const [id, {members, route}] of Object.entries(base.gameplayFrontiers)) {
    const segments = [];
    for (const [key, sides] of model.topology.edges) {
      if (sides.length !== 2 || !sides.every(side => members.includes(parentOf(side.id)))
          || parentOf(sides[0].id) === parentOf(sides[1].id)) continue;
      const ends = key.split('|').map(pair => pair.split(',').map(Number));
      if (route.some((point, i) => i && ends.every(p => onSegment(p, route[i - 1], point)))) {
        segments.push({key, members: sides.map(side => side.id)});
      }
    }
    if (segments.length < route.length - 1) throw new Error('分区破坏复原疆界 · ' + id);
    model.gameplayFrontiers[id] = {members: [...new Set(segments.flatMap(part => part.members))], route, segments};
  }
  for (const [id, route] of Object.entries(traces)) {
    const sketch = model.frontierSketches[id];
    if (!sketch?.corridor || route.length < 2 || !route.every(point =>
      map.contains(point, [sketch.corridor]) && sketch.line.some(vertex => String(vertex) === String(point)))) {
      throw new Error('接界复原超出考证范围 · ' + id);
    }
    const segments = route.slice(1).map((point, index) => {
      const key = [String(point), String(route[index])].sort().join('|');
      const members = model.topology.edges.get(key)?.map(side => side.id);
      if (members?.length !== 2 || !sketch.countries.every(country =>
        members.some(cell => cells[cell].sovereign === country))) {
        throw new Error('接界复原破坏两侧归属 · ' + id);
      }
      return {key, members};
    });
    model.gameplayFrontiers[id] = {members: [...new Set(segments.flatMap(part => part.members))], route, segments};
  }
  return model;
})();

if (typeof module !== 'undefined') module.exports = Warring361Atlas;
