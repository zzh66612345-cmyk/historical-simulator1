'use strict';

// The first twelve locations retain the indices in V1/V2 saves.
const TangHistory = (() => {
  const sources = Object.freeze({
    chronicle: ['《资治通鉴》卷一九一，武德九年', 'https://zh.wikisource.org/wiki/資治通鑑_(胡三省音注)/卷191'],
    geography: ['《旧唐书》卷三十八，地理一', 'https://skqs.dazhishi.com/show_gryomjqoya.html'],
    east: ['《旧唐书》卷三十九，地理二', 'https://zh.wikisource.org/wiki/舊唐書/卷39'],
    south: ['《旧唐书》卷四十，地理三', 'https://zh.wikisource.org/wiki/舊唐書/卷40'],
    zhenguan: ['《资治通鉴》卷一九三，贞观二至四年', 'https://zh.wikisource.org/wiki/資治通鑑/卷193'],
    jurisdictions: ['中央研究院《旧唐书地理志旧领县之表解》', 'https://www11.ihp.sinica.edu.tw/storage/w2_file/4343LCJmDNz.pdf#page=3'],
    offices: ['《旧唐书》卷四十三，职官二', 'https://zh.wikisource.org/wiki/舊唐書_(四庫全書本)/卷043'],
    roads: ['《陕西省公路史》隋唐驿路章', 'https://jtyst.shaanxi.gov.cn/static/book/road_history/4-0.pdf#page=50'],
    capital: ['韩建华，隋唐长安城最新考古发掘及其意义', 'https://tohoku-gakuin.repo.nii.ac.jp/record/2000279/files/20240625_hanJianhua.pdf#page=2']
  });
  // Cities are approximate modern coordinates of historic seats. Edges are reconstruction,
  // and road mileage is derived from great-circle segments and terrain, never a reported register.
  const places = [
    ['凉州', '姑臧', 102.64, 37.93, '河西走廊', '干旱', '粮牧'],
    ['雍州', '长安', 108.94, 34.26, '关中平原', '温带', '农工'],
    ['并州', '晋阳', 112.45, 37.71, '河东盆地', '温带', '矿农'],
    ['幽州', '蓟县', 116.35, 39.89, '燕蓟平原', '寒冷', '农牧'],
    ['洛州', '洛阳', 112.47, 34.62, '伊洛盆地', '温带', '农商'],
    ['齐州', '历城', 117.01, 36.65, '济水流域', '温带', '农商'],
    ['益州', '成都', 104.06, 30.67, '成都平原', '湿润', '农工'],
    ['荆州', '江陵', 112.24, 30.35, '江汉平原', '湿润', '农商'],
    ['扬州', '江都', 119.42, 32.39, '江淮下游', '湿润', '农商'],
    ['洪州', '豫章', 115.89, 28.68, '赣江平原', '湿润', '农矿'],
    ['广州', '南海', 113.26, 23.13, '珠江三角洲', '岭南', '商工'],
    ['桂州', '始安', 110.29, 25.27, '湘桂通道', '岭南', '农矿'],
    ['陇州', '汧源', 106.86, 34.90, '陇山通道', '温带', '农牧'],
    ['秦州', '上邽', 105.72, 34.58, '渭水上游', '温带', '粮牧'],
    ['兰州', '五泉', 103.83, 36.06, '黄河峡谷', '干旱', '农牧'],
    ['潼关', '关津', 110.25, 34.54, '黄河河曲', '温带', '交通'],
    ['蒲州', '河东', 110.33, 34.86, '河东渡口', '温带', '交通'],
    ['邢州', '龙冈', 114.50, 37.07, '太行山东麓', '温带', '农矿'],
    ['滑州', '白马', 114.53, 35.58, '黄河渡口', '温带', '交通'],
    ['梁州', '南郑', 107.03, 33.07, '汉中盆地', '湿润', '农工'],
    ['利州', '绵谷', 105.84, 32.44, '蜀道北口', '湿润', '交通'],
    ['襄州', '襄阳', 112.15, 32.02, '汉水渡口', '湿润', '农商'],
    ['汴州', '浚仪', 114.31, 34.79, '汴渠节点', '温带', '商工'],
    ['泗州', '宿预', 118.28, 33.96, '淮泗节点', '湿润', '交通'],
    ['江州', '浔阳', 116.00, 29.71, '长江渡口', '湿润', '交通'],
    ['潭州', '长沙', 112.97, 28.19, '湘江走廊', '湿润', '农商'],
    ['衡州', '衡阳', 112.60, 26.90, '湘水中游', '湿润', '农矿'],
    ['韶州', '曲江', 113.60, 24.81, '岭南通道', '岭南', '农矿'],
    ['渭水便桥', '位置约略', 108.73, 34.35, '渭河北岸', '温带', '史迹'],
    ['营州', '柳城', 120.45, 41.58, '辽西通道', '寒冷', '史迹'],
    ['交州', '宋平附近', 105.83, 21.03, '红河流域', '岭南', '史迹'],
    ['灵州', '回乐近旁', 106.17, 37.99, '河套南缘', '干旱', '粮牧'],
    ['瓜州', '晋昌', 96.20, 40.25, '河西西段', '干旱', '交通']
  ].map(([name, seat, lon, lat, terrain, climate, trade], id) =>
    Object.freeze({id, name, seat, lon, lat, terrain, climate, trade, simulated: id < 12}));
  const corridors = [
    ['陇山及河西驿道', 1, 12, 13, 14, 0],
    ['关中—伊洛驿道', 1, 15, 4, 22, 18, 5],
    ['河东—河北驿道', 15, 16, 2, 17, 3],
    ['太行东麓通道', 17, 18, 5],
    ['秦蜀栈道', 1, 19, 20, 6],
    ['汉水及江汉通道', 19, 21, 7],
    ['江淮汴渠通道', 22, 23, 8],
    ['长江沿岸通道', 6, 7, 24, 8],
    ['赣江—南岭通道', 24, 9, 27, 10],
    ['湘江—桂州通道', 7, 25, 26, 11, 10],
    ['湘赣陆路', 25, 9],
    ['便桥近郊', 1, 28],
    ['燕蓟—辽西通道', 3, 29],
    ['陇右—灵州通道', 12, 31],
    ['河西西段', 0, 32],
    ['岭南海陆接续', 10, 30]
  ];
  const rougher = new Set(['陇山及河西驿道', '秦蜀栈道', '赣江—南岭通道', '湘江—桂州通道']);
  const partners = [[0, 1, 7, 8, 9, 10], [2, 10, 11, 12, 13], [3, 4, 5, 6],
    [14, 15, 16, 17, 18, 19], [20, 21, 22, 23, 24, 25],
    [26, 27, 28, 29, 30, 31, 32], [33, 34, 35, 36, 37, 38, 39],
    [40, 41, 42, 43, 44, 45], [10, 12, 13, 46, 47]];
  // Distant frontier anchors are schematic. A dotted line avoids implying surveyed sovereignty.
  const frontier = [[95.1, 39.3], [96.1, 41.1], [101.2, 40.7], [105.4, 39.3], [108.6, 38.0],
    [111.3, 38.5], [114.0, 40.4], [118.2, 40.3], [120.5, 42.25], [122.1, 41.2],
    [120.0, 38.4], [122, 36.5], [122.8, 30.0], [119.7, 24.6], [114.7, 21.1],
    [109.0, 20.5], [106.6, 19.4], [104.65, 21.5], [106.1, 24.9], [103.3, 26.8],
    [102.0, 30.0], [103.3, 33.0], [102.2, 35.7], [98.4, 37.8], [95.1, 39.3]];
  const siteNotes = {
    1: '武德开局采用雍州、长安旧名；京兆府为后来的沿革。',
    3: '幽州治蓟，蓟县所用现代坐标指历史北京城西南一带。',
    8: '武德七年为邗州，九年改扬州都督府，开局具体改名日待考。',
    14: '州治采用五泉旧名。卷四十兰州总条又作金城，具体更名沿革有异。',
    16: '《旧唐书》记蒲州武德三年移治河东县，图点取蒲坂古城附近，武德元年桑泉旧治另记。',
    28: '便桥为史籍记载的渭水议和地点，图中只表示长安近郊。',
    29: '沿革与州治取传世地志，图中以辽西节点表示，边界待考。',
    30: '交州只标古州治位置，辖县与地方形势约略。',
    32: '武德年间瓜州治晋昌一带。位置参考锁阳城，县名更改年次有异。'
  };
  const counties = {
    1: {names: ['长安', '万年'], source: 'geography',
      note: '两京县分治长安城，武德初的州县沿革按地理志和考订列示。'},
    3: {names: ['蓟'], source: 'east',
      note: '地理志载幽州治蓟，其他旧领县的全表和疆界在开局年月仍有待逐县核对。'},
    8: {names: ['江都', '高邮'], source: 'south',
      note: '地理志载江都为州治，高邮在武德年间随州名变化仍归其辖。'},
    0: {names: ['姑臧'], source: 'geography',
      note: '凉州治姑臧，图中以治所标示河西东段。'}
  };
  const eras = [
    {date: '0626-09-08', id: 'wei', title: '渭水便桥之议', faction: 0, source: 'chronicle',
      detail: '史载武德九年突厥军至便桥。具体游戏日期为近似换算，议和及边境走向由玩家裁决。', gate: 'hostile'},
    {date: '0627-01-01', id: 'era', title: '贞观改元', source: 'geography',
      detail: '史实节点，游戏用公历模型显示。改元后的岁首记入国史。'},
    {date: '0627-04-01', id: 'circuits', title: '十道巡察议', source: 'geography',
      detail: '贞观元年据山河形势分十道。游戏以巡察法令呈报，州县继续办理具体政务。'},
    {date: '0628-07-01', id: 'shuofang', title: '朔方归附之议', faction: 7, source: 'chronicle',
      detail: '梁师都势力及东突厥援助左右朔方局势。批准后以朔方设夏州，建立都督府和已考州县。月份为场景近似。', gate: 'competing'},
    {date: '0629-11-01', id: 'northern', title: '北边备御之议', faction: 0, source: 'chronicle',
      detail: '东突厥后续变化取决于外交、地方稳定和边军军需。', gate: 'hostile'},
    {date: '0630-03-01', id: 'steppe', title: '漠南格局之议', faction: 0, source: 'zhenguan',
      detail: '《资治通鉴》载贞观四年李靖出师与颉利局势演变。唯模拟仍处战争才进入本局决策。', gate: 'war'},
    {date: '0634-12-01', id: 'tuyuhun', title: '吐谷浑边境议', faction: 10, source: 'geography',
      detail: '据贞观时期边患与地理沿革设置情境。发生日期和强度均为推演参数。', gate: 'hostile'},
    {date: '0640-08-01', id: 'gao', title: '高昌道路与使节议', faction: 12, source: 'roads',
      detail: '高昌位于通往西域的交通节点。本局商路开放和使节政策可以改变后续情势。', gate: 'trade'}
  ];

  function distance(a, b) {
    const radians = Math.PI / 180;
    const latitude = (b.lat - a.lat) * radians / 2;
    const longitude = (b.lon - a.lon) * radians / 2;
    const component = Math.sin(latitude) ** 2
      + Math.cos(a.lat * radians) * Math.cos(b.lat * radians) * Math.sin(longitude) ** 2;
    return 12742 * Math.asin(Math.sqrt(component));
  }

  const edges = Array.from({length: places.length}, () => []);
  const roads = corridors.map(([name, ...stops]) => {
    const terrain = rougher.has(name) ? 1.32 : 1.15;
    for (let i = 1; i < stops.length; i++) {
      const a = stops[i - 1], b = stops[i];
      const km = Math.round(distance(places[a], places[b]) * terrain);
      edges[a].push({to: b, km, terrain, name});
      edges[b].push({to: a, km, terrain, name});
    }
    return {name, stops};
  });

  function route(from, to) {
    if (!Number.isInteger(from) || !Number.isInteger(to) || !places[from] || !places[to] || from === to) return null;
    const remaining = new Set(places.map(place => place.id));
    const costs = places.map(() => Infinity);
    const previous = places.map(() => null);
    costs[from] = 0;
    while (remaining.size) {
      let node = null;
      for (const candidate of remaining) if (node === null || costs[candidate] < costs[node]) node = candidate;
      if (!Number.isFinite(costs[node]) || node === to) break;
      remaining.delete(node);
      for (const edge of edges[node]) {
        const total = costs[node] + edge.km;
        if (total < costs[edge.to]) {
          costs[edge.to] = total;
          previous[edge.to] = {from: node, ...edge};
        }
      }
    }
    if (!Number.isFinite(costs[to])) return null;
    const legs = [];
    for (let cursor = to; cursor !== from; cursor = previous[cursor].from) legs.unshift(previous[cursor]);
    return {km: costs[to], legs};
  }

  function project(place) {
    return [(place.lon - 25) * 190 / 31, (80 - place.lat) * 265 / 46];
  }

  return Object.freeze({sources, places, roads, partners, frontier, siteNotes, counties, eras, route, project});
})();

if (typeof module !== 'undefined') module.exports = TangHistory;
