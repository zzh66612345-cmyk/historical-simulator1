'use strict';

const Warring361Atlas = (() => {
  const MapModel = typeof module !== 'undefined' ? require('../../warring-map.js') : WarringStatesMap;
  const prototype = typeof module !== 'undefined' ? require('./prototype.js') : Warring361Prototype;
  const sources = {
    'user-map': {title: '用户提供的《战国361地图原型》', url: null},
    'qin-annals': {title: '《史记·秦本纪》', url: 'https://zh.wikisource.org/wiki/史記/卷005'},
    'six-states': {title: '《史记·六国年表》', url: 'https://zh.wikisource.org/wiki/史記/卷015'},
    'yueyang-excavations': {title: '栎阳城遗址发掘与战国秦都的考古断代', url: 'https://culture.people.com.cn/n1/2018/0410/c1013-29917728-2.html'},
    'zhao-history': {title: '《史记·赵世家》', url: 'https://zh.wikisource.org/wiki/史記/卷043'},
    'han-history': {title: '《史记·韩世家》', url: 'https://zh.wikisource.org/wiki/史記/卷045'},
    'han-capital': {title: '郑州市文物局·郑韩故城', url: 'https://wwj.zhengzhou.gov.cn/country/3176064.jhtml'},
    'qi-capital': {title: '临淄区志·齐国故城遗址', url: 'https://shandong-chorography.org/database/c34/section/8/article/677/'},
    'zhongshan-capital': {title: '冯金忠·战国中山复国与灵寿城址', url: 'https://mw.hebei.gov.cn/system/2023/08/18/030242432.shtml'},
    'wei-capital': {title: '魏惠王迁都大梁的纪年争议', url: 'https://www.cssn.cn/skgz/bwyc/202208/t20220803_5464162.shtml'},
    'chu-capital': {title: '尹弘兵·纪南城与楚郢都', url: 'https://zgqywhw.ahnu.edu.cn/__local/5/DB/53/FAB861E58FCB29A14BF32802E6E_5B8FC8B2_299CF0.pdf?e=.pdf#page=4'},
    'zhou-annals': {title: '《史记·周本纪》', url: 'https://zh.wikisource.org/wiki/史記/卷004'},
    'zhou-divisions': {title: '顾祖禹《读史方舆纪要》卷一', url: 'https://zh.wikisource.org/zh-hans/读史方舆纪要/卷一'},
    'yellow-river': {title: '黄河下游先秦河道研究概述', url: 'https://paper.people.com.cn/rmlt/html/2020-09/01/content_2010936.htm'}
  };
  const provisionalBoundary = {
    kind: 'game-unit', confidence: 'low', sources: ['user-map'],
    note: '用户原型的人工分区。疆界、行政边界及初始控制范围均待复原。'
  };

  // A place can be documented while its map marker and enclosing area remain schematic.
  const documentedSites = [
    ['yueyang', 'r002', '栎阳', true, 'high', '秦献公迁都栎阳，孝公元年仍在此。遗址位于今西安市阎良区，新兴街道三号古城有考古依据。',
      ['qin-annals', 'six-states', 'yueyang-excavations']],
    ['yong', 'r001', '雍', false, 'high', '秦旧都，在今陕西凤翔一带。本剧本的秦都为栎阳。',
      ['qin-annals']],
    ['shaoliang', 'r007', '少梁', false, 'medium', '秦献公末年秦晋（魏）战于少梁。原型保留魏方归属，控制范围及治址边界待核对。',
      ['qin-annals', 'six-states']],
    ['handan', 'r012', '邯郸', true, 'high', '赵敬侯年间赵氏以邯郸为都。秦孝公元年对应赵成侯在位期间。',
      ['zhao-history', 'six-states']],
    ['linzi', 'r018', '临淄', true, 'high', '田齐沿用临淄为都。故城位于今淄博市临淄区齐都镇附近。',
      ['qi-capital']],
    ['zheng', 'r022', '郑（今新郑）', true, 'high', '韩灭郑后迁都于郑。郑韩故城位于今新郑溱、洧二水交会处。',
      ['han-history', 'han-capital']],
    ['lingshou', 'r037', '灵寿', true, 'medium', '按中山复国后迁都灵寿的说法，城址位于今河北平山三汲乡东南。具体迁都纪年仍可复核。',
      ['zhongshan-capital']],
    ['anyi', 'r008', '安邑', false, 'medium', '魏的旧都。魏惠王迁都年代存在不同说法，本阶段不指定前361年的魏国都城。',
      ['wei-capital']],
    ['daliang', 'r009', '大梁', false, 'medium', '魏迁都于大梁的具体年代存在不同说法，本阶段保留地名并单列纪年争议。',
      ['wei-capital']],
    ['ying', 'r025', '郢', false, 'medium', '纪南城为楚郢都的使用年代有分歧。保留郢名，现有图上标记为原型约略位置。',
      ['chu-capital']]
  ];

  const countries = Object.fromEntries(prototype.states.map(({id, name, color}) =>
    [id, {name, color, active: true, capital: null, overlord: null}]));
  const cells = {};
  const regions = {};
  const sites = {};
  const geometry = {};
  const mapSources = Object.fromEntries(prototype.cells.map(cell => [cell.id, cell]));
  for (const {id, name, country, controller, rings, point, anchor} of prototype.cells) {
    geometry[id] = {rings, point, anchor, evidence: provisionalBoundary};
    cells[id] = {region: id, sovereign: country, controller};
    regions[id] = {name, level: '游戏地理单元', parent: null, seat: null,
      administrator: null, evidence: provisionalBoundary};
  }
  for (const [id, cell, name, capital, confidence, note, references] of documentedSites) {
    const {country, anchor: [lon, lat]} = mapSources[cell];
    const point = [52 * lon - 5269, 2239 - 52 * lat];
    sites[id] = {name, kind: 'settlement', cell, sovereign: country, controller: country, point,
      coordinate: null, evidence: {kind: 'historical', confidence, note, sources: references}};
    if (capital) countries[country].capital = id;
  }

  const opening = {countries, cells, regions, sites};
  const model = MapModel.compile({scenarioId: MapModel.scenarioId, version: 'warring-361-prototype.1',
    viewBox: prototype.viewBox, water: prototype.water, sources, geometry, opening,
    yearBce: 361, reign: '秦孝公元年', player: '秦孝公嬴渠梁', playerCountry: 'qin'});
  for (const cell of prototype.cells) {
    const actual = [...model.topology.neighbors[cell.id]].sort();
    if (actual.join(',') !== [...cell.neighbors].sort().join(',')) {
      throw new Error('战国原型邻接关系不一致 · ' + cell.id);
    }
  }
  return model;
})();

if (typeof module !== 'undefined') module.exports = Warring361Atlas;
