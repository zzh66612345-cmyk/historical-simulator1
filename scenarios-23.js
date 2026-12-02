'use strict';

const TangScenarios23 = (() => {
  const H = typeof module !== 'undefined' ? require('./historical-626.js') : TangHistory;
  const dataVersion = 'tang-sources-2026-12-02.1';
  const sources = {
    founding: ['《资治通鉴》卷一八五，唐纪一', 'https://zh.wikisource.org/wiki/資治通鑑/卷185'],
    reign: ['《资治通鉴》卷一九四，贞观九至十四年', 'https://zh.wikisource.org/wiki/資治通鑑/卷194'],
    courts: ['《旧唐书》卷六十六，房玄龄、杜如晦等传', 'https://zh.wikisource.org/wiki/舊唐書/卷66'],
    geography: ['《旧唐书》卷三十八，贞观十道及十三年州县统计', 'https://zh.wikisource.org/wiki/舊唐書/卷38'],
    hainan: ['《旧唐书》卷四十一，岭南道崖州、儋州、振州、琼州条', 'https://zh.wikisource.org/wiki/舊唐書/卷41'],
    governorates: ['严耕望《括地志序略都督府管州考略》，崖州都督府', 'https://www11.ihp.sinica.edu.tw/storage/w2_file/4069rLMkBJw.pdf#page=16'],
    tables: ['中央研究院《旧唐书地理志补旧县之表解》，海南各州沿革', 'https://www11.ihp.sinica.edu.tw/storage/w2_file/4343LCJmDNz.pdf#page=26'],
    northern: ['《旧唐书》卷一九四上，突厥传', 'https://zh.wikisource.org/wiki/舊唐書/卷194上'],
    east: ['《旧唐书》卷一九九上，高丽、百济、新罗、倭国', 'https://zh.wikisource.org/wiki/舊唐書/卷199上'],
    plateau: ['《旧唐书》卷一九六上，吐蕃传', 'https://zh.wikisource.org/wiki/舊唐書/卷196上'],
    road: ['《旧唐书》卷一九八，西戎、高昌等', 'https://zh.wikisource.org/wiki/舊唐書/卷198'],
    map639: ['郭声波《中国行政区划通史·唐代卷》馆藏目录，附图一', 'https://lsx.jnu.edu.cn/2016/0330/c1983a18106/page.psp'],
    japan: ['《日本书纪》卷二十三，舒明天皇', 'https://zh.wikisource.org/wiki/日本書紀/卷第二十三'],
    iran: ['Encyclopædia Iranica, Yazdegerd III', 'https://www.iranicaonline.org/articles/yazdegerd-iii/'],
    arabia: ['Encyclopædia Britannica, ʿUmar I', 'https://www.britannica.com/biography/Umar-I']
  };
  const scenarios = {
    'tang-626': {year: 626, date: '0626-09-04', name: '武德九年 · 登基', dynasty: '唐', ruler: '李世民',
      note: '沿用原版开局日期。贞观十道尚未设置。', archives: [
        ['0618', '唐朝建立', '李渊受禅，建唐。', 'founding'],
        ['0626', '玄武门之变', '武德九年六月发生宫廷政变，李世民继立为太子。', 'chronicle']
      ], circuits: 0},
    'tang-639': {year: 639, date: '0639-12-31', name: '贞观十三年 · 岁末', dynasty: '唐', ruler: '李世民',
      note: '岁末为模拟起点。史料可核实统计年份，无法确认该统计对应的具体日期。十道为地理及监察框架。',
      circuits: 10, archives: [
        ['0627', '贞观改元及分十道', '按山川形势分十道，州县继续承担地方行政。', 'geography'],
        ['0628', '梁师都政权终结', '朔方归唐，相应旧政权从现存势力中移除。', 'northern'],
        ['0630', '颉利汗廷瓦解', '突厥部众此后有内附、分散与转投诸部等不同去向。', 'northern'],
        ['0635', '唐军征吐谷浑', '战后保留吐谷浑自身王统，朝贡及册命关系不等于唐州县。', 'reign'],
        ['0639', '结社率之变与思摩册命', '思摩受立为可汗，受立与部众渡河的时间应分别处理。', 'reign'],
        ['0639', '海南琼州并入崖州', '史载贞观十三年废琼州，其县属崖州。具体月日待考。', 'hainan']
      ]}
  };
  for (const [id, scenario] of Object.entries(scenarios)) {
    scenarios[id] = Object.freeze({...scenario, id, archives: Object.freeze(scenario.archives.map(Object.freeze))});
  }
  Object.freeze(scenarios);
  const defaultId = 'tang-626';
  function get(id) {
    return Object.hasOwn(scenarios, id) ? scenarios[id] : null;
  }

  // 旧引擎的阵营索引仍用于外交、战争及存档引用。失效席位不再运行经济或出现在外交中。
  const snapshot639 = {
    0: {active: false}, 2: {ruler: '松赞干布', source: 'plateau'},
    5: {ruler: '善德女王', source: 'east'}, 6: {ruler: '舒明天皇', source: 'japan'},
    7: {active: false}, 8: {ruler: '夷男', relation: 20, source: 'northern'},
    10: {ruler: '慕容诺曷钵', relation: 30, source: 'reign'},
    12: {ruler: '麴文泰', source: 'road'}, 19: {ruler: '伊嗣俟三世', source: 'iran'},
    21: {name: '阿拉伯哈里发国', ruler: '欧麦尔', source: 'arabia'},
    1: {ruler: '西突厥诸部汗廷（并立）', source: 'northern', confidence: '争议'},
    24: {ruler: '那罗僧诃跋摩一世', confidence: '待复核'},
    27: {ruler: '地方王廷（继位年代待考）', confidence: '待考'}
  };
  const offices639 = {
    房玄龄: '尚书左仆射', 魏征: '特进', 李靖: '卫国公', 李世勣: '并州都督', 李承乾: '皇太子',
    李泰: '魏王', 李恪: '吴王'
  };

  // Numbers are game balance inputs, with no claim to census or treasury precision.
  const opening639 = {
    cash: 1230000, grain: 1680000, silk: 168000,
    population: [288000, 721000, 418000, 266000, 520000, 349000, 424000, 306000, 395000, 269000, 246000, 213000],
    garrisons: [8100, 16400, 13200, 13900, 8800, 5400, 6200, 4950, 5800, 3400, 4900, 3600]
  };

  function opening(id, difficulty, base, legacyNations, allNations) {
    const scenario = get(id);
    if (!scenario || !['普通', '困难', '极难'].includes(difficulty)) throw new RangeError('剧本或难度无效');
    const budget = scenario.year === 639 ? opening639 : null;
    const roster = budget ? allNations : legacyNations;
    const history = budget ? ['李世民执政，贞观十三年岁末（模拟日期）。'] : ['李世民即位。'];
    return {scenario: {id, dataVersion}, date: scenario.date, ruler: scenario.ruler, difficulty,
      cash: budget?.cash ?? 820000, grain: budget?.grain ?? 1250000, silk: budget?.silk ?? 120000,
      history, orders: [], report: null,
      regions: base.map(([name, city, poly, population, garrison], i) => {
        const pop = budget?.population[i] ?? population;
        return {name, city, poly, pop, army: budget?.garrisons[i] ?? garrison, cash: Math.round(pop * .065),
          grain: Math.round(pop * .14), morale: 68 + i % 5 * 3, land: pop * 4};
      }),
      foreign: roster.map(([name, ruler], i) => {
        const override = budget ? snapshot639[i] : null;
        const inactive = override?.active === false;
        return {name, ruler, power: inactive ? 0 : budget ? 36 + i * 7 % 42 : 60 + i * 3,
          relation: i === 0 && !budget ? -65 : 0, cash: inactive ? 0 : 50000 + i * 9000,
          army: inactive ? 0 : 12000 + i * 2000, ...override};
      })
    };
  }

  function finalizeOpening(state, historyRecords) {
    const scenario = get(state.scenario.id);
    for (const [date, title, detail, source] of scenario.archives) {
      state.sim21.archive.push({date, type: '开局前史档', title, detail, source});
    }
    if (scenario.year !== 639) return;
    state.history22.system = scenario.circuits;
    state.history22.frontiers[7] = '唐';
    state.history22.frontiers[8] = '自立';
    for (const event of historyRecords) {
      if (event.date >= state.date) continue;
      if (!state.sim21.seen.includes(event.id)) state.sim21.seen.push(event.id);
      state.history22.statuses[event.id] = {status: '开局前已发生或已过时', date: state.date};
    }
    for (const person of state.people) {
      if (person.refDeath > 0 && person.refDeath <= scenario.year) {
        person.alive = false;
        person.job = '已故';
        continue;
      }
      if (Object.hasOwn(offices639, person.name)) person.job = offices639[person.name];
      else if (/即位初期任职|^谏议大夫$|^重臣$|^将领$/.test(person.job)) person.job = '在世 · 任职待考';
      // Initial historic deaths must also release offices assigned by the shared engine.
    }
    for (const region of state.regions) {
      if (!state.people.some(person => person.alive && person.name === region.local21.governor)) {
        region.local21.governor = '';
      }
    }
  }

  function valid(state) {
    if (state.scenario == null) return !state.world23;
    const data = state.scenario;
    const scenario = get(data.id);
    return Boolean(scenario && state.date >= scenario.date &&
      data.dataVersion === dataVersion &&
      (data.migratedFrom == null || (data.id === defaultId && data.migratedFrom === 'v2.2.1')));
  }

  const seatBase = [
    ['yong', '雍州', '州', 108.94, 34.26, 'geography', '大唐', null],
    ['changan', '长安', '县', 108.92, 34.25, 'geography', '大唐', 'yong'],
    ['wannian', '万年', '县', 108.97, 34.26, 'geography', '大唐', 'yong'],
    ['hainan', '崖州都督府', '都督府', 110.02, 19.77, 'governorates', '大唐', null, 627],
    ['ya', '崖州', '州', 110.02, 19.77, 'hainan', '大唐', 'hainan'],
    ['dan', '儋州', '州', 109.36, 19.50, 'hainan', '大唐', 'hainan'],
    ['zhen', '振州', '州', 109.17, 18.35, 'hainan', '大唐', 'hainan'],
    ['qiong', '琼州', '州', 110.36, 19.97, 'hainan', '大唐', 'hainan', 631, 638],
    ['qiongshan', '琼山', '县', 110.39, 19.92, 'tables', '大唐', 'ya', 631],
    ['yilun', '义伦', '县', 109.31, 19.49, 'hainan', '大唐', 'dan'],
    ['ningyuan', '宁远', '县', 109.16, 18.36, 'hainan', '大唐', 'zhen'],
    ['taiwan', '台湾岛一带', '地理记名', 120.99, 23.73, null, null, null],
    ['liang', '朔方', '割据政权治所', 108.82, 37.98, 'northern', '梁师都', null, 626, 627],
    ['xia', '夏州', '州', 108.82, 37.98, 'geography', '大唐', null, 628],
    ['gao', '高昌城', '国都', 89.53, 42.85, 'road', '高昌', null],
    ['goguryeo', '平壤', '国都', 125.75, 39.03, 'east', '高句丽', null],
    ['baekje', '泗沘', '国都', 126.91, 36.28, 'east', '百济', null],
    ['silla', '金城', '国都', 129.22, 35.84, 'east', '新罗', null]
  ];

  function seats(id) {
    const {year} = get(id);
    const selected = seatBase.filter(row => year >= (row[8] ?? 0) && year <= (row[9] ?? Infinity));
    const ids = new Set(selected.map(row => row[0]));
    return selected.map(([key, name, level, lon, lat, source, polity, parent]) => ({
      key, name, level, lon, lat, source, polity, parent: ids.has(parent) ? parent : null,
      confidence: ['hainan', 'taiwan', 'qiongshan'].includes(key) ? '待考或推定' : '治所约定位'
    }));
  }

  return Object.freeze({get, scenarios, defaultId, dataVersion, sources: Object.freeze({...H.sources, ...sources}),
    opening, finalizeOpening, valid, seats});
})();

if (typeof module !== 'undefined') module.exports = TangScenarios23;
