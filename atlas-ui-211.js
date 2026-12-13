'use strict';

const iconStrokes211 = {
  palace: 'M2 10 12 3l10 7M3 11h18M4 15h16M4 21h16M6 15v6m4-6v6m4-6v6m4-6v6M2 22h20',
  tower: 'M2 21h20M4 15h16v6M2 15l6-5h8l6 5M7 10V8h10v2M6 8l6-5 6 5M9 17v4m6-4v4',
  scroll: 'M6 4h15c-2 0-3 1-3 3v13H6c-2 0-3-1-3-3s1-3 3-3h1V7c0-2-1-3-3-3S1 5 1 7h5m4 2h5m-5 4h5m-5 4h5',
  person: 'M12 12a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5ZM4 21v-3.5a8 8 0 0 1 16 0V21Z',
  coins: 'M12 5c4-4 11 2 7.8 6.4-1.8-1.1-3.5-1.2-5.1-.6M4 11c2-3 7-3 9 1M3 17a5 5 0 1 0 10 0 5 5 0 0 0-10 0Zm11 0a4.5 4.5 0 1 0 9 0 4.5 4.5 0 0 0-9 0Zm-7-1h2v2H7Zm10 0h2v2h-2Z',
  swords: 'M3 3l5 1 10 13-2 2L3 8ZM5 16l4 4M7 18l-3 3 M21 3l-5 1-4 5m-2 7-4 3-2-2 3-4m8 7 4-4m-2 2 3 3',
  treaty: 'M1 11l5-6 5 2m12 4-5-6-5 1-5 5 2 2 4-3 6 6-3 4h-4L4 13m2-7-4 5 2 3m14-8 4 5-2 4',
  lotus: 'M12 20c-7 0-10-4-11-8 4 0 6 1 8 3-2-4-1-7 3-12 4 5 5 8 3 12 2-2 4-3 8-3-1 4-4 8-11 8Zm0 0v-6',
  clan: 'M12 2v5M5 7h14l2 5H3Zm7 6v4M5 17h14v5H5Zm-3-5h4m12 0h4',
  book: 'M12 6C8 3 5 3 2 4v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-3-1-6-1-10 2Zm0 0v15M5 8l4 1m-4 3 4 1m6-4 4-1m-4 5 4-1',
  load: 'M5 4h5m4 0h5v17H5V4m7-2v11m-4-4 4 4 4-4M8 17h8',
  gear: 'M9 4l1-2h4l1 2 3 1 2-1 2 3-1 3v4l1 2-2 3-3-1-2 2-1 2h-4l-1-2-2-2-3 1-2-3 1-2v-4L2 7l2-3 2 1Zm-1 8a4 4 0 1 0 8 0 4 4 0 0 0-8 0Z',
  help: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM9 8a3 3 0 1 1 4 3l-1 1v2m0 3v1',
  play: 'M7 3 20 12 7 21Z',
  news: 'M4 3h16v17H4Zm3 4h10M7 11h10M7 15h6M2 21h20'
};

function hudIcon211(symbol) {
  return '<svg class="hud-icon211" aria-hidden="true" viewBox="0 0 24 24"><path d="' + iconStrokes211[symbol] + '"/></svg>';
}

for (const element of document.querySelectorAll('[data-symbol211]')) {
  element.insertAdjacentHTML('afterbegin', hudIcon211(element.dataset.symbol211));
}

const portraits211 = {
  李世民: 'li-shimin', 房玄龄: 'fang-xuanling', 杜如晦: 'du-ruhui',
  魏征: 'wei-zheng', 长孙无忌: 'zhangsun-wuji', 李靖: 'li-jing', 长孙氏: 'changsun-empress', 李渊: 'li-yuan'
};

function portraitAsset211(person) {
  if (Object.hasOwn(portraits211, person.name)) return portraits211[person.name];
  if (person.group === '武将') return 'military-officer';
  if (/(氏|后|公主)$/.test(person.name)) return 'court-lady';
  if (person.group === '皇室') return 'young-prince';
  return 'civil-officer';
}

portrait16 = function (person) {
  const picture = portraitAsset211(person);
  const label = Object.hasOwn(portraits211, person.name) ? person.name + '示意画像' : '同类唐代人物示意画像';
  return '<img class="portrait16 portrait-real211" src="assets/court-211/' + picture +
    '.webp" alt="' + esc(label) + '" width="72" height="72" loading="lazy">';
};

const portraitTop211 = document.querySelector('.emperor211 img');
const balance211 = $('balance211');
const accounts211 = [
  ['cash', '国库', '贯', 'coins'], ['grain', '粮仓', '石', 'lotus'],
  ['silk', '绢帛', '匹', 'scroll'], ['population', '人口', '人', 'person']
];
balance211.innerHTML = accounts211.map(([key, name, unit, symbol]) =>
  '<button type="button" class="account211" data-account="' + key + '">' + hudIcon211(symbol) +
  '<div><span>' + name + '</span> <strong></strong> <small>' + unit +
  '</small><output aria-label="' + name + '最近一次推进变化"></output></div></button>').join('');

