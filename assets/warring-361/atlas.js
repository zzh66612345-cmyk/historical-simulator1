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
    'zheng-gate': {title: '河南省文物考古研究院·郑韩故城北城门遗址发掘简报', url: 'https://m.hnswwkgyjy.cn/ueditor/php/upload/file/20220524/1653363777123789.pdf#page=1'},
    'qi-capital': {title: '临淄区志·齐国故城遗址', url: 'https://shandong-chorography.org/database/c34/section/8/article/677/'},
    'zhongshan-capital': {title: '冯金忠·战国中山复国与灵寿城址', url: 'https://mw.hebei.gov.cn/system/2023/08/18/030242432.shtml'},
    'wei-capital': {title: '魏惠王迁都大梁的纪年争议', url: 'https://www.cssn.cn/skgz/bwyc/202208/t20220803_5464162.shtml'},
    'chu-capital': {title: '尹弘兵·纪南城与楚郢都', url: 'https://zgqywhw.ahnu.edu.cn/__local/5/DB/53/FAB861E58FCB29A14BF32802E6E_5B8FC8B2_299CF0.pdf?e=.pdf#page=4'},
    'zhou-annals': {title: '《史记·周本纪》', url: 'https://zh.wikisource.org/wiki/史記/卷004'},
    'zhou-divisions': {title: '顾祖禹《读史方舆纪要》卷一', url: 'https://zh.wikisource.org/zh-hans/读史方舆纪要/卷一'},
    'zhou-archaeology': {title: '徐昭峰·东周王城研究', url: 'https://www.nopss.gov.cn/n1/2021/1026/c373410-32264810.html'},
    'wei-wall-planning': {title: '陕西省长城保护总体规划·战国魏长城', url: 'https://wwj.shaanxi.gov.cn/zfxxgk/fdzdgknr/ghxx/202209/P020220929419646405882.pdf#page=7'},
    'wei-wall-survey': {title: '陕西魏长城资源调查·洛河沿线与遗址年代', url: 'https://arts.cntv.cn/20100908/103381_print.shtml'},
    'yan-capital': {title: '北京市文物局馆藏论文·论北京古代都邑形成与水资源关系', url: 'https://wwj.beijing.gov.cn/bjww/resource/cms/article/bjww_362762/10864871/2020091610081023913.pdf#page=35'},
    'lu-capital': {title: '山东地情档案·曲阜鲁国故城', url: 'https://shandong-chorography.org/database/a/section/70/article/76/'},
    'song-city': {title: '《通典》卷一七七·古宋国都城', url: 'https://zh.wikisource.org/zh-hans/通典/卷177'},
    'song-dispute': {title: '杨宽《战国史》·各小国的疆域', url: 'https://szzy.7lue.cn/read/c3d1eee1a1c2cbd9b68cea85cd75f8ff/78b746ecbdc07e2052e436b23b0ac696.md'},
    'wey-capital': {title: '濮阳市人民政府·历史沿革', url: 'https://www.puyang.gov.cn/channel/list/18.html'},
    'qin-counties': {title: '后晓荣《秦陇西郡置县考》', url: 'https://www.fdgwz.org.cn/Web/Show/412'},
    'qin-commentary': {title: '《史记》卷五·秦本纪三家注', url: 'https://ctext.org/wiki.pl?chapter=375974&if=en&remap=gb'},
    'hua-chronicle': {title: '陕西地方志·华县志', url: 'https://dfz.shaanxi.gov.cn/zslm/fzzlk/xbsxsxz/xbsxz/wns_16202/201405/P020240923622131799669.pdf#page=51'},
    'chu-annals': {title: '《史记·楚世家》', url: 'https://zh.wikisource.org/wiki/史記/卷040'},
    'chu-counties': {title: '中国人民大学清史研究所·先秦县制研究述评', url: 'https://iqh.ruc.edu.cn/old/zglsdlyj/lsdl_xsdt/ztsp/c675eeae45d04989bab440714341bb76.htm'},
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
    ['zheng', 'r022', '郑（今新郑）', true, 'high', '韩灭郑后迁都于郑。图上取发掘报告所载郑韩故城北城门遗址坐标作为都城参考点。',
      ['han-history', 'han-capital', 'zheng-gate'], [113.745278, 34.408889]],
    ['lingshou', 'r037', '灵寿', true, 'medium', '按中山复国后迁都灵寿的说法，城址位于今河北平山三汲乡东南。具体迁都纪年仍可复核。',
      ['zhongshan-capital']],
    ['anyi', 'r008', '安邑', false, 'medium', '魏的旧都。魏惠王迁都年代存在不同说法，本阶段不指定前361年的魏国都城。',
      ['wei-capital']],
    ['daliang', 'r009', '大梁', false, 'medium', '魏迁都于大梁的具体年代存在不同说法，本阶段保留地名并单列纪年争议。',
      ['wei-capital']],
    ['ying', 'r025', '郢', false, 'medium', '纪南城为楚郢都的使用年代有分歧。保留郢名，现有图上标记为原型约略位置。',
      ['chu-capital']],
    ['ji', 'r015', '蓟', true, 'medium', '战国燕都蓟。考古调查给出今北京城区西南部的范围，精确城址仍待考证。',
      ['yan-capital']],
    ['qufu', 'r035', '曲阜', true, 'high', '国都沿用至鲁国灭亡。现存鲁国故城在今曲阜市。',
      ['lu-capital']],
    ['shangqiu', 'r034', '商丘', false, 'medium', '宋国旧都。战国初期可能曾迁都彭城，前361年的都城暂不指定。',
      ['song-city', 'song-dispute']],
    ['diqiu', 'r036', '帝丘', true, 'high', '卫成公迁都帝丘，在今河南濮阳。前361年在后续迁都野王之前。',
      ['wey-capital']],
    ['chen', 'r027', '陈', false, 'high', '楚惠王时期灭陈置县，今河南淮阳一带。楚都迁陈发生于其后。',
      ['chu-annals', 'chu-counties']]
  ];

  // Entries are attested institutions; no Voronoi cell is assigned as an administrative footprint.
  const administration = [
    {id: 'qin-gui', name: '邽', country: 'qin', level: '县', parent: null, seat: null,
      location: '天水一带。上邽及邽戎故地的定位仍需分辨。', sources: ['qin-annals', 'qin-counties']},
    {id: 'qin-ji', name: '冀', country: 'qin', level: '县', parent: null, seat: null,
      location: '今甘肃甘谷一带，县治及辖境待复原。', sources: ['qin-annals', 'qin-counties']},
    {id: 'qin-du', name: '杜', country: 'qin', level: '县', parent: null, seat: null,
      location: '今西安南部一带。三家注引《括地志》定位。', sources: ['qin-annals', 'qin-commentary']},
    {id: 'qin-zheng', name: '郑', country: 'qin', level: '县', parent: null, seat: null,
      location: '秦武公时置于今华州一带。361年秦魏交界控制待考。与韩国都城郑分别记录。',
      sources: ['qin-annals', 'hua-chronicle']},
    {id: 'wei-shangjun', name: '上郡', country: 'wei', level: '郡', parent: null, seat: null,
      location: '《秦本纪》载秦孝公初年魏有上郡。现有上郡原型分区不能确定史实疆界。',
      sources: ['qin-annals']},
    {id: 'chu-chen', name: '陈', country: 'chu', level: '县', parent: null, seat: 'chen',
      location: '今河南淮阳一带。记录楚惠王时灭陈置县，与较早曾恢复独立的陈国分开。',
      sources: ['chu-annals', 'chu-counties']}
  ].map(row => ({...row, extent: null, establishmentConfidence: 'high'}));

  // Indexed by the user atlas cells where the historical issue needs to be reviewed.
  const frontierNotes = [
    {
      cells: ['r002', 'r005', 'r006', 'r007'],
      title: '秦魏河西与上郡',
      broadLocation: '华州郑县、渭水、洛水及上郡一带',
      confidence: 'medium',
      note: '孝公元年可确定秦魏接界、魏有上郡。魏长城分期记载有异，现存墙段也分批修筑。洛河沿线的调查与按文献推测的走向有差别。',
      sources: ['qin-annals', 'qin-commentary', 'wei-wall-planning', 'wei-wall-survey']
    },
    {
      cells: ['r026', 'r030', 'r032', 'r038', 'r039'],
      title: '秦楚接界与巴地',
      broadLocation: '汉中、汉水流域及更南的巴、黔中一带',
      confidence: 'low',
      note: '《秦本纪》记楚与秦接界，并将楚与汉中、巴、黔中相联。各地直接控制、地方势力与活动范围仍须分别考证。',
      sources: ['qin-annals', 'chu-annals']
    },
    {
      cells: ['r033'],
      title: '周王室、东周与西周',
      broadLocation: '洛阳王城、成周及巩一带',
      confidence: 'medium',
      note: '分治制度及时间各说有别。王城地望可结合考古核对。当前原型用一个周分区，其内部政权和边界仍待复原。',
      sources: ['zhou-annals', 'zhou-divisions', 'zhou-archaeology']
    }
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
  for (const [id, cell, name, capital, confidence, note, references, coordinate = null] of documentedSites) {
    const {country, anchor} = mapSources[cell];
    const [lon, lat] = coordinate ?? anchor;
    const point = [52 * lon - 5269, 2239 - 52 * lat];
    sites[id] = {name, kind: 'settlement', cell, sovereign: country, controller: country, point,
      coordinate, evidence: {kind: 'historical', confidence, note, sources: references}};
    if (capital) countries[country].capital = id;
  }

  const version = 'warring-361-prototype.2';
  function migrate(save) {
    if (save.atlasVersion !== 'warring-361-prototype.1' ||
        !MapModel.valid({...model, version: save.atlasVersion}, save)) return null;
    const migrated = structuredClone(save);
    const {point, coordinate, evidence} = sites.zheng;
    if (migrated.sites.zheng) Object.assign(migrated.sites.zheng, {point, coordinate, evidence});
    for (const [id, site] of Object.entries(sites)) {
      const current = migrated.cells[site.cell];
      if (!migrated.sites[id] && current.sovereign === site.sovereign && current.controller === site.controller) {
        migrated.sites[id] = structuredClone(site);
      }
    }
    migrated.atlasVersion = version;
    return migrated;
  }

  const opening = {countries, cells, regions, sites};
  const model = MapModel.compile({scenarioId: MapModel.scenarioId, version, migrate,
    viewBox: prototype.viewBox, water: prototype.water, sources, geometry, opening, administration, frontierNotes,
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
