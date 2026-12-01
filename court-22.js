'use strict';

const TangCourt22 = (() => {
  function book(state) {
    return state.court22 ??= {next: 1, agenda: null, sessions: []};
  }

  function pending(state) {
    const session = book(state);
    return state.events.filter(event => !event.done && event.urgent !== false && !event.held22)
      .map(event => {
        event.id ||= 'court-' + session.next++;
        return event;
      }).sort((a, b) => (a.category === '军事' ? 0 : a.category === '灾害' ? 1 : 2)
        - (b.category === '军事' ? 0 : b.category === '灾害' ? 1 : 2) || a.date.localeCompare(b.date));
  }

  function start(state) {
    const register = book(state);
    if (register.agenda) return register.agenda;
    register.agenda = {date: state.date, emperor: state.ruler, stage: '礼', remarks: [], rulings: []};
    return register.agenda;
  }

  function adjourn(state, archive) {
    const register = book(state);
    const agenda = register.agenda;
    if (!agenda) return;
    agenda.closed = state.date;
    register.sessions.push(agenda);
    register.agenda = null;
    archive(state, '朝会', '朝会结议', agenda.emperor + '临朝，裁决 ' + agenda.rulings.length + ' 项。');
  }

  function officer(state, event) {
    const local = event && state.regions[event.region]?.local21;
    return state.people.find(person => person.name === local?.governor && person.alive)
      || state.people.find(person => person.alive && person.name !== state.ruler &&
        (event?.category === '军事' ? person.group === '武将' : /尚书|中书|侍中|刺史/.test(person.job)));
  }

  function proposal(state, event) {
    if (event.category === '灾害' && state.regions[event.region]) return {type: 'relief', region: event.region};
    if (event.category === '军事' && !event.decision) return {type: 'training'};
    return null;
  }

  function decide(state, id, kind, govt) {
    const session = book(state).agenda;
    const event = state.events.find(item => item.id === id);
    if (!session || !event || event.done) return '无有效奏报。';
    if (kind === 'defer') {
      event.done = true;
      event.held22 = true;
    } else if (kind === 'reject' && event.decision) {
      if (!govt.resolve(state, state.events.indexOf(event), false, {reject: true})) return '驳回条件未满足。';
    } else if (kind === 'approve') {
      if (event.decision) {
        if (!govt.resolve(state, state.events.indexOf(event), true)) return '当前条件不允许批准。';
      } else {
        const order = proposal(state, event);
        if (!order) return '请补充要执行的主管部门及措施。';
        const result = govt.enact(state, order, event.title + '。' + event.detail, '朝议 · ' + event.title);
        if (!result.ok) return result.reason;
        event.done = true;
      }
    } else if (kind === 'reject') event.done = true;
    else return '请选择裁决。';
    session.rulings.push({title: event.title, result: {approve: '批准', reject: '驳回', defer: '暂缓'}[kind]});
    govt.archive(state, '朝会', event.title, session.rulings.at(-1).result);
    return '';
  }

  function searchRegion(state, text) {
    const found = state.regions.map((region, id) => ({region, id}))
      .filter(({region}) => text.includes(region.name) || text.includes(region.city));
    return found.length === 1 ? found[0].id : null;
  }

  function parse(state, text) {
    const region = searchRegion(state, text);
    const actions = [
      [/赈济|赈灾|救灾/, () => ({type: 'relief', region})],
      [/水利|修渠|灌溉/, () => ({type: 'project', region, kind: '水利'})],
      [/驿道|修路|道路/, () => ({type: 'project', region, kind: '道路'})],
      [/仓储|修仓|建仓/, () => ({type: 'project', region, kind: '仓储'})],
      [/治安|巡防/, () => ({type: 'project', region, kind: '治安'})],
      [/工坊|织造/, () => ({type: 'project', region, kind: '工坊'})],
      [/开矿|矿政/, () => ({type: 'project', region, kind: '矿政'})],
      [/清查|清点|清册|核籍/, () => ({type: 'registry', region})],
      [/练兵|练军|整军|操练/, () => ({type: 'training'})]
    ];
    const matches = actions.filter(([rule]) => rule.test(text));
    if (matches.length !== 1 || /不许|不得|暂缓|不要|撤销|停止|驳回|暂停/.test(text)) return null;
    const order = matches[0][1]();
    if ('region' in order && order.region === null) return null;
    return order;
  }

  function advise(state, text, govt) {
    const at = searchRegion(state, text);
    const province = state.regions[at];
    const queued = parse(state, text);
    const focus = /军|兵|敌|战/.test(text) ? '军' : /粮|灾|收成|种/.test(text) ? '粮' : /人|籍|户/.test(text) ? '户' : '财';
    const fmt = n => Math.round(n).toLocaleString('zh-CN');
    const name = province?.name || '全国';
    const groups = province ? [province] : state.regions;
    const messages = {
      军: () => name + '驻军 ' + fmt(state.armies.filter(unit => at === null || unit.at === at).reduce((sum, unit) => sum + unit.size, 0))
        + ' 人，当前 ' + state.wars.length + ' 场对外战事。' + (province?.occupier ? '当地被' + province.occupier + '控制。' : ''),
      粮: () => name + '州仓 ' + fmt(groups.reduce((sum, region) => sum + region.grain, 0)) + ' 石，中央 ' + fmt(state.grain)
        + ' 石。' + (groups.filter(region => region.disaster).map(region => region.name + region.disaster).join('、') || '询问范围内暂无灾情'),
      户: () => name + '人口 ' + fmt(groups.reduce((sum, region) => sum + region.pop, 0)) + ' 人，' +
        '登记户估计 ' + fmt(groups.reduce((sum, region) => sum + region.local21.households * region.local21.registries, 0)) + ' 户。',
      财: () => name + '地方库存 ' + fmt(groups.reduce((sum, region) => sum + region.cash, 0)) + ' 贯，中央 ' + fmt(state.cash)
        + ' 贯，皇家内库 ' + fmt(state.sim21.royal) + ' 贯，债务 ' + fmt(state.sim21.debt) + ' 贯。'
    };
    const detail = messages[focus]();
    const reason = queued ? govt.validateOrder(state, queued) : '';
    return {detail: reason ? detail + ' ' + reason : detail, order: reason ? null : queued};
  }

  function discuss(state, text, event, govt) {
    const plan = advise(state, text, govt);
    const lead = officer(state, event);
    const deputy = state.people.filter(person => person.alive && person.name !== state.ruler
      && person.name !== lead?.name && person.group !== '皇室' && !/罢免|在野|未任命/.test(person.job))
      .sort((a, b) => b.ability - a.ability)[0];
    const result = [{name: lead?.name || '有司', detail: plan.detail}];
    if (!deputy) return result;
    const at = searchRegion(state, text);
    const province = state.regions[at];
    let judgement;
    if (province?.disaster || state.regions.some(region => region.disaster) && at === null) {
      judgement = state.grain >= 2200 && state.cash >= 3000
        ? '中央可拨款转运。宜先查灾区仓储和运输能力，再按实际入仓数验收。'
        : '中央储备不足。宜先由州库分批平粜，筹足转运经费再请发中央粮。';
    } else if (state.wars.length && /兵|军|战|敌/.test(text)) {
      const moving = state.armies.filter(army => army.to !== null).length;
      judgement = '当前有' + moving + '路军队在途。应先按实际路程与粮储估计到期，再决定增援。';
    } else if (state.sim21.levyArrears || state.sim21.debt > state.cash) {
      judgement = '现有债务或军饷俸料积欠。宜先核对国库实付，再批新支出。';
    } else {
      const assigned = state.work22.items.filter(work => work.status === 'active' && (at === null || work.region === at)).length;
      judgement = '所问范围已有' + assigned + '项政务在办。宜按实际人力分缓急，验收后结卷。';
    }
    result.push({name: deputy.name, detail: judgement});
    return result;
  }

  return {book, pending, start, adjourn, officer, proposal, decide, advise, discuss, parse};
})();

if (typeof module !== 'undefined') module.exports = TangCourt22;
