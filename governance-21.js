'use strict';

const govt = TangSimulation;
const historic = TangHistory;
const historicLinks = () => '<ul>' + Object.values(historic.sources).map(([title, url]) =>
  '<li><a data-history-reference21 href="' + url + '" target="_blank" rel="noopener noreferrer">' + esc(title) + '</a></li>').join('') + '</ul>';
const upgradeLegacy = upgrade;
upgrade = function () {
  upgradeLegacy();
  govt.initialize(S);
  TangWorld23.init(S);
  for (const official of S.people) {
    if (!official.office21.ranked) {
      official.office21.grade = Math.max(1, officialRanks.find(([pattern]) => pattern.test(official.job))?.[1] ?? 9);
      official.office21.ranked = true;
    }
  }
};

const officialRanks = [
  [/皇帝/, 0], [/尚书令|太尉|司徒|司空/, 1], [/尚书.*仆射|(?:左|右)仆射|中书令|侍中/, 2],
  [/尚书|大将军/, 3], [/刺史|中书侍郎|黄门侍郎/, 4], [/给事中|御史中丞/, 5],
  [/谏议大夫|少卿/, 6], [/员外郎|御史/, 7], [/县令|主簿/, 8]
];
function rank21(person) {
  return person.name === S.ruler ? 0 : person.office21.grade;
}
function rankLabel21(person) {
  const grade = rank21(person);
  return grade < 1 ? '君主' : '约' + grade + '品';
}

const originalPerson21 = person;
person = function (id) {
  const official = S.people[id];
  if (!official) return;
  originalPerson21(id);
  $('panel').insertAdjacentHTML('beforeend', '<h3>考课与召见</h3>' + table([
    ['品秩', rankLabel21(official)], ['政务绩效', fmt(official.office21.merit) + '/100'],
    ['考课任期', fmt(official.office21.tenure) + ' 期'], ['申饬', fmt(official.office21.censure) + ' 次']
  ]) + (official.alive && official.name !== S.ruler
    ? '<div class="actions21"><button onclick="audience21(' + id + ')">召见</button>'
      + ['监察', '升迁', '罢免', '申饬'].map(kind => '<button onclick="personnel21(' + id + ',\'' + kind + '\')">' + kind + '</button>').join('')
      + '<button onclick="assignOfficial21(' + id + ')">授地方职</button></div>' : ''));
};

function officerList21(group = '在世官员', query = '') {
  const items = S.people.map((person, i) => ({person, i})).filter(({person}) => {
    const serving = person.alive && !/未任命|罢免|在野/.test(person.job) && person.group !== '皇室';
    const active = group === '全部' || (group === '在世官员' && serving) || group === '皇室' && person.group === '皇室'
      || group === '待任用' && person.alive && !serving && person.group !== '皇室'
      || group === '已故' && !person.alive || ['文臣', '武将'].includes(group) && serving && person.group === group;
    return active && (person.name + ' ' + person.job).includes(query.trim());
  }).sort((a, b) => rank21(a.person) - rank21(b.person) || b.person.ability - a.person.ability || a.i - b.i);
  if (!items.length) return '<p>暂无符合条件的人物。</p>';
  return '<div class="officer-grid21">' + items.map(({person, i}) =>
    '<button class="officer-card21" onclick="person(' + i + ')">' + portrait16(person)
    + '<span><strong>' + esc(person.name) + '</strong><small>' + esc(person.job) + '</small></span></button>').join('') + '</div>';
}

function filterOfficers21() {
  $('officer-list21').innerHTML = officerList21($('officer-kind21').value, $('officer-search21').value);
}

people = function () {
  panel('官员名册', '<div class="actions21"><label>名册范围 <select id="officer-kind21" onchange="filterOfficers21()">'
    + ['在世官员', '文臣', '武将', '待任用', '皇室', '已故', '全部'].map(name => '<option>' + name + '</option>').join('')
    + '</select></label><input id="officer-search21" aria-label="搜索官员" placeholder="姓名或官职" oninput="filterOfficers21()"></div>'
    + '<div id="officer-list21">' + officerList21() + '</div>');
  $('panel').classList.add('officers21');
};

