'use strict';

const books22 = {cash: ['国库', '贯'], grain: ['粮仓', '石'], silk: ['绢帛', '匹'], population: ['人口', '人']};
let bookForm22 = {unit: 'cash', period: 'month', from: '', to: '', account: ''};

function accountNames22(unit) {
  return [unit === 'cash' ? '中央国库' : '中央', '皇家内库',
    ...S.regions.map(region => region.name), ...(unit === 'grain' ? S.armies.map(army => army.name + '军粮') : [])];
}

function period22(period) {
  const [year, month] = S.date.split('-').map(Number);
  const first = period === 'year' ? 1 : period === 'quarter' ? Math.floor((month - 1) / 3) * 3 + 1 : month;
  return String(year).padStart(4, '0') + '-' + String(first).padStart(2, '0') + '-01';
}

function ledger22(unit, keep = false) {
  if (!keep) bookForm22 = {unit, period: 'month', from: period22('month'), to: S.date, account: ''};
  const filter = bookForm22;
  const [title, suffix] = books22[unit];
  const names = accountNames22(unit);
  const choices = names.map((name, index) =>
    (unit !== 'cash' && index === 1 || unit === 'population' && index === 0) ? '' :
      customOption21(String(index), name)).join('');
  panel(title + ' · 历年账簿', '<div class="actions21 book-controls22">'
    + '<label>账目期间<select id="book-period22">' + Object.entries({month: '本月', quarter: '本季度', year: '本年', custom: '自定义'})
      .map(([value, name]) => customOption21(value, name)).join('') + '</select></label>'
    + '<label>开始日期<input id="book-from22" type="date" value="' + esc(filter.from) + '"></label>'
    + '<label>结束日期<input id="book-to22" type="date" value="' + esc(filter.to) + '"></label>'
    + '<label>账户<select id="book-account22">' + customOption21('', '全国合并') + choices + '</select></label>'
    + '<button id="book-search22">查询</button></div><div id="book-results22" aria-live="polite"></div>');
  $('book-period22').value = filter.period;
  $('book-account22').value = filter.account;
  $('book-period22').addEventListener('change', () => {
    if ($('book-period22').value !== 'custom') {
      $('book-from22').value = period22($('book-period22').value);
      $('book-to22').value = S.date;
    }
    document.getElementById('book-search22').click();
  });
  for (const id of ['book-from22', 'book-to22']) $(id).addEventListener('change', () => { $('book-period22').value = 'custom'; });
  $('book-search22').onclick = () => {
    filter.period = $('book-period22').value;
    filter.from = $('book-from22').value;
    filter.to = $('book-to22').value;
    filter.account = $('book-account22').value;
    const out = $('book-results22');
    const asAmount = amount => fmt(amount) + ' ' + suffix;
    try {
      const {open, close, flow, income, outgo, rows, complete} = govt.accounts.statement(S, unit,
        filter.from, filter.to, filter.account === '' ? null : Number(filter.account));
      const summary = table([['期初', asAmount(open)], ['收入', asAmount(income)], ['支出', asAmount(outgo)],
        ['净变化', asAmount(flow)], ['期末', asAmount(close)]]);
      const types = new Map();
      for (const row of rows) {
        if (row.pair && filter.account === '') continue;
        types.set(row.item, (types.get(row.item) || 0) + row.delta);
      }
      out.innerHTML = (!complete ? '<p>账簿从 ' + esc(S.accounts22.start) + ' 起有科目记录。旧档此前仅保留迁入余额。</p>' : '')
        + summary + (unit === 'cash' ? '<h3>当前国库、内库与国债</h3>' + table([
          ['中央', asAmount(S.cash)], ['地方合计', asAmount(S.regions.reduce((sum, place) => sum + place.cash, 0))],
          ['内库', asAmount(S.sim21.royal)], ['借款本金', asAmount(S.sim21.debt)], ['应付欠款', asAmount(S.sim21.levyArrears)],
          ...Object.entries(govt.accounts.rates(S, filter.to) || {}).map(([key, value]) =>
            [taxLabels21[key] + '（期末）', String(value)])])
          + '<button onclick="taxEdit()">拟定税改</button> ' : '')
        + (types.size ? '<h3>科目合计</h3>' + table([...types].map(([kind, amount]) => [esc(kind), asAmount(amount)])) : '')
        + '<h3>流水明细</h3>' + (rows.length ? '<div id="book-rows22"></div><button id="book-more22">查看更多</button>' : '<p>所选时间内没有流水。</p>')
        + (unit === 'population' ? census22(filter.account, filter.to) : '');
      if (rows.length) {
        const list = [...rows].reverse();
        const target = $('book-rows22');
        const more = $('book-more22');
        let offset = 0;
        more.onclick = () => {
          target.insertAdjacentHTML('beforeend', table(list.slice(offset, offset + 50).map(row => [
            esc(row.date + ' · ' + names[row.account] + ' · ' + row.item + (row.pair ? '（内调）' : '')), asAmount(row.delta)])));
          offset += 50;
          more.hidden = offset >= list.length;
        };
        more.click();
      }
    } catch {
      out.textContent = '请输入有效日期，结束日期须不晚于游戏日期。';
    }
  };
  $('book-search22').click();
}

