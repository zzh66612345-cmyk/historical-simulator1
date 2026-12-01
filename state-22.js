'use strict';

const TangAccounts22 = (() => {
  const limit = 8500;
  const current = new WeakMap();
  const validDate = value => {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(value + 'T12:00Z');
    return Number.isFinite(+date) && date.toISOString().slice(0, 10) === value;
  };
  const civil = ['cash', 'grain', 'silk', 'population'];

  function snapshot(state) {
    const balances = {cash: [state.cash, state.sim21.royal], grain: [state.grain, 0],
      silk: [state.silk, 0], population: [0, 0], debt: [state.sim21.debt, state.sim21.levyArrears]};
    for (const place of state.regions) {
      for (const unit of civil) balances[unit].push(unit === 'population' ? place.pop : place[unit]);
    }
    for (const army of state.armies) balances.grain.push(army.grain21 || 0);
    for (const [unit, values] of Object.entries(balances)) {
      balances[unit] = values.map(value => Math.round(Number.isFinite(value) ? value : 0));
    }
    return balances;
  }

  function divide(amount, weights) {
    const total = weights.reduce((sum, weight) => sum + weight, 0);
    if (!total) return weights.map(() => 0);
    let cumulative = 0;
    return weights.map(weight => {
      const before = Math.round(amount * cumulative / total);
      cumulative += weight;
      return Math.round(amount * cumulative / total) - before;
    });
  }

  function demographics(region) {
    const cohorts = region.cohorts22;
    if (Array.isArray(cohorts) && cohorts.length === 6 && cohorts.every(n => Number.isSafeInteger(n) && n >= 0)) return cohorts;
    return region.cohorts22 = divide(region.pop, [16, 15, 29, 30, 4, 6]);
  }

  function vital(region, births, deaths) {
    const cohort = demographics(region);
    const newborn = divide(births, [51, 49]);
    newborn.forEach((amount, i) => { cohort[i] += amount; });
    const deceased = divide(deaths, cohort.map((count, i) => Math.ceil(count * [2, 2, 1, 1, 5, 5][i])));
    deceased.forEach((amount, i) => { cohort[i] -= Math.min(amount, cohort[i]); });
    for (const [from, to, span] of [[2, 4, 540], [3, 5, 540], [0, 2, 180], [1, 3, 180]]) {
      const aged = Math.floor(cohort[from] / span);
      cohort[from] -= aged;
      cohort[to] += aged;
    }
  }

  function migrate(origin, target, number) {
    const source = demographics(origin);
    const dest = demographics(target);
    divide(number, source).forEach((people, i) => { source[i] -= people; dest[i] += people; });
  }

  function census(region) {
    const counts = demographics(region);
    const group = counts.reduce((sum, count) => sum + count, 0) === region.pop
      ? counts : region.cohorts22 = divide(region.pop, counts.some(Boolean) ? counts : [16, 15, 29, 30, 4, 6]);
    const adults = group[2] + group[3];
    const local = region.local21;
    return {ages: [group[0] + group[1], adults, group[4] + group[5]],
      sexes: [group[0] + group[2] + group[4], group[1] + group[3] + group[5]],
      jobs: divide(adults, [Math.max(1, local.agriculture), Math.max(1, local.craft),
        Math.max(1, local.commerce + local.trade), Math.max(1, local.mining), Math.max(1, region.army),
        Math.max(1, adults * .06)])};
  }

  function init(state) {
    if (!state.accounts22 || !Array.isArray(state.accounts22.rows)) {
      state.accounts22 = {start: state.date, rows: [], next: 1};
    }
    state.accounts22.rates ??= [{date: state.date, rates: {...state.tax}}];
    state.accounts22.next = Math.max(1, state.accounts22.next || 1);
    state.regions.forEach(census);
    state.accounts22.population ??= [];
    if (!state.accounts22.population.length) censusCheckpoint(state);
    if (!current.has(state)) current.set(state, snapshot(state));
  }

  function observe(state) {
    const before = current.get(state);
    if (before) end(state, {before, entries: []}, '存量变动');
  }

  function rates(state, date, updated = false) {
    const history = state.accounts22.rates;
    if (updated && history.at(-1)?.date === date) history.at(-1).rates = {...state.tax};
    else if (updated) history.push({date, rates: {...state.tax}});
    return history.findLast(item => item.date <= date)?.rates;
  }

  function censusCheckpoint(state, persist = true) {
    const history = state.accounts22.population;
    const current = state.regions.map(region => {
      const stats = census(region);
      const local = region.local21;
      return {pop: region.pop, registered: Math.round(local.households * local.registries),
        births: local.births, deaths: local.deaths, migration: local.migration, ...stats};
    });
    const entry = {date: state.date, regions: current};
    if (!persist) return entry;
    if (history.at(-1)?.date === state.date) history[history.length - 1] = entry;
    else history.push(entry);
    if (history.length > 60) history.shift();
    return entry;
  }

  function demographicsAt(state, date) {
    if (date === state.date) return censusCheckpoint(state, false);
    return state.accounts22.population.findLast(entry => entry.date <= date);
  }

  function begin(state) {
    observe(state);
    return {before: snapshot(state), entries: []};
  }

  function record(batch, unit, account, item, change, pair = '') {
    const delta = Math.round(change);
    if (delta) batch.entries.push({unit, account, item, delta, pair});
  }

  function transfer(batch, unit, from, to, item, amount) {
    if (!amount || from === to) return;
    const pair = String(batch.entries.length + 1);
    record(batch, unit, from, item, -amount, pair);
    record(batch, unit, to, item, amount, pair);
  }

  function end(state, batch, item) {
    const after = snapshot(state);
    const net = Object.fromEntries(Object.entries(after).map(([unit, amounts]) => [unit, amounts.map(() => 0)]));
    for (const log of batch.entries) net[log.unit][log.account] += log.delta;
    for (const [unit, amounts] of Object.entries(after)) {
      amounts.forEach((amount, account) =>
        record(batch, unit, account, item, amount - (batch.before[unit][account] || 0) - net[unit][account]));
    }
    current.set(state, after);
    if (!batch.entries.length) return;
    const book = state.accounts22;
    const id = book.next++;
    for (const entry of batch.entries) book.rows.push({...entry, date: state.date, id});
    if (book.rows.length > limit) {
      const boundary = book.rows[book.rows.length - limit].date;
      const first = book.rows.findIndex(entry => entry.date === boundary);
      if (first > 0) {
        book.start = boundary;
        book.rows.splice(0, first);
      }
    }
  }

  function statement(state, unit, from, to, account = null) {
    if (!civil.includes(unit) && unit !== 'debt') throw new RangeError('未知账簿');
    if (![from, to].every(value => validDate(value)) || from > to || to > state.date) throw new RangeError('无效查询日期');
    const balances = snapshot(state)[unit];
    const select = index => account === null || account === index;
    const current = balances.reduce((total, amount, i) => total + (select(i) ? amount : 0), 0);
    const data = state.accounts22.rows.filter(row => row.unit === unit && select(row.account));
    const rows = data.filter(row => row.date >= from && row.date <= to);
    const close = current - data.filter(row => row.date > to).reduce((total, row) => total + row.delta, 0);
    const flow = rows.reduce((sum, row) => sum + row.delta, 0);
    const gross = rows.filter(row => !row.pair || account !== null);
    return {rows, open: close - flow, close, flow, complete: from >= state.accounts22.start,
      income: gross.reduce((total, row) => total + Math.max(0, row.delta), 0),
      outgo: gross.reduce((total, row) => total - Math.min(0, row.delta), 0)};
  }

  return {init, census, censusCheckpoint, demographicsAt, vital, migrate, begin, observe, record, transfer, end, statement, rates};
})();

if (typeof module !== 'undefined') module.exports = TangAccounts22;