const openingPalace = palace;
const openingClan = clan;
palace = function () {
  if (S.scenario.id === 'tang-639') return showRoyalHousehold23(true);
  openingPalace();
};
clan = function () {
  if (S.scenario.id === 'tang-639') return showRoyalHousehold23(false);
  openingClan();
};

function showRoyalHousehold23(consorts) {
  const members = S.people.map((member, id) => ({member, id, family: TangScenarios23.family639[member.name]}))
    .filter(({member, family}) => family ? Boolean(family.consort) === consorts : !consorts && member.generated && member.group === '皇室');
  const listed = alive => members.filter(({member}) => member.alive === alive).map(({member, id, family}) => [
    '<button onclick="showRoyalMember23(' + id + ')">' + esc(member.name) + '</button>',
    esc(alive ? member.job : '已故') + ' · ' + esc(family?.relationship ?? '本局出生')
  ]);
  const living = listed(true), deceased = listed(false);
  panel(consorts ? '后宫' : '皇室宗亲', '<h3>在世</h3>' + (living.length ? table(living) : '<p>暂无已录在世人物。</p>')
    + (deceased.length ? '<h3>已故档案</h3>' + table(deceased) : ''));
}

function showRoyalMember23(id) {
  const member = S.people[id];
  if (!member || member.group !== '皇室') return;
  const family = TangScenarios23.family639[member.name];
  const source = family && TangScenarios23.sources[family.source];
  panel(member.name, table([
    [family ? '与李世民的关系' : '来源', esc(family?.relationship ?? '本局出生')],
    ['生年', member.born ? String(member.born) + '年' : '待考'],
    ['本局身份', esc(member.alive ? member.job : '已故')],
    ...(member.alive ? [['健康', fmt(member.health) + ' / 100']] : [])
  ]) + (source ? atlasSourceLink23(source) : ''));
}

court = function () {
  const active = S.people.map((person, i) => ({person, i})).filter(({person}) =>
    person.alive && person.name !== S.ruler && person.group !== '皇室' && !/未任命|罢免|在野/.test(person.job));
  panel('上朝', '<p class="muted">文武分班按《旧唐书》职官志和游戏品秩排列。武德九年任官日期有待考处，在名册注明。</p>'
    + '<div class="court-columns21">' + ['文班', '武班'].map((branch, index) =>
      '<section><h3>' + branch + '</h3>' + active.filter(p => (p.person.group === '武将' || /将军/.test(p.person.job)) === Boolean(index))
        .sort((a, b) => rank21(a.person) - rank21(b.person) || b.person.ability - a.person.ability)
        .map(({person, i}) => '<button class="court-seat21" onclick="person(' + i + ')"><span>' + rankLabel21(person)
          + '</span><strong>' + esc(person.name) + '</strong><small>' + esc(person.job) + '</small></button>').join('') + '</section>').join('')
    + '</div><div class="actions21"><button onclick="people()">全部官员</button><button onclick="edict()">撰写诏令</button><button onclick="events14()">查看奏报</button></div>');
  $('panel').classList.add('officers21');
};

function commitPolicy21(order, text, title, next = edict) {
  const result = govt.enact(S, order, text, title);
  if (!result.ok) return announce(result.reason);
  refresh();
  save(false);
  next();
  announce(title + (result.project ? '已颁布，已交主管立项。' : '已执行。'));
}

async function personnel21(i, kind) {
  const official = S.people[i];
  if (!official || !await confirmGame21(kind + ' ' + official.name + '？')) return;
  commitPolicy21({type: 'discipline', kind, person: i}, kind + official.name + '，记入考课档案。', kind, () => person(i));
}