function census22(account, date) {
  const record = govt.accounts.demographicsAt(S, date);
  if (!record) return '<p>该日以前暂无人口构成快照。</p>';
  return '<h3>各州户籍与人口构成</h3><p>' + esc(record.date) + ' 户籍快照。年龄、男女和职业为本局模型推算。</p>'
    + record.regions.map((stats, index) => account === '' || index + 2 === Number(account) ?
      '<details><summary>' + esc(S.regions[index].name) + ' · ' + fmt(stats.pop) + ' 人</summary>'
        + table([['登记户估计', fmt(stats.registered)], ['累计出生', fmt(stats.births)],
          ['累计死亡', fmt(stats.deaths)], ['净迁入', fmt(stats.migration)],
          ['幼年／成人／老年', stats.ages.map(fmt).join('／')], ['男／女', stats.sexes.map(fmt).join('／')],
          ['农业／工匠／商业／矿业／军户／其他成人', stats.jobs.map(fmt).join('／')]]) + '</details>' : '').join('');
}

const workStates22 = {active: '执行中', blocked: '待料或待人', paused: '暂停', ready: '待验收', accepted: '已验收', cancelled: '已撤销'};
function openWorks22() {
  panel('政务与改革进程', '<div class="actions21"><button onclick="edict()">拟诏立项</button>'
    + '<button onclick="military()">军事调度</button><button onclick="historyDesk22()">沿革与档案</button></div>'
    + (S.armies.some(unit => unit.to !== null) ? '<h3>在途军务</h3>' + S.armies.map((unit, id) => {
      if (unit.to === null) return '';
      const route = govt.cachedRoute(unit.at, unit.to);
      return '<button class="project-row22" onclick="army(' + id + ')"><strong>' + esc(unit.name) + '</strong>'
        + '<span>' + esc(S.regions[unit.at].name + ' → ' + S.regions[unit.to].name + ' · 预计 ' + unit.march21.eta)
        + '</span><progress value="' + unit.march21.km + '" max="' + route.km + '"></progress></button>';
    }).join('') : '') + '<h3>政务项目</h3>'
    + (S.work22.items.length ? [...S.work22.items].reverse().map(work =>
      '<button class="project-row22" onclick="viewWork22(' + work.id + ')"><strong>' + esc(work.title) + '</strong>'
      + '<span>' + esc(S.regions[work.region].name + ' · ' + work.bureau + ' · ' + workStates22[work.status])
      + '</span><progress value="' + work.result + '" max="' + work.goal + '"></progress></button>').join('') : '<p>当前没有执行项目。</p>')
    + (S.sim21.projects.some(project => project.finished) ? '<details><summary>迁入的已完工工程</summary>' + table(
      S.sim21.projects.filter(project => project.finished).map(project => [esc(project.kind + ' · ' + S.regions[project.region].name),
        esc(project.finished)])) + '</details>' : ''));
}

