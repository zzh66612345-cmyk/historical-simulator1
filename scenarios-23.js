'use strict';

const TangScenarios23 = (() => {
  const H = typeof module !== 'undefined' ? require('./historical-626.js') : TangHistory;
  const dataVersion = 'tang-sources-2026-12-03.8';
  const readableVersions = new Set([
    'tang-sources-2026-12-02.1', 'tang-sources-2026-12-02.2', 'tang-sources-2026-12-02.3',
    'tang-sources-2026-12-03.4', 'tang-sources-2026-12-03.5', 'tang-sources-2026-12-03.6',
    'tang-sources-2026-12-03.7', dataVersion
  ]);
  const sources = {
    yingzhou: ['《旧唐书》卷三十九，营州及柳城条', 'https://zh.wikisource.org/wiki/舊唐書/卷39#營州'],
    yanLiaoxi: ['《旧唐书》卷三十九，寄治燕州', 'https://zh.wikisource.org/wiki/舊唐書/卷39#燕州'],
    weizhou: ['《旧唐书》卷三十九，威州及辽州沿革', 'https://zh.wikisource.org/wiki/舊唐書/卷39#威州'],
    pingzhou: ['《旧唐书》卷三十九，平州及卢龙条', 'https://zh.wikisource.org/wiki/舊唐書/卷39#平州'],
    changLiao: ['《旧唐书》卷三十九，昌州及龙山条', 'https://zh.wikisource.org/wiki/舊唐書/卷39#昌州'],
    shiLiao: ['《旧唐书》卷三十九，师州及阳师条', 'https://zh.wikisource.org/wiki/舊唐書/卷39#師州'],
    shunLiao: ['《旧唐书》卷三十九，顺州条', 'https://zh.wikisource.org/wiki/舊唐書/卷39#順州'],
    lingzhou: ['《旧唐书》卷三十八，灵州及鸣沙条', 'https://zh.wikisource.org/wiki/舊唐書/卷38#靈州'],
    lingzhouNew: ['《新唐书》卷三十七，灵州及回乐、丰安沿革', 'https://zh.wikisource.org/wiki/新唐書/卷037#靈州'],
    yanzhou: ['《旧唐书》卷三十八，盐州及五原条', 'https://zh.wikisource.org/wiki/舊唐書/卷38#鹽州'],
    yanzhouNew: ['《新唐书》卷三十七，盐州、五原、兴宁条', 'https://zh.wikisource.org/wiki/新唐書/卷037#鹽州'],
    huizhou: ['《新唐书》卷三十七，会州及会宁、乌兰条', 'https://zh.wikisource.org/wiki/新唐書/卷037#會州'],
    xiazhou: ['《旧唐书》卷三十八，夏州及所领各县', 'https://zh.wikisource.org/wiki/舊唐書/卷38#夏州'],
    suizhou: ['《旧唐书》卷三十八，绥州及所领各县', 'https://zh.wikisource.org/wiki/舊唐書/卷38#綏州'],
    yinzhou: ['《旧唐书》卷三十八，银州及所领各县', 'https://zh.wikisource.org/wiki/舊唐書/卷38#銀州'],
    ningshuo: ['《新唐书》卷三十七，夏州宁朔县', 'https://zh.wikisource.org/wiki/新唐書/卷037#夏州'],
    longyou: ['《旧唐书》卷四十，陇右道秦、兰、鄯、河、廓等州条', 'https://zh.wikisource.org/wiki/舊唐書/卷40#隴右道'],
    hexi: ['《旧唐书》卷四十，凉、甘、肃、瓜与沙州条', 'https://zh.wikisource.org/wiki/舊唐書/卷40#河西道'],
    hexiNew: ['《新唐书》卷四十，凉、沙、瓜、甘、肃等州条', 'https://zh.wikisource.org/wiki/新唐書/卷040#肅州'],
    yizhou: ['《旧唐书》卷四十，伊州、伊吾、柔远与纳职条', 'https://zh.wikisource.org/wiki/舊唐書/卷40#伊州'],
    yiwuChronicle: ['《资治通鉴》卷一九三，贞观四年伊吾内附', 'https://zh.wikisource.org/wiki/資治通鑑/卷193'],
    yangzhou: ['《旧唐书》卷四十，扬州及六合条', 'https://zh.wikisource.org/wiki/舊唐書/卷40#揚州'],
    huainan: ['《旧唐书》卷四十，淮南道楚、滁、和、濠、庐、寿、舒等州条', 'https://zh.wikisource.org/wiki/舊唐書/卷40#淮南道'],
    runzhou: ['《旧唐书》卷四十，润州、丹徒及上元条', 'https://zh.wikisource.org/wiki/舊唐書/卷40#潤州'],
    jiangnan: ['《旧唐书》卷四十，常州、苏州、湖州与杭州条', 'https://zh.wikisource.org/wiki/舊唐書/卷40#常州'],
    yuezhou: ['《旧唐书》卷四十，越州、会稽、余姚及剡条', 'https://zh.wikisource.org/wiki/舊唐書/卷40#越州'],
    xuanzhou: ['《旧唐书》卷四十，歙州、宣州与池州条', 'https://zh.wikisource.org/wiki/舊唐書/卷40#宣州'],
    hongzhou: ['《旧唐书》卷四十，洪州及旧领县条', 'https://zh.wikisource.org/wiki/舊唐書/卷40#洪州'],
    youzhou: ['《旧唐书》卷三十九，幽州、涿州、蓟州、檀州、妫州条', 'https://zh.wikisource.org/wiki/舊唐書/卷39#幽州'],
    bingzhou: ['《旧唐书》卷三十九，北京太原府、代州及汾州条', 'https://zh.wikisource.org/wiki/舊唐書/卷39#北京'],
    puzhou: ['《旧唐书》卷三十九，河中府条', 'https://zh.wikisource.org/wiki/舊唐書/卷39#河中府'],
    luozhou: ['《旧唐书》卷三十八，东都河南府条', 'https://zh.wikisource.org/wiki/舊唐書/卷38#河南府'],
    wugong: ['正德《武功县志》卷一，武德稷州及贞观归雍州', 'https://zh.wikisource.org/wiki/武功縣志_(四庫全書本)/卷1'],
    changanPlaces: ['宋敏求《长安志》卷十七，栎阳条', 'https://zh.wikisource.org/zh-hans/長安志_(四庫全書本)/卷17'],
    qianzhou: ['陕西地方志《乾县志》，好畤县沿革', 'https://dfz.shaanxi.gov.cn/zslm/fzzlk/xbsxsxz/xbsxz/xys_16200/201405/P020240923608886808323.pdf#page=65'],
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
        ['0627', '幽州接收玄州、北义州部分旧县', '废玄州、北义州，潞、渔阳、固安转属幽州。已录被省县与旧州分别记载。', 'youzhou'],
        ['0627', '方州撤销，六合入扬州', '石梁省入六合，六合改属扬州。', 'yangzhou'],
        ['0627', '池州旧县转隶宣州', '初置的池州撤销，秋浦与南陵改隶宣州。', 'xuanzhou'],
        ['0627', '河西撤府与省县', '肃州罢都督府。神乌县于贞观元年省，《新唐书》亦记玉门在该年省县。', 'hexiNew'],
        ['0627', '燕州罢府省县', '寄治幽州的燕州撤都督府与怀远县，燕州、辽西县继续存续。', 'yanLiaoxi'],
        ['0627', '辽州改名威州', '原寄治营州的辽州改名威州，都督关系转隶幽州。', 'weizhou'],
        ['0627', '寄治的盐州撤销', '寄治灵州的盐州、五原同省。', 'yanzhou'],
        ['0628', '营州督领昌州', '昌州安置契丹松漠部落，属羁縻建制。', 'changLiao'],
        ['0628', '梁师都政权终结', '朔方归唐，设夏州都督府，督夏、绥、银。岩绿更名朔方。', 'xiazhou'],
        ['0628', '盐州复置与改督', '旧城复置盐州。五原、兴宁入盐州，督领先属夏州都督府，同年转灵州都督府。', 'yanzhou'],
        ['0629', '营州督领师州', '师州领契丹室韦部落，属羁縻建制。', 'shiLiao'],
        ['0630', '颉利汗廷瓦解', '突厥部众此后有内附、分散与转投诸部等不同去向。', 'northern'],
        ['0630', '伊吾归附与置州', '伊吾城主率七城来归，置西伊州。地理志载伊吾、柔远与纳职三县。', 'yiwuChronicle'],
        ['0630', '杭州复置盐官县', '从钱塘析出盐官县，属杭州。', 'jiangnan'],
        ['0630', '回州置于回乐县境', '丰安县改隶回州。', 'lingzhouNew'],
        ['0631', '夏州复置宁朔县', '开局采用《新唐书》贞观五年复置说，旧志另有年次。', 'ningshuo'],
        ['0632', '营州督领顺州', '顺州寄治营州以南五柳城，精确位置待考。', 'shunLiao'],
        ['0632', '西伊州改名伊州', '贞观六年去西字。', 'yizhou'],
        ['0632', '鸣沙改属环州', '采用《旧唐书》鸣沙县条的分期。', 'lingzhou'],
        ['0633', '西沙州改名沙州', '贞观七年去西字，仍治敦煌。', 'hexi'],
        ['0634', '苏州复置嘉兴县', '嘉兴在武德八年省入吴县，贞观八年恢复。', 'jiangnan'],
        ['0634', '受州四县并入并州', '撤受州，寿阳、盂、乐平、石艾入并州。', 'bingzhou'],
        ['0634', '归义县恢复', '幽州复置归义县。', 'youzhou'],
        ['0634', '抚宁和开光改隶', '抚宁改属银州，开光由绥州改属柘州。', 'yinzhou'],
        ['0634', '会宁系西会州更名', '西会州曾名粟州，同年改称会州。', 'huizhou'],
        ['0635', '唐军征吐谷浑', '战后保留吐谷浑自身王统，朝贡及册命关系不等于唐州县。', 'reign'],
        ['0635', '白下县改名江宁县', '县仍属润州。开局名录采用贞观九年改名后的记法。', 'runzhou'],
        ['0635', '鸣沙归灵州', '采用《旧唐书》鸣沙县条贞观九年废环州的记载。灵州州总条另有年次。', 'lingzhou'],
        ['0636', '扬州都督府调整督州范围', '府衔改为都督府，调整七州督领关系。', 'yangzhou'],
        ['0639', '结社率之变与思摩册命', '思摩受立为可汗，受立与部众渡河的时间应分别处理。', 'reign'],
        ['0639', '海南琼州并入崖州', '史载贞观十三年废琼州，其县属崖州。具体月日待考。', 'hainan'],
        ['0639', '柘州撤销', '开光县转属银州。具体月日待考。', 'yinzhou'],
        ['0639', '回州与丰安撤并', '回州废，丰安县并入回乐。具体月日待考。', 'lingzhouNew']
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
      readableVersions.has(data.dataVersion) &&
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
    ['xia', '夏州', '州', 108.82, 37.98, 'xiazhou', '大唐', null, 628],
    ['gao', '高昌城', '国都', 89.53, 42.85, 'road', '高昌', null],
    ['goguryeo', '平壤', '国都', 125.75, 39.03, 'east', '高句丽', null],
    ['baekje', '泗沘', '国都', 126.91, 36.28, 'east', '百济', null],
    ['silla', '金城', '国都', 129.22, 35.84, 'east', '新罗', null],
    ['run', '润州', '州', 119.43, 32.20, 'runzhou', '大唐', null],
    ['chang-south', '常州', '州', 119.96, 31.80, 'jiangnan', '大唐', null],
    ['su-south', '苏州', '州', 120.58, 31.30, 'jiangnan', '大唐', null],
    ['hu-south', '湖州', '州', 120.10, 30.89, 'jiangnan', '大唐', null],
    ['hang-south', '杭州', '州', 120.15, 30.26, 'jiangnan', '大唐', null],
    ['yue-south', '越州', '州', 120.58, 30.01, 'yuezhou', '大唐', null],
    ['xuan-south', '宣州', '州', 118.76, 30.95, 'xuanzhou', '大唐', null],
    ['gan-hex', '甘州', '州', 100.45, 38.94, 'hexi', '大唐', null],
    ['su-hex', '肃州', '州', 98.51, 39.74, 'hexi', '大唐', null],
    ['sha-hex', '西沙州', '州', 94.64, 40.14, 'hexi', '大唐', null, 626, 632],
    ['sha-hex', '沙州', '州', 94.64, 40.14, 'hexi', '大唐', null, 633],
    ['shan-long', '鄯州', '州', 102.40, 36.48, 'longyou', '大唐', null],
    ['he-long', '河州', '州', 103.21, 35.60, 'longyou', '大唐', null],
    ['huining-hui', '西会州', '州', 104.68, 36.57, 'huizhou', '大唐', null, 626, 633],
    ['huining-hui', '会州', '州', 104.68, 36.57, 'huizhou', '大唐', null, 634],
    ['yiwu', '伊吾', '地理记名', 93.52, 42.82, 'yiwuChronicle', null, null, 626, 629],
    ['yiwu', '伊州', '州', 93.52, 42.82, 'yizhou', '大唐', null, 639]
  ];

  // Reuse the atlas' approximate prefectural seats. County boundaries and unlocated
  // historic county centres remain separate from these reference points.
  const regionalSites = [
    ['liang-hex', 0, 'hexi', '陇右道', '治姑臧，参考点取武威旧城一带。河西道另立为后事。'],
    ['bing', 2, 'bingzhou', '河东道', '治所沿用晋阳附近参考点。开元年间方改称太原府。'],
    ['you', 3, 'youzhou', '河北道', '治蓟县，参考点为今北京西南部分旧城区。'],
    ['luo', 4, 'luozhou', '河南道', '以洛阳附近为治所参考点。开局州名采用洛州。'],
    ['yang', 8, 'yangzhou', '淮南道', '参考点取江都附近。邗州改名在武德九年，开局沿用扬州记法，具体月日待考。'],
    ['hong', 9, 'hongzhou', '江南道', '沿用豫章州治的地理参考点。'],
    ['qin-long', 13, 'longyou', '陇右道', '开局治上邽；开元移治成纪属于后事。'],
    ['lan-long', 14, 'longyou', '陇右道', '参考点取今兰州旧城一带。州条与县条分别使用金城、五泉。古县名记争议。'],
    ['pu', 16, 'puzhou', '河东道', '武德三年州治由桑泉移至河东县。参考点取蒲坂附近。'],
    ['ying-liao', 29, 'yingzhou', '河北道', '治柳城，参考点取今辽宁朝阳旧城一带。城址的具体范围和州界待考。'],
    ['ling', 31, 'lingzhou', '关内道', '治回乐县，地图位置沿用灵州回乐一带的参考点。'],
    ['gua-hex', 32, 'hexi', '陇右道', '治晋昌一带，参考点取锁阳城。另有武德初县名及更名年次异文。']
  ];
  function seatForPlace(place) {
    if (place === 1) return 'yong';
    return regionalSites.find(([, index]) => index === place)?.[0];
  }

  const southernLandmarks = {
    润州: 'run', 常州: 'chang-south', 苏州: 'su-south', 湖州: 'hu-south',
    杭州: 'hang-south', 越州: 'yue-south', 宣州: 'xuan-south'
  };

  function seatForFrontier(name) {
    return Object.hasOwn(southernLandmarks, name) ? southernLandmarks[name] : undefined;
  }

  function commandsAtOpening(id) {
    const earlier = get(id).year === 626;
    const commanded = earlier
      ? ['yang', 'he-huai', 'chu-ting', 'chu-huai', 'shu-huai', 'lu-huai', 'shou-huai']
      : ['yang', 'chu-ting', 'chang-south', 'run', 'he-huai', 'xuan-south', 'she-south'];
    const offices = {'yang-governorate': commanded, 'ling-governorate': earlier ? ['ling'] : ['ling', 'yan-ling']};
    const youCommand = ['you', 'ping-liao', 'yan-liaoxi', 'tan-you', 'gui-you', 'liao-ying'];
    offices['you-governorate'] = earlier ? [...youCommand, 'ying-liao', 'xuan-you', 'beiyi'] : youCommand;
    offices['ying-governorate'] = earlier ? ['ying-liao', 'liao-ying']
      : ['ying-liao', 'chang-liao', 'shi-liao', 'shun-liao'];
    if (earlier) offices['su-governorate'] = ['su-hex', 'gua-hex', 'sha-hex'];
    else offices['xia-governorate'] = ['xia', 'sui-north', 'yin-north'];
    return offices;
  }

  function seats(id) {
    const {year} = get(id);
    const selected = seatBase.filter(row => year >= (row[8] ?? 0) && year <= (row[9] ?? Infinity));
    const ids = new Set(selected.map(row => row[0]));
    const dated = selected.map(([key, name, level, lon, lat, source, polity, parent]) => ({
      key, name, level, lon, lat, source, polity, parent: ids.has(parent) ? parent : null,
      confidence: ['hainan', 'taiwan', 'qiongshan'].includes(key) ? '待考或推定' : '治所约定位',
      note: key === 'qiongshan' ? '按《旧唐书》崖州条取贞观十三年岁末琼州并入崖州。其他记载对设州、设县及归并时间有异。'
        : key === 'yiwu' ? (year === 626 ? '唐初由地方城主统领，文献记有对突厥的臣属。点位取哈密一带，未核定古城遗址。'
          : '贞观四年置西伊州，六年去西字。以哈密一带约定位，未核定古城遗址。')
          : key === 'huining-hui' ? '参考点取今靖远县城一带。会宁系建置与鸣沙所在的会州分列，贞观八年曾称粟州。' : null
    }));
    return dated.concat(regionalSites.map(([key, index, source, , note]) => {
      const {name, lon, lat} = H.places[index];
      return {key, name, level: '州', lon, lat, source, polity: '大唐', parent: null, confidence: '治所约定位', note};
    }));
  }

  const recordedRegions = [
    ['关内道', 'lingzhou', [
      ['ling-governorate', '灵州都督府', '都督府', null, null, '武德元年为灵州总管府。督州随年次变化，此处列已考条目。'],
      ['huile-ling', '回乐县', '县', 'ling', 'ling', '隋旧县，灵州州治。'],
      ['hongjing-ling', '弘静县', '县', 'ling', 'ling', '隋旧县，神龙始改安静，至德再改保静。'],
      ['huaiyuan-ling', '怀远县', '县', 'ling', 'ling', '隋旧县，武德六年并早期丰州旧县；旧志有怀元写法。'],
      ['lingwu-ling', '灵武县', '县', 'ling', 'ling', '隋旧县，唐初属灵州。'],
      ['ming-hui', '会州', '州', null, undefined, '治鸣沙，采用《新唐书》鸣沙条的会州名。旧志鸣沙条作西会州。贞观六年撤置环州。'],
      ['mingsha-ling', '鸣沙县', '县', 'ming-hui', 'ling', '采用旧志县条所载贞观六年属环，九年属灵。州总条环州撤废年次有异。']
    ]],
    ['关内道', 'lingzhouNew', [
      ['fengan-ling', '丰安县', '县', 'ling', undefined, '武德四年析回乐置。回州设立前暂列灵州，贞观四年隶回州，十三年废。']
    ]],
    ['关内道', 'yanzhou', [
      ['yan-ling', '盐州', '州', null, null, '武德元年寄治灵州，贞观元年省。贞观二年于旧城复置，先督隶夏州，后改隶灵州都督府。'],
      ['wuyuan-yan', '五原县', '县', 'yan-ling', 'yan-ling', '武德时随盐州寄治。贞观元年省，二年复置。']
    ]],
    ['关内道', 'yanzhouNew', [
      ['xingning-yan', '兴宁县', '县', undefined, 'yan-ling', '武德末采用《旧唐书》武德四年省县说，贞观开局采用《新唐书》二年复置说。旧志兴宁县条另记龙朔年次。']
    ]],
    ['关内道', 'huizhou', [
      ['huining-county', '会宁县', '县', 'huining-hui', 'huining-hui', '武德二年由凉川县改名，会宁系会州州治。'],
      ['wulan-hui', '乌兰县', '县', 'huining-hui', 'huining-hui', '采用《新唐书》武德九年置县的口径，具体月日待考。']
    ]],
    ['关内道', 'suizhou', [
      ['sui-north', '绥州', '州', null, null, '武德七年移治城平魏平废城。贞观二年罢府，州治移至上县。'],
      ['sui-governorate', '绥州都督府', '都督府', null, undefined, '武德三年设总管府。贞观二年罢都督府，绥州仍存。'],
      ['shang-sui', '上县', '县', 'sui-north', 'sui-north', '贞观二年成为绥州治所。'],
      ['dabin-sui', '大斌县', '县', 'sui-north', 'sui-north', '武德初置绥州时所领。'],
      ['chengping-sui', '城平县', '县', 'sui-north', 'sui-north', '武德七年绥州治迁至县界。'],
      ['suide-sui', '绥德县', '县', 'sui-north', 'sui-north', '武德初置绥州时所领。'],
      ['yanfu-sui', '延福县', '县', 'sui-north', 'sui-north', '武德初置绥州时所领。']
    ]],
    ['关内道', 'xiazhou', [
      ['south-xia', '南夏州', '州', null, undefined, '武德六年置于宁朔。贞观二年废。'],
      ['xia-governorate', '夏州都督府', '都督府', undefined, null, '贞观二年置，督夏、绥、银三州。'],
      ['shuofang-xia', '朔方县', '县', undefined, 'xia', '贞观二年由隋岩绿县更名。四库本有岩银异文。'],
      ['dejing-xia', '德静县', '县', undefined, 'xia', '贞观十三年废化州后还属夏州。'],
      ['changze-xia', '长泽县', '县', undefined, 'xia', '贞观十三年废长州后还属夏州。']
    ]],
    ['关内道', 'ningshuo', [
      ['ningshuo-xia', '宁朔县', '县', 'south-xia', 'xia', '采用《新唐书》贞观二年省、五年复置的记法，旧志另有永徽五年分置的记录。']
    ]],
    ['关内道', 'yinzhou', [
      ['yin-north', '银州', '州', undefined, null, '贞观二年平梁师都后复置，夏州都督府督领。'],
      ['rulin-yin', '儒林县', '县', undefined, 'yin-north', '隋旧县，银州州治。'],
      ['zhenxiang-yin', '真乡县', '县', undefined, 'yin-north', '隋旧县，银州旧领县。'],
      ['funing-yin', '抚宁县', '县', undefined, 'yin-north', '贞观二年属绥州，八年改属银州。'],
      ['kaiguang-yin', '开光县', '县', undefined, 'yin-north', '贞观二年属绥州，八年改属柘州，十三年随柘州裁撤入银州。']
    ]],
    ['陇右道', 'longyou', [
      ['qin-governorate', '秦州都督府', '都督府', null, null, '治上邽。文献所载督州名单随时段有变，待分期核对。'],
      ['shanggui-qin', '上邽县', '县', 'qin-long', 'qin-long', '秦州治所。'],
      ['chengji-qin', '成纪县', '县', 'qin-long', 'qin-long', '开局采用小坑川旧治的时期。'],
      ['qinling-qin', '秦岭县', '县', 'qin-long', 'qin-long', '武德领县，贞观十七年撤。'],
      ['qingshui-qin', '清水县', '县', 'qin-long', 'qin-long', '武德六年废邽州后还秦州。'],
      ['longcheng-qin', '陇城县', '县', 'qin-long', 'qin-long', '武德八年自文州归秦州。'],
      ['fuqiang-qin', '伏羌县', '县', 'qin-long', 'qin-long', '武德八年废伏州后归秦州。'],
      ['lan-governorate', '兰州都督府', '都督府', null, null, '武德八年置。卷四十所载部分督州及贞观年间调整已见文献，全表待考。'],
      ['wuquan-lan', '五泉县', '县', 'lan-long', 'lan-long', '照《旧唐书》县条及《新唐书》沿革采用五泉，州总条另作金城。'],
      ['guangwu-lan', '广武县', '县', 'lan-long', 'lan-long', '隋置县，唐初仍属兰州。'],
      ['didao-lan', '狄道县', '县', 'lan-long', 'lan-long', '唐初属兰州，天宝才分出。'],
      ['huangshui-shan', '湟水县', '县', 'shan-long', 'shan-long', '州治在故乐都城一带。'],
      ['longzhi-shan', '龙支县', '县', 'shan-long', 'shan-long', '《旧唐书》所列鄯州旧领县。'],
      ['fuhan-he', '枹罕县', '县', 'he-long', 'he-long', '州治。'],
      ['daxia-he', '大夏县', '县', 'he-long', 'he-long', '贞观元年省入枹罕，五年复置，两期开局均存。'],
      ['anxiang-he', '安乡县', '县', undefined, 'he-long', '据《旧唐书》贞观十一年废乌州后置。新志有安昌异文。'],
      ['kuo-long', '廓州', '州', null, null, '武德二年置。'],
      ['hualong-kuo', '化隆县', '县', 'kuo-long', 'kuo-long', '先天以后才改化成，天宝改广威。'],
      ['dahua-kuo', '达化县', '县', 'kuo-long', 'kuo-long', '《旧唐书》所列廓州旧领县。']
    ]],
    ['陇右道', 'hexi', [
      ['liang-governorate', '凉州都督府', '都督府', null, null, '武德七年由总管府改都督府，咸亨方为大都督府。早期督州名单含后置政区，待厘清。'],
      ['guzang-liang', '姑臧县', '县', 'liang-hex', 'liang-hex', '凉州治。'],
      ['changsong-liang', '昌松县', '县', 'liang-hex', 'liang-hex', '武德初置凉州时所领。'],
      ['fanhe-liang', '番禾县', '县', 'liang-hex', 'liang-hex', '武德初置凉州时所领，天宝才改为天宝县。'],
      ['shenwu-liang', '神乌县', '县', 'liang-hex', undefined, '武德三年置，贞观元年省。'],
      ['zhangye-gan', '张掖县', '县', 'gan-hex', 'gan-hex', '甘州治。'],
      ['shandan-gan', '删丹县', '县', 'gan-hex', 'gan-hex', '采用地理志写法删丹。'],
      ['su-governorate', '肃州都督府', '都督府', null, undefined, '武德八年置，督肃、瓜及沙州一带，贞观元年罢府。'],
      ['jiuquan-su', '酒泉县', '县', 'su-hex', 'su-hex', '肃州治。'],
      ['fulu-su', '福禄县', '县', 'su-hex', 'su-hex', '武德二年于乐涫古城另设。'],
      ['yumen-su', '玉门县', '县', 'su-hex', undefined, '新志记贞观元年省县，旧志仅称贞观中。复置时间待考。'],
      ['jinchang-gua', '晋昌县', '县', 'gua-hex', 'gua-hex', '采用《旧唐书》武德七年更名说，新志记四年。'],
      ['changle-gua', '常乐县', '县', 'gua-hex', 'gua-hex', '武德五年由常乐镇改置，与晋昌县分列。'],
      ['dunhuang-sha', '敦煌县', '县', 'sha-hex', 'sha-hex', '治所参考点取敦煌党河西岸的汉唐沙州古城。'],
      ['shouchang-sha', '寿昌县', '县', 'sha-hex', 'sha-hex', '两期列为敦煌一带的属县。']
    ]],
    ['陇右道', 'yizhou', [
      ['yiwu-county', '伊吾县', '县', undefined, 'yiwu', '贞观四年置。'],
      ['rouyuan-yi', '柔远县', '县', undefined, 'yiwu', '贞观四年置，取柔远故城为名。'],
      ['nazhi-yi', '纳职县', '县', undefined, 'yiwu', '贞观四年置于鄯善故城。']
    ]],
    ['河北道', 'yingzhou', [
      ['ying-governorate', '营州都督府', '都督府', null, null, '武德七年由总管府改设。督州只列已核建制，崇、慎等州的分期督领有待核对。'],
      ['liucheng-ying', '柳城县', '县', 'ying-liao', 'ying-liao', '两期营州治柳城县。']
    ]],
    ['河北道', 'pingzhou', [
      ['ping-liao', '平州', '州', null, null, '武德二年改州并徙治卢龙，武德七年省临渝、抚宁。'],
      ['lulong-ping', '卢龙县', '县', 'ping-liao', 'ping-liao', '以隋肥如改卢龙，是两期已核的平州治县。']
    ]],
    ['河北道', 'yanLiaoxi', [
      ['yan-liaoxi', '燕州', '州', null, null, '武德六年自营州徙寄幽州城内。所领为入附靺鞨户，旧志记无实土户。'],
      ['yan-liaoxi-governorate', '燕州都督府', '都督府', null, undefined, '与燕州同寄幽州，贞观元年罢府。'],
      ['liaoxi-yan', '辽西县', '县', 'yan-liaoxi', 'yan-liaoxi', '为寄治燕州治县，随州于幽州城内。'],
      ['huaiyuan-yan', '怀远县', '县', 'yan-liaoxi', undefined, '唐初燕州所领，贞观元年随罢府省县。本县具体寄治地点待考。']
    ]],
    ['河北道', 'weizhou', [
      ['liao-ying', year => year === 626 ? '辽州' : '威州', '州', null, null, '契丹内稽部所领。武德时寄治营州城，贞观元年改称威州、改隶幽州。贞观改督后的具体治所待考。']
    ]],
    ['河北道', 'changLiao', [
      ['chang-liao', '昌州', '州', undefined, null, '贞观二年置，领契丹松漠部落。七年徙三合镇，具体位置待考。']
    ]],
    ['河北道', 'shiLiao', [
      ['shi-liao', '师州', '州', undefined, null, '贞观三年置于营州东北废阳师镇，领契丹室韦部落。镇址待考。']
    ]],
    ['河北道', 'shunLiao', [
      ['shun-liao', '顺州', '州', undefined, null, '贞观六年置，旧志记寄治营州南五柳城。具体地点待考。']
    ]],
    ['河北道', 'youzhou', [
      ['you-governorate', '幽州都督府', '都督府', null, null, '采用武德九年改称都督府后口径，具体月日待考。督州仅列已考条目。'],
      ['xuan-you', '玄州', '州', null, undefined, '武德二年自潞县析置，贞观元年废。'],
      ['beiyi', '北义州', '州', null, undefined, '武德年间置于归义，贞观元年撤州，固安转属幽州。'],
      ['tan-you', '檀州', '州', null, null, '武德元年由安乐郡改置。'],
      ['gui-you', year => year === 626 ? '北燕州' : '妫州', '州', null, null, '治怀戎。贞观八年更名妫州。'],
      ['ji-you', '蓟县', '县', 'you', 'you', '幽州治所。'],
      ['liangxiang-you', '良乡县', '县', 'you', 'you', '武德初已见于幽州属县。'],
      ['changping-you', '昌平县', '县', 'you', 'you', '武德初已见于幽州属县。'],
      ['yongnu-you', '雍奴县', '县', 'you', 'you', '武德初已见于幽州属县，天宝以前使用雍奴旧名。'],
      ['fanyang-you', '范阳县', '县', 'you', 'you', '武德七年涿县改名范阳县。'],
      ['lu-you', '潞县', '县', 'xuan-you', 'you', '武德二年属玄州，贞观元年归幽州。'],
      ['yuyang-you', '渔阳县', '县', 'xuan-you', 'you', '武德二年属玄州，贞观元年归幽州。'],
      ['linju-xuan', '临泃县', '县', 'xuan-you', undefined, '武德设县，贞观元年随撤玄州而省。'],
      ['wuzhong-xuan', '无终县', '县', 'xuan-you', undefined, '武德自渔阳析置，贞观元年省入渔阳。'],
      ['guan-you', '固安县', '县', 'beiyi', 'you', '武德属北义州，贞观元年州废后归幽州，并迁治。'],
      ['guiyi-you', '归义县', '县', 'beiyi', 'you', '贞观元年与北义州同省，八年复置归幽州。'],
      ['miyun-tan', '密云县', '县', 'tan-you', 'tan-you', '檀州治所。'],
      ['yanle-tan', '燕乐县', '县', 'tan-you', 'tan-you', '原随安乐郡，唐初属檀州。'],
      ['huairong-gui', '怀戎县', '县', 'gui-you', 'gui-you', '北燕州及改名后的妫州治所。']
    ]],
    ['河东道', 'bingzhou', [
      ['shou-bing', '受州', '州', null, undefined, '武德三年置于盂县，六年移治寿阳。贞观八年废。'],
      ['fen-bing', '汾州', '州', null, null, '文水在武德末归汾州，贞观初归并州。'],
      ['dai-bing', '代州', '州', null, null, '武德元年以原雁门郡置代州。'],
      ['jin-yang', '晋阳县', '县', 'bing', 'bing', '隋移治州城，并州所辖。'],
      ['tai-yuan', '太原县', '县', 'bing', 'bing', '隋于晋阳故城附近置县，并州治所。'],
      ['yuci-bing', '榆次县', '县', 'bing', 'bing', '武德初已见于并州属县。'],
      ['taigu-bing', '太谷县', '县', 'bing', 'bing', '武德六年太州撤销后归并州。'],
      ['qi-bing', '祁县', '县', 'bing', 'bing', '武德六年太州撤销后归并州。'],
      ['yangqu-bing', '阳曲县', '县', 'bing', 'bing', '武德七年废阳直，改汾阳为阳曲。'],
      ['jiao-bing', '交城县', '县', 'bing', 'bing', '隋析晋阳置，武德初见于并州。'],
      ['qingyuan-bing', '清源县', '县', 'bing', 'bing', '隋于梗阳旧城置县，唐初地理志记为并州属县。'],
      ['wenshui-bing', '文水县', '县', 'fen-bing', 'bing', '武德七年归汾州，贞观初再归并州。'],
      ['shouyang-bing', '寿阳县', '县', 'shou-bing', 'bing', '武德六年迁受州治于此，贞观八年归并州。'],
      ['yu-bing', '盂县', '县', 'shou-bing', 'bing', '武德三年置受州，贞观八年州废后归并州。'],
      ['leping-bing', '乐平县', '县', 'shou-bing', 'bing', '武德六年由辽州转入受州，贞观八年再归并州。'],
      ['shiai-bing', '石艾县', '县', 'shou-bing', 'bing', '武德六年属受州，贞观八年入并州。'],
      ['yanmen-dai', '雁门县', '县', 'dai-bing', 'dai-bing', '代州置州时所领。'],
      ['fanzhi-dai', '繁畤县', '县', 'dai-bing', 'dai-bing', '代州置州时所领。'],
      ['guo-dai', '崞县', '县', 'dai-bing', 'dai-bing', '代州置州时所领。'],
      ['wutai-dai', '五台县', '县', 'dai-bing', 'dai-bing', '代州置州时所领。']
    ]],
    ['河东道', 'puzhou', [
      ['hedong-pu', '河东县', '县', 'pu', 'pu', '武德三年成为蒲州治所。'],
      ['sangquan-pu', '桑泉县', '县', 'pu', 'pu', '蒲州旧治。天宝年间方改临晋。'],
      ['yishi-pu', '猗氏县', '县', 'pu', 'pu', '武德元年置蒲州时所领。'],
      ['yuxiang-pu', '虞乡县', '县', 'pu', 'pu', '唐初蒲州所置，与虞州解县分别记载。']
    ]],
    ['河南道', 'luozhou', [
      ['luoyang-luo', '洛阳县', '县', 'luo', 'luo', '武德、贞观年间洛州所辖。'],
      ['henan-luo', '河南县', '县', 'luo', 'luo', '武德、贞观年间洛州所辖。'],
      ['yanshi-luo', '偃师县', '县', 'luo', 'luo', '隋旧县，唐初属洛州。'],
      ['gong-luo', '巩县', '县', 'luo', 'luo', '隋旧县，唐初属洛州。'],
      ['goushi-luo', '缑氏县', '县', 'luo', 'luo', '撤县年份有贞观元年与十八年两种记载。本剧本采用十八年说。'],
      ['luhun-luo', '陆浑县', '县', 'luo', 'luo', '隋旧县，唐初洛州所辖。'],
      ['yique-luo', '伊阙县', '县', 'luo', 'luo', '隋旧县，唐初洛州所辖。'],
      ['song-luo', '嵩州', '州', null, undefined, '武德四年置嵩州，治阳城。贞观三年省。'],
      ['yangcheng-luo', '阳城县', '县', 'song-luo', 'luo', '嵩州治所。贞观三年州废后归洛州。'],
      ['songyang-luo', '嵩阳县', '县', 'song-luo', 'luo', '贞观三年由嵩州转属洛州。'],
      ['gu-luo', '穀州', '州', null, null, '武德元年改新安郡为穀州，后来曾数次迁治。'],
      ['xiong-luo', '熊州', '州', null, undefined, '武德元年由宜阳郡改置。贞观元年省。'],
      ['xinan-luo', '新安县', '县', 'gu-luo', 'luo', '武德初隶穀州，贞观元年归洛州。'],
      ['shouan-luo', '寿安县', '县', 'xiong-luo', 'luo', '武德属熊州。归洛州的具体时间，地理志州条、县条记载有异。']
    ]],
    ['淮南道', 'yangzhou', [
      ['yang-governorate', year => year === 626 ? '扬州大都督府' : '扬州都督府', '都督府', null, null,
        '治江都。开局名录采用武德九年设置大都督的记载，改置月日待考。贞观十年改为都督府并调整督州。'],
      ['fang-yang', '方州', '州', null, undefined, '武德七年复置，贞观元年撤销。'],
      ['jiangdu-yang', '江都县', '县', 'yang', 'yang', '邗州与扬州沿用江都一带为州治。'],
      ['gaoyou-yang', '高邮县', '县', 'yang', 'yang', '原隶江都系州郡，改州名后仍属。'],
      ['hailing-yang', '海陵县', '县', 'yang', 'yang', '《旧唐书》列为扬州旧领县。'],
      ['liuhe-yang', '六合县', '县', 'fang-yang', 'yang', '原属方州，贞观元年撤州后归扬州。'],
      ['shiliang-yang', '石梁县', '县', 'fang-yang', undefined, '武德七年由六合析置，贞观元年并回六合。']
    ]],
    ['淮南道', 'huainan', [
      ['chu-huai', '楚州', '州', null, null, '武德初称东楚州，八年废西楚州后去东字。'],
      ['shanyang-chu', '山阳县', '县', 'chu-huai', 'chu-huai', '楚州治。'],
      ['yancheng-chu', '盐城县', '县', 'chu-huai', 'chu-huai', '武德七年废射州后置盐城县。'],
      ['xuyi-chu', '盱眙县', '县', 'chu-huai', 'chu-huai', '武德八年原西楚州撤销，归楚州。'],
      ['anyi-chu', '安宜县', '县', 'chu-huai', 'chu-huai', '武德七年随仓州撤销入楚州，后世方称宝应。'],
      ['chu-ting', '滁州', '州', null, null, '武德三年复置，治清流。'],
      ['qingliu-chu', '清流县', '县', 'chu-ting', 'chu-ting', '滁州治。'],
      ['quanjiao-chu', '全椒县', '县', 'chu-ting', 'chu-ting', '唐初转属滁州。'],
      ['he-huai', '和州', '州', null, null, '武德三年以历阳郡改置。'],
      ['liyang-he', '历阳县', '县', 'he-huai', 'he-huai', '和州治。'],
      ['wujiang-he', '乌江县', '县', 'he-huai', 'he-huai', '和州旧领县。'],
      ['hao-huai', '濠州', '州', null, null, '武德三年以钟离郡改置。'],
      ['zhongli-hao', '钟离县', '县', 'hao-huai', 'hao-huai', '濠州治。'],
      ['dingyuan-hao', '定远县', '县', 'hao-huai', 'hao-huai', '武德初以临濠改名。'],
      ['zhaoyi-hao', '招义县', '县', 'hao-huai', 'hao-huai', '《旧唐书》县条记武德七年改名。'],
      ['lu-huai', '庐州', '州', null, null, '武德三年以庐江郡改置，治合肥。'],
      ['hefei-lu', '合肥县', '县', 'lu-huai', 'lu-huai', '庐州治。'],
      ['lujiang-lu', '庐江县', '县', 'lu-huai', 'lu-huai', '武德初已见于庐州属县。'],
      ['shen-lu', '慎县', '县', 'lu-huai', 'lu-huai', '武德初已见于庐州属县。'],
      ['chao-lu', '巢县', '县', 'lu-huai', 'lu-huai', '武德七年废巢州，原襄安县改为巢县。'],
      ['shu-huai', '舒州', '州', null, null, '武德四年以同安郡改置。'],
      ['huaining-shu', '怀宁县', '县', 'shu-huai', 'shu-huai', '舒州治。'],
      ['susong-shu', '宿松县', '县', 'shu-huai', 'shu-huai', '武德八年废严州后归舒州。'],
      ['wangjiang-shu', '望江县', '县', 'shu-huai', 'shu-huai', '武德八年转属舒州。'],
      ['taihu-shu', '太湖县', '县', 'shu-huai', 'shu-huai', '武德初属县之一。'],
      ['tongan-shu', '同安县', '县', 'shu-huai', 'shu-huai', '武德初属县之一。'],
      ['shou-huai', '寿州', '州', null, null, '唐初州名，见扬州大都督府督州及寿州条。'],
      ['shouchun-shou', '寿春县', '县', 'shou-huai', 'shou-huai', '寿州治。'],
      ['anfeng-shou', '安丰县', '县', 'shou-huai', 'shou-huai', '《旧唐书》寿州旧领县。'],
      ['huoqiu-shou', '霍丘县', '县', 'shou-huai', 'shou-huai', '武德七年废蓼州后归寿州。']
    ]],
    ['江南道', 'runzhou', [
      ['dantu-run', '丹徒县', '县', 'run', 'run', '武德三年改隋延陵县为丹徒，此后用作润州治所。'],
      ['que-run', '曲阿县', '县', 'run', 'run', '武德八年废简州后归润州，天宝始改名丹阳。'],
      ['yanling-run', '延陵县', '县', 'run', 'run', '武德九年归润州，与作为州治的丹徒县分列。'],
      ['jurong-run', '句容县', '县', 'run', 'run', '武德九年归润州。'],
      ['ning-run', year => year === 626 ? '白下县' : '江宁县', '县', 'run', 'run',
        '武德九年由金陵改白下，贞观九年改江宁。白下旧治迁徙另有记载。']
    ]],
    ['江南道', 'jiangnan', [
      ['jinling-chang', '晋陵县', '县', 'chang-south', 'chang-south', '常州治。'],
      ['wuxi-chang', '无锡县', '县', 'chang-south', 'chang-south', '武德初已见于常州属县。'],
      ['yixing-chang', '义兴县', '县', 'chang-south', 'chang-south', '武德八年废南兴州后还属常州。'],
      ['jiangyin-chang', '江阴县', '县', 'chang-south', 'chang-south', '按武德九年省暨阳、利城后的常州记录，具体月份待考。'],
      ['wu-su', '吴县', '县', 'su-south', 'su-south', '苏州治。贞观八年再次分置嘉兴。'],
      ['kunshan-su', '昆山县', '县', 'su-south', 'su-south', '地理志苏州旧县。'],
      ['changshu-su', '常熟县', '县', 'su-south', 'su-south', '武德七年迁治。'],
      ['jiaxing-su', '嘉兴县', '县', undefined, 'su-south', '武德八年省入吴县，贞观八年恢复。'],
      ['wucheng-hu', '乌程县', '县', 'hu-south', 'hu-south', '湖州治。'],
      ['wukang-hu', '武康县', '县', 'hu-south', 'hu-south', '武德七年废武州后归湖州。'],
      ['changcheng-hu', '长城县', '县', 'hu-south', 'hu-south', '武德七年废雉州后归湖州。'],
      ['qiantang-hang', '钱塘县', '县', 'hang-south', 'hang-south', '杭州治一带，贞观年间县治有移。'],
      ['yuhang-hang', '余杭县', '县', 'hang-south', 'hang-south', '武德四年已见于杭州属县。'],
      ['fuyang-hang', '富阳县', '县', 'hang-south', 'hang-south', '武德四年已见于杭州属县。'],
      ['yuqian-hang', '於潜县', '县', 'hang-south', 'hang-south', '武德八年废潜州后归杭州。'],
      ['yanguan-hang', '盐官县', '县', undefined, 'hang-south', '武德七年省入钱塘，贞观四年再置。']
    ]],
    ['江南道', 'yuezhou', [
      ['kuaiji-yue', '会稽县', '县', 'yue-south', 'yue-south', '越州治所所在。'],
      ['zhuji-yue', '诸暨县', '县', 'yue-south', 'yue-south', '武德初为越州属县。'],
      ['yuyao-yue', '余姚县', '县', 'yue-south', 'yue-south', '武德七年省姚州，县归越州。'],
      ['shan-yue', '剡县', '县', 'yue-south', 'yue-south', '武德八年撤嵊州后归越州。'],
      ['mao-yue', '鄮县', '县', 'yue-south', 'yue-south', '武德八年废鄞州为鄮县，属越州。']
    ]],
    ['江南道', 'xuanzhou', [
      ['she-south', '歙州', '州', null, null, '武德四年以新安郡置州。'],
      ['she-she', '歙县', '县', 'she-south', 'she-south', '州治，原新安郡治。'],
      ['xiuning-she', '休宁县', '县', 'she-south', 'she-south', '隋以来使用休宁名，列歙州旧领。'],
      ['yi-she', '黟县', '县', 'she-south', 'she-south', '歙州旧领县。'],
      ['chi-xuan', '池州', '州', null, undefined, '武德年间置州，贞观元年撤，后世另有复置。'],
      ['xuancheng-xuan', '宣城县', '县', 'xuan-south', 'xuan-south', '宣州治。'],
      ['suian-xuan', '绥安县', '县', 'xuan-south', 'xuan-south', '废桃州后归宣州，广德为后来的改名。'],
      ['dangtu-xuan', '当涂县', '县', 'xuan-south', 'xuan-south', '武德八年撤南豫州后归宣州。'],
      ['jing-xuan', '泾县', '县', 'xuan-south', 'xuan-south', '武德八年撤猷州后归宣州。'],
      ['liyang-xuan', '溧阳县', '县', 'xuan-south', 'xuan-south', '武德九年入宣州。'],
      ['lishui-xuan', '溧水县', '县', 'xuan-south', 'xuan-south', '武德九年入宣州。'],
      ['danyang-xuan', '丹阳县', '县', 'xuan-south', undefined, '武德九年自原扬州转入宣州，贞观元年省入当涂。'],
      ['qiupu-xuan', '秋浦县', '县', 'chi-xuan', 'xuan-south', '贞观元年废池州后归宣州。'],
      ['nanling-xuan', '南陵县', '县', 'chi-xuan', 'xuan-south', '贞观元年废池州后归宣州。']
    ]],
    ['江南道', 'hongzhou', [
      ['yuzhang-hong', '豫章县', '县', 'hong', 'hong', '洪州治，武德八年合并南昌、钟陵。'],
      ['fengcheng-hong', '丰城县', '县', 'hong', 'hong', '武德初隶洪州，地理志列为旧领县。'],
      ['gaoan-hong', '高安县', '县', 'hong', 'hong', '武德八年随旧州撤销入洪州。'],
      ['jianchang-hong', '建昌县', '县', 'hong', 'hong', '武德八年转隶洪州。']
    ]]
  ];

  // A documented jurisdiction does not acquire a geographic point until its seat can be located.
  // undefined means absent in that opening snapshot; null means a recorded unit without a confirmed parent.
  const localCommunities = {
    'yan-liaoxi': '入附靺鞨户', 'liaoxi-yan': '入附靺鞨户', 'huaiyuan-yan': '入附靺鞨户',
    'liao-ying': '契丹内稽部', 'chang-liao': '契丹松漠部', 'shi-liao': '契丹室韦部',
    'shun-liao': '寄治部众'
  };

  function divisions(id) {
    const {year} = get(id);
    const earlier = year === 626;
    const rows = [
      ['ji', '稷州', '州', 'wugong', null, undefined, '武德年间置州。贞观元年撤州，部分县归雍州。'],
      ['wugong', '武功县', '县', 'wugong', 'ji', 'yong', '武德属稷州，贞观元年归雍州。'],
      ['haozhi', '好畤县', '县', 'qianzhou', 'ji', 'yong', '武德复置后入稷州，贞观元年复属雍州。'],
      ['zhouzhi', '盩厔县', '县', 'geography', 'ji', 'yong', '武德属稷州，贞观元年归雍州。'],
      ['lantian', '蓝田县', '县', 'geography', 'yong', 'yong', '贞观元年并宁人、玉山二县入蓝田。'],
      ['weinan', '渭南县', '县', 'geography', 'yong', 'yong', '武德五年从华州复归雍州。'],
      ['huxian', '鄠县', '县', 'geography', 'yong', 'yong', '沿用旧县名。此处记录当时的行政辖属。'],
      ['gaoling', '高陵县', '县', 'geography', 'yong', 'yong', '贞观元年并鹿苑县入高陵。'],
      ['luyuan', '鹿苑县', '县', 'geography', 'yong', undefined, '唐初析高陵置县，贞观元年省入高陵。'],
      ['ningren', '宁人县', '县', 'geography', 'yong', undefined, '唐初从蓝田析出，曾名白鹿，贞观元年省。'],
      ['yushan', '玉山县', '县', 'geography', 'yong', undefined, '武德年间析蓝田置县，贞观元年省。'],
      ['liyang', '栎阳县', '县', 'changanPlaces', 'yong', 'yong', '唐初改原万年县为栎阳。旧治考定仍待复核。'],
      ['hainan-pingchang', earlier ? '平昌县' : '文昌县', '县', 'hainan', 'ya', 'ya', '贞观元年改平昌为文昌。'],
      ['hainan-chengmai', '澄迈县', '县', 'hainan', 'ya', 'ya', '武德年间已见于崖州属县。'],
      ['hainan-shecheng', '舍城县', '县', 'tables', 'ya', 'ya', '亦作合城，记为崖州治。两期旧治均待进一步定位。'],
      ['hainan-yancheng', earlier ? '颜罗县' : '颜城县', '县', 'tables', 'ya', 'ya',
        '采用崖州条的贞观元年更名说。颜罗、颜卢与校勘本存在异文。'],
      ['hainan-linji', '临机县', '县', 'tables', 'ya', 'ya', '开局两期均属崖州，其间曾改隶琼州。'],
      ['hainan-linchuan', '临川县', '县', 'hainan', 'zhen', 'zhen', '临振郡旧县，唐振州所领。'],
      ['hainan-changhua', '昌化县', '县', 'hainan', 'dan', 'dan', '见于武德五年儋州领县。'],
      ['hainan-ganen', '感恩县', '县', 'hainan', 'dan', 'dan', '见于武德五年儋州领县。'],
      ['hainan-fuluo', '富罗县', '县', 'hainan', 'dan', 'dan', '见于武德五年儋州领县。'],
      ['hainan-wanan', '万安县', '县', 'tables', undefined, 'ya', '此处采用贞观十三年废琼州归崖州的记法。其早期沿革仍待对勘。']
    ];
    const previous = rows.map(([key, name, level, source, first, later, note]) =>
      [key, name, level, source, first, later, note, key.startsWith('hainan-') ? '岭南道' : '关内道']);
    const regional = recordedRegions.flatMap(([area, source, records]) => records.map(([key, name, level, first, later, note]) =>
      [key, name, level, source, first, later, note, area]));
    const sharedSeats = {'yang-governorate': 'yang', 'xia-governorate': 'xia', 'ling-governorate': 'ling',
      'you-governorate': 'you', 'yan-liaoxi': 'you', 'yan-liaoxi-governorate': 'you', 'liaoxi-yan': 'you',
      'ying-governorate': 'ying-liao', 'liucheng-ying': 'ying-liao'};
    if (earlier) Object.assign(sharedSeats, {'yan-ling': 'ling', 'wuyuan-yan': 'ling', 'liao-ying': 'ying-liao'});
    return previous.concat(regional).flatMap(([key, name, level, source, first, later, note, area]) => {
      const parent = earlier ? first : later;
      if (parent === undefined) return [];
      const seatAt = sharedSeats[key];
      const localCommunity = localCommunities[key];
      return [{key, name: typeof name === 'function' ? name(year) : name, level, source, parent, area: earlier ? null : area, note,
        ...(seatAt ? {seatAt} : {}), ...(localCommunity ? {localCommunity} : {})}];
    });
  }

  function areaOf(id, key) {
    if (get(id).year !== 639) return null;
    if (['yong', 'changan', 'wannian', 'xia', 'huining-hui'].includes(key)) return '关内道';
    if (['hainan', 'ya', 'dan', 'zhen', 'qiongshan', 'yilun', 'ningyuan'].includes(key)) return '岭南道';
    if (['gan-hex', 'su-hex', 'sha-hex', 'shan-long', 'he-long', 'yiwu'].includes(key)) return '陇右道';
    if (Object.values(southernLandmarks).includes(key)) return '江南道';
    return regionalSites.find(([id]) => id === key)?.[3] ?? null;
  }

  return Object.freeze({get, scenarios, defaultId, dataVersion, sources: Object.freeze({...H.sources, ...sources}),
    opening, finalizeOpening, valid, seats, divisions, areaOf, seatForPlace, seatForFrontier, commandsAtOpening});
})();

if (typeof module !== 'undefined') module.exports = TangScenarios23;
