'use strict';

const Warring361Base = (() => {
  const MapModel = typeof module !== 'undefined' ? require('../../warring-map.js') : WarringStatesMap;
  const prototype = typeof module !== 'undefined' ? require('./prototype.js') : Warring361Prototype;
  const nationalData = typeof module !== 'undefined' ? require('./national.js') : Warring361National;
  const frontierData = typeof module !== 'undefined' ? require('./frontiers.js') : Warring361Frontiers;
  const yanghua = typeof module !== 'undefined' ? require('./yanghua.js') : Warring361Yanghua;
  const sources = {
    'user-map': {title: '用户提供的《战国361地图原型》', url: null},
    'qin-annals': {title: '《史记·秦本纪》', url: 'https://zh.wikisource.org/wiki/史記/卷005'},
    'six-states': {title: '《史记·六国年表》', url: 'https://zh.wikisource.org/wiki/史記/卷015'},
    'yueyang-excavations': {title: '栎阳城遗址发掘与战国秦都的考古断代', url: 'https://culture.people.com.cn/n1/2018/0410/c1013-29917728-2.html'},
    'yueyang-index': {title: 'Wikidata·栎阳城遗址坐标索引', url: 'https://www.wikidata.org/wiki/Q11110399'},
    'yong-site': {title: '陕西省文物局·秦雍城遗址保护规划', url: 'https://wwj.shaanxi.gov.cn/zfxxgk/fdzdgknr/ghxx/202212/P020221208571294975999.pdf#page=4'},
    'zhao-history': {title: '《史记·赵世家》', url: 'https://zh.wikisource.org/wiki/史記/卷043'},
    'han-history': {title: '《史记·韩世家》', url: 'https://zh.wikisource.org/wiki/史記/卷045'},
    'han-capital': {title: '郑州市文物局·郑韩故城', url: 'https://wwj.zhengzhou.gov.cn/country/3176064.jhtml'},
    'zheng-gate': {title: '河南省文物考古研究院·郑韩故城北城门遗址发掘简报', url: 'https://m.hnswwkgyjy.cn/ueditor/php/upload/file/20220524/1653363777123789.pdf#page=1'},
    'qi-capital': {title: '临淄区志·齐国故城遗址', url: 'https://shandong-chorography.org/database/c34/section/8/article/677/'},
    'zhongshan-capital': {title: '冯金忠·战国中山复国与灵寿城址', url: 'https://mw.hebei.gov.cn/system/2023/08/18/030242432.shtml'},
    'wei-capital': {title: '魏惠王迁都大梁的纪年争议', url: 'https://www.cssn.cn/skgz/bwyc/202208/t20220803_5464162.shtml'},
    'wei-history': {title: '《史记·魏世家》', url: 'https://zh.wikisource.org/wiki/史記/卷044'},
    'hancheng-chronicle': {title: '陕西地方志·《韩城市志》·少梁沿革', url: 'https://dfz.shaanxi.gov.cn/zslm/fzzlk/xbsxsxz/xbsxz/wns_16202/201405/P020240923623050824183.pdf#page=77'},
    'zhongquan-research': {title: '于春雷《秦简公“堑洛”考》', url: 'https://lishiwenhua.snnu.edu.cn/__local/6/FC/ED/F815C0CB1CA321C312375FFACE0_A35A0386_30A26.pdf?e=.pdf#page=1'},
    'tgaz-2018': {title: '哈佛 TGAZ 2018 年地名库备份', url: 'https://doi.org/10.7910/DVN/H3OB28', license: 'CC0 1.0'},
    'wu-qi': {title: '《史记·孙子吴起列传》', url: 'https://ctext.org/shiji/sun-zi-wu-qi-lie-zhuan/zhs'},
    'chu-capital': {title: '尹弘兵·纪南城与楚郢都', url: 'https://zgqywhw.ahnu.edu.cn/__local/5/DB/53/FAB861E58FCB29A14BF32802E6E_5B8FC8B2_299CF0.pdf?e=.pdf#page=4'},
    'jinan-fieldwork': {title: '湖北省博物馆、考古所 2020·楚纪南故城考古工作', url: 'https://img.cjyun.org.cn/a/10695/202303/76adee32725a5022b1ed8a5e15c15640.pdf#page=49'},
    'zhou-annals': {title: '《史记·周本纪》', url: 'https://zh.wikisource.org/wiki/史記/卷004'},
    'zhou-divisions': {title: '顾祖禹《读史方舆纪要》卷一', url: 'https://zh.wikisource.org/zh-hans/读史方舆纪要/卷一'},
    'zhou-archaeology': {title: '徐昭峰·东周王城研究', url: 'https://www.nopss.gov.cn/n1/2021/1026/c373410-32264810.html'},
    'wei-wall-planning': {title: '陕西省长城保护总体规划·战国魏长城', url: 'https://wwj.shaanxi.gov.cn/zfxxgk/fdzdgknr/ghxx/202209/P020220929419646405882.pdf#page=7'},
    'wei-wall-survey': {title: '陕西魏长城资源调查·洛河沿线与遗址年代', url: 'https://arts.cntv.cn/20100908/103381_print.shtml'},
    'yanghua-research': {
      title: '胡珂《陕西关中东部仰韶文化期至汉代水文地貌变化》',
      url: 'https://doi.org/10.11928/j.issn.1001-7410.2026.03.07',
      license: 'CC BY 3.0'
    },
    'yan-capital': {title: '北京市文物局馆藏论文·论北京古代都邑形成与水资源关系', url: 'https://wwj.beijing.gov.cn/bjww/resource/cms/article/bjww_362762/10864871/2020091610081023913.pdf#page=35'},
    'lu-capital': {title: '山东地情档案·曲阜鲁国故城', url: 'https://shandong-chorography.org/database/a/section/70/article/76/'},
    'qufu-index': {title: '维基共享资源·曲阜鲁国故城坐标索引', url: 'https://commons.wikimedia.org/wiki/Category:Ruins_of_the_Capital_of_Lu'},
    'song-city': {title: '《通典》卷一七七·古宋国都城', url: 'https://zh.wikisource.org/zh-hans/通典/卷177'},
    'song-dispute': {title: '杨宽《战国史》·各小国的疆域', url: 'https://szzy.7lue.cn/read/c3d1eee1a1c2cbd9b68cea85cd75f8ff/78b746ecbdc07e2052e436b23b0ac696.md'},
    'wey-capital': {title: '濮阳市人民政府·历史沿革', url: 'https://www.puyang.gov.cn/channel/list/18.html'},
    'qin-counties': {title: '后晓荣《秦陇西郡置县考》', url: 'https://www.fdgwz.org.cn/Web/Show/412'},
    'qin-commentary': {title: '《史记》卷五·秦本纪三家注', url: 'https://ctext.org/wiki.pl?chapter=375974&if=en&remap=gb'},
    'hua-chronicle': {title: '陕西地方志·华县志', url: 'https://dfz.shaanxi.gov.cn/zslm/fzzlk/xbsxsxz/xbsxz/wns_16202/201405/P020240923622131799669.pdf#page=51'},
    'chu-annals': {title: '《史记·楚世家》', url: 'https://zh.wikisource.org/wiki/史記/卷040'},
    'chu-counties': {title: '中国人民大学清史研究所·先秦县制研究述评', url: 'https://iqh.ruc.edu.cn/old/zglsdlyj/lsdl_xsdt/ztsp/c675eeae45d04989bab440714341bb76.htm'},
    'laozi-annals': {title: '《史记·老子韩非列传》', url: 'https://zh.wikisource.org/wiki/史記/卷063'},
    'cai-annals': {title: '《史记·管蔡世家》', url: 'https://zh.wikisource.org/wiki/史記/卷035'},
    'guoyu-jin-nine': {title: '《国语·晋语九》', url: 'https://zh.wikisource.org/wiki/國語/卷15'},
    'analects-yongye': {title: '《论语·雍也》', url: 'https://zh.wikisource.org/wiki/論語/雍也第六'},
    'jinyang-ruins': {title: '晋阳古城遗址·位置与考古资料索引', url: 'https://zh.wikipedia.org/wiki/晉陽古城遺址'},
    'zuo-ai17': {title: '《左传·哀公十七年》', url: 'https://ctext.org/chun-qiu-zuo-zhuan/ai-gong-shi-qi-nian/zh'},
    'xi-location': {title: '史念海《西周与春秋时期华族与非华族的杂居及其地理分布》（下）', url: 'https://zgld.cbpt.cnki.net/portal/journal/portal/client/paper/25e02e6938e7909fea235da9cfb73930'},
    'yellow-river': {title: '黄河下游先秦河道研究概述', url: 'https://paper.people.com.cn/rmlt/html/2020-09/01/content_2010936.htm'},
    'qi-early': {title: '《史记·齐太公世家》', url: 'https://zh.wikisource.org/wiki/史記/卷032'},
    'yan-xiadu': {title: '燕下都遗址及其考古资料索引', url: 'https://zh.wikipedia.org/wiki/燕下都遺址'},
    'frontier-map-350': {
      title: '玖巧仔《战国形势图（前350年）（简）》',
      url: 'https://commons.wikimedia.org/wiki/File:战国形势图（前350年）（简）.png',
      license: 'CC BY-SA 3.0'
    },
    ...nationalData.sources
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
    ['shaoliang', 'r007', '少梁', false, 'medium', '秦献公末年秦魏曾在少梁交战。《魏世家》将秦取少梁系于魏惠王十七年。前361年城邑采用魏属口径，外围辖境待考。',
      ['qin-annals', 'wei-history', 'hancheng-chronicle']],
    ['zhongquan', 'r002', '重泉', false, 'medium', '秦简公时已见筑城与堑洛。《秦本纪》与《六国年表》所纪年次不同。堑洛有缮治津关等解读，前361年城邑归属待考。',
      ['qin-annals', 'six-states', 'zhongquan-research'], [109.71027, 34.8136], null],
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
    ['ying', 'r025', '郢', false, 'medium', '纪南城为楚郢都的使用年代有分歧。前361年的楚都位置继续待考。',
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

  // Published coordinates locate monuments independently of the prototype's game cells.
  const locationReferences = {
    yueyang: {coordinate: [109.31, 34.64], kind: 'index', confidence: 'medium',
      note: '栎阳遗址群约略位置。考古材料确认三号古城的年代，公开索引坐标未精确到三号古城。',
      sources: ['yueyang-excavations', 'yueyang-index']},
    yong: {coordinate: [107.388611, 34.532361], kind: 'bounds-midpoint', confidence: 'high',
      note: '取保护规划所列雍城城址区经纬度范围中点，作为秦旧都遗址的参考点。',
      sources: ['yong-site']},
    shaoliang: {coordinate: [110.42111, 35.38499], kind: 'retrospective', confidence: 'medium',
      note: '少梁后来改名夏阳。取 TGAZ 秦统一以后夏阳条目 hvd_70426，结合《韩城市志》的芝川附近地望比对。',
      sources: ['qin-annals', 'hancheng-chronicle', 'tgaz-2018']},
    zhongquan: {kind: 'retrospective', confidence: 'medium',
      note: '取 TGAZ 后期重泉县条目 hvd_70430，与秦简公时期城邑的地望考证互参。战国地图以城邑显示。',
      sources: ['zhongquan-research', 'tgaz-2018']},
    zheng: {kind: 'survey-point', confidence: 'high',
      note: '考古发掘报告所载北城门遗址坐标，代表郑韩故城在图上的参考位置。',
      sources: ['zheng-gate']},
    ying: {coordinate: [112.176194, 30.403056], kind: 'candidate', confidence: 'low',
      note: '已知坐标为荆州纪南故城遗址中心。它与前361年楚都郢的对应关系仍有争议。',
      sources: ['jinan-fieldwork', 'chu-capital']},
    qufu: {coordinate: [116.9972, 35.6173], kind: 'index', confidence: 'medium',
      note: '按地方志核对留存的鲁国故城位置，以公开坐标索引的遗址点作参考。',
      sources: ['lu-capital', 'qufu-index']}
  };

  const tgazSeat = (coordinate, tgazId, note, confidence = 'medium') =>
    ({coordinate, tgazId, note, confidence, kind: 'gazetteer', sources: ['tgaz-2018']});

  // Geographic references locate seats or centers of activity independently of any jurisdiction.
  const jurisdictionRecords = [
    {id: 'qin-gui', name: '邽', country: 'qin', level: '县', parent: null, seat: null,
      attestation: '秦武公十年', openingStatus: 'continuity',
      location: '天水一带。上邽及邽戎故地的定位仍需分辨。', sources: ['qin-annals', 'qin-counties']},
    {id: 'qin-ji', name: '冀', country: 'qin', level: '县', parent: null, seat: null,
      attestation: '秦武公十年', openingStatus: 'continuity',
      location: '今甘肃甘谷一带，县治及辖境待复原。', sources: ['qin-annals', 'qin-counties'],
      placement: tgazSeat([105.38878, 34.73837], 'hvd_70038', '按 TGAZ 冀县治所参考点定位。')},
    {id: 'qin-du', name: '杜', country: 'qin', level: '县', parent: null, seat: null,
      attestation: '秦武公十一年', openingStatus: 'continuity',
      location: '今西安南部一带。三家注引《括地志》定位。', sources: ['qin-annals', 'qin-commentary'],
      placement: tgazSeat([108.92208, 34.18450], 'hvd_70630', '按 TGAZ 杜县的位置参照西安南部地望。')},
    {id: 'qin-zheng', name: '郑', country: 'qin', level: '县', parent: null, seat: null,
      attestation: '秦武公十一年', openingStatus: 'disputed',
      location: '秦武公时置于今华州一带。361年秦魏交界控制待考。与韩国都城郑分别记录。',
      sources: ['qin-annals', 'hua-chronicle'],
      placement: tgazSeat([109.85004, 34.53556], 'hvd_70427', '秦统一后郑县的地望对照。开局时城邑与周边控制权仍待考。')},
    {id: 'qin-pu', name: '蒲', country: 'qin', level: '县', parent: null, seat: null,
      attestation: '前379年 · 《六国年表》秦献公六年', openingStatus: 'continuity',
      location: '与蓝田、善明氏同年记为初县。具体治所及与其他同名地的关系待考。', sources: ['six-states']},
    {id: 'qin-lantian', name: '蓝田', country: 'qin', level: '县', parent: null, seat: null,
      attestation: '前379年 · 《六国年表》秦献公六年', openingStatus: 'continuity',
      location: '今陕西蓝田一带。初置见于《六国年表》，前361年的县治与辖界仍需核定。', sources: ['six-states'],
      placement: tgazSeat([109.14697, 34.23927], 'hvd_70749', 'TGAZ 蓝田县地望用于地图定位。')},
    {id: 'qin-shanming', name: '善明氏', country: 'qin', level: '县', parent: null, seat: null,
      attestation: '前379年 · 《六国年表》秦献公六年', openingStatus: 'continuity',
      location: '按年表原字登记。开局沿置、治所和辖境均待考。', sources: ['six-states']},
    {id: 'wei-shangjun', name: '上郡', country: 'wei', level: '郡', parent: null, seat: null,
      attestation: '《秦本纪》秦孝公元年', openingStatus: 'attested',
      location: '《秦本纪》载秦孝公初年魏有上郡。现有上郡原型分区不能确定史实疆界。',
      referenceCell: 'r005', sources: ['qin-annals']},
    {id: 'wei-xihe', name: '西河', country: 'wei', level: '边地', parent: null, seat: null,
      attestation: '魏文侯时已见西河守', openingStatus: 'continuity',
      location: '黄河以西秦魏接境地带。吴起曾任西河守，开局时西河与上郡的层级及分别辖境仍待核对。',
      referenceCell: 'r006', sources: ['wu-qi', 'qin-annals']},
    {id: 'wei-ye', name: '邺', country: 'wei', level: '邑', parent: null, seat: 'ye',
      attestation: '魏文侯时已见治邺', openingStatus: 'continuity',
      location: '《魏世家》载西门豹守邺。《战国策》卷七称邺令，注文另及魏郡。保留邑和任守记载，开局不追置魏郡。',
      referenceCell: 'r010', sources: ['wei-history', 'chu-counties', 'zhan-guo-ce']},
    {id: 'chu-chen', name: '陈', country: 'chu', level: '县', parent: null, seat: 'chen',
      attestation: '楚惠王时再县陈', openingStatus: 'continuity',
      location: '今河南淮阳一带。记录楚惠王时灭陈置县，与较早曾恢复独立的陈国分开。',
      referenceCell: 'r027', sources: ['chu-annals', 'chu-counties']},
    {id: 'chu-shen', name: '申', country: 'chu', level: '县', parent: null, seat: null,
      attestation: '《左传》追述楚文王置县', openingStatus: 'continuity',
      location: '楚北申县见于春秋文献。县治不同考证与前361年辖境继续待核。',
      sources: ['zuo-ai17', 'chu-counties']},
    {id: 'chu-xi', name: '息', country: 'chu', level: '县', parent: null, seat: null,
      attestation: '《左传》追述楚文王置县', openingStatus: 'continuity',
      location: '故息国地涉及今河南息县西南一带。早期设县有文献可查，前361年辖境继续待核。',
      referenceCell: 'r027', sources: ['zuo-ai17', 'xi-location'],
      placement: tgazSeat([114.72909, 32.34243], 'hvd_82584', '汉新息县供地望比较，楚息县治仍待核实。', 'low')},
    {id: 'chu-ku', name: '苦', country: 'chu', level: '县', parent: null, seat: null,
      attestation: '《史记·老子韩非列传》追记楚苦县', openingStatus: 'disputed',
      location: '《史记》采用楚苦县地名追述老子籍贯；置县年代与前361年沿置均待核。',
      sources: ['laozi-annals'], establishmentConfidence: 'medium',
      placement: tgazSeat([115.48136, 33.86077], 'hvd_82089', 'TGAZ 苦县条目供地望比较。条目的起始年另需文献证实。', 'low')},
    {id: 'chu-yong', name: '庸地', country: 'chu', level: '故国治地', parent: null, seat: null,
      attestation: '《史记·楚世家》楚庄王时灭庸', openingStatus: 'continuity',
      location: '楚控制后的旧庸地以今鄂西北作地望参照。此处保留故国治地的称谓，前361年是否已设置上庸县待考。',
      sources: ['chu-annals'],
      placement: tgazSeat([110.10535, 32.07405], 'hvd_45934', '以 TGAZ 上庸县治所参照旧庸地的一处可能位置。', 'low')},
    {id: 'chu-cai', name: '下蔡', country: 'chu', level: '故国治地', parent: null, seat: null,
      attestation: '《史记·管蔡世家》蔡迁州来、楚惠王灭蔡', openingStatus: 'continuity',
      location: '州来是蔡后期都地。开局为故蔡治地参考，楚在当地的行政层级和辖界待核。',
      sources: ['cai-annals', 'chu-annals'],
      placement: tgazSeat([116.72009, 32.70559], 'hvd_43187', '秦代下蔡县的治所用作州来一带地望参考。')},
    {id: 'han-yiyang', name: '宜阳', country: 'han', level: '邑', parent: null, seat: 'yiyang',
      attestation: '韩列侯时秦攻宜阳', openingStatus: 'continuity',
      location: '《战国策》卷八和《苏秦列传》以宜阳为韩西部险塞，两书对邻近地名记法有异。结合韩列侯时的战事定位，开局邑界与制度层级待考。',
      referenceCell: 'r023', sources: ['han-history', 'zhan-guo-ce', 'su-qin']},
    {id: 'han-yangdi', name: '阳翟', country: 'han', level: '邑', parent: null, seat: 'yangdi',
      attestation: '《韩世家》韩景侯九年', openingStatus: 'continuity',
      location: '郑曾围攻阳翟。韩国迁郑后的管辖范围及阳翟下属建制待考。',
      referenceCell: 'r022', sources: ['han-history']},
    {id: 'zhou-henan', name: '河南', country: 'zhou', level: '封地', parent: null, seat: null,
      attestation: '《周本纪》周考王封弟于河南', openingStatus: 'continuity',
      location: '今洛阳盆地。区分周王室与封地治理，暂未重划封地内外界线。',
      referenceCell: 'r033', sources: ['zhou-annals', 'zhou-archaeology']},
    {id: 'zhou-gong', name: '巩', country: 'zhou', level: '封地', parent: null, seat: null,
      attestation: '《史记·周本纪》载惠公封少子于巩', openingStatus: 'disputed',
      location: '今巩义一带。分封的绝对年代仍有争议，开局是否已形成独立东周辖境待考。',
      sources: ['zhou-annals', 'zhou-divisions'],
      placement: tgazSeat([112.92985, 34.76676], 'hvd_82874', '以曹魏巩县治所比对周代巩地，封地范围待考。')},
    {id: 'zhao-jinyang', name: '晋阳', country: 'zhao', level: '军政治地', parent: null, seat: null,
      attestation: '《国语·晋语九》赵简子使尹铎为晋阳', openingStatus: 'continuity',
      location: '晋阳为赵氏据点，以太原晋源区古城营一带为参照。尹铎事迹提供早期治理线索，开局建制与辖境待考。',
      sources: ['guoyu-jin-nine', 'zhao-history'],
      placement: {coordinate: [112.471106, 37.743231], kind: 'index', confidence: 'medium',
        note: '采用晋阳古城遗址索引点，古城多期遗存和战国治所遗迹需分别确认。', sources: ['jinyang-ruins']}},
    {id: 'lu-fei', name: '费', country: 'lu', level: '邑', parent: null, seat: null,
      attestation: '《论语·雍也》记季氏命费宰', openingStatus: 'continuity',
      location: '登记鲁季氏治邑及费宰的早期记载。费邑的开局权属和辖境待考。',
      sources: ['analects-yongye', 'lu-history'],
      placement: tgazSeat([117.93291, 35.35534], 'hvd_85597', '以汉费侯国的记录比对先秦费邑地望。')}
  ];

  // Indexed by the user atlas cells where the historical issue needs to be reviewed.
  const frontierNotes = [
    {
      cells: ['r002', 'r005', 'r006', 'r007'],
      title: '秦魏河西与上郡',
      broadLocation: '华州郑县、渭水、洛水及上郡一带',
      confidence: 'medium',
      note: '孝公元年可确定秦魏接界、魏有上郡。《史记正义》以华州郑县、渭水、滨洛东岸解释其大致走向。商原以南古洛水入西部湖沼是论文复原，开局的国界线与华阴段是否越过渭河仍待考。',
      sources: ['qin-annals', 'qin-commentary', 'wei-wall-planning', 'wei-wall-survey', 'yanghua-research'],
      paleogeography: true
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
  const legacyGeometry = {};
  const tracedEdges = new Map();
  const tracedCells = new Set();
  for (const {edge: [from, to], route, cells: members} of frontierData.gameplayEdges) {
    tracedEdges.set(`${from}|${to}`, route);
    tracedEdges.set(`${to}|${from}`, [...route].reverse());
    members.forEach(id => tracedCells.add(id));
  }
  const reconstruct = ring => [ring[0], ...ring.slice(1).flatMap((point, index) =>
    [...(tracedEdges.get(`${ring[index]}|${point}`) ?? []), point])];
  const project = ([lon, lat]) => [52 * lon - 5269, 2239 - 52 * lat];
  const paleogeography = {
    title: '关中东部 · 阳华古湖',
    period: '战国至西汉早期 · 推定最大范围',
    note: '研究推定战国时期古湖分为东西两部，西部可能长期为沼泽。图形源自时期复原，前361年水岸与秦魏界线仍待考证。',
    source: 'yanghua-research',
    basins: yanghua.basins.map(basin => ({...basin, points: basin.ring.map(project)})),
    channels: [
      {id: 'old-luo', name: '古洛水（推定）', era: '战国至西汉早期',
        note: '从商原附近南入西部湖沼。按图 5(b) 复原，证据对应时期范围。',
        coordinates: yanghua.oldLuo},
      {id: 'modern-luo', name: '今洛河对照', era: '现代',
        note: '按图 1 取商原至今渭洛汇合处的河道走向，供比较河道迁移。',
        coordinates: yanghua.modernLuo}
    ].map(channel => ({...channel, points: channel.coordinates.map(project)})),
    remnant: {
      id: 'wei-huayin',
      name: '魏长城华阴段遗存',
      note: '按论文图 5(b) 描绘渭河南岸已知遗存的示意走向。华阴段是否北渡渭河、前361年的修筑进度仍有争议。',
      coordinates: yanghua.huayinWall,
      points: yanghua.huayinWall.map(project)
    },
    // Coordinates and the observed Holocene sediment flag are from the paper's Table 1.
    boreholes: [
      ['dujia', '杜家村钻孔', [109.641119, 34.516672], true],
      ['huanghe', '黄河村钻孔', [109.846303, 34.537406], true],
      ['yihe', '义合村 B506-1 孔', [109.953119, 34.618483], true],
      ['yangcun', '阳村 B533 孔', [109.944453, 34.625972], true],
      ['nanjiao', '渭参 5 井', [109.621167, 34.600222], true],
      ['yanliang', '渭深十七井', [109.280083, 34.647917], false],
      ['xuzhuang', '渭参 2 井', [109.940417, 34.86125], false],
      ['guandi', '平一井', [109.445542, 34.750083], false],
      ['qiangbai', '荔参 1 井', [109.814392, 34.740342], false]
    ].map(([id, name, coordinate, sediments]) => ({id, name, coordinate, point: project(coordinate), sediments}))
  };
  const mapSources = Object.fromEntries(prototype.cells.map(cell => [cell.id, cell]));
  for (const {id, name, country, controller, rings, point, anchor} of prototype.cells) {
    legacyGeometry[id] = {rings, point, anchor, evidence: provisionalBoundary};
    geometry[id] = tracedCells.has(id) ? {...legacyGeometry[id], rings: rings.map(reconstruct)} : legacyGeometry[id];
    cells[id] = {region: id, sovereign: country, controller};
    regions[id] = {name, level: '游戏地理单元', parent: null, seat: null,
      administrator: null, evidence: provisionalBoundary};
  }
  for (const [id, cell, name, capital, confidence, note, references, coordinate = null, openingCountry] of documentedSites) {
    const {country, anchor} = mapSources[cell];
    const point = project(coordinate ?? anchor);
    const sovereign = openingCountry === undefined ? country : openingCountry;
    sites[id] = {name, kind: 'settlement', cell, sovereign, controller: sovereign, point,
      coordinate, evidence: {kind: 'historical', confidence, note, sources: references}};
    if (capital) countries[sovereign].capital = id;
  }

  for (const [id, referenceCell, name, confidence, note, references, coordinate, tgazId, locationNote] of nationalData.places) {
    const sovereign = cells[referenceCell].sovereign;
    const point = project(coordinate);
    const matchingCell = Object.keys(geometry).find(cell =>
      cells[cell].sovereign === sovereign && MapModel.contains(point, geometry[cell].rings));
    const cell = matchingCell ?? referenceCell;
    sites[id] = {name, kind: 'settlement', cell, sovereign, controller: sovereign,
      point: matchingCell ? point : geometry[cell].point, coordinate,
      evidence: {kind: 'historical', confidence, note, sources: references}};
    locationReferences[id] = {coordinate, tgazId, kind: 'retrospective', confidence: 'medium',
      note: locationNote, sources: [...references, 'tgaz-2018']};
  }
  for (const [id, [coordinate, tgazId, note]] of Object.entries(nationalData.comparisons)) {
    locationReferences[id] = {coordinate, tgazId, kind: 'retrospective', confidence: 'medium', note,
      sources: [...sites[id].evidence.sources, 'tgaz-2018']};
  }

  const siteLocations = Object.fromEntries(Object.entries(locationReferences).map(([id, reference]) => {
    const coordinate = reference.coordinate ?? sites[id].coordinate;
    const point = project(coordinate);
    const matchingCells = Object.keys(geometry).filter(cell => MapModel.contains(point, geometry[cell].rings));
    if (!matchingCells.length || !reference.sources.every(source => Object.hasOwn(sources, source))) {
      throw new Error('战国城邑定位或来源有误 · ' + id);
    }
    return [id, {...reference, coordinate, point, matchingCells}];
  }));

  const administration = jurisdictionRecords.map(({placement, ...row}) => {
    const reference = placement ?? siteLocations[row.seat];
    if (!reference) return {establishmentConfidence: 'high', ...row, extent: null, placement: null};
    const point = reference.point ?? project(reference.coordinate);
    const matchingCells = reference.matchingCells ?? Object.keys(geometry)
      .filter(cell => MapModel.contains(point, geometry[cell].rings));
    return {establishmentConfidence: 'high', ...row, extent: null, placement: {...reference, point, matchingCells}};
  });

  const previousMapVersion = 'warring-361-prototype.4';
  const version = 'warring-361-prototype.5';
  const legacyVersions = new Set(['warring-361-prototype.1', 'warring-361-prototype.2', 'warring-361-prototype.3']);
  function migrate(save) {
    const needsEarlierMigration = legacyVersions.has(save.atlasVersion);
    if ((!needsEarlierMigration && save.atlasVersion !== previousMapVersion) ||
        !MapModel.valid({...model, geometry: legacyGeometry, version: save.atlasVersion}, save)) return null;
    const migrated = structuredClone(save);
    if (needsEarlierMigration) {
      const {point, coordinate, evidence} = sites.zheng;
      if (save.atlasVersion === 'warring-361-prototype.1' && migrated.sites.zheng) {
        Object.assign(migrated.sites.zheng, {point, coordinate, evidence});
      }
      if (migrated.sites.shaoliang) migrated.sites.shaoliang.evidence = structuredClone(sites.shaoliang.evidence);
      for (const [id, site] of Object.entries(sites)) {
        const current = migrated.cells[site.cell];
        const original = cells[site.cell];
        if (!migrated.sites[id] && current.sovereign === original.sovereign && current.controller === original.controller) {
          migrated.sites[id] = structuredClone(site);
        }
      }
    }
    for (const site of Object.values(migrated.sites)) {
      const cell = geometry[site.cell];
      if (!MapModel.contains(site.point, cell.rings)) {
        site.point = [...cell.point];
      }
    }
    migrated.atlasVersion = version;
    return migrated;
  }

  const opening = {countries, cells, regions, sites};
  const model = MapModel.compile({scenarioId: MapModel.scenarioId, version, migrate,
    viewBox: prototype.viewBox, water: prototype.water, sources, geometry, opening, administration,
    frontierNotes, siteLocations, paleogeography,
    yearBce: 361, reign: '秦孝公元年', player: '秦孝公嬴渠梁', playerCountry: 'qin'});
  for (const cell of prototype.cells) {
    const actual = [...model.topology.neighbors[cell.id]].sort();
    if (actual.join(',') !== [...cell.neighbors].sort().join(',')) {
      throw new Error('战国原型邻接关系不一致 · ' + cell.id);
    }
  }
  const hasSources = refs => refs.length > 0 && refs.every(ref => Object.hasOwn(sources, ref));
  model.administrationById = Object.fromEntries(administration.map(row => {
    const {id, country, seat, placement, referenceCell, sources: references} = row;
    if (!Object.hasOwn(countries, country) || !hasSources(references)
        || seat !== null && sites[seat]?.sovereign !== country
        || referenceCell && !Object.hasOwn(geometry, referenceCell)
        || placement && (!model.insideMap(placement.point) || !hasSources(placement.sources))) {
      throw new Error('战国治所资料有误 · ' + id);
    }
    return [id, row];
  }));
  if (Object.keys(model.administrationById).length !== administration.length) throw new Error('战国建制标识重复');
  const frontierSketches = Object.fromEntries(frontierData.features.map(feature => {
    const {id, countries: parties, sources: refs, sourceYearBce, openingYearBce, line, corridor, radiusKm} = feature;
    const candidate = openingYearBce === model.yearBce;
    if (sourceYearBce >= model.yearBce || parties.length !== 2 || parties[0] === parties[1]
        || !parties.every(party => Object.hasOwn(countries, party)) || !hasSources(refs)
        || line.length < 2 || !line.every(model.insideMap)
        || (candidate ? !Number.isFinite(radiusKm) || radiusKm <= 0
          || !Array.isArray(corridor) || corridor.length < 4 || !corridor.every(model.insideMap)
          || !line.every(point => MapModel.contains(point, [corridor]))
          : openingYearBce !== null || corridor !== null || radiusKm !== null)) {
      throw new Error('战国接界范围资料有误 · ' + id);
    }
    return [id, {...feature, confidence: candidate ? 'low' : null}];
  }));
  if (Object.keys(frontierSketches).length !== frontierData.features.length) throw new Error('战国接界范围标识重复');
  model.frontierSketches = frontierSketches;
  model.gameplayFrontiers = Object.fromEntries(frontierData.gameplayEdges.map(({frontier, edge, route, cells: members}) => {
    const feature = frontierSketches[frontier];
    const points = [edge[0], ...route, edge[1]];
    const followsSharedEdge = points.slice(1).every((point, index) => {
      const key = [String(points[index]), String(point)].sort().join('|');
      const neighbors = model.topology.edges.get(key);
      return neighbors?.length === 2 && neighbors.every(({id}) => members.includes(id));
    });
    if (!feature?.corridor || !followsSharedEdge || !members.every(id => feature.countries.includes(cells[id].sovereign))) {
      throw new Error('战国游戏边线复原有误 · ' + frontier);
    }
    return [frontier, {members, route}];
  }));
  const countryProfiles = Object.fromEntries(Object.entries(nationalData.countries).map(([id, [core, note, refs]]) => {
    if (!Object.hasOwn(countries, id) || !hasSources(refs)) throw new Error('战国势力史源有误 · ' + id);
    return [id, {core, note, sources: refs}];
  }));
  function indexDivisions(model, rows, profiles = countryProfiles) {
    const {cells} = model.opening;
    const divisionByCell = {};
    const divisions = {};
    for (const [id, name, members, confidence, note, refs] of rows) {
      const country = cells[members[0]]?.sovereign;
      if (!country || Object.hasOwn(divisions, id) || !refs.length || !refs.every(ref => Object.hasOwn(model.sources, ref))
          || !['low', 'medium'].includes(confidence)) throw new Error('战国地域数据有误 · ' + id);
      const area = new Set(members);
      const remaining = new Set(area);
      const queue = [members[0]];
      for (const member of queue) {
        if (!remaining.delete(member)) continue;
        queue.push(...[...model.topology.neighbors[member]].filter(neighbor => remaining.has(neighbor)));
      }
      if (remaining.size || members.length !== area.size) throw new Error('战国地域分区不连通 · ' + id);
      for (const member of area) {
        if (divisionByCell[member] || cells[member]?.sovereign !== country) {
          throw new Error('战国地域归属或覆盖有误 · ' + member);
        }
        divisionByCell[member] = id;
      }
      divisions[id] = {id, name, members, country, confidence, boundaryConfidence: 'low', note, sources: refs,
        edges: MapModel.cellBoundary(model, member => area.has(member))};
    }
    if (nationalData.yearBce !== model.yearBce || Object.keys(profiles).length !== Object.keys(model.opening.countries).length
        || Object.keys(divisionByCell).length !== Object.keys(cells).length) throw new Error('战国全国地域资料覆盖不全');
    const districtEdges = {medium: [], low: []};
    for (const [key, [a, b]] of model.topology.edges) {
      if (!b || cells[a.id].sovereign !== cells[b.id].sovereign) continue;
      const left = divisions[divisionByCell[a.id]];
      const right = divisions[divisionByCell[b.id]];
      if (left === right) continue;
      const confidence = left.confidence === 'medium' && right.confidence === 'medium' ? 'medium' : 'low';
      districtEdges[confidence].push(key);
    }
    return {countryProfiles: profiles, divisions, divisionByCell, districtEdges};
  }
  model.indexDivisions = indexDivisions;
  model.national = indexDivisions(model, nationalData.divisions);
  return model;
})();

if (typeof module !== 'undefined') module.exports = Warring361Base;
