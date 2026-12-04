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
    lingzhou: Scenarios.sources.lingzhou, lingzhouNew: Scenarios.sources.lingzhouNew,
    yanzhou: Scenarios.sources.yanzhou, huizhou: Scenarios.sources.huizhou,
    yanLiaoxi: Scenarios.sources.yanLiaoxi, weizhou: Scenarios.sources.weizhou,
    changLiao: Scenarios.sources.changLiao, shiLiao: Scenarios.sources.shiLiao, shunLiao: Scenarios.sources.shunLiao,
    huanzhou: Scenarios.sources.huanzhou, hebeiRegister: Scenarios.sources.hebeiRegister,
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
    id: 'yan-abolition', date: '0627-11-01', title: '寄治盐州省罢议', source: 'yanzhou',
    detail: '贞观元年撤寄治的盐州与五原县。批准后撤去两级建置，灵州与回乐县继续存续。月日为模拟。'
  }, {
    id: 'yan-restore', date: '0628-08-01', title: '盐州还治旧城议', source: 'yanzhou',
    detail: '贞观二年朔方平定后盐州复置，初由夏州都督府督领。同时重建五原、兴宁名录。月日为模拟。'
  }, {
    id: 'yan-transfer', date: '0628-11-01', title: '盐州改隶灵州都督议', source: 'yanzhou',
    detail: '贞观二年盐州改由灵州都督府督领。批准后只调整督领，盐州县隶与旧城治所记录沿用本局。月日为模拟。'
  }, {
    id: 'hui-establish', date: '0630-07-01', title: '回州设置与丰安改隶议', source: 'lingzhouNew',
    detail: '贞观四年在回乐县境设回州，由灵州督领，丰安县改属回州。月日为模拟。'
  }, {
    id: 'huan-establish', date: '0632-09-01', title: '鸣沙置环州议', source: 'lingzhou',
    detail: '采用鸣沙县条贞观六年设环州的年次。批准后鸣沙改属环州，撤销鸣沙系会州。月日为模拟。'
  }, {
    id: 'huining-name', date: '0634-10-01', title: '会宁系西会州更名议', source: 'huizhou',
    detail: '贞观八年西会州曾改粟州，同年改为会州。批准后采用当年末名。月日为模拟。'
  }, {
    id: 'huan-abolition', date: '0635-09-01', title: '鸣沙归灵州议', source: 'lingzhou',
    detail: '采用旧志鸣沙县条贞观九年废环州的记载。批准后鸣沙归灵州。月日为模拟。'
  }, {
    id: 'hui-abolition', date: '0639-08-01', title: '回州与丰安撤并议', source: 'lingzhouNew',
    detail: '贞观十三年撤回州与丰安县，丰安并入回乐。批准后灵州取消对回州的督领记录。月日为模拟。'
  }, {
    id: 'yan-liaoxi-abolition', date: '0627-10-01', title: '寄治燕州罢府省县议', source: 'yanLiaoxi',
    detail: '贞观元年罢燕州都督府及怀远县。批准后燕州与辽西县继续寄治幽州，入附部众保留原有地方管理。月日为模拟。'
  }, {
    id: 'liao-ying-reform', date: '0627-12-01', title: '辽州改威州议', source: 'weizhou',
    detail: '贞观元年辽州改称威州，改隶幽州都督。批准后同步更新已录督州关系。威州改督后的具体治所待考，月日为模拟。'
  }, {
    id: 'chang-liao-command', date: '0628-07-01', title: '营州督领昌州议', source: 'changLiao',
    detail: '贞观二年置昌州，领契丹松漠部落。批准后记录部落州及都督联系。具体辖界待考，月日为模拟。'
  }, {
    id: 'shi-liao-command', date: '0629-07-01', title: '营州督领师州议', source: 'shiLiao',
    detail: '贞观三年置师州，领契丹室韦部落。批准后记录部落州及都督联系。具体辖界待考，月日为模拟。'
  }, {
    id: 'shun-liao-command', date: '0632-07-01', title: '营州督领顺州议', source: 'shunLiao',
    detail: '贞观六年置顺州，寄治营州南五柳城。批准后记录部落州及都督联系。具体治址待考，月日为模拟。'
  }, {
    id: 'yan-ling-integrate', date: '0642-07-01', title: '演州与咸驩归并议', source: 'huanzhou', requiresDistrict: 'yan-ling-south',
    detail: '贞观十六年废演州，旧领诸县并入咸驩。获准后在驩州名录中登记咸驩，改记演州旧治与督州名单。月日为模拟。'
  }, {
    id: 'shen-hebei-division', date: '0643-07-01', title: '深州省撤与五县分隶议', source: 'hebeiRegister', requiresDistrict: 'shen-hebei',
    detail: '贞观十七年省深州，饶阳归瀛，安平归定，鹿城、下博和武强归冀。获准后按本局现行州县名录整批处置。月日为模拟。'
  }, {
    id: 'xueyantuo', date: '0628-12-01', title: '薛延陀建牙与册命之议', faction: 8,
    source: 'xueyantuo', detail: '夷男与突厥的依附关系逐渐发生变化。史籍对册命的年份有异，本局按东突厥衰势和部族实力判断。', gate: 'steppe-break'
  }, {id: 'fifteen', date: '0733-01-01', title: '十五道采访使之议',
    source: 'kaiyuan', detail: '开元二十一年分十五道。游戏以公历岁首开议，若原十道失效或地方不稳则延后。'}];
  const windows = {
    wei: [-3, 30], circuits: [-60, 720], shuofang: [-150, 360], northern: [-30, 90], xueyantuo: [-90, 900],
    steppe: [-60, 730], tuyuhun: [-90, 365], gao: [-90, 365], fifteen: [-90, 900]
  };
  function createRecordedDistrict({key, name, level, source, parent, note, seatAt, localCommunity}) {
    return {type: 'create-district', target: key, nation: localCommunity ? null : 'tang',
      name, level, source, parent, note, seatAt, localCommunity};
  }
  const lateDivisions = Scenarios.divisions('tang-639');
  const ningShuoCounty = lateDivisions.find(row => row.key === 'ningshuo-xia');
  function yingCommandOrders(key) {
    return [createRecordedDistrict(lateDivisions.find(row => row.key === key)),
      {type: 'assign-governorate-command', target: 'ying-governorate', district: key, localDistrict: true, enabled: true}];
  }

  const reforms = {
    'shen-hebei-division': [
      ...[['raoyang', 'ying-hebei'], ['anping', 'ding-hebei'], ['lucheng', 'ji-xindu'], ['xiabo', 'ji-xindu'], ['wuqiang', 'ji-xindu']]
        .map(([slug, parent]) => ({type: 'reattach-district', target: slug + '-shen-hebei', previousParent: 'shen-hebei', parent})),
      {type: 'merge-district', target: 'shen-hebei', destination: 'ying-hebei', requireNoChildren: true}
    ],
    'yan-ling-integrate': [
      createRecordedDistrict({key: 'xianhuan-huan-ling', name: '咸驩县', level: '县', source: 'huanzhou', parent: 'huan-ling',
        note: '按《旧唐书》怀驩县条，演州撤销后此前的属县并入咸驩，后改名怀驩。'}),
      ...['anren', 'fuyan', 'xiyuan'].map(slug => ({type: 'merge-district', target: slug + '-yan-ling-south',
        previousParent: 'yan-ling-south', destination: 'xianhuan-huan-ling'})),
      {type: 'merge-district', target: 'yan-ling-south', destination: 'huan-ling', requireNoChildren: true}
    ],
    'yan-liaoxi-abolition': [
      {type: 'abolish-district', target: 'huaiyuan-yan', previousParent: 'yan-liaoxi', localTarget: true},
      {type: 'abolish-district', target: 'yan-liaoxi-governorate'}
    ],
    'liao-ying-reform': [
      {type: 'rename-district', target: 'liao-ying', name: '威州', previousName: '辽州', localTarget: true},
      {type: 'clear-seat-reference', target: 'liao-ying', previousSeat: 'ying-liao', localTarget: true},
      {type: 'assign-governorate-command', target: 'ying-governorate', district: 'liao-ying', localDistrict: true, enabled: false},
      {type: 'assign-governorate-command', target: 'you-governorate', district: 'ying-liao', enabled: false}
    ],
    'chang-liao-command': yingCommandOrders('chang-liao'),
    'shi-liao-command': yingCommandOrders('shi-liao'),
    'shun-liao-command': yingCommandOrders('shun-liao'),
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
    'ningshuo-restore': [createRecordedDistrict(ningShuoCounty)],
    'yin-reform': [
      {type: 'create-district', target: 'zhe-north', nation: 'tang', name: '柘州', level: '州', source: 'yinzhou',
        note: '贞观八年见开光县改属柘州。确切置州月日待考。'},
      {type: 'reattach-district', target: 'funing-yin', previousParent: 'sui-north', parent: 'yin-north'},
      {type: 'reattach-district', target: 'kaiguang-yin', previousParent: 'sui-north', parent: 'zhe-north'}
    ],
    'zhe-reform': [
      {type: 'reattach-district', target: 'kaiguang-yin', previousParent: 'zhe-north', parent: 'yin-north'},
      {type: 'abolish-district', target: 'zhe-north'}
    ],
    'yan-abolition': [
      {type: 'abolish-district', target: 'wuyuan-yan', previousParent: 'yan-ling'},
      {type: 'abolish-district', target: 'yan-ling'}
    ],
    'yan-restore': [
      ...lateDivisions.filter(row => row.key === 'yan-ling' || row.parent === 'yan-ling').map(createRecordedDistrict),
      {type: 'assign-governorate-command', target: 'xia-governorate', district: 'yan-ling', enabled: true}
    ],
    'yan-transfer': [
      {type: 'assign-governorate-command', target: 'xia-governorate', district: 'yan-ling', enabled: false},
      {type: 'assign-governorate-command', target: 'ling-governorate', district: 'yan-ling', enabled: true}
    ],
    'hui-establish': [
      createRecordedDistrict({key: 'hui-ling', name: '回州', level: '州', source: 'lingzhouNew', seatAt: 'ling',
        note: '贞观四年设于回乐县境，定位采用灵州治所作地望参考。'}),
      {type: 'reattach-district', target: 'fengan-ling', previousParent: 'ling', parent: 'hui-ling'},
      {type: 'assign-governorate-command', target: 'ling-governorate', district: 'hui-ling', enabled: true}
    ],
    'huan-establish': [
      createRecordedDistrict({key: 'huan-ling', name: '环州', level: '州', source: 'lingzhou',
        note: '据鸣沙条采用贞观六年设州。州总条另有置州和废州年次。'}),
      {type: 'reattach-district', target: 'mingsha-ling', previousParent: 'ming-hui', parent: 'huan-ling'},
      {type: 'abolish-district', target: 'ming-hui'},
      {type: 'assign-governorate-command', target: 'ling-governorate', district: 'huan-ling', enabled: true}
    ],
    'huining-name': [{type: 'rename-district', target: 'huining-hui', name: '会州', previousName: '西会州'}],
    'huan-abolition': [{type: 'merge-district', target: 'huan-ling', destination: 'ling'}],
    'hui-abolition': [
      {type: 'merge-district', target: 'fengan-ling', previousParent: 'hui-ling', destination: 'huile-ling'},
      {type: 'abolish-district', target: 'hui-ling'}
    ]
  };
  const requiredSeats = {'yan-liaoxi-abolition': ['you'], 'liao-ying-reform': ['you', 'ying-liao'],
    'chang-liao-command': ['ying-liao'], 'shi-liao-command': ['ying-liao'], 'shun-liao-command': ['ying-liao'],
    'yan-ling-integrate': ['yan-ling-south', 'huan-ling'],
    'shen-hebei-division': ['shen-hebei', 'ying-hebei', 'ding-hebei', 'ji-xindu']};
  const prerequisites = {'yan-restore': 'shuofang', 'yan-transfer': 'yan-restore'};
  const snapshotsBeforeXiaRoster = new Set(['tang-sources-2026-12-02.1', 'tang-sources-2026-12-02.2',
    'tang-sources-2026-12-02.3', 'tang-sources-2026-12-03.4', 'tang-sources-2026-12-03.5']);
  const day = 86400000;
  const plus = (date, n) => new Date(Date.parse(date + 'T12:00Z') + n * day).toISOString().slice(0, 10);

  function accessionReady(state) {
    return state.history22.frontiers?.[0] === '羁縻' || state.foreign[0]?.active === false;
  }

  const xiaCommand = Scenarios.commandsAtOpening('tang-639')['xia-governorate'];
  const xiaFormation = lateDivisions.filter(row => ['xia-governorate', 'yin-north'].includes(row.key) || row.parent === 'yin-north'
    || (row.parent === 'xia' && row.key !== 'ningshuo-xia')).map(row => createRecordedDistrict(
    ['funing-yin', 'kaiguang-yin'].includes(row.key) ? {...row, parent: 'sui-north'} : row));
  const recordedSui = Scenarios.divisions('tang-626')
    .filter(row => row.key === 'sui-north' || row.parent === 'sui-north').map(createRecordedDistrict);

  function shuofangOrders(state) {
    if (!state.world23) return null;
    const {districts, seats} = state.world23;
    const capital = seats.liang;
    if (capital?.sovereign !== 'liang' || !['liang', 'tang'].includes(capital.military)) return null;
    const oldSnapshot = snapshotsBeforeXiaRoster.has(state.scenario?.dataVersion);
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
    const canAdminister = (id, local = false) => {
      const row = districts[id];
      if (!row) return true;
      return local ? row.administrator === null && Boolean(row.localCommunity) : row.administrator === 'tang';
    };
    return orders.every(({target, parent, destination, type, district, localTarget, localDistrict, commandedDistricts = []}) => {
      if (!canAdminister(target, localTarget) || !canAdminister(district, localDistrict)
          || ![parent, destination, ...commandedDistricts].every(id => canAdminister(id))) return false;
      return type !== 'merge-district' || Object.values(districts).every(row =>
        row.parent !== target || row.administrator === 'tang');
    });
  }

  function requisitesMet(state, id, orders) {
    if (!tangAdministration(state, orders)) return false;
    const {seats, districts} = state.world23;
    if (id === 'liao-ying-reform' && !districts['you-governorate']?.commandedDistricts?.includes('liao-ying')) return false;
    return (requiredSeats[id] ?? []).every(key => {
      const seat = seats[key];
      return seat?.sovereign === 'tang' && seat.military === 'tang'
        && districts[seat.jurisdiction]?.administrator === 'tang';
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
        || !requisitesMet(state, id, orders) || !World.applyBatch(state, orders))) return false;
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
    if (event.requiresDistrict && !state.world23?.districts[event.requiresDistrict]) return null;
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
      applies = requisitesMet(state, event.id, reforms[event.id]) && World.canApply(state, reforms[event.id]);
      const prerequisite = prerequisites[event.id];
      const prerequisiteStatus = prerequisite && state.history22.statuses[prerequisite]?.status;
      cancel = !applies && (!prerequisite || Boolean(prerequisiteStatus && prerequisiteStatus !== '待机'));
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