function viewWork22(id) {
  const work = S.work22.items.find(item => item.id === id);
  if (!work) return openWorks22();
  const action = (type, title, field = '') => '<button onclick="manageWork22(' + id + ',\'' + type + '\',\'' + field + '\')">' + title + '</button>';
  const running = !govt.works.closed(work.status);
  panel(work.title, '<p>' + esc(work.text) + '</p>' + table([
    ['地点与主管', esc(S.regions[work.region].name + ' · ' + work.bureau)], ['负责人', esc(work.manager || '空缺')],
    ['执行状态', workStates22[work.status]], ['开立日期', esc(work.started)], ['结案日期', esc(work.end || '—')],
    ['当前成果／目标', fmt(work.result) + '／' + fmt(work.goal)], ['最近日产出', fmt(work.daily)],
    ['预计达标日期', esc(work.next || '待评估')], ['费用额度', fmt(work.budget) + ' 贯'],
    ['累计实际消耗', fmt(work.spent.cash) + ' 贯、' + fmt(work.spent.grain) + ' 石、' + fmt(work.spent.silk) + ' 匹']])
    + '<progress value="' + work.result + '" max="' + work.goal + '"></progress>'
    + (running ? '<div class="actions21">' + action('urge', '催办') + action('inspect', '监察')
      + (work.status === 'paused' ? action('resume', '恢复') : action('pause', '暂停'))
      + action('cancel', '撤销') + (work.status === 'ready' ? action('accept', '验收') : '') + '</div>'
      + '<div class="actions21"><label>追加预算<input id="work-budget22" type="number" min="1" max="200000"></label>'
      + action('budget', '批预算', 'work-budget22')
      + '<label>新工作量目标<input id="work-goal22" type="number" min="1" max="' + work.baseline * 3 + '" value="' + work.goal + '"></label>'
      + action('goal', '调整目标', 'work-goal22')
      + '<label>更换负责人<select id="work-manager22">' + S.people.map((person, i) => person.alive && person.name !== S.ruler
        && person.group !== '皇室' && !/罢免|未任命/.test(person.job) ? customOption21(String(i), person.name) : '').join('')
      + '</select></label>' + action('manager', '交接', 'work-manager22') + '</div>' : '')
    + '<div class="actions21"><button onclick="openWorks22()">返回政务总览</button></div>'
    + work.audit.slice().reverse().map(entry => '<article class="archive21"><h3>' + esc(entry.date + ' · ' + entry.title)
      + '</h3><p>' + esc(entry.report) + '</p></article>').join(''));
}

async function manageWork22(id, action, field) {
  if (action === 'cancel' && !await confirmGame21('撤销后将结束项目，已发生的支出仍记在账中。确认撤销？')) return;
  const error = govt.manageWork(S, id, action, field ? $(field)?.value : null);
  if (error) return announce(error);
  refresh();
  save(false);
  viewWork22(id);
}

function historyDesk22() {
  const history = govt.history;
  const model = S.history22;
  const system = model.system === 15 ? history.fifteen : model.system === 10 ? history.ten : [];
  const records = history.records.map(event => {
    const status = model.statuses[event.id];
    const [source, url] = history.sources[event.source];
    return '<article class="archive21"><h3>' + esc(event.title) + '</h3><p>' + esc(event.date + ' · ' +
      (status ? status.status + ' · ' + status.date : '待到触发窗口')) + '</p><p>' + esc(event.detail)
      + '</p><a href="' + url + '" data-history-reference21 target="_blank" rel="noopener">' + esc(source) + '</a></article>';
  });
  panel('本局史事与政区', '<p>现行 ' + (system.length ? system.length + ' 道：' + system.map(name => name + '道').join('、')
    : '州级直辖') + '</p>' + table(S.regions.map((place, i) => [
    esc(place.name + ' · ' + place.city), esc(history.style(i, S).name + ' · ' + (place.occupier || '唐'))]))
    + '<div class="actions21"><button onclick="showArchive21()">国史档案</button>'
    + '<label>州治<select id="reform-region22">' + regionOptions21() + '</select></label>'
    + '<label>监察道<select id="reform-circuit22">' + [...new Set([...history.ten, ...history.fifteen])]
      .map(name => customOption21(name, name + '道')).join('') + '</select></label>'
    + '<button onclick="reform22()">拟定州道调整</button></div>' + records.join(''));
}

