'use strict';

const TangSimulation = (() => {
  const H = typeof module !== 'undefined' ? require('./historical-626.js') : TangHistory;
  const A = typeof module !== 'undefined' ? require('./state-22.js') : TangAccounts22;
  const History = typeof module !== 'undefined' ? require('./history-22.js') : TangHistory22;
  const World = typeof module !== 'undefined' ? require('./world-23.js') : TangWorld23;
  const Works = typeof module !== 'undefined' ? require('./works-22.js') : TangWorks22;
  const DAY = 86400000;
  const LIMIT = 100;
  const STEPS = Object.freeze({'day': 1, 'decad': 10, '1': 1, '3': 3, '6': 6, '12': 12});
  const DIFFICULTY = {
    普通: {upkeep: 0.90, demand: 0.90, disaster: 0.7, diplomacy: 1.16},
    困难: {upkeep: 1, demand: 1, disaster: 1, diplomacy: 1},
    极难: {upkeep: 1.16, demand: 1.12, disaster: 1.26, diplomacy: 0.85}
  };
  const PROJECTS = {
    水利: {days: 120, cost: 18000, grain: 2200, stat: 'irrigation'},
    道路: {days: 90, cost: 12000, grain: 1600, stat: 'road'},
    仓储: {days: 80, cost: 10000, grain: 1400, stat: 'storage'},
    治安: {days: 60, cost: 6500, grain: 700, stat: 'security'},
    工坊: {days: 100, cost: 14000, grain: 1800, stat: 'workshop'},
    矿政: {days: 110, cost: 16000, grain: 1900, stat: 'mine'}
  };
  const TAX = {rent: [0, 12], cloth: [0, 24], labor: [0, 100], market: [0, 30]};
  const LAWS = {赈济常平: 'relief', 州县考课: 'audit', 通商关津: 'commerce', 田亩核籍: 'registry', 州县巡察: 'circuits'};
  const LAW_KEYS = Object.keys(LAWS);
  const LAW_TERMS = [0, 1, 3, 6, 12];
  const DEFAULT_LAW_LEVEL = 3;
  const ORDER_TYPES = new Set(['tax', 'law', 'project', 'relief', 'training', 'registry', 'treaty',
    'debt', 'transfer', 'markets', 'assignment', 'discipline', 'division']);
  const finite = (value, fallback = 0) => Number.isFinite(value) ? value : fallback;
  const bounded = (value, min, max) => Math.min(max, Math.max(min, value));
  const natural = (value, fallback = 0) => Math.max(0, finite(value, fallback));
  const dayOf = value => Date.parse(value + 'T12:00:00Z');
  const dateOf = value => new Date(value).toISOString().slice(0, 10);
  const onDay = (date, days) => dateOf(dayOf(date) + days * DAY);
  const allDays = (from, to) => Math.round((dayOf(to) - dayOf(from)) / DAY);
  const isRecord = value => value && typeof value === 'object' && !Array.isArray(value);

  function targetDate(date, step) {
    if (!Object.prototype.hasOwnProperty.call(STEPS, step)) throw new RangeError('未知推进间隔');
    if (step === 'day' || step === 'decad') return onDay(date, STEPS[step]);
    const next = new Date(dayOf(date));
    const day = next.getUTCDate();
    next.setUTCDate(1);
    next.setUTCMonth(next.getUTCMonth() + STEPS[step] + 1, 0);
    next.setUTCDate(Math.min(day, next.getUTCDate()));
    return dateOf(+next);
  }

  function trim(list, max) {
    if (list.length > max) list.splice(0, list.length - max);
    return list;
  }

  function season(date) {
    const month = Number(date.slice(5, 7));
    if (month >= 3 && month <= 5) return {name: '春', work: '整地与播种', yield: 0.35, risks: ['春旱', '霜冻']};
    if (month >= 6 && month <= 8) return {name: '夏', work: '灌溉与防汛', yield: 0.53, risks: ['洪涝', '蝗灾']};
    if (month >= 9 && month <= 11) return {name: '秋', work: '收获与输租', yield: 1.7, risks: ['风灾', '秋涝']};
    return {name: '冬', work: '储粮与休耕', yield: 0.23, risks: ['寒灾', '风雪']};
  }

  function scope(state, index) {
    return Number.isInteger(index) && state.regions[index] ? state.regions[index] : null;
  }

  function initialize(state) {
    if (!isRecord(state.sim21) || state.sim21.schema !== 1) {
      state.sim21 = {schema: 1, seen: H.eras.filter(event => event.date < state.date).map(event => event.id)};
    }
    const sim = state.sim21;
    sim.seed = Number.isInteger(sim.seed) ? sim.seed >>> 0 : 62620904;
    sim.nextId = Number.isSafeInteger(sim.nextId) && sim.nextId > 0 ? sim.nextId : 1;
    sim.royal = natural(sim.royal, Math.min(50000, natural(state.cash) * 0.05));
    sim.debt = natural(sim.debt);
    sim.levyArrears = natural(sim.levyArrears);
    for (const field of ['policies', 'projects', 'ledger', 'archive', 'seen', 'wars', 'treaties', 'statutes']) {
      if (!Array.isArray(sim[field])) sim[field] = [];
    }
    sim.projects = sim.projects.filter(item => isRecord(item) && PROJECTS[item.kind]
      && scope(state, item.region) && Number.isFinite(item.progress) && Number.isFinite(item.days) && item.days > 0);
    sim.policies = sim.policies.filter(item => isRecord(item) && typeof item.title === 'string' && typeof item.text === 'string');
    sim.archive = sim.archive.filter(item => isRecord(item) && typeof item.title === 'string' && typeof item.detail === 'string');
    sim.wars = sim.wars.filter(war => isRecord(war) && state.foreign[war.a] && state.foreign[war.b] && war.a !== war.b);
    sim.treaties = sim.treaties.filter(treaty => isRecord(treaty) && state.foreign[treaty.faction]
      && typeof treaty.until === 'string');
    sim.ledger = sim.ledger.filter(row => isRecord(row) && typeof row.date === 'string'
      && typeof row.account === 'string' && typeof row.item === 'string' && Number.isFinite(row.value));
    sim.laws = isRecord(sim.laws) ? sim.laws : {};
    sim.statutes = sim.statutes.filter(law => isRecord(law) && LAW_KEYS.includes(law.kind)
      && (law.region === -1 || scope(state, law.region)) && typeof law.enabled === 'boolean'
      && Number.isInteger(law.level) && law.level >= 1 && law.level <= 5
      && typeof law.date === 'string' && (law.until === null || typeof law.until === 'string'));
    sim.settings = isRecord(sim.settings) ? sim.settings : {};
    sim.settings.trade = bounded(natural(sim.settings.trade, 1), 0, 2);
    const officers = state.people.filter(person => person.alive && person.name !== state.ruler
      && person.group !== '皇室' && !/罢免|未任命/.test(person.job));
    state.regions.forEach((region, index) => {
      if (!isRecord(region.local21)) region.local21 = {};
      const local = region.local21;
      region.silk = natural(region.silk);
      local.households = Math.max(1, Math.round(region.pop / 5));
      local.registries = bounded(natural(local.registries, 0.73), 0.1, 1);
      local.births = natural(local.births, region.births);
      local.deaths = natural(local.deaths, region.deaths);
      local.migration = finite(local.migration);
      local.agriculture = natural(local.agriculture);
      local.commerce = natural(local.commerce);
      local.craft = natural(local.craft);
      local.mining = natural(local.mining);
      local.trade = natural(local.trade);
      local.price = bounded(natural(local.price, 1), 0.25, 6);
      local.income = natural(local.income);
      local.expense = natural(local.expense);
      local.land = natural(local.land, region.land);
      for (const field of ['annualAccount', 'census']) {
        local[field] = isRecord(local[field]) && Number.isInteger(local[field].year)
          && Number.isSafeInteger(local[field].households) && Number.isSafeInteger(local[field].registered)
          ? local[field] : null;
      }
      for (const field of ['irrigation', 'road', 'storage', 'security', 'workshop', 'mine']) {
        local[field] = bounded(natural(local[field], field === 'storage' && region.storageImproved
          || field === 'road' && region.roadImproved ? 1 : 0), 0, 12);
      }
      if (typeof local.governor !== 'string') local.governor = officers[index]?.name ?? '';
    });
    state.people.forEach(person => {
      if (!isRecord(person.office21)) person.office21 = {};
      const officer = person.office21;
      officer.merit = bounded(finite(officer.merit, 50), 0, 100);
      officer.censure = natural(officer.censure);
      officer.grade = bounded(natural(officer.grade, 5), 1, 9);
      officer.tenure = natural(officer.tenure);
    });
    state.foreign.forEach((nation, index) => {
      if (!isRecord(nation.realm21)) nation.realm21 = {};
      const realm = nation.realm21;
      realm.stability = bounded(natural(realm.stability, 67 + index % 18), 0, 100);
      realm.council = bounded(natural(realm.council, 63), 0, 100);
      realm.trade = natural(realm.trade);
      realm.treasury = natural(realm.treasury, nation.cash);
      realm.policy = typeof realm.policy === 'string' ? realm.policy : '维持国力';
      realm.relations = isRecord(realm.relations) ? Object.fromEntries(Object.entries(realm.relations)
        .filter(([id, value]) => /^\d+$/.test(id) && state.foreign[id] && Number.isFinite(value))) : {};
    });
    state.armies.forEach(army => {
      army.fatigue21 = bounded(natural(army.fatigue21), 0, 100);
      army.grain21 = natural(army.grain21);
      if (army.to === null) {
        if (army.march21?.arrival == null) delete army.march21;
        return;
      }
      const road = H.route(army.at, army.to);
      if (!road) {
        army.to = null;
        delete army.march21;
        return;
      }
      if (!isRecord(army.march21) || typeof army.march21.depart !== 'string'
          || typeof army.march21.eta !== 'string' || !Number.isFinite(army.march21.km)) {
        const ratio = army.total > 0 ? bounded((army.total - army.left) / army.total, 0, 0.98) : 0;
        army.march21 = {km: road.km * ratio, depart: onDay(state.date, -Math.round(ratio * army.total)),
          eta: onDay(state.date, Math.max(1, army.left)), arrival: null};
        army.grain21 ||= Math.round(army.size * 0.023 * Math.max(1, army.left));
      }
    });
    A.init(state);
    History.init(state);
    Works.init(state, PROJECTS);
    return sim;
  }

  function random(sim) {
    sim.seed = (Math.imul(sim.seed, 1664525) + 1013904223) >>> 0;
    return sim.seed / 4294967296;
  }

  function archive(state, type, title, detail) {
    const entry = {date: state.date, type, title, detail};
    trim(state.sim21.archive, 1799).push(entry);
    return entry;
  }

  function message(state, type, title, detail, {region = null, urgent = false, decision = null} = {}) {
    const entry = {id: '21-' + state.sim21.nextId++, date: state.date, title, detail,
      region, urgent, done: !urgent, category: type, decision};
    state.events.unshift(entry);
    if (state.events.length > 700) {
      const removable = state.events.findLastIndex ? state.events.findLastIndex(event => event.done)
        : state.events.map(event => event.done).lastIndexOf(true);
      if (removable >= 0) state.events.splice(removable, 1);
    }
    trim(state.history, 1999).push(state.date + ' ' + title + ' · ' + detail);
    archive(state, type, title, detail);
    return entry;
  }

  function ledger(state, account, item, value) {
    if (!Number.isFinite(value) || !value) return;
    trim(state.sim21.ledger, 899).push({date: state.date, account, item, value: Math.round(value)});
  }

  function openMarch(state, index, to) {
    const army = state.armies[index];
    if (!army || army.to !== null || !scope(state, to)) return {ok: false, reason: '军队、驻地或目的地不可用。'};
    const route = H.route(army.at, to);
    if (!route) return {ok: false, reason: '请选择可经驿道抵达的另一处州治。'};
    const origin = state.regions[army.at];
    const daily = Math.max(1, Math.round(army.size * 0.023));
    const days = Math.ceil(route.legs.reduce((total, leg) => total + leg.km / pace(state, army, origin, leg.terrain), 0) * 1.12);
    const provision = Math.min(origin.grain, Math.ceil(days * daily * 1.18));
    if (provision < daily * 3) return {ok: false, reason: '驻地粮草不足三日，无法出军。'};
    const accounting = A.begin(state);
    origin.grain -= provision;
    army.grain21 = provision;
    army.to = to;
    army.left = army.total = days;
    army.march21 = {km: 0, depart: state.date, eta: onDay(state.date, days), arrival: null};
    A.transfer(accounting, 'grain', army.at + 2, state.regions.length + 2 + index, '行军拨给', provision);
    A.end(state, accounting, '出军');
    ledger(state, '地方粮仓', '行军拨给 · ' + origin.name, -provision);
    message(state, '军事', army.name + '奉令启程', '前往' + state.regions[to].name + '，驿道路程约 ' + route.km + ' 公里。');
    return {ok: true};
  }

  function pace(state, army, origin, factor) {
    const condition = 1 - army.fatigue21 / 180;
    const weather = ['冬', '夏'].includes(season(state.date).name) ? 0.88 : 1;
    return Math.max(7, (24 + origin.local21.road * 0.55) * condition * weather / factor);
  }

  const routeCache = new Map();

  function cachedRoute(from, to) {
    const key = from + '/' + to;
    if (!routeCache.has(key)) routeCache.set(key, H.route(from, to));
    return routeCache.get(key);
  }

  function position(army) {
    if (army.to === null) return H.project(H.places[army.at]);
    const road = cachedRoute(army.at, army.to);
    if (!road) return H.project(H.places[army.at]);
    let km = army.march21?.km ?? 0;
    for (const leg of road.legs) {
      if (km <= leg.km) {
        const fraction = km / leg.km;
        const [x, y] = H.project(H.places[leg.from]);
        const [endX, endY] = H.project(H.places[leg.to]);
        return [x + (endX - x) * fraction, y + (endY - y) * fraction];
      }
      km -= leg.km;
    }
    return H.project(H.places[army.to]);
  }

  function marchDay(state, accounting) {
    for (const [index, army] of state.armies.entries()) {
      const origin = state.regions[army.at];
      if (army.to === null) {
        army.fatigue21 = Math.max(0, army.fatigue21 - 2.2);
        continue;
      }
      const march = army.march21;
      const road = cachedRoute(army.at, army.to);
      let travelled = 0;
      const leg = road.legs.find(part => (travelled += part.km) > march.km) || road.legs.at(-1);
      const ration = Math.max(1, Math.round(army.size * 0.023));
      const enough = army.grain21 >= ration;
      const account = state.regions.length + 2 + index;
      const eaten = Math.min(army.grain21, ration);
      army.grain21 -= eaten;
      A.record(accounting, 'grain', account, '行军军粮', -eaten);
      const movement = pace(state, army, origin, leg.terrain) * (enough ? 1 : 0.56);
      march.km = Math.min(road.km, march.km + movement);
      army.fatigue21 = bounded(army.fatigue21 + (enough ? 1.15 : 3.6) * leg.terrain, 0, 100);
      army.supply = bounded(army.supply + (enough ? -0.18 : -2.4), 0, 100);
      army.left = Math.ceil((road.km - march.km) / movement);
      march.eta = onDay(state.date, army.left);
      if (march.km >= road.km) {
        const target = state.regions[army.to];
        origin.army = Math.max(0, origin.army - army.size);
        target.army += army.size;
        target.grain += army.grain21;
        A.transfer(accounting, 'grain', account, army.to + 2, '归仓军粮', army.grain21);
        army.grain21 = 0;
        army.at = army.to;
        army.to = null;
        march.arrival = state.date;
        message(state, '军事', army.name + '抵达' + target.name, '累计行军 ' + road.km + ' 公里。');
      }
    }
  }

  function lawLevel(state, kind, region) {
    const laws = state.sim21.statutes;
    let national = null;
    for (let i = laws.length - 1; i >= 0; i--) {
      const law = laws[i];
      if (law.kind !== kind || law.date > state.date || law.until && law.until <= state.date) continue;
      if (law.region === region) return law.enabled ? law.level : 0;
      if (law.region === -1 && national === null) national = law.enabled ? law.level : 0;
    }
    return national ?? (state.sim21.laws[LAWS[kind]] ? DEFAULT_LAW_LEVEL : 0);
  }

  function reliefAuthority(state, region) {
    const place = state.regions[region];
    const level = lawLevel(state, '赈济常平', region);
    const reserve = Math.round(place.pop * 0.010 * (0.9 - level * 0.09));
    const allowance = Math.round(place.local21.households * 0.055 + 1500 + level * 1100);
    return {reserve, allowance};
  }

  function issueStatute(state, input, text) {
    const sim = state.sim21;
    const region = input.region ?? -1;
    const until = input.months ? targetDate(state.date, String(input.months)) : null;
    if (!until) sim.statutes = sim.statutes.filter(law => law.kind !== input.kind || law.region !== region);
    sim.statutes.push({kind: input.kind, region, level: input.level ?? DEFAULT_LAW_LEVEL,
      enabled: input.enabled, date: state.date, until, text});
  }

  function expireStatutes(state) {
    const live = [];
    for (const law of state.sim21.statutes) {
      if (!law.until || law.until > state.date) {
        live.push(law);
        continue;
      }
      const place = law.region === -1 ? '全国' : state.regions[law.region].name;
      archive(state, '法令', law.kind + '到期', place + '停止执行此项限期条款，重新按仍有效的法令办理。');
    }
    state.sim21.statutes = live;
  }

  function recordHouseholds(state) {
    const year = Number(state.date.slice(0, 4));
    const registerDue = (year - 626) % 3 === 0;
    for (const region of state.regions) {
      const local = region.local21;
      const entry = {year, households: local.households, registered: Math.round(local.households * local.registries)};
      local.annualAccount = entry;
      if (registerDue) local.census = {...entry};
    }
    archive(state, '户籍', '州县计帐汇总', year + ' 年州县已报年度计帐' + (registerDue ? '及本轮三年户籍。' : '。'));
  }

  function validateOrder(state, input) {
    if (!isRecord(input) || !ORDER_TYPES.has(input.type)) return '请选择可依法执行的政务。';
    const value = input.value;
    const region = scope(state, input.region);
    const candidate = Number.isInteger(input.faction) && state.foreign[input.faction];
    const foreign = candidate && candidate.active !== false ? candidate : null;
    const person = Number.isInteger(input.person) && state.people[input.person];
    const cost = {
      relief: 3000, training: 4500, registry: 1200, treaty: 800,
      project: PROJECTS[input.kind]?.cost ?? 0
    }[input.type] ?? 0;
    if (cost > 0 && state.cash < cost) return '国库余额不足。';
    if (['relief', 'registry', 'project', 'assignment', 'division'].includes(input.type) && !region) return '州治无效。';
    if (input.type === 'tax' && (!isRecord(input.rates) || Object.keys(TAX).some(key =>
      !Number.isFinite(input.rates[key]) || input.rates[key] < TAX[key][0] || input.rates[key] > TAX[key][1]))) return '税率超出游戏法定区间。';
    if (input.type === 'law') {
      if (!LAW_KEYS.includes(input.kind) || typeof input.enabled !== 'boolean') return '法令条目或施行方式无效。';
      if (input.region != null && input.region !== -1 && !region) return '法令的适用州治无效。';
      if (input.months != null && !LAW_TERMS.includes(input.months)) return '请选择有效期限。';
      if (input.level != null && (!Number.isInteger(input.level) || input.level < 1 || input.level > 5)) return '执行力度须为一至五级。';
      if (input.months && state.sim21.statutes.length >= 180) return '限期法令过多，请等待现行条款到期或正式整并。';
    }
    if (input.type === 'project' && (!Object.prototype.hasOwnProperty.call(PROJECTS, input.kind)
      || state.grain < PROJECTS[input.kind].grain || state.work22.items.some(project =>
      project.region === input.region && project.kind === input.kind && !Works.closed(project.status)))) return '工程重复、类型无效或粮草不足。';
    if (input.type === 'division' && ![...History.ten, ...History.fifteen].includes(input.kind)) return '请选择有效监察道。';
    if (input.type === 'relief' && state.grain < 2200) return '中央粮仓不足。';
    if (input.type === 'treaty' && (!foreign || !['互市', '停战', '遣使'].includes(input.kind))) return '外交使节或议项无效。';
    if (['debt', 'transfer', 'markets'].includes(input.type) && (!Number.isSafeInteger(value) || value < 0 || value > 200000)) return '请填写有效的整数。';
    if (input.type === 'debt' && (!value || !['借款', '偿债'].includes(input.kind)
      || input.kind === '偿债' && (value > state.sim21.debt || value > state.cash)
      || input.kind === '借款' && state.sim21.debt + value > 300000)) return '借款超出额度，或偿还额超出欠款和国库余额。';
    if (input.type === 'transfer' && (!value || !['国库拨内库', '内库拨国库'].includes(input.kind)
      || input.kind === '国库拨内库' && value > state.cash
      || input.kind === '内库拨国库' && value > state.sim21.royal)) return '拨款方式或余额无效。';
    if (input.type === 'markets' && value > 2) return '互市程度无效。';
    if (['assignment', 'discipline'].includes(input.type) && (!person?.alive || person.name === state.ruler
      || !['升迁', '罢免', '申饬', '监察'].includes(input.kind) && input.type === 'discipline')) return '任用或考课对象无效。';
    return '';
  }

  function enact(state, input, text, title = '御笔诏书') {
    if (typeof text !== 'string' || !text.trim() || text.length > 2500) return {ok: false, reason: '请填写不超过 2500 字的诏书。'};
    const reason = validateOrder(state, input);
    if (reason) return {ok: false, reason};
    const sim = state.sim21;
    const region = scope(state, input.region);
    const spec = PROJECTS[input.kind];
    const nation = state.foreign[input.faction];
    const person = state.people[input.person];
    const accounting = A.begin(state);
    let expense = 0;
    switch (input.type) {
      case 'tax':
        for (const key of Object.keys(TAX)) state.tax[key] = input.rates[key];
        A.rates(state, state.date, true);
        break;
      case 'law':
        issueStatute(state, input, text.trim());
        break;
      case 'project':
      case 'relief':
      case 'training':
      case 'registry':
        // The department spends resources while delivering measurable work.
        break;
      case 'treaty':
        expense = 800;
        nation.relation = bounded(nation.relation + (input.kind === '停战' ? 22 : 12), -100, 100);
        if (input.kind === '停战') state.wars = state.wars.filter(index => index !== input.faction);
        if (input.kind === '互市') {
          sim.treaties = sim.treaties.filter(item => item.faction !== input.faction);
          sim.treaties.push({faction: input.faction, until: onDay(state.date, 360)});
        }
        break;
      case 'debt': {
        const delta = input.kind === '借款' ? input.value : -input.value;
        sim.debt += delta;
        state.cash += delta;
        ledger(state, '中央', input.kind, delta);
        break;
      }
      case 'transfer': {
        const delta = input.kind === '国库拨内库' ? input.value : -input.value;
        sim.royal += delta;
        state.cash -= delta;
        A.transfer(accounting, 'cash', delta > 0 ? 0 : 1, delta > 0 ? 1 : 0, input.kind, Math.abs(delta));
        ledger(state, '内库', input.kind, delta);
        ledger(state, '中央', input.kind, -delta);
        break;
      }
      case 'markets':
        sim.settings.trade = input.value;
        break;
      case 'assignment':
        for (const place of state.regions) {
          if (place !== region && place.local21.governor === person.name) place.local21.governor = '';
        }
        region.local21.governor = person.name;
        person.job = region.name + '刺史（本局任命）';
        person.office21.tenure = 0;
        break;
      case 'discipline':
        if (input.kind === '监察') {
          message(state, '监察', person.name + '考课', '绩效 ' + Math.round(person.office21.merit) + '，累计申饬 ' + person.office21.censure + ' 次。');
        } else if (input.kind === '升迁') {
          person.office21.grade = Math.max(1, person.office21.grade - 1);
          person.loyalty = bounded(person.loyalty + 6, 0, 100);
        } else {
          person.office21.censure++;
          person.loyalty = bounded(person.loyalty - 7, 0, 100);
          if (input.kind === '罢免') {
            person.job = '罢免（本局决定）';
            for (const local of state.regions) if (local.local21.governor === person.name) local.local21.governor = '';
          }
        }
        break;
    }
    state.cash -= expense;
    ledger(state, '中央', title, -expense);
    trim(sim.policies, 450).push({date: state.date, title, text: text.trim(), type: input.type});
    if (input.type === 'law') {
      const place = region?.name ?? '全国';
      const length = input.months ? input.months + '月' : '常行';
      archive(state, '法令', input.kind, place + ' · ' + length
        + ' · ' + (input.enabled ? '施行，力度 ' + (input.level ?? DEFAULT_LAW_LEVEL) : '停行') + ' · ' + text.trim());
    }
    const project = Works.add(state, input, title, text.trim(), spec);
    archive(state, '诏令', title, text.trim());
    A.end(state, accounting, title);
    return {ok: true, project: project?.id};
  }

  function closeMonth(state) {
    const accounting = A.begin(state);
    const sim = state.sim21;
    const pressure = DIFFICULTY[state.difficulty] || DIFFICULTY.困难;
    const weather = season(state.date);
    const report = {open: state.cash, close: state.cash, income: 0, expense: 0,
      inc: {'州县解送': 0, '关津与互市': 0}, exp: {'军费': 0, '官署俸料': 0, '债息': 0},
      grainIn: 0, grainOut: 0, silkIn: 0, silkOpen: state.silk, silkOut: 0};
    const transfers = [];
    for (let i = 0; i < state.regions.length; i++) {
      const region = state.regions[i];
      const local = region.local21;
      const terrain = H.places[i];
      const commerceLaw = lawLevel(state, '通商关津', i);
      const auditLaw = lawLevel(state, '州县考课', i);
      const circuitLaw = lawLevel(state, '州县巡察', i);
      const registryLaw = lawLevel(state, '田亩核籍', i);
      const officer = state.people.find(person => person.name === local.governor && person.alive);
      const thrift = officer ? (officer.ability + officer.office21.grade * -2) / 100 : 0.44;
      const stability = (region.morale + region.order) / 200;
      const households = Math.max(1, Math.round(region.pop / 5));
      const drought = terrain.climate === '干旱' ? 0.78 : 1;
      const harvest = Math.round(households * 0.39 * weather.yield * drought * (1 + local.irrigation * 0.09)
        * (0.64 + stability * 0.45));
      const consumption = Math.round(region.pop * 0.010 * pressure.demand);
      const rent = Math.min(harvest * 0.38, harvest * state.tax.rent * 0.045 * local.registries);
      const delivered = Math.round(rent);
      const storageLoss = Math.round(region.grain * Math.max(0.002, 0.013 - local.storage * 0.0012));
      const reserve = region.grain + harvest - delivered;
      const seed = weather.name === '春' ? Math.min(reserve, Math.round(households * .015)) : 0;
      const spent = Math.min(reserve - seed, consumption);
      const lossToStore = Math.min(reserve - seed - spent, storageLoss);
      region.grain = reserve - seed - spent - lossToStore;
      A.record(accounting, 'grain', i + 2, '农业入仓', harvest);
      A.record(accounting, 'grain', i + 2, '种粮出仓', -seed);
      A.record(accounting, 'grain', i + 2, '民食支给', -spent);
      A.record(accounting, 'grain', i + 2, '仓储损耗', -lossToStore);
      A.transfer(accounting, 'grain', i + 2, 0, '州县输租', delivered);
      report.grainIn += delivered;
      local.agriculture = harvest;
      local.craft = Math.round(households * (0.065 + local.workshop * 0.018) * stability);
      local.mining = Math.round(households * (terrain.trade.includes('矿') ? 0.075 : 0.034) * (1 + local.mine * 0.18));
      local.commerce = Math.round((local.craft + local.mining + harvest * 0.08) * (0.52 + thrift * 0.49));
      local.trade = Math.round(local.commerce * (0.42 + local.road * 0.07 + sim.settings.trade * 0.10
        + commerceLaw / 30));
      local.price = bounded(consumption / Math.max(1, harvest + region.grain * 0.19)
        * (region.disaster ? 1.24 : 1), 0.25, 6);
      const taxable = Math.round((local.commerce + local.trade) * state.tax.market * 0.047 * local.registries);
      const localIncome = Math.round(taxable * 0.45);
      const adminCost = Math.min(region.cash + localIncome, Math.round(950 + households * 0.004
        + auditLaw * 87 + circuitLaw * 67 + registryLaw * 54));
      local.income = region.lastIncome = localIncome;
      local.expense = region.lastExpense = adminCost;
      region.cash += localIncome - adminCost;
      ledger(state, '地方', region.name + '税入', localIncome);
      ledger(state, '地方', region.name + '官署支出', -adminCost);
      report.inc['州县解送'] += taxable - localIncome;
      A.record(accounting, 'cash', i + 2, '州县市税', taxable);
      A.transfer(accounting, 'cash', i + 2, 0, '州县解送', taxable - localIncome);
      A.record(accounting, 'cash', i + 2, '州县官署', -adminCost);
      const producedSilk = Math.round(local.craft * .019);
      const silkTax = Math.min(Math.round(local.craft * state.tax.cloth * .025 * local.registries),
        region.silk + producedSilk);
      const localSilkUse = Math.min(region.silk + producedSilk - silkTax, Math.ceil(households * .001));
      region.silk += producedSilk - silkTax - localSilkUse;
      report.silkIn += silkTax;
      A.record(accounting, 'silk', i + 2, '工坊生产', producedSilk);
      A.record(accounting, 'silk', i + 2, '州署俸帛', -localSilkUse);
      A.transfer(accounting, 'silk', i + 2, 0, '赋税解送', silkTax);
      const births = Math.round(region.pop * (0.002 + stability * 0.00045));
      const deaths = Math.round(region.pop * (0.0016 + (region.disaster ? 0.0014 : 0)
        + (region.grain < consumption ? 0.0009 : 0)));
      A.vital(region, births, deaths);
      A.record(accounting, 'population', i + 2, '出生', births);
      A.record(accounting, 'population', i + 2, '死亡', -deaths);
      region.pop = Math.max(1, region.pop + births - deaths);
      region.births += births;
      region.deaths += deaths;
      local.births += births;
      local.deaths += deaths;
      if (local.price > 1.6 || region.order < 55) transfers.push([i, Math.round(region.pop * 0.0008)]);
      if (registryLaw && officer && region.cash) {
        local.registries = bounded(local.registries + registryLaw * 0.003 * (0.5 + thrift), 0.1, 1);
      }
      region.order = bounded(region.order + local.security * 0.16 + circuitLaw * 0.13 + (thrift - 0.56) * 1.5, 0, 100);
      region.morale = bounded(region.morale + 0.22 - Math.max(0, state.tax.rent - 2) * 0.47
        - Math.max(0, state.tax.labor - 20) * 0.014, 0, 100);
      if (officer) {
        officer.office21.tenure++;
        officer.office21.merit = bounded(officer.office21.merit + (stability - 0.52) * 3 + thrift - pressure.upkeep, 0, 100);
        if (auditLaw && state.date.slice(5, 7) === '11' && officer.office21.merit < 26 + auditLaw * 3) {
          officer.office21.censure++;
          archive(state, '监察', officer.name + '考课申饬', region.name + '官署绩效未达本局法定考课线。');
        }
      } else {
        const used = new Set(state.regions.map(item => item.local21.governor));
        const successor = state.people.filter(p => p.alive && p.name !== state.ruler && !used.has(p.name)
          && !/罢免|皇子|皇后|皇室/.test(p.job)).sort((a, b) => b.ability - a.ability)[0];
        if (successor) {
          local.governor = successor.name;
          archive(state, '官署', region.name + '署理', successor.name + '由官署委派，暂理日常政务。');
        }
      }
      if (random(sim) < 0.068 * pressure.disaster * (1 - Math.min(0.6, local.irrigation * 0.065))) {
        const kind = weather.risks[Math.floor(random(sim) * weather.risks.length)];
        const loss = Math.min(region.grain, Math.floor(harvest * (0.27 + random(sim) * 0.55)));
        region.grain -= loss;
        A.record(accounting, 'grain', i + 2, '灾害损粮', -loss);
        region.disaster = kind;
        region.morale = bounded(region.morale - 4, 0, 100);
        const localRelief = Math.max(600, Math.round(loss * 0.28));
        const authority = reliefAuthority(state, i);
        if (officer && localRelief <= authority.allowance && region.cash >= localRelief
            && region.grain >= authority.reserve) {
          region.cash -= localRelief;
          A.record(accounting, 'cash', i + 2, '州库赈济', -localRelief);
          const relief = Math.min(region.grain, Math.ceil(loss * .11));
          region.grain -= relief;
          A.record(accounting, 'grain', i + 2, '民间赈粮', -relief);
          region.disaster = null;
          officer.office21.merit = bounded(officer.office21.merit + 3, 0, 100);
          ledger(state, '地方', region.name + '官署救济', -localRelief);
          archive(state, '灾害', region.name + '地方处置 ' + kind, '州县依权限拨付 ' + localRelief + ' 贯救济。');
        } else {
          const reason = !officer ? '州治缺官' : localRelief > authority.allowance ? '超出地方赈济权限' : '州库或存粮不足';
          message(state, '灾害', region.name + kind, '损粮约 ' + loss + ' 石，' + reason + '，请裁决。', {region: i, urgent: true});
        }
      }
    }
    for (const [from, people] of transfers) {
      const origin = state.regions[from];
      const target = state.regions.map((region, at) => ({region, at}))
        .filter(entry => entry.at !== from && cachedRoute(from, entry.at)?.km < 1300 && entry.region.order > origin.order)
        .sort((a, b) => a.region.local21.price - b.region.local21.price)[0]?.region;
      if (!target || !people) continue;
      const moved = Math.min(origin.pop - 1, people);
      A.migrate(origin, target, moved);
      A.transfer(accounting, 'population', from + 2, state.regions.indexOf(target) + 2, '州际迁徙', moved);
      origin.pop -= moved;
      target.pop += moved;
      origin.local21.migration -= moved;
      target.local21.migration += moved;
    }
    state.regions.forEach(region => { region.local21.households = Math.max(1, Math.round(region.pop / 5)); });
    if (state.date.slice(5, 7) === '01') recordHouseholds(state);
    sim.treaties = sim.treaties.filter(treaty => treaty.until >= state.date);
    report.inc['关津与互市'] = Math.round(sim.treaties.reduce((total, treaty) =>
      total + state.foreign[treaty.faction].realm21.trade * 0.19, 0) * sim.settings.trade);
    report.exp['军费'] = Math.round(state.armies.reduce((total, army) => total + army.size
      * (army.to === null ? 0.24 : 0.33), 0) * pressure.upkeep);
    report.exp['官署俸料'] = Math.round((3700 + state.people.filter(person => person.alive).length * 70) * pressure.upkeep);
    report.exp['债息'] = Math.ceil(sim.debt * 0.009);
    report.income = Object.values(report.inc).reduce((a, b) => a + b, 0);
    report.expense = Object.values(report.exp).reduce((a, b) => a + b, 0);
    report.grainOut = Math.min(state.grain + report.grainIn, Math.round(8500 * pressure.demand));
    state.grain += report.grainIn - report.grainOut;
    A.record(accounting, 'grain', 0, '军储与常用出仓', -report.grainOut);
    const silkStipend = Math.min(state.silk + report.silkIn,
      state.people.filter(person => person.alive && person.group !== '皇室').length * 4);
    const silkReward = Math.min(state.silk + report.silkIn - silkStipend,
      state.people.filter(person => person.alive && person.office21.merit >= 80).length * 3);
    const silkPrice = Math.ceil(2 * state.regions.reduce((sum, region) => sum + region.local21.price, 0) / state.regions.length);
    const purchase = Math.min(300, Math.max(0, Math.floor((state.cash + report.income - report.expense) / silkPrice)),
      Math.max(0, 1800 - state.silk - report.silkIn));
    if (purchase) {
      report.exp['采购绢帛'] = purchase * silkPrice;
      report.expense += report.exp['采购绢帛'];
      A.record(accounting, 'silk', 0, '采购入库', purchase);
    }
    A.record(accounting, 'silk', 0, '官署俸帛', -silkStipend);
    A.record(accounting, 'silk', 0, '考课赏赐', -silkReward);
    report.silkOut = silkStipend + silkReward;
    state.silk += report.silkIn + purchase - report.silkOut;
    A.record(accounting, 'cash', 0, '关津与互市', report.inc['关津与互市']);
    state.cash += report.income;
    report.unpaid = 0;
    report.expense = 0;
    for (const [kind, charge] of Object.entries(report.exp)) {
      const paid = Math.min(state.cash, charge);
      state.cash -= paid;
      report.exp[kind] = paid;
      report.expense += paid;
      report.unpaid += charge - paid;
      A.record(accounting, 'cash', 0, kind, -paid);
    }
    if (report.unpaid) {
      sim.levyArrears += report.unpaid;
      A.record(accounting, 'debt', 1, '应付军饷俸料', report.unpaid);
      if (!state.events.some(event => event.decision === 'arrears' && !event.done)) {
        message(state, '财政', '俸料军饷告急', '中央发生 ' + sim.levyArrears + ' 贯未付支出。', {urgent: true, decision: 'arrears'});
      }
    }
    report.close = state.cash;
    state.report = report;
    for (const [name, amount] of Object.entries(report.inc)) ledger(state, '中央', name, amount);
    for (const [name, amount] of Object.entries(report.exp)) ledger(state, '中央', name, -amount);
    advanceForeign(state, pressure);
    advancePeople(state);
    A.censusCheckpoint(state);
    A.end(state, accounting, '月度结算');
  }

  function advanceForeign(state, pressure) {
    const sim = state.sim21;
    for (let i = 0; i < state.foreign.length; i++) {
      const nation = state.foreign[i], realm = nation.realm21;
      if (nation.active === false) continue;
      const volatility = random(sim) - 0.5;
      const tax = Math.max(0, Math.round(nation.population * (0.0005 + realm.stability / 400000)));
      realm.trade = Math.round(tax * (0.23 + realm.council / 300));
      realm.treasury = Math.max(0, realm.treasury + tax + realm.trade - Math.round(nation.army * 0.09));
      nation.cash = realm.treasury;
      nation.population = Math.max(1, Math.round(nation.population * (1 + (realm.stability - 38) / 48000)));
      nation.grain = Math.max(0, nation.grain + Math.round(nation.population * 0.0023 - nation.army * 0.18));
      realm.stability = bounded(realm.stability + volatility * 3 + (nation.grain > nation.army ? 0.4 : -1.8), 0, 100);
      realm.council = bounded(realm.council + (realm.stability - 55) / 23 + volatility * 2, 0, 100);
      nation.power = bounded(nation.power + (realm.stability - 52) * 0.035 + volatility, 0, 100);
      nation.relation = bounded(nation.relation + volatility * 1.8 * pressure.diplomacy, -100, 100);
      if (realm.stability < 34 && realm.council < 45) {
        realm.policy = '平息内部争议';
        nation.army = Math.max(100, Math.round(nation.army * 0.993));
        realm.stability += 2;
      } else {
        realm.policy = nation.relation < -50 ? '边境备御' : '经营粮储与商路';
        if (realm.policy === '边境备御' && realm.treasury > 3000 && nation.grain > nation.army) {
          nation.army += Math.round(nation.army * 0.0045);
        }
      }
      if (realm.stability < 25 && random(sim) < 0.14) {
        realm.stability += 12;
        realm.council += 8;
        realm.succession = (realm.succession ?? 0) + 1;
        archive(state, '外交', nation.name + '权力更迭', '本局政局模拟，内部议政集团重组。');
      }
    }
    for (const group of H.partners) {
      const index = Math.floor(random(sim) * Math.max(1, group.length - 1));
      const a = group[index], b = group[index + 1];
      const left = state.foreign[a], right = state.foreign[b];
      if (!left || !right || left.active === false || right.active === false || sim.wars.some(war => (war.a === a && war.b === b) || (war.b === a && war.a === b))) continue;
      const balance = (left.realm21.stability + right.realm21.stability) / 2;
      const affinity = bounded(finite(left.realm21.relations[b], 3) + (balance - 53) / 12
        - Math.abs(left.power - right.power) / 24, -100, 100);
      left.realm21.relations[b] = affinity;
      right.realm21.relations[a] = affinity;
      if (left.realm21.stability > 47 && left.power - right.power > 23 && random(sim) < 0.18) {
        sim.wars.push({a, b, started: state.date, months: 0});
        archive(state, '外交', left.name + '与' + right.name + '冲突', '独立势力模拟发生边境交战。');
      } else if (affinity > 0 && left.realm21.stability > 45 && right.realm21.stability > 45) {
        left.realm21.treasury += Math.round(right.realm21.trade * 0.03);
        right.realm21.treasury += Math.round(left.realm21.trade * 0.03);
      }
    }
    sim.wars = sim.wars.filter(war => {
      const left = state.foreign[war.a], right = state.foreign[war.b];
      if (left.active === false || right.active === false) return false;
      war.months = natural(war.months) + 1;
      const leftCost = Math.max(1, Math.round(right.army * 0.018));
      const rightCost = Math.max(1, Math.round(left.army * 0.018));
      left.army = Math.max(0, left.army - leftCost);
      right.army = Math.max(0, right.army - rightCost);
      if (war.months < 8 && left.army > 500 && right.army > 500) return true;
      archive(state, '外交', left.name + '与' + right.name + '停战', '兵力与粮饷消耗促成和谈。');
      return false;
    });
    for (const nation of state.foreign) nation.cash = nation.realm21.treasury;
    for (const index of state.wars) {
      const nation = state.foreign[index];
      if (nation.active === false) continue;
      const border = state.regions[index === 3 ? 3 : index === 2 ? 6 : 0];
      const at = state.regions.indexOf(border);
      const defend = state.armies.filter(army => army.at === at && army.to === null)
        .reduce((sum, army) => sum + army.size * army.supply / 100 * (0.56 + army.training / 180), 0);
      if (random(sim) < 0.23 * pressure.upkeep) {
        const lost = nation.army * 0.47 > defend;
        if (lost) {
          if (World.recordBattleControl(state, at, index)) border.occupier = nation.name;
          border.morale = bounded(border.morale - 5, 0, 100);
        } else {
          nation.army = Math.round(nation.army * 0.96);
          if (border.occupier === nation.name && World.recordBattleControl(state, at, null)) border.occupier = null;
        }
        message(state, '军事', border.name + (lost ? '边境告急' : '边军击退来敌'),
          nation.name + '军情已呈报。', {region: at, urgent: lost});
      }
    }
  }

  function advancePeople(state) {
    const sim = state.sim21;
    const year = Number(state.date.slice(0, 4));
    for (const person of state.people) {
      if (!person.alive) continue;
      const age = person.born ? year - person.born : 38;
      if (random(sim) < 0.017 + Math.max(0, age - 55) * 0.0007) {
        person.health = bounded(person.health - 14, 0, 100);
        person.ill = true;
      } else if (person.ill && random(sim) < 0.38) {
        person.health = bounded(person.health + 13, 0, 100);
        person.ill = false;
      }
      if (random(sim) < Math.max(0, age - 58) * 0.00022 + (person.health < 30 ? 0.021 : 0)) {
        person.alive = false;
        message(state, '官署', person.name + '去世', '人物寿命由本局健康与年岁模拟。');
      }
    }
    if (state.people.some(p => p.name === state.ruler && p.alive) && random(sim) < 0.028) {
      const name = '宗室新生儿' + (state.people.filter(p => p.generated).length + 1);
      state.people.push({name, born: year, alive: true, health: 92, ill: false, ability: 40, loyalty: 78,
        job: '皇室子女（模拟）', group: '皇室', generated: true, office21: {merit: 50, grade: 5, tenure: 0, censure: 0}});
      message(state, '皇室', '皇室添丁', name + '出生，属本局架空人物。');
    }
  }

  function timeline(state) {
    for (const event of History.records) {
      const status = History.evaluate(state, event);
      if (!status) continue;
      state.history22.statuses[event.id] = {status, date: state.date};
      if (status === '待机' || status === '本局分歧') {
        archive(state, '国史', event.title + ' · ' + status, '本局前置条件未成立。');
        continue;
      }
      state.sim21.seen.push(event.id);
      if (event.id === 'era') state.era = '贞观';
      message(state, '国史', event.title, event.detail, {urgent: event.id !== 'era', decision: event.id});
    }
  }

  function resolve(state, index, approve, {reject = false} = {}) {
    const event = state.events[index];
    if (!event || event.done || !event.decision) return false;
    const sim = state.sim21;
    const accounting = A.begin(state);
    if (reject) {
      event.done = true;
      if (History.records.some(entry => entry.id === event.decision)) History.action(state, event.decision, false);
      archive(state, '裁决', event.title, '驳回奏议，维持现行措施。');
      return true;
    }
    if (event.decision === 'wei' || event.decision === 'northern') {
      const faction = state.foreign[0];
      faction.relation = bounded(faction.relation + (approve ? 26 : -9), -100, 100);
      if (approve) state.wars = state.wars.filter(i => i !== 0);
      else state.wars = [...new Set([...state.wars, 0])];
    } else if (event.decision === 'circuits') {
      issueStatute(state, {kind: '州县巡察', enabled: approve}, '十道巡察议裁决。');
      if (approve) for (const region of state.regions) region.order = bounded(region.order + 3, 0, 100);
    } else if (['steppe', 'tuyuhun', 'gao', 'xueyantuo'].includes(event.decision)) {
      const reference = History.records.find(entry => entry.id === event.decision);
      const faction = state.foreign[reference.faction];
      faction.relation = bounded(faction.relation + (approve ? 17 : -8), -100, 100);
      if (approve && event.decision === 'xueyantuo') {
        state.foreign[0].relation = bounded(state.foreign[0].relation - 10, -100, 100);
        faction.realm21.policy = '巩固漠北诸部';
      }
      if (approve && event.decision === 'steppe') state.wars = state.wars.filter(id => id !== reference.faction);
      if (approve && event.decision === 'gao') {
        sim.treaties = sim.treaties.filter(treaty => treaty.faction !== reference.faction);
        sim.treaties.push({faction: reference.faction, until: onDay(state.date, 360)});
      }
    } else if (event.decision === 'arrears' && approve) {
      if (sim.royal < sim.levyArrears) return false;
      ledger(state, '内库', '补发俸料军饷', -sim.levyArrears);
      sim.royal -= sim.levyArrears;
      sim.levyArrears = 0;
    }
    if (History.records.some(entry => entry.id === event.decision)
        && !History.action(state, event.decision, approve)) return false;
    if (event.decision === 'shuofang') {
      const faction = state.foreign[7];
      faction.relation = bounded(faction.relation + (approve ? 30 : -18), -100, 100);
      if (approve) {
        faction.power = Math.max(0, faction.power - 18);
        faction.realm21.policy = '本局议和归附';
      }
    }
    event.done = true;
    A.end(state, accounting, event.title);
    archive(state, '裁决', event.title, approve ? '批准议案。' : '交有司另议或改用备御方案。');
    return true;
  }

  function advance(state, step) {
    const started = state.date;
    const target = targetDate(started, step);
    const interrupted = () => state.events.some(event => !event.done)
      || !state.people.some(person => person.name === state.ruler && person.alive);
    while (state.date < target && !interrupted()) {
      const prior = state.date;
      state.date = onDay(state.date, 1);
      if (state.sim21.statutes.length) expireStatutes(state);
      const accounting = A.begin(state);
      marchDay(state, accounting);
      Works.tick(state, season(state.date).name, A, accounting);
      A.end(state, accounting, '日常政务');
      if (prior.slice(0, 7) !== state.date.slice(0, 7)) closeMonth(state);
      timeline(state);
    }
    const days = allDays(started, state.date);
    if (days) archive(state, '日历', '时间推进', '推进 ' + days + ' 日' + (state.date < target ? '，因待裁决事项中断。' : '。'));
    return {days, interrupted: state.date < target};
  }

  return Object.freeze({initialize, targetDate, season, advance, openMarch, cachedRoute, position, enact,
    validateOrder, archive, ledger, resolve, lawLevel, reliefAuthority, lawTerms: LAW_TERMS, projects: PROJECTS,
    laws: LAWS, tax: TAX, difficulty: DIFFICULTY, accounts: A, history: History, works: Works,
    manageWork: (state, id, action, value) => Works.manage(state, id, action, value, archive, PROJECTS, History)});
})();
if (typeof module !== 'undefined') module.exports = TangSimulation;