let selectedRegion211 = 1;
let activeState211;
let paused211 = false;
const dispatch211 = $('dispatch211');
const staffNote211 = document.createElement('button');
staffNote211.type = 'button';
staffNote211.addEventListener('click', () => events14());
staffNote211.className = 'dispatch-line211';
const militaryNote211 = document.createElement('button');
militaryNote211.type = 'button';
militaryNote211.addEventListener('click', () => military());
militaryNote211.className = 'dispatch-line211';
dispatch211.append(staffNote211, militaryNote211, urgentButton21);

function totals211() {
  return {cash: S.cash, grain: S.grain, silk: S.silk,
    population: S.regions.reduce((sum, region) => sum + region.pop, 0)};
}

function formatHudDate211() {
  const [year, month, day] = S.date.split('-').map(Number);
  const reign = year - 626;
  const digits = '〇一二三四五六七八九';
  $('era211').textContent = '推演纪年';
  if (reign < 1) $('era211').textContent = '武德九年';
  else if (S.ruler === '李世民' && reign <= 23) {
    const tens = Math.floor(reign / 10);
    const prefix = tens === 0 ? '' : tens === 1 ? '十' : digits[tens] + '十';
    const ones = reign % 10 ? digits[reign % 10] : '';
    $('era211').textContent = '贞观' + (reign === 1 ? '元' : prefix + ones) + '年';
  }
  $('date').textContent = year + '年' + month + '月' + day + '日';
  $('date').dataset.iso = S.date;
}

function updateHud211() {
  govt.accounts.observe(S);
  if (activeState211 !== S) {
    activeState211 = S;
    selectedRegion211 = 1;
    setPause211(false);
  }
  formatHudDate211();
  $('emperor-name211').textContent = S.ruler;
  const ruler = S.people.find(person => person.name === S.ruler);
  const portrait = portraitAsset211(ruler ?? {name: S.ruler, group: '皇室'});
  const path = 'assets/court-211/' + portrait + '.webp';
  if (portraitTop211.getAttribute('src') !== path) portraitTop211.src = path;
  portraitTop211.alt = S.ruler + '示意画像';
  const totals = totals211();
  for (const [key] of accounts211) {
    const item = balance211.querySelector('[data-account="' + key + '"]');
    item.querySelector('strong').textContent = fmt(totals[key]);
    const delta = S.sim21.turnChange211?.[key];
    const output = item.querySelector('output');
    output.textContent = Number.isFinite(delta) ? (delta > 0 ? '+' : '') + fmt(delta) : '—';
    output.dataset.direction = !Number.isFinite(delta) || delta === 0 ? 'same' : delta > 0 ? 'gain' : 'loss';
  }

  const pending = S.events.find(event => !event.done);
  const latest = S.sim21.archive.at(-1);
  const unit = S.armies.find(army => army.to !== null);
  staffNote211.textContent = '【朝报】' + (pending ? pending.title : latest?.title || S.history.at(-1) || '暂无奏报');
  militaryNote211.textContent = '【军情】' + (unit ? unit.name + '行军至' + S.regions[unit.to].name + ' · 预计 ' +
    unit.march21?.eta : S.wars.length ? S.wars.map(id => S.foreign[id]?.name).filter(Boolean).join('、') + '战事未息' : '边军在册 · ' +
    fmt(S.armies.reduce((sum, army) => sum + army.size, 0)) + ' 人');
  staffNote211.title = pending?.detail || latest?.detail || staffNote211.textContent;
  militaryNote211.title = militaryNote211.textContent;
  drawRegionCard211();
}

function drawRegionCard211() {
  const region = S.regions[selectedRegion211];
  const site = TangHistory.places[selectedRegion211];
  const army = S.armies.reduce((sum, unit) => sum +
    (unit.at === selectedRegion211 && unit.to === null ? unit.size : 0), 0);
  const type = selectedRegion211 === 1 ? '都城' : '州治';
  const details = [
    ['监察辖属', govt.history.style(selectedRegion211, S).name],
    ['等级', type], ['所属', region.occupier || '大唐'], ['人口', fmt(region.pop) + ' 人'],
    ['驻军', fmt(army) + ' 人'], ['粮仓', fmt(region.grain) + ' 石'], ['地方税收', fmt(region.local21.income) + ' 贯']
  ];
  $('region-card211').innerHTML = '<h2>' + esc(site.seat + ' · ' + site.name) + '</h2>' +
    '<div class="selection-body211' + (selectedRegion211 === 1 ? ' illustrated211' : '') + '">' +
    (selectedRegion211 === 1 ? '<img class="city-mini211" src="changan-626.webp" alt="长安城示意图">' : '') + '<dl>' + details.map(([key, value]) => '<div><dt>' + key + '</dt><dd>' + esc(value) + '</dd></div>').join('') + '</dl></div>' +
    '<div class="region-actions211"><button onclick="region(selectedRegion211)">详情</button>' +
    '<button onclick="mobilize211()">征调</button><button onclick="showStatutes21(selectedRegion211)">治理</button></div>';
}

