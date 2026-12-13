'use strict';

const WarringStatesMap = (() => {
  const Geometry = typeof module !== 'undefined' ? require('./world-23.js') : TangWorld23;
  const scenarioId = 'warring-states-361';
  const saveKey = 'historySimWarringMap.v1';
  const safeId = id => typeof id === 'string' && /^[a-z][a-z0-9-]{0,47}$/.test(id)
    && !['constructor', 'prototype'].includes(id);
  const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const has = (table, id) => safeId(id) && Object.hasOwn(table, id);
  const label = value => typeof value === 'string' && Boolean(value.trim()) && value.length <= 80;
  const pair = value => Array.isArray(value) && value.length === 2 && value.every(Number.isFinite);
  const kinds = new Set(['historical', 'reconstructed', 'game-unit', 'simulation']);
  const confidence = new Set(['high', 'medium', 'low']);
  const siteKinds = new Set(['settlement', 'pass', 'crossing', 'fortification']);

  function cited(value, sources) {
    return record(value) && kinds.has(value.kind) && confidence.has(value.confidence)
      && typeof value.note === 'string' && Boolean(value.note.trim()) && value.note.length <= 600
      && Array.isArray(value.sources) && value.sources.every(id => has(sources, id))
      && (value.kind === 'simulation' || value.sources.length > 0);
  }

  function acyclic(rows, next) {
    for (const [id, row] of Object.entries(rows)) {
      if (!safeId(id) || !record(row)) return false;
      const visited = new Set([id]);
      let parent = row[next];
      while (parent !== null) {
        if (!has(rows, parent) || !record(rows[parent]) || visited.has(parent)) return false;
        visited.add(parent);
        parent = rows[parent][next];
      }
    }
    return true;
  }

  function coordinate(value) {
    return value === null || (pair(value) && Math.abs(value[0]) <= 180 && Math.abs(value[1]) <= 90);
  }

  function compile(atlas) {
    if (!record(atlas) || atlas.scenarioId !== scenarioId || !label(atlas.version)
        || !Array.isArray(atlas.viewBox) || atlas.viewBox.length !== 4
        || !atlas.viewBox.every(Number.isFinite) || atlas.viewBox[2] <= 0 || atlas.viewBox[3] <= 0
        || ![atlas.sources, atlas.geometry, atlas.opening].every(record) || !Object.keys(atlas.geometry).length) {
      throw new Error('战国地图数据格式有误');
    }
    for (const [id, source] of Object.entries(atlas.sources)) {
      if (!safeId(id) || !record(source) || !label(source.title)
          || source.url !== null && (typeof source.url !== 'string' || !/^https:\/\/[^\s]+$/.test(source.url))) {
        throw new Error('地图史料引用有误');
      }
    }
    const [x, y, width, height] = atlas.viewBox;
    const insideMap = point => pair(point) && point[0] >= x && point[0] <= x + width
      && point[1] >= y && point[1] <= y + height;
    for (const [id, cell] of Object.entries(atlas.geometry)) {
      if (!safeId(id) || !record(cell) || !cited(cell.evidence, atlas.sources)
          || !Array.isArray(cell.rings) || !cell.rings.length
          || !cell.rings.every(ring => Array.isArray(ring) && ring.every(insideMap)
            && Math.abs(ring.slice(1).reduce((sum, [u, v], i) => sum + ring[i][0] * v - u * ring[i][1], 0)) > 0)) {
        throw new Error('地图几何或来源有误');
      }
    }
    const topology = Geometry.topology(Object.entries(atlas.geometry).map(([id, cell]) => [id, cell.rings]));
    const model = {...atlas, topology, insideMap};
    if (!valid(model, create(model))) throw new Error('战国地图开局数据存在无效引用');
    return model;
  }

  function create(atlas) {
    const {countries, regions, cells, sites} = structuredClone(atlas.opening);
    return {schema: 1, scenarioId, atlasVersion: atlas.version, countries, regions, cells, sites, armies: {}};
  }

  function contains(point, rings) {
    const [x, y] = point;
    let inside = false;
    for (const ring of rings) {
      for (let i = 1; i < ring.length; i++) {
        const [a, b] = ring[i - 1], [c, d] = ring[i];
        if (a === c && b === d) continue;
        if (x >= Math.min(a, c) && x <= Math.max(a, c) && y >= Math.min(b, d) && y <= Math.max(b, d)
            && Math.abs((x - a) * (d - b) - (y - b) * (c - a)) < 1e-7) return true;
        if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) inside = !inside;
      }
    }
    return inside;
  }

  function inRegion(state, cell, region) {
    for (let current = state.cells[cell].region; current !== null; current = state.regions[current].parent) {
      if (current === region) return true;
    }
    return false;
  }

  function adjacentRegions(atlas, state, region) {
    const result = new Set();
    for (const cell of Object.keys(state.cells)) {
      if (!inRegion(state, cell, region)) continue;
      for (const next of atlas.topology.neighbors[cell]) {
        if (!inRegion(state, next, region)) result.add(state.cells[next].region);
      }
    }
    return [...result].sort();
  }

  function valid(atlas, state) {
    if (!record(state) || state.schema !== 1 || state.scenarioId !== scenarioId || state.atlasVersion !== atlas.version
        || ![state.countries, state.regions, state.cells, state.sites, state.armies].every(record)) return false;
    const {countries, regions, cells, sites, armies} = state;
    if (!acyclic(regions, 'parent') || !acyclic(countries, 'overlord')) return false;
    const active = id => id === null || has(countries, id) && countries[id].active;
    for (const [id, country] of Object.entries(countries)) {
      if (!label(country.name) || !/^#[0-9a-f]{6}$/i.test(country.color) || typeof country.active !== 'boolean'
          || !active(country.overlord) || !country.active && (country.capital !== null || country.overlord !== null)
          || country.capital !== null && (!has(sites, country.capital) || sites[country.capital]?.sovereign !== id
            || sites[country.capital]?.kind !== 'settlement')) return false;
    }
    if (Object.keys(cells).length !== Object.keys(atlas.geometry).length) return false;
    const occupiedRegions = new Set();
    for (const [id, cell] of Object.entries(cells)) {
      if (!has(atlas.geometry, id) || !record(cell) || !has(regions, cell.region)
          || !active(cell.sovereign) || !active(cell.controller)) return false;
      for (let region = cell.region; region !== null; region = regions[region].parent) occupiedRegions.add(region);
    }
    for (const [id, region] of Object.entries(regions)) {
      if (!label(region.name) || !label(region.level) || !active(region.administrator) || !occupiedRegions.has(id)
          || !cited(region.evidence, atlas.sources) || region.seat !== null && !has(sites, region.seat)) return false;
    }
    for (const [id, site] of Object.entries(sites)) {
      if (!safeId(id) || !record(site) || !label(site.name) || !siteKinds.has(site.kind) || !has(cells, site.cell)
          || !active(site.sovereign) || !active(site.controller) || !atlas.insideMap(site.point)
          || !contains(site.point, atlas.geometry[site.cell].rings)
          || !coordinate(site.coordinate) || !cited(site.evidence, atlas.sources)) return false;
    }
    for (const [id, {seat}] of Object.entries(regions)) {
      if (seat !== null && (sites[seat].kind !== 'settlement' || !inRegion(state, sites[seat].cell, id))) return false;
    }
    for (const [id, army] of Object.entries(armies)) {
      if (!safeId(id) || !record(army) || !label(army.name) || !active(army.country) || army.country === null
          || !has(cells, army.cell)
          || (army.retiredLeg === true ? !atlas.retiredEdge?.(army.cell, army.next)
            : army.next !== null && !atlas.topology.neighbors[army.cell].has(army.next))
          || !Number.isFinite(army.progress) || army.progress < 0 || army.progress >= 1
          || army.next === null && army.progress !== 0) return false;
    }
    return true;
  }

  function transferCountry(world, from, to) {
    for (const country of Object.values(world.countries)) {
      if (country.overlord === from) country.overlord = to !== null && country === world.countries[to] ? null : to;
    }
    for (const entity of [...Object.values(world.cells), ...Object.values(world.sites)]) {
      if (entity.sovereign === from) entity.sovereign = to;
      if (entity.controller === from) entity.controller = to;
    }
    for (const region of Object.values(world.regions)) {
      if (region.administrator === from) region.administrator = to;
    }
    for (const [id, army] of Object.entries(world.armies)) {
      if (army.country !== from) continue;
      if (to === null) delete world.armies[id];
      else army.country = to;
    }
    Object.assign(world.countries[from], {active: false, capital: null, overlord: null});
  }

  function change(world, order, atlas) {
    if (!record(order)) return false;
    const {type, target, country, successor, region, name, parent, cell, next, progress} = order;
    const active = id => has(world.countries, id) && world.countries[id].active;
    const entity = table => has(table, target) ? table[target] : null;
    const targetRegion = entity(world.regions);
    const targetCell = entity(world.cells);
    const targetSite = entity(world.sites);
    const targetArmy = entity(world.armies);
    const existingCountry = entity(world.countries);

    switch (type) {
      case 'create-country':
        if (!safeId(target) || existingCountry) return false;
        world.countries[target] = {name, color: order.color, active: true, capital: null, overlord: null};
        break;
      case 'merge-country':
      case 'abolish-country':
        if (!active(target) || type === 'merge-country' && (!active(successor) || successor === target)) return false;
        transferCountry(world, target, type === 'merge-country' ? successor : null);
        break;
      case 'set-overlord':
        if (!active(target) || country !== null && !active(country)) return false;
        existingCountry.overlord = country;
        break;
      case 'move-capital':
        if (!active(target) || !has(world.sites, order.site) || world.sites[order.site].controller !== target) return false;
        existingCountry.capital = order.site;
        break;
      case 'occupy-cell':
      case 'cede-cell':
      case 'occupy-site':
      case 'cede-site': {
        const site = type.endsWith('site');
        const affected = site ? targetSite : targetCell;
        if (!affected || !active(country)) return false;
        if (type.startsWith('occupy')) affected.controller = country;
        else {
          if (site && affected.sovereign !== country && active(affected.sovereign)
              && world.countries[affected.sovereign].capital === target) {
            world.countries[affected.sovereign].capital = null;
          }
          affected.sovereign = country;
        }
        break;
      }
      case 'create-region':
        if (!safeId(target) || targetRegion) return false;
        world.regions[target] = {name, level: order.level, parent, seat: order.seat,
          administrator: country, evidence: {kind: 'simulation', confidence: 'high', note: '本局行政调整', sources: []}};
        break;
      case 'remove-region':
        if (!targetRegion) return false;
        delete world.regions[target];
        break;
      case 'rename-region':
        if (!targetRegion) return false;
        targetRegion.name = name;
        break;
      case 'assign-parent':
        if (!targetRegion) return false;
        targetRegion.parent = parent;
        break;
      case 'assign-admin':
        if (!targetRegion || country !== null && !active(country)) return false;
        targetRegion.administrator = country;
        break;
      case 'assign-cell':
        if (!targetCell) return false;
        targetCell.region = region;
        break;
      case 'move-seat':
        if (!targetRegion) return false;
        targetRegion.seat = order.site;
        break;
      case 'create-army':
        if (!safeId(target) || targetArmy) return false;
        world.armies[target] = {name, country, cell, next: null, progress: 0};
        break;
      case 'march':
        if (!targetArmy || targetArmy.next !== null || !atlas.topology.neighbors[targetArmy.cell]?.has(next)) return false;
        targetArmy.next = next;
        break;
      case 'march-progress':
        if (!targetArmy || targetArmy.next === null || !Number.isFinite(progress)
            || progress < targetArmy.progress || progress > 1) return false;
        if (progress === 1) {
          Object.assign(targetArmy, {cell: targetArmy.next, next: null, progress: 0});
          delete targetArmy.retiredLeg;
        } else targetArmy.progress = progress;
        break;
      default:
        return false;
    }
    return true;
  }

  // A split, merger or secession can update its related references in one transaction.
  function apply(atlas, state, orders) {
    if (!Array.isArray(orders) || !orders.length || !valid(atlas, state)) return null;
    const draft = structuredClone(state);
    for (const order of orders) {
      if (!change(draft, order, atlas)) return null;
    }
    return valid(atlas, draft) ? draft : null;
  }

  function boundaries(atlas, state) {
    const result = {exterior: [], political: [], occupation: [], administrative: []};
    for (const [key, edge] of atlas.topology.edges) {
      const [a, b] = edge.map(({id}) => state.cells[id]);
      if (!b) result.exterior.push(key);
      else if (a.sovereign !== b.sovereign) result.political.push(key);
      else if (a.controller !== b.controller) result.occupation.push(key);
      else if (a.region !== b.region) result.administrative.push(key);
    }
    return result;
  }

  function cellBoundary(atlas, includes) {
    return [...atlas.topology.edges].filter(([, edge]) =>
      edge.filter(({id}) => includes(id)).length === 1).map(([key]) => key);
  }

  function regionBoundary(atlas, state, region) {
    return cellBoundary(atlas, id => inRegion(state, id, region));
  }

  function writeSave(atlas, state, storage) {
    if (!valid(atlas, state)) throw new Error('战国地图存档引用有误');
    storage.setItem(saveKey, JSON.stringify(state));
  }

  // Walk the outside half-edges of the current ownership mesh. Crossing a
  // shared internal edge continues at its twin's successor. This preserves
  // islands, enclaves and vertex-only contacts without guessing a turn angle.
  function countryRings(atlas, state) {
    const all = new Map(), exterior = new Set();
    for (const [id, shape] of Object.entries(atlas.geometry)) {
      for (const ring of shape.rings) {
        const edges = ring.slice(1).map((end, i) => ({
          start: ring[i], end, owner: state.cells[id].sovereign
        }));
        edges.forEach((edge, i) => {
          edge.next = edges[(i + 1) % edges.length];
          all.set(edge.start + '|' + edge.end, edge);
        });
      }
    }
    for (const edge of all.values()) {
      const twin = all.get(edge.end + '|' + edge.start);
      if (twin && twin.owner === edge.owner) edge.twin = twin;
      else exterior.add(edge);
    }
    const shapes = Object.create(null);
    for (const first of exterior) {
      const ring = [first.start];
      let edge = first;
      do {
        if (!exterior.delete(edge)) throw new Error('无法闭合国界');
        ring.push(edge.end);
        edge = edge.next;
        while (edge.twin) edge = edge.twin.next;
      } while (edge !== first);
      (shapes[first.owner] ??= []).push(ring);
    }
    return shapes;
  }

  function readSave(atlas, storage) {
    const raw = storage.getItem(saveKey);
    if (raw === null) return null;
    let state = JSON.parse(raw);
    if (record(state) && state.atlasVersion !== atlas.version && typeof atlas.migrate === 'function') {
      state = atlas.migrate(state);
    }
    if (!valid(atlas, state)) throw new Error('战国地图存档损坏或资料版本不匹配');
    return state;
  }

  return Object.freeze({scenarioId, saveKey, compile, create, valid, apply, boundaries, countryRings,
    contains, adjacentRegions, cellBoundary, regionBoundary, writeSave, readSave});
})();

if (typeof module !== 'undefined') module.exports = WarringStatesMap;