function assignOfficial21(i) {
  panel('授地方职', '<label>辖地 <select id="assignment21">' + regionOptions21() + '</select></label>'
    + '<button onclick="submitAssignment21(' + i + ')">下达任命</button><button onclick="person(' + i + ')">返回</button>');
}
function submitAssignment21(i) {
  const region = Number($('assignment21').value);
  commitPolicy21({type: 'assignment', region, person: i}, '任命' + S.people[i].name + '为' + S.regions[region].name + '刺史。', '地方任命', () => person(i));
}

function regionOptions21() {
  return S.regions.map((region, i) => '<option value="' + i + '">' + esc(region.name + ' · ' + region.city) + '</option>').join('');
}
function factionOptions21() {
  return S.foreign.map((nation, i) => nation.active === false ? '' : '<option value="' + i + '">' + esc(nation.name) + '</option>').join('');
}

function audience21(i) {
  const official = S.people[i];
  if (!official?.alive) return;
  const assignments = S.regions.filter(region => region.local21.governor === official.name);
  panel('召见 · ' + official.name, '<p>' + esc(official.job) + ' · ' + rankLabel21(official) + '</p>'
    + (assignments.length ? '<h3>现行职掌</h3>' + table(assignments.map(region => [esc(region.name),
      '州库 ' + fmt(region.cash) + ' 贯 · 粮仓 ' + fmt(region.grain) + ' 石 · 治安 ' + fmt(region.order)]))
      : '<p>目前无直接负责的模拟州治。</p>')
    + courtDialogue21(i)
    + '<div class="actions21"><button onclick="events14()">调阅全国奏报</button><button onclick="edict()">撰写诏书</button>'
    + '<button onclick="person(' + i + ')">返回档案</button></div>');
  mountCourtDialogue21(i);
}

const policyLabels21 = {
  tax: '税制', law: '法令', project: '工程', relief: '赈济', training: '整军', registry: '核籍',
  treaty: '外交', debt: '举债与偿还', transfer: '国库内库拨转', markets: '互市管理'
};
const customOption21 = (value, label = value) =>
  '<option value="' + esc(value) + '">' + esc(label) + '</option>';

edict = function () {
  panel('御笔诏令', '<label>政令类型 <select id="policy-type21" onchange="policyFields21()">'
    + Object.entries(policyLabels21).map(([value, label]) => customOption21(value, label)).join('')
    + '</select></label><div id="policy-fields21"></div><label>诏书正文'
    + '<textarea id="order" maxlength="2500" placeholder="自由撰写诏旨；选择要执行的政务和参数。"></textarea></label>'
    + '<div class="actions21"><button class="primary" onclick="issue()">审核并颁布</button><button onclick="showArchive21(\'诏令\')">诏令档案</button><button onclick="showStatutes21()">现行法令</button></div>');
  policyFields21();
};
const taxLabels21 = {rent: '每丁租粮', cloth: '每丁纳调', labor: '庸役日数', market: '市场杂税 %'};

function policyFields21() {
  const type = $('policy-type21').value;
  const fields = [];
  if (['project', 'relief', 'registry'].includes(type)) fields.push('<label>执行州治 <select id="policy-region21">' + regionOptions21() + '</select></label>');
  if (type === 'treaty') fields.push('<label>交涉对象 <select id="policy-faction21">' + factionOptions21() + '</select></label>');
  const options = {law: Object.keys(govt.laws), project: Object.keys(govt.projects), treaty: ['互市', '停战', '遣使'],
    debt: ['借款', '偿债'], transfer: ['国库拨内库', '内库拨国库'], markets: ['闭市', '常规', '鼓励贸易']}[type];
  if (options) fields.push('<label>内容 <select id="policy-kind21">' + options.map((item, index) =>
    customOption21(type === 'markets' ? index : item, item)).join('') + '</select></label>');
  if (type === 'law') {
    fields.push('<label>适用范围 <select id="policy-region21">' + customOption21(-1, '全国') + regionOptions21() + '</select></label>',
      '<label>施行期限 <select id="policy-term21">' + govt.lawTerms.map(months =>
        customOption21(months, months ? months + '个月' : '常行')).join('') + '</select></label>',
      '<label>执行力度 <select id="policy-level21">' + [1, 2, 3, 4, 5].map(level =>
        '<option value="' + level + '"' + (level === 3 ? ' selected' : '') + '>' + level + '级</option>').join('') + '</select></label>',
      '<label><input id="policy-enabled21" type="checkbox" checked> 施行该条款</label>');
  }
  if (['debt', 'transfer'].includes(type)) fields.push('<label>贯 <input id="policy-value21" type="number" min="1" max="200000" step="1" value="1000"></label>');
  if (type === 'tax') fields.push('<div class="actions21">' + Object.entries(govt.tax).map(([name, [min, max]]) =>
    '<label>' + taxLabels21[name] + ' <input id="policy-tax-' + name + '" type="number" min="' + min
    + '" max="' + max + '" step=".1" value="' + S.tax[name] + '"></label>').join('') + '</div>');
  $('policy-fields21').innerHTML = fields.join('');
}

