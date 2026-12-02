'use strict';

const TangScenarios23 = (() => {
  const H = typeof module !== 'undefined' ? require('./historical-626.js') : TangHistory;
  const dataVersion = 'tang-sources-2026-12-02.3';
  const readableVersions = new Set(['tang-sources-2026-12-02.1', 'tang-sources-2026-12-02.2', dataVersion]);
  const sources = {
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
        ['0628', '梁师都政权终结', '朔方归唐，相应旧政权从现存势力中移除。', 'northern'],
        ['0630', '颉利汗廷瓦解', '突厥部众此后有内附、分散与转投诸部等不同去向。', 'northern'],
        ['0634', '受州四县并入并州', '撤受州，寿阳、盂、乐平、石艾入并州。', 'bingzhou'],
        ['0634', '归义县恢复', '幽州复置归义县。', 'youzhou'],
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
    ['xia', '夏州', '州', 108.82, 37.98, 'geography', '大唐', null, 628],
    ['gao', '高昌城', '国都', 89.53, 42.85, 'road', '高昌', null],
    ['goguryeo', '平壤', '国都', 125.75, 39.03, 'east', '高句丽', null],
    ['baekje', '泗沘', '国都', 126.91, 36.28, 'east', '百济', null],
    ['silla', '金城', '国都', 129.22, 35.84, 'east', '新罗', null]
  ];

  // Reuse the atlas' approximate prefectural seats. County boundaries and unlocated
  // historic county centres remain separate from these reference points.
  const regionalSites = [
    ['bing', 2, 'bingzhou', '河东道', '治所沿用晋阳附近参考点。开元年间方改称太原府。'],
    ['you', 3, 'youzhou', '河北道', '治蓟县，参考点为今北京西南部分旧城区。'],
    ['luo', 4, 'luozhou', '河南道', '以洛阳附近为治所参考点。开局州名采用洛州。'],
    ['pu', 16, 'puzhou', '河东道', '武德三年州治由桑泉移至河东县。参考点取蒲坂附近。']
  ];
  function seatForPlace(place) {
    if (place === 1) return 'yong';
    return regionalSites.find(([, index]) => index === place)?.[0];
  }

  function seats(id) {
    const {year} = get(id);
    const selected = seatBase.filter(row => year >= (row[8] ?? 0) && year <= (row[9] ?? Infinity));
    const ids = new Set(selected.map(row => row[0]));
    const dated = selected.map(([key, name, level, lon, lat, source, polity, parent]) => ({
      key, name, level, lon, lat, source, polity, parent: ids.has(parent) ? parent : null,
      confidence: ['hainan', 'taiwan', 'qiongshan'].includes(key) ? '待考或推定' : '治所约定位',
      note: key === 'qiongshan' ? '按《旧唐书》崖州条取贞观十三年岁末琼州并入崖州。其他记载对设州、设县及归并时间有异。' : null
    }));
    return dated.concat(regionalSites.map(([key, index, source, , note]) => {
      const {name, lon, lat} = H.places[index];
      return {key, name, level: '州', lon, lat, source, polity: '大唐', parent: null, confidence: '治所约定位', note};
    }));
  }

  const recordedRegions = [
    ['河北道', 'youzhou', [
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
    ]]
  ];

  // A documented jurisdiction does not acquire a geographic point until its seat can be located.
  // undefined means absent in that opening snapshot; null means a recorded unit without a confirmed parent.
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
    return previous.concat(regional).flatMap(([key, name, level, source, first, later, note, area]) => {
      const parent = earlier ? first : later;
      if (parent === undefined) return [];
      return [{key, name: typeof name === 'function' ? name(year) : name, level, source, parent, area: earlier ? null : area, note}];
    });
  }

  function areaOf(id, key) {
    if (get(id).year !== 639) return null;
    if (['yong', 'changan', 'wannian', 'xia'].includes(key)) return '关内道';
    if (['hainan', 'ya', 'dan', 'zhen', 'qiongshan', 'yilun', 'ningyuan'].includes(key)) return '岭南道';
    return regionalSites.find(([id]) => id === key)?.[3] ?? null;
  }

  return Object.freeze({get, scenarios, defaultId, dataVersion, sources: Object.freeze({...H.sources, ...sources}),
    opening, finalizeOpening, valid, seats, divisions, areaOf, seatForPlace});
})();

if (typeof module !== 'undefined') module.exports = TangScenarios23;