async function reform22() {
  const region = Number($('reform-region22').value);
  const kind = $('reform-circuit22').value;
  const text = '令' + S.regions[region].name + '改由' + kind + '道监察，详核州籍，办结交割。';
  if (await confirmGame21(text)) commitPolicy21({type: 'division', region, kind}, text, '州道调整', openWorks22);
}

for (const [unit, title] of accounts211) {
  const balance = document.querySelector('.account211[data-account="' + unit + '"]');
  balance.setAttribute('aria-label', title + '账簿');
  balance.onclick = () => ledger22(unit);
}

const previousPanel22 = panel;
panel = function (title, markup) {
  $('panel').classList.remove('hall22');
  previousPanel22(title, markup);
};

finance = () => ledger22('cash');
showProjects21 = openWorks22;
openWorks211 = openWorks22;
tasks211 = openWorks22;

function hall22() {
  const agenda = TangCourt22.start(S);
  const pending = TangCourt22.pending(S);
  const event = pending[0];
  const held = S.events.filter(item => item.held22);
  const herald = TangCourt22.officer(S, event);
  const ruler = S.people.find(person => person.name === S.ruler);
  const quote = agenda.stage === '礼' ? '皇帝临朝，百官分班行礼。'
    : event ? '有事早奏。' : '有事早奏，无事退朝。今日无待裁大事。';
  const attend = S.people.filter(person => person.alive && person.name !== S.ruler && person.group !== '皇室'
    && !/未任命|罢免|在野/.test(person.job)).sort((a, b) => rank21(a) - rank21(b));
  const line = group => attend.filter(person => (person.group === '武将' || /将军/.test(person.job)) === group)
    .map(person => '<li>' + esc(person.name + ' · ' + rankLabel21(person)) + '</li>').join('');
  const action = (name, label) => '<button onclick="decideCourt22(\'' + name + '\')">' + label + '</button>';
  panel('上朝', '<section class="palace22"><div class="throne22">' + (ruler ? portrait16(ruler) : '')
    + '<div><h3>' + esc(S.ruler) + ' · 临朝</h3><span>' + esc(agenda.date) + '</span></div></div>'
    + '<div><strong>' + quote + '</strong><div class="ranks22">'
    + '<details><summary>文班</summary><ol>' + line(false) + '</ol></details>'
    + '<details><summary>武班</summary><ol>' + line(true) + '</ol></details></div></div></section>'
    + (agenda.stage === '礼' ? '<div class="actions21"><button onclick="hearCourt22()">有事早奏</button>'
      + '<button onclick="courtRecords22()">历次朝会</button></div>' :
      (event ? '<article class="archive21"><h3>' + esc(herald?.name || '有司') + '奏 · ' + esc(event.title)
        + '</h3><p>' + esc(event.detail) + '</p><div class="actions21">' + action('approve', '批准')
        + action('reject', '驳回') + '<button onclick="orderAtCourt22(true)">修改</button>'
        + action('defer', '暂缓') + '</div><p>后续待奏 ' + (pending.length - 1) + ' 件。</p></article>' : '')
      + (held.length ? '<details><summary>暂缓奏事 ' + held.length + ' 件</summary>' + held.map(item =>
        '<button data-resume-report22="' + esc(item.id) + '">' + esc(item.title) + ' · 恢复奏事</button>').join('') + '</details>' : '')
      + '<label for="ask-court22">皇帝询问</label><textarea id="ask-court22" maxlength="500" placeholder="例如：凉州粮储与灾情如何？"></textarea>'
      + '<div class="actions21"><button onclick="askCourt22()">召百官议政</button><button onclick="orderAtCourt22(false)">自由颁诏</button>'
      + '<button onclick="courtRecords22()">历次朝会</button><button onclick="leaveCourt22()">退朝</button></div>'
      + agenda.remarks.slice(-8).reverse().map(item => '<article class="archive21"><h3>' + esc(item.title)
        + '</h3><p>' + esc(item.answer) + '</p></article>').join('')));
  $('panel').classList.add('hall22');
  for (const button of $('panel').querySelectorAll('[data-resume-report22]')) {
    button.onclick = () => {
      const item = S.events.find(report => report.id === button.dataset.resumeReport22);
      if (!item) return;
      item.held22 = false;
      item.done = false;
      save(false);
      hall22();
    };
  }
}