issue = async function () {
  const type = $('policy-type21').value;
  const order = {type, kind: $('policy-kind21')?.value, region: Number($('policy-region21')?.value),
    faction: Number($('policy-faction21')?.value), enabled: $('policy-enabled21')?.checked,
    value: Number($('policy-value21')?.value ?? $('policy-kind21')?.value)};
  if (type === 'law') {
    order.months = Number($('policy-term21').value);
    order.level = Number($('policy-level21').value);
  }
  if (type === 'tax') order.rates = Object.fromEntries(Object.keys(govt.tax).map(key => [key, Number($('policy-tax-' + key).value)]));
  const reason = govt.validateOrder(S, order);
  const text = $('order').value.trim();
  if (reason || !text) return announce(reason || '请填写诏书正文。');
  const title = type === 'law' ? '法令' : policyLabels21[type] + '诏令';
  const report = $('order').dataset.courtReport;
  if (await confirmGame21('颁布这项' + title + '？')) commitPolicy21(order, text, title, () => {
    if (!report) return showArchive21('诏令');
    recordCourtOrder22(report, title);
    hall22();
  });
};

applyTax = function () {
  const rates = Object.fromEntries(Object.keys(govt.tax).map(key => [key, Number($('tax_' + key).value)]));
  commitPolicy21({type: 'tax', rates}, '重定租、调、役与市场税：' + Object.values(rates).join('、') + '。', '新税令', finance);
};

function showStatutes21(region = -1) {
  const now = S.sim21.statutes.filter(law => law.date <= S.date && (!law.until || law.until > S.date)
    && (region === -1 || law.region === -1 || law.region === region));
  const place = region === -1 ? '全国与各州' : S.regions[region].name;
  const effective = Object.keys(govt.laws).map(kind => [esc(kind), govt.lawLevel(S, kind, region) || '停行']);
  const detail = now.slice().reverse().map(law => '<article class="archive21"><h3>' + esc(law.kind) + '</h3><time>'
    + esc((law.region === -1 ? '全国' : S.regions[law.region].name) + ' · ' + (law.until ? '至 ' + law.until : '常行'))
    + '</time><p>' + esc(law.text || '据本局裁决。') + '</p></article>').join('');
  panel('现行法令', '<p>查看范围 · ' + esc(place) + '</p>' + table(effective)
    + '<p class="muted">限期条款优先；州治条款优先于全国法令。到期后恢复适用的上一条款。</p>'
    + detail + '<button onclick="edict()">拟写诏令</button>');
}

function showProjects21() {
  const active = S.sim21.projects;
  panel('国家工程', '<p class="muted">工程核拨费用后按日累计施工，灾害会拖慢工期。完工后纳入州县月度运算。</p>'
    + (active.length ? table(active.slice().reverse().map(project => [
      esc(S.regions[project.region].name + ' · ' + project.kind),
      (project.finished ? '完工 ' + esc(project.finished) : '进度 ' + fmt(project.progress / project.days * 100) + '%')
        + ' · ' + fmt(project.cost) + ' 贯'
    ])) : '<p>暂无立项。</p>') + '<button onclick="edict();$(\'policy-type21\').value=\'project\';policyFields21()">立项诏令</button>');
}

