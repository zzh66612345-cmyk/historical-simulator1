'use strict';

const TangWorks22 = (() => {
  const workKinds = {
    tax: ['民部', '新税制执行', 300, 900, 100, 10],
    law: ['尚书省', '法令施行巡核', 340, 1000, 100, 10],
    relief: ['民部', '赈济转运', 2200, 3000, 2200, 0],
    training: ['兵部', '军队操练', 700, 4500, 520, 18],
    registry: ['民部', '户籍清查', 530, 1200, 180, 10],
    treaty: ['鸿胪寺', '外交交割', 130, 800, 60, 12],
    debt: ['太府寺', '债务核销', 180, 600, 25, 5],
    transfer: ['太府寺', '拨转对账', 150, 450, 20, 4],
    markets: ['民部', '互市巡核', 260, 700, 70, 8],
    assignment: ['吏部', '州官交割', 170, 550, 60, 10],
    discipline: ['御史台', '考课复核', 210, 740, 70, 8],
    division: ['尚书省', '州道调整', 460, 2200, 130, 35]
  };
  const closed = status => ['accepted', 'cancelled'].includes(status);
  const dateShift = (date, days) => new Date(Date.parse(date + 'T12:00Z') + days * 86400000).toISOString().slice(0, 10);

  function responsible(state, region, bureau) {
    const local = state.regions[region].local21;
    const staff = state.people.filter(person => person.alive && person.name !== state.ruler && person.group !== '皇室'
      && !/罢免|未任命|在野/.test(person.job));
    const preferred = staff.find(person => person.name === local.governor)
      || staff.find(person => person.job.includes(bureau)) || staff.sort((a, b) => b.ability - a.ability)[0];
    return preferred?.name || '';
  }

  function add(state, input, title, text, buildType, migrated = null) {
    const region = state.regions[input.region] ? input.region
      : Math.max(0, state.regions.findIndex(place => place.name === '雍州'));
    const spec = input.type === 'project'
      ? ['工部', input.kind, buildType.days * 24, buildType.cost, buildType.grain, buildType.days * 2]
      : workKinds[input.type];
    if (!spec) return null;
    const [bureau, name, goal, cash, grain, silk] = spec;
    const work = {id: state.work22.next++, type: input.type, kind: input.kind || name, bureau, region,
      title, text, goal, result: migrated ? Math.round(goal * Math.min(1, migrated.progress / migrated.days)) : 0,
      started: migrated?.started || state.date, end: null, manager: responsible(state, region, bureau),
      status: 'active', spent: {cash: 0, grain: 0, silk: 0}, rates: {cash: cash / goal, grain: grain / goal, silk: silk / goal},
      budget: Math.ceil(cash * 1.12), baseline: goal, prepaid: migrated ? {cash: migrated.cost, grain: migrated.grain, silk: 0} : null,
      next: null, daily: 0, priority: 0, audit: [], input: {...input}};
    state.work22.items.push(work);
    return work;
  }

  function init(state, specs) {
    if (state.work22 && Array.isArray(state.work22.items)) return;
    state.work22 = {next: 1, items: []};
    for (const previous of state.sim21.projects) if (!previous.finished) {
      add(state, {type: 'project', kind: previous.kind, region: previous.region},
        previous.kind, '由旧版在建工程迁入，保留既有成果和已拨款。', specs[previous.kind], previous);
    }
    const types = {'水利': 'project', '道路': 'project', '仓储': 'project', '治安': 'project',
      '救灾': 'relief', '清查': 'registry', '整军': 'training'};
    for (const old of state.orders) {
      const type = types[old.type];
      if (!type || old.progress >= 100) continue;
      const work = add(state, {type, kind: old.type}, '旧版诏令', old.text, specs[old.type]);
      work.result = Math.floor(work.goal * Math.max(0, old.progress) / 100);
    }
  }

  function cost(work, units, resource) {
    return Math.ceil(units * work.rates[resource]);
  }

  function tick(state, timeOfYear, accounts, batch) {
    const pools = state.regions.map(region => Math.floor(accounts.census(region).ages[1] / 1400));
    for (const work of [...state.work22.items].sort((a, b) => b.priority - a.priority || a.id - b.id)) {
      if (closed(work.status) || work.status === 'paused') continue;
      const region = state.regions[work.region];
      if (region.disaster && work.type !== 'relief' && work.type !== 'registry') {
        const lost = Math.min(work.result, Math.max(1, Math.floor(work.baseline * .002)));
        work.result -= lost;
      }
      if (work.result >= work.goal) continue;
      const officer = state.people.find(person => person.name === work.manager && person.alive && !/罢免/.test(person.job));
      if (!officer) {
        work.manager = responsible(state, work.region, work.bureau);
        work.daily = 0;
        work.next = null;
        continue;
      }
      const manpower = pools[work.region];
      const season = {春: .79, 夏: 1, 秋: .76, 冬: .57}[timeOfYear];
      const war = region.occupier ? .08 : state.wars.length ? .75 : 1;
      const disaster = region.disaster ? (work.type === 'relief' ? .82 : .42) : 1;
      const efficiency = (.46 + officer.ability / 120) * (region.order + 45) / 125 * season * war * disaster;
      const workforce = Math.min(manpower, (work.type === 'relief' ? 85 : 48) + work.priority * 5);
      const available = ['cash', 'grain', 'silk'].map(key => {
        const before = Math.max(0, work.prepaid?.[key] || 0);
        const money = key === 'cash' ? Math.min(state.cash, Math.max(0, work.budget - work.spent.cash)) : state[key];
        return money + before;
      });
      const units = Math.min(work.goal - work.result, Math.floor(workforce * efficiency),
        ...['cash', 'grain', 'silk'].map((key, i) => work.rates[key] === 0 ? Infinity : Math.floor(available[i] / work.rates[key])));
      work.daily = units;
      work.next = units > 0 ? dateShift(state.date, Math.ceil((work.goal - work.result - units) / units)) : null;
      if (!units) {
        work.status = 'blocked';
        continue;
      }
      work.status = 'active';
      pools[work.region] -= Math.ceil(workforce * Math.min(1, units / Math.max(1, workforce * efficiency)));
      for (const key of ['cash', 'grain', 'silk']) {
        const amount = cost(work, units, key);
        const prepaid = Math.min(amount, Math.max(0, work.prepaid?.[key] || 0));
        if (prepaid) work.prepaid[key] -= prepaid;
        const live = amount - prepaid;
        state[key] -= live;
        work.spent[key] += live;
        if (work.type === 'relief' && key === 'grain') {
          region.grain += live;
          accounts.transfer(batch, 'grain', 0, work.region + 2, '赈济转运', live);
        } else accounts.record(batch, key, 0, work.kind + '用度', -live);
      }
      work.result += units;
      if (work.result >= work.goal) {
        work.status = 'ready';
        work.next = state.date;
      }
    }
  }

  function manage(state, id, action, value, archive, specs, historical) {
    const work = state.work22.items.find(item => item.id === id);
    if (!work || closed(work.status)) return '项目已结案或不存在。';
    const region = state.regions[work.region];
    const amount = Number(value);
    if (action === 'budget') {
      if (!Number.isSafeInteger(amount) || amount <= 0 || amount > 200000 || amount > state.cash) return '国库不足或追加额度无效。';
      work.budget += amount;
    } else if (action === 'goal') {
      if (!Number.isSafeInteger(amount) || amount <= 0 || amount > work.baseline * 3) return '新目标无效。';
      work.goal = amount;
      work.status = work.result >= amount ? 'ready' : 'active';
      work.next = null;
    } else if (action === 'manager') {
      const official = state.people[amount];
      if (!Number.isInteger(amount) || !official?.alive || official.name === state.ruler || official.group === '皇室' || /罢免|未任命/.test(official.job)) return '该官员无法任用。';
      work.manager = official.name;
    } else if (action === 'urge') work.priority = Math.min(5, work.priority + 1);
    else if (action === 'pause') work.status = 'paused';
    else if (action === 'resume') work.status = work.goal <= work.result ? 'ready' : 'active';
    else if (action === 'cancel') {
      work.status = 'cancelled';
      work.end = state.date;
    } else if (action === 'accept') {
      if (work.result < work.goal || work.status !== 'ready') return '实际成果尚未达标。';
      if (work.type === 'project') {
        const stat = specs[work.kind].stat;
        region.local21[stat] = Math.min(12, region.local21[stat] + 1);
      }
      if (work.type === 'division') historical.reorganize(state, work.region, work.kind);
      if (work.type === 'training') for (const army of state.armies) army.training = Math.min(100, army.training + 7);
      if (work.type === 'registry') region.local21.registries = Math.min(1, region.local21.registries + .12);
      if (work.type === 'relief') {
        region.disaster = null;
        region.morale = Math.min(100, region.morale + 7);
      }
      work.status = 'accepted';
      work.end = state.date;
    } else if (action !== 'inspect') return '操作无效。';
    const names = {budget: '追加预算', goal: '调整目标', manager: '更换负责人', urge: '催办',
      pause: '暂停', resume: '恢复', cancel: '撤销', accept: '验收', inspect: '监察'};
    work.audit.push({date: state.date, title: names[action], report: '成果 ' + work.result + ' / ' + work.goal +
      '，负责人 ' + (work.manager || '空缺') + '，累计现金支出 ' + work.spent.cash + ' 贯。'});
    archive(state, '工程', work.title + ' · ' + names[action], work.audit.at(-1).report);
    return '';
  }

  return {init, add, tick, manage, closed};
})();

if (typeof module !== 'undefined') module.exports = TangWorks22;