function hearCourt22() {
  TangCourt22.start(S).stage = '奏';
  save(false);
  hall22();
}

function askCourt22() {
  const input = $('ask-court22').value.trim();
  if (!input) return announce('请填写询问。');
  const lead = TangCourt22.pending(S)[0];
  const plan = TangCourt22.advise(S, input, govt);
  const speaker = TangCourt22.officer(S, lead)?.name || '有司';
  TangCourt22.start(S).remarks.push({title: speaker + '议答 · ' + input, answer: plan.detail
    + (plan.order ? '。有司可按此拟诏。' : '')});
  save(false);
  hall22();
}

function decideCourt22(action) {
  const event = TangCourt22.pending(S)[0];
  if (!event) return hall22();
  const reason = TangCourt22.decide(S, event.id, action, govt);
  if (reason) return announce(reason);
  refresh();
  save(false);
  hall22();
}

function orderAtCourt22(modify) {
  const event = modify ? TangCourt22.pending(S)[0] : null;
  panel(event ? '修订奏议' : '御前拟诏', '<label>诏书正文<textarea id="decree22" maxlength="2500">'
    + esc(event ? event.title + '。' : '') + '</textarea></label><div class="actions21">'
    + '<button id="parse-decree22">审阅执行参数</button><button id="guided-decree22">补充主管与措施</button>'
    + '<button onclick="hall22()">返回朝会</button></div><section id="decree-review22" aria-live="polite"></section>');
  $('guided-decree22').onclick = () => {
    const text = $('decree22').value;
    edict();
    $('order').value = text;
    $('order').dataset.courtReport = event?.id || 'free';
  };
  $('parse-decree22').onclick = () => {
    const text = $('decree22').value.trim();
    const parsed = TangCourt22.parse(S, text);
    const reason = parsed ? govt.validateOrder(S, parsed) : '请补充明确的措施和唯一州治，或使用「补充主管与措施」。';
    if (reason) {
      $('decree-review22').textContent = reason;
      return;
    }
    $('decree-review22').innerHTML = '<p>待确认：' + esc((parsed.kind || policyLabels21[parsed.type]) + ' · ' +
      (S.regions[parsed.region]?.name || '全国')) + '。确认后将立项交主管部门执行。</p>'
      + '<button id="confirm-decree22">确认颁诏</button>';
    $('confirm-decree22').onclick = () => {
      if (text !== $('decree22').value.trim()) return $('parse-decree22').click();
      commitPolicy21(parsed, text, '御前诏令', () => {
        recordCourtOrder22(event?.id, '御前诏令');
        hall22();
      });
    };
  };
}

function recordCourtOrder22(report, title) {
  const session = TangCourt22.book(S).agenda;
  if (!session) return;
  const event = S.events.find(item => item.id === report);
  if (event) {
    event.done = true;
    if (S.history22.statuses[event.decision]) {
      S.history22.statuses[event.decision] = {status: '改案已颁', date: S.date};
    }
  }
  session.rulings.push({title: event?.title || title, result: event ? '修订后颁布' : '自由颁诏'});
  govt.archive(S, '朝会', event?.title || title, session.rulings.at(-1).result);
  refresh();
  save(false);
}

function leaveCourt22() {
  TangCourt22.adjourn(S, govt.archive);
  save(false);
  $('panel').hidden = true;
}

function courtRecords22() {
  const sessions = TangCourt22.book(S).sessions;
  panel('朝会及诏令档案', '<div class="actions21"><button onclick="hall22()">返回朝会</button>'
    + '<button onclick="showArchive21(\'诏令\')">诏令全文</button></div>'
    + (sessions.length ? sessions.slice().reverse().map(session =>
      '<article class="archive21"><h3>' + esc(session.date + ' · ' + session.emperor) + '</h3>'
      + [...session.rulings.map(item => [item.title, item.result]), ...session.remarks.map(item => [item.title, item.answer])]
        .map(([title, detail]) => '<p>' + esc(title + ' · ' + detail) + '</p>').join('') + '</article>').join('')
      : '<p>尚无已经退朝的会议。</p>'));
}

court = hall22;