function showArchive21(category = '') {
  const record = S.sim21.archive.filter(item => !category || item.type === category).slice(-100).reverse();
  panel('国家历史档案', '<div class="actions21">' + ['', '诏令', '法令', '国史', '外交', '官署', '户籍', '工程', '裁决'].map(name =>
    '<button onclick="showArchive21(\'' + name + '\')">' + (name || '全部') + '</button>').join('')
    + '<button onclick="history()">旧版史册</button><button onclick="showSources21()">史料与不确定性</button></div>'
    + (record.length ? record.map(entry => '<article class="archive21"><time>' + esc(entry.date) + '</time><h3>'
      + esc(entry.title) + '</h3><p>' + esc(entry.detail) + '</p></article>').join('') : '<p>此档类暂无记录。</p>'));
}

function showSources21() {
  panel('史料与地图口径', '<p>州治、道路节点及事件以史料可确认的背景为基础。填色辖区为治理模型，疆界、州县覆盖、逐段里程和朝会排序属近似复原。</p>'
    + '<p>时间推进使用前推公历。史籍阴历日期及史料有异处，在事件中标注。粮秣、财政、人口和政局数值用于推演。</p>' + historicLinks());
}

const legacyFinance21 = finance;
finance = function () {
  legacyFinance21();
  const heading = $('panel').querySelector('h2');
  if (heading && S.date.slice(0, 4) < '0650') heading.textContent = '民部 · 财政总账';
  const sim = S.sim21;
  $('panel').insertAdjacentHTML('afterbegin', '<section class="economy21"><h3>中央、地方与内库</h3>' + table([
    ['皇家内库', fmt(sim.royal) + ' 贯'], ['国家有息债务', fmt(sim.debt) + ' 贯'], ['欠付俸饷', fmt(sim.levyArrears) + ' 贯'],
    ['中央粮仓', fmt(S.grain) + ' 石'], ['中央绢帛', fmt(S.silk) + ' 匹'], ['本季农事', govt.season(S.date).work]
  ]) + '<div class="actions21"><button onclick="showLedger21()">逐项账簿</button><button onclick="showEconomy21()">州县经济</button>'
    + '<button onclick="edict()">税制及拨款</button></div></section>');
};
function showLedger21() {
  panel('国家与地方账簿', '<p class="muted">列出最近一百笔中央、内库及地方收支及拨粮。</p>'
    + table(S.sim21.ledger.slice(-100).reverse().map(record => [esc(record.date + ' · ' + record.account + ' · ' + record.item),
      (record.value > 0 ? '+' : '') + fmt(record.value)])));
}
function showEconomy21() {
  panel('州县经济与户籍', table(S.regions.map((region, i) => ['<button onclick="region(' + i + ')">' + esc(region.name) + '</button>',
    [fmt(region.local21.households) + ' 户', '农 ' + fmt(region.local21.agriculture), '商 ' + fmt(region.local21.commerce),
      '工 ' + fmt(region.local21.craft), '矿 ' + fmt(region.local21.mining), '贸易 ' + fmt(region.local21.trade),
      '粮价指数 ' + region.local21.price.toFixed(2)].join(' · ')])));
}

