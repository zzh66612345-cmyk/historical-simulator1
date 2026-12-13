'use strict';

const TangWorld23 = (() => {
  const Scenarios = typeof module !== 'undefined' ? require('./scenarios-23.js') : TangScenarios23;
  const geography = typeof module !== 'undefined' ? require('./assets/atlas-23/geography.js') : AsiaGeography23;
  const idPattern = /^[a-z][a-z0-9-]{0,47}$/;
  const own = (rows, id) => typeof id === 'string' && idPattern.test(id) && Object.hasOwn(rows, id);
  const validTitle = name => typeof name === 'string' && name.trim().length > 0 && name.length <= 80;
  const areaLevels = new Set(['都督府', '道', '州', '县']);
  const tiers = [[1, '亚洲'], [2, '国家'], [4.5, '地方'], [8, '县城']];

  function level(scale) {
    return (tiers.findLast(([threshold]) => scale >= threshold) ?? tiers[0])[1];
  }

  function path(rings, project, closed = true) {
    return rings.map(ring => ring.map((point, i) =>
      (i ? 'L' : 'M') + project(point).map(value => value.toFixed(2)).join(',')).join('') + (closed ? 'Z' : '')).join('');
  }

  // Adjacent units must share an entire edge, not just meet at a corner or overlap in a bounding box.
  function topology(units) {
    const edges = new Map();
    const neighbors = Object.create(null);
    for (const [id, rings] of units) {
      if (Object.hasOwn(neighbors, id)) throw new Error('地理单元编号重复');
      neighbors[id] = new Set();
      for (const ring of rings) {
        if (ring.length < 4 || String(ring[0]) !== String(ring.at(-1))) throw new Error('地理环未闭合');
        for (let i = 1; i < ring.length; i++) {
          const from = ring[i - 1].join(','), to = ring[i].join(',');
          if (from === to) continue;
          const reverse = from > to;
          const key = reverse ? to + '|' + from : from + '|' + to;
          const entry = edges.get(key);
          if (!entry) edges.set(key, [{id, reverse}]);
          else if (entry.length > 1 || entry[0].id === id || entry[0].reverse === reverse) {
            throw new Error('边界拓扑重叠');
          } else {
            entry.push({id, reverse});
            neighbors[id].add(entry[0].id);
            neighbors[entry[0].id].add(id);
          }
        }
      }
    }
    return {edges, neighbors};
  }

  function contains(point, rings) {
    const [x, y] = point;
    let inside = false;
    for (const ring of rings) {
      for (let i = 1; i < ring.length; i++) {
        const [a, b] = ring[i - 1], [c, d] = ring[i];
        if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) inside = !inside;
      }
    }
    return inside;
  }

  let landBounds;
  function landAt(lon, lat) {
    landBounds ??= geography.land.map(([id, rings]) => {
      const bounds = [180, 90, -180, -90];
      for (const [x, y] of rings[0]) {
        bounds[0] = Math.min(bounds[0], x);
        bounds[1] = Math.min(bounds[1], y);
        bounds[2] = Math.max(bounds[2], x);
        bounds[3] = Math.max(bounds[3], y);
      }
      return {id, rings, bounds};
    });
    return landBounds.find(({bounds: [west, south, east, north], rings}) =>
      lon >= west && lon <= east && lat >= south && lat <= north && contains([lon, lat], rings))?.id ?? null;
  }

  function create(scenarioId, includeGazetteer = true) {
    const nations = {tang: {name: '大唐', active: true, capital: 'yong'}};
    const districts = Object.fromEntries(Scenarios.divisions(scenarioId).map(({key, ...row}) =>
      [key, {...row, administrator: row.localCommunity ? null : 'tang', confidence: '有文献记载 · 治所待定位'}]));
    const seats = {};
    const historical = Scenarios.seats(scenarioId, includeGazetteer);
    for (const row of historical) {
      const coordinates = {lon: row.lon, lat: row.lat, geographyId: landAt(row.lon, row.lat)};
      const detail = {...coordinates, name: row.name, parent: row.parent, source: row.source,
        confidence: row.confidence, note: row.note,
        ...(row.gazetteerRef ? {gazetteerRef: row.gazetteerRef} : {}),
        ...(row.locationSource ? {locationSource: row.locationSource} : {})};
      const owner = {'大唐': 'tang', '梁师都': 'liang', '高昌': 'gao', '高句丽': 'goguryeo',
        '百济': 'baekje', '新罗': 'silla', '阿拉伯哈里发国': 'caliphate', '林邑': 'champa', '倭国': 'yamato'}[row.polity] ?? null;
      if (owner && !own(nations, owner)) nations[owner] = {name: row.polity, active: true, capital: null};
      if (owner && ['国都', '割据政权治所'].includes(row.level)) nations[owner].capital = row.key;
      if (areaLevels.has(row.level) && !row.gazetteerRef) districts[row.key] = {...detail, level: row.level, administrator: owner,
        area: Scenarios.areaOf(scenarioId, row.key)};
      seats[row.key] = {...detail, level: row.level, jurisdiction: districts[row.key] ? row.key : row.parent,
        sovereign: owner, military: owner};
    }
    for (const [id, commanded] of Object.entries(Scenarios.commandsAtOpening(scenarioId))) {
      districts[id].commandedDistricts = commanded;
    }
    return {schema: 1, scenarioId, nations, districts, seats, log: []};
  }

  function valid(world, scenarioId) {
    const record = value => value && typeof value === 'object' && !Array.isArray(value);
    if (!record(world) || world.schema !== 1 || world.scenarioId !== scenarioId
        || ![world.nations, world.districts, world.seats].every(record)
        || !Array.isArray(world.log) || world.log.length > 512) return false;
    const {nations, districts, seats} = world;
    const active = id => id === null || own(nations, id) && nations[id].active;
    for (const [id, nation] of Object.entries(nations)) {
      if (!idPattern.test(id) || !record(nation) || !validTitle(nation.name) || typeof nation.active !== 'boolean'
          || nation.capital !== null && !own(seats, nation.capital)) return false;
    }
    for (const [id, district] of Object.entries(districts)) {
      if (!idPattern.test(id) || !record(district) || !validTitle(district.name) || !areaLevels.has(district.level)
          || !active(district.administrator) || district.area != null && !validTitle(district.area)
          || district.note != null && (typeof district.note !== 'string' || district.note.length > 400)
          || district.localCommunity != null && !validTitle(district.localCommunity)
          || district.seatAt != null && !own(seats, district.seatAt)) return false;
      const commanded = district.commandedDistricts;
      if (commanded != null && (district.level !== '都督府' || !Array.isArray(commanded)
          || new Set(commanded).size !== commanded.length || !commanded.every(key =>
            own(districts, key) && districts[key]?.level === '州'))) return false;
      const seen = new Set([id]);
      let parent = district.parent;
      while (parent !== null) {
        if (!own(districts, parent) || seen.has(parent) || !record(districts[parent])) return false;
        seen.add(parent);
        parent = districts[parent].parent;
      }
    }
    for (const [id, seat] of Object.entries(seats)) {
      if (!idPattern.test(id) || !record(seat) || !validTitle(seat.name) ||
          !Number.isFinite(seat.lon) || !Number.isFinite(seat.lat) || Math.abs(seat.lon) > 180 || Math.abs(seat.lat) > 90
          || seat.gazetteerRef != null && (typeof seat.gazetteerRef !== 'string' || !/^hvd_[0-9]{1,12}$/.test(seat.gazetteerRef))
          || seat.locationSource != null && (typeof seat.locationSource !== 'string' || !Object.hasOwn(Scenarios.sources, seat.locationSource))
          || !active(seat.sovereign) || !active(seat.military)
          || seat.jurisdiction !== null && !own(districts, seat.jurisdiction)) return false;
    }
    return world.log.every(row => record(row) && typeof row.date === 'string' && typeof row.type === 'string'
      && typeof row.target === 'string');
  }

  function init(state) {
    if (state.scenario == null) state.scenario = {id: Scenarios.defaultId, dataVersion: Scenarios.versionFor(Scenarios.defaultId), migratedFrom: 'v2.2.1'};
    state.world23 ??= create(state.scenario.id);
    return state.world23;
  }

  function removeDistrict(districts, id) {
    for (const district of Object.values(districts)) {
      if (district.commandedDistricts?.includes(id)) {
        district.commandedDistricts = district.commandedDistricts.filter(key => key !== id);
      }
    }
    delete districts[id];
  }

  function applyOrder(world, order) {
    if (!order || typeof order.type !== 'string') return false;
    const {nations, districts, seats} = world;
    const {type, target, nation, name, parent, destination} = order;
    const active = id => own(nations, id) && nations[id].active;
    if (type === 'occupation' || type === 'cession' || type === 'return') {
      if (!own(seats, target) || !active(nation)) return false;
      const seat = seats[target];
      if (type === 'occupation') seat.military = nation;
      else if (type === 'return') seat.military = seat.sovereign;
      else seat.sovereign = nation;
    } else if (type === 'accession') {
      if (!own(seats, target) || !active(nation)) return false;
      const seat = seats[target];
      if (seat.sovereign !== null || seat.military !== null || seat.jurisdiction !== null) return false;
      seat.sovereign = nation;
      seat.military = nation;
    } else if (type === 'create-country') {
      if (typeof target !== 'string' || !idPattern.test(target) || own(nations, target) || !validTitle(name)) return false;
      nations[target] = {name, active: true, capital: null};
    } else if (type === 'merge-country' || type === 'abolish-country') {
      if (!active(target) || (type === 'merge-country' && (!active(destination) || target === destination))) return false;
      const successor = type === 'merge-country' ? destination : null;
      for (const seat of Object.values(seats)) {
        if (seat.sovereign === target) seat.sovereign = successor;
        if (seat.military === target) seat.military = successor;
      }
      for (const district of Object.values(districts)) {
        if (district.administrator === target) district.administrator = successor;
      }
      nations[target].active = false;
    } else if (type === 'create-district') {
      const local = nation === null && validTitle(order.localCommunity);
      if (typeof target !== 'string' || !idPattern.test(target) || own(districts, target)
          || !validTitle(name) || (!local && !active(nation)) || !areaLevels.has(order.level)) return false;
      districts[target] = {name, level: order.level, parent: parent ?? null, administrator: nation,
        source: Object.hasOwn(Scenarios.sources, order.source) ? order.source : null, confidence: '本局推演'};
      if (order.note != null) districts[target].note = order.note;
      if (order.seatAt != null) districts[target].seatAt = order.seatAt;
      if (local) districts[target].localCommunity = order.localCommunity;
      if (order.atSeat) {
        if (local) return false;
        const site = order.atSeat;
        if (!own(seats, site) || (site !== target && own(seats, target))) return false;
        const seat = seats[site];
        if (!['地理记名', '割据政权治所'].includes(seat.level) || seat.jurisdiction !== null
            || seat.sovereign !== nation || seat.military !== nation
            || Object.values(nations).some(country => country.active && country.capital === site)) return false;
        seat.name = name;
        seat.level = order.level;
        seat.jurisdiction = target;
        seat.source = districts[target].source;
        seat.note = null;
        if (site !== target) {
          seats[target] = seat;
          delete seats[site];
          for (const country of Object.values(nations)) {
            if (country.capital === site) country.capital = target;
          }
          for (const record of Object.values(districts)) {
            if (record.seatAt === site) record.seatAt = target;
          }
        }
      }
    } else if (type === 'reassign-seat') {
      if (!own(seats, target) || !own(districts, destination)) return false;
      seats[target].jurisdiction = destination;
    } else {
      if (!own(districts, target)) return false;
      const district = districts[target];
      if (type === 'rename-district' && validTitle(name)
          && (order.previousName == null || district.name === order.previousName)) district.name = name;
      else if (type === 'reattach-district'
          && (order.previousParent == null || district.parent === order.previousParent)) district.parent = parent ?? null;
      else if (type === 'clear-seat-reference' && district.seatAt === order.previousSeat && own(seats, order.previousSeat)) {
        delete district.seatAt;
      } else if (type === 'appoint-administration' && active(nation)) district.administrator = nation;
      else if (type === 'set-governorate-command' && district.level === '都督府' && Array.isArray(order.commandedDistricts)) {
        district.commandedDistricts = [...order.commandedDistricts];
      } else if (type === 'assign-governorate-command' && district.level === '都督府'
          && own(districts, order.district) && typeof order.enabled === 'boolean') {
        const commands = district.commandedDistricts ?? [];
        if (commands.includes(order.district) === order.enabled) return false;
        district.commandedDistricts = order.enabled ? [...commands, order.district] : commands.filter(key => key !== order.district);
      }
      else if (type === 'abolish-district') {
        if (order.previousParent != null && district.parent !== order.previousParent
            || Object.values(districts).some(row => row.parent === target)
            || Object.values(seats).some(seat => seat.jurisdiction === target)) return false;
        removeDistrict(districts, target);
      } else if (type === 'merge-district' && own(districts, destination) && target !== destination
          && (order.previousParent == null || district.parent === order.previousParent)) {
        if (order.requireNoChildren && Object.values(districts).some(row => row.parent === target)) return false;
        for (const row of Object.values(districts)) if (row.parent === target) row.parent = destination;
        for (const seat of Object.values(seats)) if (seat.jurisdiction === target) seat.jurisdiction = destination;
        removeDistrict(districts, target);
      } else return false;
    }
    return true;
  }

  function draftReform(world, date, orders) {
    if (!world || !Array.isArray(orders) || orders.length === 0) return null;
    const draft = JSON.parse(JSON.stringify(world));
    for (const order of orders) {
      if (!applyOrder(draft, order)) return null;
      draft.log.push({date, type: order.type, target: order.target});
    }
    draft.log = draft.log.slice(-512);
    return valid(draft, world.scenarioId) ? draft : null;
  }

  function applyBatch(state, orders) {
    const draft = draftReform(state.world23, state.date, orders);
    if (!draft) return false;
    state.world23 = draft;
    return true;
  }

  function apply(state, order) {
    init(state);
    return applyBatch(state, [order]);
  }

  function recordBattleControl(state, region, occupyingFaction) {
    const world = state.world23;
    const target = Scenarios.seatForPlace(region, state.scenario?.id);
    const seat = world?.seats[target];
    // Older snapshots and some simulation provinces do not have a linked historical seat.
    if (!seat) return true;
    if (occupyingFaction === null) {
      return seat.military === 'tang' || applyBatch(state, [{type: 'occupation', target, nation: 'tang'}]);
    }
    const name = state.foreign[occupyingFaction]?.name;
    if (!validTitle(name)) return false;
    const known = Object.keys(world.nations).find(id => world.nations[id].name === name && world.nations[id].active);
    const nation = known ?? 'foreign-' + occupyingFaction;
    if (seat.military === nation) return true;
    const orders = [];
    if (!own(world.nations, nation)) orders.push({type: 'create-country', target: nation, name});
    orders.push({type: 'occupation', target, nation});
    return applyBatch(state, orders);
  }

  function canApply(state, orders) {
    return Boolean(draftReform(state.world23, state.date, orders));
  }

  return Object.freeze({geography, level, path, topology, landAt, create, valid, init, apply, applyBatch, canApply, recordBattleControl});
})();

if (typeof module !== 'undefined') module.exports = TangWorld23;