function mobilize211() {
  const garrison = S.armies.findIndex(unit => unit.at === selectedRegion211 && unit.to === null);
  if (garrison >= 0) army(garrison);
  else military();
}

function selectRegion211(i) {
  if (moved || !S.regions[i]) return;
  if (selectedArmy !== null) {
    region(i);
    return;
  }
  selectedRegion211 = i;
  drawRegionCard211();
}
const detailRegion211 = region;
region = function (i) {
  const showDistrict = !moved && selectedArmy === null && S.regions[i];
  if (showDistrict) selectRegion211(i);
  detailRegion211(i);
  if (showDistrict && !$('panel').hidden) {
    const link = historicalDivisionLink23(i);
    if (link) $('panel').insertAdjacentHTML('beforeend', '<div class="actions21">' + link + '</div>');
  }
};

const gameRefresh211 = refresh;
refresh = function () {
  gameRefresh211();
  if (activeGame()) updateHud211();
};

function toggleSide211(side) {
  const left = side === 'left';
  const game = $('game');
  const collapsed = game.classList.toggle('collapsed-' + side + '211');
  const button = $('toggle-' + side + '211');
  const rail = left ? $('court-menu211') : $('map-rail211');
  rail.inert = collapsed;
  button.setAttribute('aria-expanded', !collapsed);
  button.setAttribute('aria-label', (collapsed ? '展开' : '收起') + (left ? '朝政栏' : '地图栏'));
  button.textContent = (left === collapsed) ? '›' : '‹';
  transform();
}

function setPause211(value) {
  paused211 = value;
  $('pause211').setAttribute('aria-pressed', value);
  $('pause211').setAttribute('aria-label', value ? '恢复推进' : '暂停推进');
  $('pause211').firstElementChild.textContent = value ? '▶' : 'Ⅱ';
  $('advance211').disabled = value;
}
function pauseTime211() { setPause211(!paused211); }

const gameAdvance211 = advance;
advance = function () {
  if (paused211) return;
  const date = S.date;
  const before = totals211();
  gameAdvance211();
  if (S.date !== date) {
    const after = totals211();
    S.sim21.turnChange211 = Object.fromEntries(accounts211.map(([key]) => [key, after[key] - before[key]]));
    updateHud211();
    save(false);
  }
};

async function reload211() {
  if (!storedSave()) return alert('没有可用存档。');
  if (await confirmGame21('读取已保存的进度？')) load();
}

function technology211() {
  const infrastructure = [['水利', 'irrigation'], ['道路', 'road'], ['仓储', 'storage'], ['工坊', 'workshop'], ['矿政', 'mine']];
  panel('科技 · 工艺与设施',
    table(infrastructure.map(([name, field]) => {
      const level = S.regions.reduce((sum, region) => sum + region.local21[field], 0);
      return [name, '各州累计 ' + fmt(level) + ' 级'];
    })) + '<div class="actions21"><button onclick="showProjects21()">查看在建工程</button>' +
    '<button onclick="openWorks211()">立项</button></div>');
}

function openWorks211() {
  edict();
  $('policy-type21').value = 'project';
  policyFields21();
  $('policy-region21').value = selectedRegion211;
  syncChoices21();
}

function tasks211() {
  const pending = S.events.filter(event => !event.done);
  const works = S.sim21.projects.filter(project => !project.finished);
  panel('任务 · 在办政务', '<h3>待裁决</h3>' + (pending.length ?
    table(pending.slice(0, 12).map(event => [esc(event.title), esc(event.date)])) : '<p>暂无待决奏报。</p>') +
    '<button onclick="events14()">打开奏报</button><h3>执行中</h3>' + (works.length ?
    table(works.map(project => [esc(S.regions[project.region].name + ' · ' + project.kind),
      fmt(project.progress) + ' / ' + fmt(project.days) + ' 日'])) : '<p>暂无在建工程。</p>') +
    '<button onclick="showProjects21()">打开工程档</button>');
}

function help211() {
  panel('游戏帮助', '<p>拖动或双指缩放地图。点击城池查看地方数据。点小地图移动视野。</p>' +
    '<p>朝廷奏报可中断时间推进。自然地理采用公开矢量数据。两个剧本的治所来源、已核隶属与待考疆界可在「剧本地图资料」查阅。</p>' +
    '<div class="actions21"><button onclick="showSources21()">史料</button><button onclick="historyAtlasIndex23()">剧本地图资料</button><button onclick="fullScreen()">全屏</button>' +
    '<button onclick="warPanel()">战事</button><button onclick="history()">史册</button>' +
    (preferences.advisor ? '<button onclick="showAdvisor()">军师</button>' : '') +
    '<button onclick="leaveGame()">菜单</button><button onclick="quit()">退出</button></div>');
}