const originalRegion21 = region;
region = function (i) {
  if (moved) return;
  const moving = selectedArmy !== null;
  originalRegion21(i);
  if (moving || $('panel').hidden) return;
  const r = S.regions[i];
  const l = r.local21, site = historic.places[i];
  const limits = govt.reliefAuthority(S, i);
  const describeAccount = entry => entry ? entry.year + ' 年 · ' + fmt(entry.registered) + ' 籍户' : '尚待按期造册';
  const county = historic.counties[i] ?? (govt.history.counties[i] ? {
    names: govt.history.counties[i], source: i <= 5 ? 'geography' : 'south',
    note: '列出可核对的经营区县治，未列县在本局并入经营区。'
  } : null);
  const source = county ? historic.sources[county.source] : null;
  $('panel').insertAdjacentHTML('beforeend', '<h3>州治与地方政务</h3>' + table([
    ['地理', esc(site.terrain + ' · ' + site.climate)], ['当值官员', esc(l.governor || '候补署理')],
    ['户口', fmt(l.households) + ' 户，核籍 ' + fmt(l.registries * 100) + '%'],
    ['出生、死亡与迁移', fmt(l.births) + ' / ' + fmt(l.deaths) + ' / ' + fmt(l.migration)],
    ['农产与粮价', fmt(l.agriculture) + ' / ' + l.price.toFixed(2)], ['商业、手工业、矿业、贸易',
      [l.commerce, l.craft, l.mining, l.trade].map(fmt).join(' / ')],
    ['地方收入、支出', fmt(l.income) + ' / ' + fmt(l.expense) + ' 贯'],
    ['州县赈济权限', fmt(limits.allowance) + ' 贯，每次须留存粮 ' + fmt(limits.reserve) + ' 石'],
    ['最近年度计帐', describeAccount(l.annualAccount)], ['最近三年户籍', describeAccount(l.census)]
  ]) + (county ? '<p>已核州县 · ' + county.names.map(esc).join('、') + '</p><p class="muted">' + esc(county.note)
    + ' <a data-history-reference21 href="' + source[1] + '" target="_blank" rel="noopener noreferrer">' + esc(source[0]) + '</a></p>' : '')
    + '<button onclick="showStatutes21(' + i + ')">本州法令</button>');
};

const originalNation21 = nation;
nation = function (i) {
  if (moved || !S.foreign[i] || S.foreign[i].active === false) return;
  originalNation21(i);
  const state = S.foreign[i];
  const local = state.realm21;
  const wars = S.sim21.wars.filter(war => war.a === i || war.b === i).length;
  const autonomous = S.history22.frontiers[i] === '羁縻';
  $('panel').insertAdjacentHTML('beforeend', '<h3>' + (autonomous ? '漠南诸部' : '独立势力动态') + '</h3>' + table([
    ...(autonomous ? [['对唐政治关系', '羁縻 · 部落自治'], ['活动范围', '界线待考，地图标示关系位置']] : []),
    ['内部稳定、议政', fmt(local.stability) + ' / ' + fmt(local.council)], ['政务方向', esc(local.policy)],
    ['人口、库藏', fmt(state.population) + ' / ' + fmt(local.treasury) + ' 贯'], ['贸易、战事', fmt(local.trade) + ' / ' + wars]
  ]));
  if (S.scenario.id !== 'tang-639') return;
  const source = TangScenarios23.sources[state.source];
  if (source) $('panel').insertAdjacentHTML('beforeend',
    (state.confidence ? '<p class="muted">' + esc(state.confidence) + '</p>' : '') + atlasSourceLink23(source));
  const owner = Object.keys(S.world23.nations).find(id => S.world23.nations[id].active && S.world23.nations[id].name === state.name);
  if (!owner) return;
  const places = Object.entries(S.world23.seats).filter(([, seat]) => seat.sovereign === owner);
  if (!places.length) return;
  $('panel').insertAdjacentHTML('beforeend', '<h3>已录城址与治所</h3><div class="atlas-seats23">'
    + places.map(([id, seat]) => atlasRecordButton23(id, seat.name)).join('') + '</div>');
};

const oldArmy21 = army;
army = function (i) {
  if (moved) return;
  oldArmy21(i);
  const unit = S.armies[i];
  const march = unit.march21;
  const path = unit.to === null ? null : govt.cachedRoute(unit.at, unit.to);
  $('panel').insertAdjacentHTML('beforeend', '<h3>驿道行军</h3>' + table([
    ['疲劳、随军粮草', fmt(unit.fatigue21) + '/100 · ' + fmt(unit.grain21) + ' 石'],
    ['出发', esc(march?.depart || '—')], ['抵达', esc(march?.arrival || march?.eta || '—')],
    ['路程与进度', path ? fmt(march.km) + ' / ' + path.km + ' 公里' : '驻防'],
    ['途经', path ? esc(path.legs.map(leg => historic.places[leg.to].seat).join(' → ')) : '—']
  ]));
};

