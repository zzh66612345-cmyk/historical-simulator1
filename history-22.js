'use strict';

// 监察区划依据《旧唐书》卷三十八。当前经营州采用对应关系，其余州治在地图上标注。
const TangHistory22 = (() => {
  const H = typeof module !== 'undefined' ? require('./historical-626.js') : TangHistory;
  const Scenarios = typeof module !== 'undefined' ? require('./scenarios-23.js') : TangScenarios23;
  const World = typeof module !== 'undefined' ? require('./world-23.js') : TangWorld23;
  const ten = ['关内', '河南', '河东', '河北', '山南', '陇右', '淮南', '江南', '剑南', '岭南'];
  const fifteen = ['京畿', '都畿', '关内', '河南', '河东', '河北', '山南东', '山南西', '陇右', '淮南',
    '江南东', '江南西', '黔中', '剑南', '岭南'];
  const codes = [
    [5, 8], [0, 0], [2, 4], [3, 5], [1, 1], [1, 3],
    [8, 13], [4, 6], [6, 9], [7, 11], [9, 14], [9, 14]
  ];
  const sources = {...H.sources, wugong: Scenarios.sources.wugong,
    youzhou: Scenarios.sources.youzhou, bingzhou: Scenarios.sources.bingzhou,
    yangzhou: Scenarios.sources.yangzhou, jiangnan: Scenarios.sources.jiangnan, runzhou: Scenarios.sources.runzhou,
    xuanzhou: Scenarios.sources.xuanzhou, hexi: Scenarios.sources.hexi, hexiNew: Scenarios.sources.hexiNew,
    yizhou: Scenarios.sources.yizhou, yiwuChronicle: Scenarios.sources.yiwuChronicle,
    xiazhou: Scenarios.sources.xiazhou, ningshuo: Scenarios.sources.ningshuo, yinzhou: Scenarios.sources.yinzhou,
    kaiyuan: ['《旧唐书》卷三十八·地理一，开元二十一年十五道',
    'https://zh.wikisource.org/wiki/舊唐書/卷38'],
    xueyantuo: ['《唐会要》卷九十六与《新唐书》卷二一七下，薛延陀',
      'https://zh.wikisource.org/wiki/唐會要/卷096']};
  const records = [...H.eras, {
    id: 'ji-reform', date: '0627-06-01', title: '稷州归并议', source: 'wugong',
    detail: '贞观元年见废稷州之记载，模拟日期取年中。准许则撤州，已录武功、好畤、盩厔三县划归雍州。'
  }, {
    id: 'fang-reform', date: '0627-08-01', title: '方州并入扬州议', source: 'yangzhou',
    detail: '历史上贞观元年撤方州，石梁并入六合，六合转隶扬州。批准后按两步整批执行。月日为模拟。'
  }, {
    id: 'chi-reform', date: '0627-09-01', title: '池州旧县归宣州议', source: 'xuanzhou',
    detail: '历史上贞观元年撤池州，秋浦、南陵转隶宣州，丹阳另并入当涂。月日为模拟。'
  }, {
    id: 'yanguan-restore', date: '0630-06-01', title: '杭州复置盐官议', source: 'jiangnan',
    detail: '历史上贞观四年由钱塘析置盐官县。批准后建立杭州属县记录。月日为模拟。'
  }, {
    id: 'you-reform', date: '0627-07-01', title: '幽州接收旧州县议', source: 'youzhou',
    detail: '历史上贞观元年撤玄州与北义州。批准后潞、渔阳及固安归幽州，临泃、无终及归义不再作为独立县列册。月日为模拟。'
  }, {
    id: 'shou-reform', date: '0634-06-01', title: '受州归并议', source: 'bingzhou',
    detail: '历史上贞观八年撤受州。批准后寿阳、盂、乐平及石艾四县划入并州。月日为模拟。'
  }, {
    id: 'guiyi-restore', date: '0634-07-01', title: '幽州复置归义县议', source: 'youzhou',
    detail: '历史上贞观八年复置归义县。仅在本局早先已经撤县时议设。月日为模拟。'
  }, {
    id: 'jiaxing-restore', date: '0634-08-01', title: '苏州复置嘉兴议', source: 'jiangnan',
    detail: '历史上贞观八年复置嘉兴，归苏州。批准后建立嘉兴属县记录。月日为模拟。'
  }, {
    id: 'jiangning-name', date: '0635-06-01', title: '白下改名江宁议', source: 'runzhou',
    detail: '贞观九年白下县更名江宁。批准后更新县名，管辖关系沿用本局记录。月日为模拟。'
  }, {
    id: 'yang-command-reform', date: '0636-06-01', title: '扬州都督府整编议', source: 'yangzhou',
    detail: '贞观十年调整扬州府衔及督州。批准后同步更新称号和所督七州。月日为模拟。'
  }, {
    id: 'hexi-reform', date: '0627-10-01', title: '河西撤府省县议', source: 'hexiNew',
    detail: '贞观元年肃州罢都督府，神乌与玉门省县。玉门省县采用《新唐书》所记年份。批准后保留肃州州署及其余属县。月日为模拟。'
  }, {
    id: 'yiwu-accession', date: '0630-10-01', title: '伊吾归附与置州议', source: 'yiwuChronicle',
    detail: '颉利汗廷在本局失势后，伊吾城主才可能请附。批准后接收现有治所，设西伊州及伊吾、柔远、纳职三县。月日为模拟。'
  }, {
    id: 'yizhou-name', date: '0632-06-01', title: '西伊州改名议', source: 'yizhou',
    detail: '贞观六年西伊州去西字。已有西伊州时才呈议。月日为模拟。'
  }, {
    id: 'shazhou-name', date: '0633-06-01', title: '西沙州改名议', source: 'hexi',
    detail: '贞观七年西沙州改沙州。批准后两县的州级隶属随同显示为沙州。月日为模拟。'
  }, {
    id: 'ningshuo-restore', date: '0631-06-01', title: '夏州复置宁朔议', source: 'ningshuo',
    detail: '采用新志所载贞观五年复置说。仅在夏州已经设立且此前省县时呈议。月日为模拟。'
  }, {
    id: 'yin-reform', date: '0634-09-01', title: '抚宁与开光改隶议', source: 'yinzhou',
    detail: '贞观八年抚宁归银州，开光改隶柘州。柘州确切置州时间待考，游戏在这次改隶时补入名录。月日为模拟。'
  }, {
    id: 'zhe-reform', date: '0639-07-01', title: '柘州撤并议', source: 'yinzhou',
    detail: '贞观十三年柘州废，开光县来属银州。批准后保存本局划归。月日为模拟。'
  }, {
    id: 'xueyantuo', date: '0628-12-01', title: '薛延陀建牙与册命之议', faction: 8,
    source: 'xueyantuo', detail: '夷男与突厥的依附关系逐渐发生变化。史籍对册命的年份有异，本局按东突厥衰势和部族实力判断。', gate: 'steppe-break'
  }, {id: 'fifteen', date: '0733-01-01', title: '十五道采访使之议',
    source: 'kaiyuan', detail: '开元二十一年分十五道。游戏以公历岁首开议，若原十道失效或地方不稳则延后。'}];
  const windows = {
    wei: [-3, 30], circuits: [-60, 720], shuofang: [-150, 360], northern: [-30, 90], xueyantuo: [-90, 900],
    steppe: [-60, 730], tuyuhun: [-90, 365], gao: [-90, 365], fifteen: [-90, 900]
  };
  function createTangDistrict({key, name, level, source, parent, note}) {
    return {type: 'create-district', target: key, nation: 'tang', name, level, source, parent, note};
  }
  const lateDivisions = Scenarios.divisions('tang-639');
  const ningShuoCounty = lateDivisions.find(row => row.key === 'ningshuo-xia');
  const reforms = {
    'ji-reform': [{type: 'merge-district', target: 'ji', destination: 'yong'}],
    'you-reform': [
      {type: 'abolish-district', target: 'linju-xuan'},
      {type: 'merge-district', target: 'wuzhong-xuan', destination: 'yuyang-you'},
      {type: 'abolish-district', target: 'guiyi-you'},
      {type: 'merge-district', target: 'xuan-you', destination: 'you'},
      {type: 'merge-district', target: 'beiyi', destination: 'you'}
    ],
    'shou-reform': [{type: 'merge-district', target: 'shou-bing', destination: 'bing'}],
    'guiyi-restore': [{
      type: 'create-district', target: 'guiyi-you', nation: 'tang', parent: 'you', name: '归义县', level: '县',
      source: 'youzhou'
    }],
    'fang-reform': [
      {type: 'merge-district', target: 'shiliang-yang', destination: 'liuhe-yang'},
      {type: 'merge-district', target: 'fang-yang', destination: 'yang'}
    ],
    'chi-reform': [
      {type: 'merge-district', target: 'chi-xuan', destination: 'xuan-south'},
      {type: 'merge-district', target: 'danyang-xuan', destination: 'dangtu-xuan'}
    ],
    'yanguan-restore': [{type: 'create-district', target: 'yanguan-hang', nation: 'tang', parent: 'hang-south',
      name: '盐官县', level: '县', source: 'jiangnan'}],
    'jiaxing-restore': [{type: 'create-district', target: 'jiaxing-su', nation: 'tang', parent: 'su-south',
      name: '嘉兴县', level: '县', source: 'jiangnan'}],
    'jiangning-name': [{type: 'rename-district', target: 'ning-run', name: '江宁县'}],
    'yang-command-reform': [
      {type: 'rename-district', target: 'yang-governorate', name: '扬州都督府'},
      {type: 'set-governorate-command', target: 'yang-governorate',
        commandedDistricts: Scenarios.commandsAtOpening('tang-639')['yang-governorate']}
    ],
    'hexi-reform': [
      {type: 'abolish-district', target: 'su-governorate'},
      {type: 'abolish-district', target: 'shenwu-liang'},
      {type: 'abolish-district', target: 'yumen-su'}
    ],
    'yiwu-accession': [
      {type: 'accession', target: 'yiwu', nation: 'tang'},
      {type: 'create-district', target: 'yiwu', nation: 'tang', name: '西伊州', level: '州', source: 'yizhou', atSeat: 'yiwu'},
      ...[['yiwu-county', '伊吾县'], ['rouyuan-yi', '柔远县'], ['nazhi-yi', '纳职县']].map(([target, name]) =>
        ({type: 'create-district', target, nation: 'tang', parent: 'yiwu', name, level: '县', source: 'yizhou'}))
    ],
    'yizhou-name': [
      {type: 'rename-district', target: 'yiwu', previousName: '西伊州', name: '伊州'}
    ],
    'shazhou-name': [
      {type: 'rename-district', target: 'sha-hex', previousName: '西沙州', name: '沙州'}
    ],
    'ningshuo-restore': [createTangDistrict(ningShuoCounty)],
    'yin-reform': [
      {type: 'create-district', target: 'zhe-north', nation: 'tang', name: '柘州', level: '州', source: 'yinzhou',
        note: '贞观八年见开光县改属柘州。确切置州月日待考。'},
      {type: 'reattach-district', target: 'funing-yin', previousParent: 'sui-north', parent: 'yin-north'},
      {type: 'reattach-district', target: 'kaiguang-yin', previousParent: 'sui-north', parent: 'zhe-north'}
    ],
    'zhe-reform': [
      {type: 'reattach-district', target: 'kaiguang-yin', previousParent: 'zhe-north', parent: 'yin-north'},
      {type: 'abolish-district', target: 'zhe-north'}
    ]
  };
  const day = 86400000;
  const plus = (date, n) => new Date(Date.parse(date + 'T12:00Z') + n * day).toISOString().slice(0, 10);

  function accessionReady(state) {
    return state.history22.frontiers?.[0] === '羁縻' || state.foreign[0]?.active === false;
  }

  const xiaCommand = Scenarios.commandsAtOpening('tang-639')['xia-governorate'];
  const xiaFormation = lateDivisions.filter(row => ['xia-governorate', 'yin-north'].includes(row.key) || row.parent === 'yin-north'
    || (row.parent === 'xia' && row.key !== 'ningshuo-xia')).map(row => createTangDistrict(
    ['funing-yin', 'kaiguang-yin'].includes(row.key) ? {...row, parent: 'sui-north'} : row));
  const recordedSui = Scenarios.divisions('tang-626')
    .filter(row => row.key === 'sui-north' || row.parent === 'sui-north').map(createTangDistrict);

  function shuofangOrders(state) {
    if (!state.world23) return null;
    const {districts, seats} = state.world23;
    const capital = seats.liang;
    if (capital?.sovereign !== 'liang' || !['liang', 'tang'].includes(capital.military)) return null;
    const oldSnapshot = state.scenario?.dataVersion !== Scenarios.dataVersion;
    return [
      {type: 'merge-country', target: 'liang', destination: 'tang'},
      {type: 'create-district', target: 'xia', nation: 'tang', name: '夏州', level: '州', source: 'xiazhou', atSeat: 'liang'},
      ...(!districts['sui-north'] && oldSnapshot ? recordedSui : []),
      ...xiaFormation,
      ...(districts['sui-governorate'] ? [{type: 'abolish-district', target: 'sui-governorate'}] : []),
      ...(districts['ningshuo-xia']?.parent === 'south-xia'
        ? [{type: 'merge-district', target: 'ningshuo-xia', destination: 'shuofang-xia'}] : []),
      ...(districts['south-xia'] ? [{type: 'abolish-district', target: 'south-xia'}] : []),
      {type: 'set-governorate-command', target: 'xia-governorate', commandedDistricts: xiaCommand}
    ];
  }

  function tangAdministration(state, orders) {
    const districts = state.world23?.districts;
    if (!districts) return false;
    return orders.every(({target, parent, destination, type, commandedDistricts = []}) => {
      const administrator = id => !districts[id] || districts[id].administrator === 'tang';
      if (![target, parent, destination, ...commandedDistricts].every(administrator)) return false;
      return type !== 'merge-district' || Object.values(districts).every(row =>
        row.parent !== target || row.administrator === 'tang');
    });
  }

  function init(state) {
    if (state.history22?.statuses && state.history22?.frontiers) return;
    state.history22 = {system: 0, frontiers: {}, statuses: {}, reforms: []};
    for (const id of state.sim21.seen) state.history22.statuses[id] = {status: '旧档已记', date: state.date};
    // A legacy save may contain an accepted national inspection statute.
    if (state.sim21.statutes.some(law => law.kind === '州县巡察' && law.enabled && law.region === -1)
        && state.sim21.archive.some(entry => entry.type === '裁决' && entry.title === '十道巡察议'
          && entry.detail === '批准议案。')) state.history22.system = 10;
  }

  function style(region, state) {
    const system = state.history22.system;
    const reform = [...state.history22.reforms].reverse().find(entry => entry.region === region);
    const custom = reform && [...new Set([...ten, ...fifteen])].indexOf(reform.name);
    if (reform && custom >= 0) return {name: reform.name + '道', color: 'hsl(' + (32 + custom * 31) % 360 + ' 43% 49%)'};
    const code = codes[region]?.[system === 15 ? 1 : 0];
    const label = system === 15 ? fifteen[code] : system === 10 ? ten[code] : '';
    return {name: label ? label + '道' : '州级直辖',
      color: system && Number.isInteger(code) ? 'hsl(' + (32 + code * 31) % 360 + ' 43% 49%)' : null};
  }

  function action(state, id, approve) {
    const history = state.history22;
    const orders = id === 'shuofang' && approve ? shuofangOrders(state) : reforms[id];
    if (approve && id === 'shuofang' && !orders) return false;
    if (approve && orders && ((id === 'yiwu-accession' && !accessionReady(state))
        || !tangAdministration(state, orders) || !World.applyBatch(state, orders))) return false;
    history.statuses[id] = {status: approve ? '本局批准' : '本局改案或取消', date: state.date};
    if (!approve) return true;
    if (id === 'circuits') history.system = 10;
    if (id === 'fifteen') history.system = 15;
    if (id === 'shuofang') {
      history.frontiers[7] = '唐';
      state.foreign[7].active = false;
      state.wars = state.wars.filter(index => index !== 7);
      state.sim21.wars = state.sim21.wars.filter(war => war.a !== 7 && war.b !== 7);
      state.sim21.treaties = state.sim21.treaties.filter(treaty => treaty.faction !== 7);
    }
    if (id === 'xueyantuo') history.frontiers[8] = '自立';
    if (id === 'steppe' && (state.foreign[0].power < 65 || state.foreign[0].relation >= 0)) history.frontiers[0] = '羁縻';
    return true;
  }

  function evaluate(state, event) {
    const faction = state.foreign[event.faction];
    const time = state.date;
    const previous = state.history22.statuses[event.id]?.status;
    if (previous && previous !== '待机') return null;
    const [early, late] = windows[event.id] || [0, reforms[event.id] ? 480 : 0];
    if (time < plus(event.date, early)) return null;
    if (time > plus(event.date, late)) return '本局分歧';
    const before = time < event.date;
    const threshold = before ? -68 : -35;
    let applies = !before;
    let cancel = false;
    if (reforms[event.id]) {
      applies = tangAdministration(state, reforms[event.id]) && World.canApply(state, reforms[event.id]);
      cancel = !applies;
      if (event.id === 'yiwu-accession') applies &&= accessionReady(state);
    } else if (event.gate === 'hostile') {
      applies = faction.relation < threshold;
      cancel = !before && faction.relation >= 0;
    } else if (event.gate === 'competing') {
      applies = faction.power < (before ? 58 : 82);
      if (event.id === 'shuofang' && applies) {
        const orders = shuofangOrders(state);
        applies = Boolean(orders && tangAdministration(state, orders) && World.canApply(state, orders));
      }
    } else if (event.gate === 'war') {
      applies = state.wars.includes(event.faction) && (!before || faction.power < 60);
    } else if (event.gate === 'steppe-break') {
      const easternTurks = state.foreign[0];
      applies = faction.power >= 48 && easternTurks.power < (before ? 47 : 65);
    } else if (event.gate === 'trade') {
      applies = !before && !state.sim21.treaties.some(treaty => treaty.faction === event.faction);
    } else if (event.id === 'circuits' || event.id === 'fifteen') {
      const disorder = state.regions.filter(region => region.order < 50 || region.occupier).length;
      applies = (!before || state.regions.filter(region => region.local21.governor && region.order >= 80).length >= 8)
        && disorder < 4 && (event.id !== 'fifteen' || state.history22.system === 10);
    }
    if (applies) return before ? '提前呈报' : time > event.date ? '延期呈报' : '按期呈报';
    if (before) return null;
    if (cancel || time >= plus(event.date, late)) return '本局分歧';
    return previous ? null : '待机';
  }

  const counties = {
    0: ['姑臧'], 1: ['长安', '万年'], 2: ['晋阳'], 3: ['蓟'], 4: ['洛阳', '河南'],
    5: ['历城'], 6: ['成都'], 7: ['江陵'], 8: ['江都', '高邮'], 9: ['豫章'],
    10: ['南海'], 11: ['始安']
  };
  function reorganize(state, region, name) {
    state.history22.reforms = state.history22.reforms.filter(reform => reform.region !== region);
    state.history22.reforms.push({region, name, date: state.date});
  }

  return {init, style, action, reorganize, evaluate, records, sources, counties, ten, fifteen};
})();

if (typeof module !== 'undefined') module.exports = TangHistory22;