dispatch = function (to) {
  const id = selectedArmy;
  if (id === null) return;
  const result = govt.openMarch(S, id, to);
  if (!result.ok) return announce(result.reason);
  selectedArmy = null;
  refresh();
  save(false);
  army(id);
};

resupply = function (i) {
  if (S.grain < 500) return announce('中央粮仓不足 500 石。');
  const unit = S.armies[i];
  const accounting = govt.accounts.begin(S);
  S.grain -= 500;
  unit.supply = Math.min(100, unit.supply + 30);
  if (unit.to !== null) unit.grain21 += 500;
  else S.regions[unit.at].grain += 500;
  const destination = unit.to !== null ? S.regions.length + 2 + i : unit.at + 2;
  govt.accounts.transfer(accounting, 'grain', 0, destination, unit.name + '补给', 500);
  govt.accounts.end(S, accounting, '调运军粮');
  govt.ledger(S, '中央粮仓', unit.name + '补给', -500);
  save(false);
  refresh();
  army(i);
};

events14 = function () {
  const pending = S.events.filter(e => !e.done).length;
  const queue = S.events.map((event, i) => ({event, i})).sort((a, b) => Number(a.event.done) - Number(b.event.done));
  panel('国家消息中心', '<p class="message-count21">待御裁 ' + pending + ' 件</p>'
    + (queue.length ? queue.slice(0, 100).map(({event, i}) => {
      const actions = event.done ? '' : '<div class="actions21 decision-actions21">'
        + '<button class="primary" onclick="resolve14(' + i + ',true)">批准处置</button>'
        + '<button onclick="resolve14(' + i + ',false)">改由有司处置</button></div>';
      return '<article class="archive21 message21"><h3>' + esc(event.title) + '</h3>' + actions
        + '<time>' + esc(event.date) + ' · ' + esc(event.category || '记事') + '</time><p>'
        + esc(event.detail) + '</p></article>';
    }).join('') : '<p>尚无呈报。</p>'));
  $('panel').classList.add('messages-panel21');
};
const originalResolve21 = resolve14;
resolve14 = function (i, aid) {
  const event = S.events[i];
  if (!event?.decision) return originalResolve21(i, aid);
  if (!govt.resolve(S, i, aid)) return announce('当前财力或事件状态不允许该裁决。');
  refresh();
  save(false);
  events14();
};

advance = function () {
  const result = govt.advance(S, $('step').value);
  if (result.days) {
    refresh();
    save(false);
  }
  if (!S.people.some(person => person.name === S.ruler && person.alive)) succession14();
  else if (result.interrupted || S.events.some(event => !event.done)) events14();
  else finance();
};

const legacyPanel21 = panel;
panel = function (title, markup) {
  $('panel').classList.remove('officers21', 'messages-panel21');
  legacyPanel21(title, markup);
};
const urgentButton21 = Object.assign(document.createElement('button'), {id: 'urgent21', textContent: '奏报'});
urgentButton21.onclick = () => events14();
urgentButton21.className = 'urgent-inline211';
const refreshLegacy21 = refresh;
refresh = function () {
  refreshLegacy21();
  const pending = S.events.filter(event => !event.done).length;
  $('game').dataset.urgent = Boolean(pending);
  urgentButton21.textContent = pending ? '急报 ' + pending : '奏报';
  syncChoices21();
};

document.addEventListener('click', event => {
  const link = event.target.closest('a[data-history-reference21]');
  if (!link || !nativeGame?.openHistoryReference) return;
  event.preventDefault();
  nativeGame.openHistoryReference(link.href);
});
