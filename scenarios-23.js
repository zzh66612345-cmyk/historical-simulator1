'use strict';

const TangScenarios23 = (() => {
  const H = typeof module !== 'undefined' ? require('./historical-626.js') : TangHistory;
  const dataVersion626 = 'tang-sources-2026-12-03.8';
  const dataVersion639 = 'tang-sources-2026-12-04.30';
  const readableLateVersions = new Set(['tang-sources-2026-12-03.9', 'tang-sources-2026-12-03.10',
    'tang-sources-2026-12-04.11', 'tang-sources-2026-12-04.12', 'tang-sources-2026-12-04.13', 'tang-sources-2026-12-04.14',
    'tang-sources-2026-12-04.15', 'tang-sources-2026-12-04.16', 'tang-sources-2026-12-04.17',
    'tang-sources-2026-12-04.18', 'tang-sources-2026-12-04.19', 'tang-sources-2026-12-04.20',
    'tang-sources-2026-12-04.21', 'tang-sources-2026-12-04.22', 'tang-sources-2026-12-04.23',
    'tang-sources-2026-12-04.24', 'tang-sources-2026-12-04.25', 'tang-sources-2026-12-04.26',
    'tang-sources-2026-12-04.27', 'tang-sources-2026-12-04.28', 'tang-sources-2026-12-04.29', dataVersion639]);
  const readableVersions = new Set([
    'tang-sources-2026-12-02.1', 'tang-sources-2026-12-02.2', 'tang-sources-2026-12-02.3',
    'tang-sources-2026-12-03.4', 'tang-sources-2026-12-03.5', 'tang-sources-2026-12-03.6',
    'tang-sources-2026-12-03.7', dataVersion626
  ]);
  const sources = {
    tgaz639: ['哈佛地理分析中心 TGAZ 地名库，2018 年备份', 'https://doi.org/10.7910/DVN/H3OB28'],
    guangzhou: ['《旧唐书》卷四十一·广州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#廣州'],
    shaozhou: ['《旧唐书》卷四十一·韶州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#韶州'],
    xunzhou: ['《旧唐书》卷四十一·循州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#循州'],
    gangzhou: ['《旧唐书》卷四十一·冈州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#岡州'],
    duanzhou: ['《旧唐书》卷四十一·端州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#端州'],
    kangzhou: ['《旧唐书》卷四十一·康州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#康州'],
    wuzhou: ['《旧唐书》卷四十一·梧州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#梧州'],
    rongzhou: ['《旧唐书》卷四十一·容州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#容州'],
    lianzhou: ['《旧唐书》卷四十一·廉州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#廉州'],
    leizhou: ['《旧唐书》卷四十一·雷州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#雷州'],
    jiaozhou: ['《旧唐书》卷四十一·交州都督府沿革', 'https://zh.wikisource.org/wiki/舊唐書/卷41#安南都督府'],
    aizhou: ['《旧唐书》卷四十一·爱州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#愛州'],
    huanzhou: ['《旧唐书》卷四十一·驩州与演州沿革', 'https://zh.wikisource.org/wiki/舊唐書/卷41#驩州'],
    fengzhouSouth: ['《旧唐书》卷四十一·峰州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#峰州'],
    linzhouSouth: ['《旧唐书》卷四十一·寄治林州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#林州'],
    jingzhouSouth: ['《旧唐书》卷四十一·寄治景州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#景州'],
    jiaozhouSite: ['TGAZ · 交州参考点', 'https://tgaz.fudan.edu.cn/tgaz/placename/hvd_110726'],
    aizhouSite: ['TGAZ · 爱州参考点', 'https://tgaz.fudan.edu.cn/tgaz/placename/hvd_111082'],
    huanzhouSite: ['TGAZ · 驩州参考点', 'https://tgaz.fudan.edu.cn/tgaz/placename/hvd_111084'],
    yanzhouSouthSite: ['TGAZ · 演州参考点', 'https://tgaz.fudan.edu.cn/tgaz/placename/hvd_111085'],
    fengzhouSouthSite: ['TGAZ · 峰州参考点', 'https://tgaz.fudan.edu.cn/tgaz/placename/hvd_111086'],
    linyi: ['《旧唐书》卷一九七·林邑国', 'https://zh.wikisource.org/wiki/舊唐書/卷197#林邑國'],
    yizhouGuan: ['《旧唐书》卷三十八，华原、宜君等县', 'https://zh.wikisource.org/wiki/舊唐書/卷38#華原'],
    henanRegister: ['《旧唐书》卷三十八·河南道沿革', 'https://zh.wikisource.org/wiki/舊唐書/卷38#河南道'],
    hebeiRegister: ['《旧唐书》卷三十九·河北道沿革', 'https://zh.wikisource.org/wiki/舊唐書/卷39#河北道'],
    hebeiRevised: ['《新唐书》卷三十九·河北道沿革', 'https://zh.wikisource.org/wiki/新唐書/卷039#河北道'],
    hedongRegister: ['《旧唐书》卷三十九·河东道沿革', 'https://zh.wikisource.org/wiki/舊唐書/卷39#河東道'],
    hedongRevised: ['《新唐书》卷三十九·河东道沿革', 'https://zh.wikisource.org/wiki/新唐書/卷039#河東道'],
    zhengzhouRegister: ['《新唐书》卷三十八·郑州', 'https://zh.wikisource.org/wiki/新唐書/卷038#鄭州'],
    tangzhouRegister: ['《旧唐书》卷三十九·唐州', 'https://zh.wikisource.org/wiki/舊唐書/卷39#唐州'],
    daizhou: ['《旧唐书》卷三十九·代州', 'https://zh.wikisource.org/wiki/舊唐書/卷39#代州'],
    baekjeMireuksa: ['韩国国史编纂委员会·益山弥勒寺址西塔舍利奉安记', 'https://db.history.go.kr/ancient/level.do?levelId=gskh_002_0070_0060_0010'],
    unescoBaekje: ['联合国教科文组织·百济历史遗迹坐标', 'https://whc.unesco.org/en/list/1477/maps/'],
    ctesiphon: ['Encyclopædia Iranica, Ctesiphon', 'https://www.iranicaonline.org/articles/ctesiphon/'],
    ctesiphonLocation: ['Pleiades · 泰西封古城与遗址', 'https://pleiades.stoa.org/places/893976'],
    naraKibi: ['奈良县·吉备池废寺史迹', 'https://www.pref.nara.lg.jp/ikasu-nara/bunkashigen/main10626.html'],
    kibiCoordinate: ['日本国立信息学研究所 Geoshape · 吉备池废寺', 'https://geoshape.ex.nii.ac.jp/nrct-poi/resource/30/300000184000.html'],
    mySon: ['联合国教科文组织·美山圣地', 'https://whc.unesco.org/en/list/949/'],
    mySonLocation: ['联合国教科文组织·美山遗址坐标', 'https://whc.unesco.org/en/list/0949/maps'],
    medina: ['埃及旅游与文物部·正统哈里发时期', 'https://egymonuments.gov.eg/historical-periods/rashidun-caliphs-dynasty/'],
    medinaLocation: ['英国永久地名委员会·沙特阿拉伯地名资料', 'https://assets.publishing.service.gov.uk/media/6634ea881c82a7597d4f313e/Saudi_Arabia_Toponymic_Factfile.pdf#page=9'],
    tangImperialFamily: ['《旧唐书》卷七十六·太宗诸子', 'https://zh.wikisource.org/wiki/舊唐書/卷76'],
    tangJinPrince: ['《旧唐书》卷四·高宗本纪', 'https://zh.wikisource.org/wiki/舊唐書/卷4'],
    tangEmpress: ['《旧唐书》卷五十一·文德皇后', 'https://zh.wikisource.org/wiki/舊唐書/卷51'],
    tangWeiConsort: ['《唐太宗贵妃纪国太妃韦氏墓志铭》墓志考证', 'https://www.bhlib.cn/d/file/2021-02-23/370195ee8c4c2c69dbed3fe4c1529b07.pdf#page=2'],
    shanLiang: ['《旧唐书》卷三十九·梁州', 'https://zh.wikisource.org/wiki/舊唐書/卷39#梁州'],
    shanFeng: ['《旧唐书》卷三十九·鳳州', 'https://zh.wikisource.org/wiki/舊唐書/卷39#鳳州'],
    shanXing: ['《旧唐书》卷三十九·興州', 'https://zh.wikisource.org/wiki/舊唐書/卷39#興州'],
    shanLi: ['《旧唐书》卷三十九·利州', 'https://zh.wikisource.org/wiki/舊唐書/卷39#利州'],
    shanTong: ['《旧唐书》卷三十九·通州', 'https://zh.wikisource.org/wiki/舊唐書/卷39#通州'],
    shanYang: ['《旧唐书》卷三十九·洋州', 'https://zh.wikisource.org/wiki/舊唐書/卷39#洋州'],
    shanHe: ['《旧唐书》卷三十九·合州', 'https://zh.wikisource.org/wiki/舊唐書/卷39#合州'],
    shanJi: ['《旧唐书》卷三十九·集州', 'https://zh.wikisource.org/wiki/舊唐書/卷39#集州'],
    shanBa: ['《旧唐书》卷三十九·巴州', 'https://zh.wikisource.org/wiki/舊唐書/卷39#巴州'],
    shanPeng: ['《旧唐书》卷三十九·蓬州', 'https://zh.wikisource.org/wiki/舊唐書/卷39#蓬州'],
    shanBi: ['《旧唐书》卷三十九·壁州', 'https://zh.wikisource.org/wiki/舊唐書/卷39#壁州'],
    shanJin: ['《旧唐书》卷三十九·金州', 'https://zh.wikisource.org/wiki/舊唐書/卷39#金州'],
    shanKai: ['《旧唐书》卷三十九·開州', 'https://zh.wikisource.org/wiki/舊唐書/卷39#開州'],
    shanQu: ['《旧唐书》卷三十九·渠州', 'https://zh.wikisource.org/wiki/舊唐書/卷39#渠州'],
    shanYu: ['《旧唐书》卷三十九·渝州', 'https://zh.wikisource.org/wiki/舊唐書/卷39#渝州'],
    shanJun: ['《旧唐书》卷三十九·均州', 'https://zh.wikisource.org/wiki/舊唐書/卷39#均州'],
    shanFang: ['《旧唐书》卷三十九·房州', 'https://zh.wikisource.org/wiki/舊唐書/卷39#房州'],
    shanXiang: ['《旧唐书》卷三十九·襄州', 'https://zh.wikisource.org/wiki/舊唐書/卷39#襄州'],
    shanJing: ['《旧唐书》卷三十九·荊州', 'https://zh.wikisource.org/wiki/舊唐書/卷39#荊州'],
    shanXia: ['《旧唐书》卷三十九·硖州', 'https://zh.wikisource.org/wiki/舊唐書/卷39#硤州'],
    shanKui: ['《旧唐书》卷三十九·夔州', 'https://zh.wikisource.org/wiki/舊唐書/卷39#夔州'],
    jiangLang: ['《旧唐书》卷四十·朗州', 'https://zh.wikisource.org/wiki/舊唐書/卷40#朗州'],
    jiangYue: ['《旧唐书》卷四十·岳州', 'https://zh.wikisource.org/wiki/舊唐書/卷40#岳州'],
    jiangE: ['《旧唐书》卷四十·鄂州', 'https://zh.wikisource.org/wiki/舊唐書/卷40#鄂州'],
    jiangLi: ['《旧唐书》卷四十·澧州', 'https://zh.wikisource.org/wiki/舊唐書/卷40#澧州'],
    jianYi: ['《旧唐书》卷四十一·成都府', 'https://zh.wikisource.org/wiki/舊唐書/卷41#成都府'],
    jianMei: ['《旧唐书》卷四十一·眉州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#眉州'],
    jianMian: ['《旧唐书》卷四十一·綿州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#綿州'],
    jianShi: ['《旧唐书》卷四十一·劍州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#劍州'],
    jianZi: ['《旧唐书》卷四十一·梓州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#梓州'],
    jianLong: ['《旧唐书》卷四十一·閬州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#閬州'],
    jianGuo: ['《旧唐书》卷四十一·果州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#果州'],
    jianSui: ['《旧唐书》卷四十一·遂州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#遂州'],
    jianPu: ['《旧唐书》卷四十一·普州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#普州'],
    jianLing: ['《旧唐书》卷四十一·陵州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#陵州'],
    jianZiyang: ['《旧唐书》卷四十一·資州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#資州'],
    jianRong: ['《旧唐书》卷四十一·榮州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#榮州'],
    jianYangan: ['《旧唐书》卷四十一·簡州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#簡州'],
    jianJia: ['《旧唐书》卷四十一·嘉州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#嘉州'],
    jianQiong: ['《旧唐书》卷四十一·邛州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#邛州'],
    jianYa: ['《旧唐书》卷四十一·雅州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#雅州'],
    jianLu: ['《旧唐书》卷四十一·瀘州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#瀘州'],
    jianRongBodao: ['《旧唐书》卷四十一·戎州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#戎州'],
    jianMao: ['《旧唐书》卷四十一·茂州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#茂州'],
    jianXi: ['《旧唐书》卷四十一·巂州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#巂州'],
    longSong: ['《旧唐书》卷四十一·松州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#松州'],
    longWen: ['《旧唐书》卷四十一·文州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#文州'],
    longFu: ['《旧唐书》卷四十一·扶州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#扶州'],
    longLong: ['《旧唐书》卷四十一·龍州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#龍州'],
    jianWing: ['《旧唐书》卷四十一·翼州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#翼州'],
    jianWei: ['《旧唐书》卷四十一·維州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#維州'],
    jianTu: ['《旧唐书》卷四十一·塗州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#塗州'],
    jianYan: ['《旧唐书》卷四十一·炎州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#炎州'],
    jianChe: ['《旧唐书》卷四十一·徹州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#徹州'],
    jianXiang: ['《旧唐书》卷四十一·向州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#向州'],
    jianRan: ['《旧唐书》卷四十一·冉州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#冉州'],
    jianQiongLocal: ['《旧唐书》卷四十一·穹州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#穹州'],
    jianZuo: ['《旧唐书》卷四十一·笮州', 'https://zh.wikisource.org/wiki/舊唐書/卷41#笮州'],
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
    jiangCoast: ['《旧唐书》卷四十，台、婺、衢、睦、处州条', 'https://zh.wikisource.org/wiki/舊唐書/卷40#台州'],
    jiangGan: ['《旧唐书》卷四十，饶、虔、抚、吉、江、袁州条', 'https://zh.wikisource.org/wiki/舊唐書/卷40#饒州'],
    jiangXiang: ['《旧唐书》卷四十，潭、衡、永、道、郴、邵、连州条', 'https://zh.wikisource.org/wiki/舊唐書/卷40#潭州'],
    jiangRegisterNew: ['《新唐书》卷四十一，江南道州县沿革', 'https://zh.wikisource.org/wiki/新唐書/卷041#江南道'],
    huaiWest: ['《旧唐书》卷四十，光、蕲、申、黄、安州及鄂州条', 'https://zh.wikisource.org/wiki/舊唐書/卷40#光州'],
    qianRegister: ['《旧唐书》卷四十，黔、辰、施、巫、夷、播、思、费、南州及羁縻州条', 'https://zh.wikisource.org/wiki/舊唐書/卷40#黔中道'],
    qianCommand: ['严耕望《括地志序略都督府管州考略》，黔州都督府条', 'https://www11.ihp.sinica.edu.tw/storage/w2_file/4069rLMkBJw.pdf#page=14'],
    minRegister: ['《旧唐书》卷四十，福、泉、建州条，参福州市志', 'https://zh.wikisource.org/wiki/舊唐書/卷40#福州'],
    guanRegister: ['《旧唐书》卷三十八，关内道州县沿革', 'https://zh.wikisource.org/wiki/舊唐書/卷38#關內道'],
    guanRegisterNew: ['《新唐书》卷三十七，关内道州县沿革', 'https://zh.wikisource.org/wiki/新唐書/卷037#關內道'],
    fuCommand: ['《元和郡县图志》卷三，鄜州都督府置罢', 'https://zh.wikisource.org/wiki/元和郡縣圖志/卷03#鄜州'],
    kuodi: ['《括地志》序略，贞观州府名录', 'https://www.shidianguji.com/zh/book/NLG312001056815/chapter/1l3242cg46nfm'],
    longRegister: ['《新唐书》卷四十，陇右道成、渭、洮、岷、叠、宕州及早期县名', 'https://zh.wikisource.org/wiki/新唐書/卷040#隴右道'],
    shanWest: ['《旧唐书》卷三十九，山南道凤、兴、通、集、蓬、壁、商、归、万、忠州条', 'https://zh.wikisource.org/wiki/舊唐書/卷39#山南道'],
    shanWestNew: ['《新唐书》卷四十，涪州及早期沿革', 'https://zh.wikisource.org/wiki/新唐書/卷040#涪州'],
    lingRegister: ['《旧唐书》卷四十一，岭南道桂管与相关州县', 'https://zh.wikisource.org/wiki/舊唐書/卷41#嶺南道'],
    lingRegisterNew: ['《新唐书》卷四十三上，岭南道及州县沿革', 'https://zh.wikisource.org/wiki/新唐書/卷043上#嶺南道'],
    centralRegister: ['《新唐书》卷三十八，陕、虢、滑、豫、郓、济州条', 'https://zh.wikisource.org/wiki/新唐書/卷038#河南道'],
    northwestHenan: ['《旧唐书》卷三十九，怀州、镇州及早期恒州州县条', 'https://zh.wikisource.org/wiki/舊唐書/卷39#河北道'],
    lingBorder: ['《新唐书》卷四十三上，瀼、笼、环、古州及辖县条', 'https://zh.wikisource.org/wiki/新唐書/卷043上#瀼州'],
    localRegister639: ['《新唐书》卷四十三下，陇右、关内与河北羁縻建制', 'https://zh.wikisource.org/wiki/新唐書/卷043下'],
    rongCommunities: ['《旧唐书》卷四十一戎州条与《新唐书》卷四十三下羁縻州表', 'https://zh.wikisource.org/wiki/舊唐書/卷41#戎州'],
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
        ['0630', '林邑范头黎遣使', '林邑王范头黎遣使入唐。此条记有使节往来，范氏在贞观十三年的继位时点待考。', 'linyi'],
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
        ['0635', '唐高祖李渊去世', '家族档案记录其生平，太上皇称号作为过去的身份。', 'reign'],
        ['0635', '唐军征吐谷浑', '战后保留吐谷浑自身王统，朝贡及册命关系不等于唐州县。', 'reign'],
        ['0635', '白下县改名江宁县', '县仍属润州。开局名录采用贞观九年改名后的记法。', 'runzhou'],
        ['0635', '鸣沙归灵州', '采用《旧唐书》鸣沙县条贞观九年废环州的记载。灵州州总条另有年次。', 'lingzhou'],
        ['0635', '寄治林州设置', '唐在驩州南界设置寄治林州，林邑国王廷继续存在。', 'linzhouSouth'],
        ['0636', '扬州都督府调整督州范围', '府衔改为都督府，调整七州督领关系。', 'yangzhou'],
        ['0636', '长孙皇后去世', '文德皇后长孙氏卒于贞观十年。', 'tangEmpress'],
        ['0637', '泰西封陷落', '欧麦尔在位时，哈里发国军队攻克萨珊都城。伊嗣俟三世东撤，萨珊王朝仍然延续。', 'ctesiphon'],
        ['0639', '结社率之变与思摩册命', '思摩受立为可汗，受立与部众渡河的时间应分别处理。', 'reign'],
        ['0639', '益山弥勒寺西塔舍利奉安', '西塔所出铭文纪年，记录百济武王时期的王室营建。', 'baekjeMireuksa'],
        ['0639', '倭国兴建百济大寺', '舒明十一年见百济宫与大寺营建。奈良县吉备池废寺被认为可能是百济大寺遗址。', 'naraKibi'],
        ['0639', '海南琼州并入崖州', '史载贞观十三年废琼州，其县属崖州。具体月日待考。', 'hainan'],
        ['0639', '柘州撤销', '开光县转属银州。具体月日待考。', 'yinzhou'],
        ['0639', '演州相景并入扶演', '演州仍存，相景县省入扶演。采用《旧唐书》怀驩县条的贞观十三年记法。', 'huanzhou'],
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

  function versionFor(id) {
    return id === 'tang-639' ? dataVersion639 : dataVersion626;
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
    26: {ruler: '范氏王廷（交替年待考）', source: 'linyi', confidence: '范头黎、范镇龙之间的继位年月待考'},
    27: {ruler: '地方王廷（继位年代待考）', confidence: '待考'}
  };
  const offices639 = {
    房玄龄: '尚书左仆射', 长孙无忌: '司空', 魏征: '特进', 李靖: '卫国公', 李世勣: '并州都督府长史',
    侯君集: '吏部尚书 · 交河道行军大总管', 李承乾: '皇太子', 李泰: '魏王', 李恪: '吴王'
  };
  const family639 = Object.freeze({
    李渊: {relationship: '父 · 唐高祖', source: 'reign'},
    李世民: {relationship: '唐太宗', source: 'reign'},
    李承乾: {relationship: '长子', source: 'tangImperialFamily'},
    李泰: {relationship: '第四子', source: 'tangImperialFamily'},
    李恪: {relationship: '第三子', source: 'tangImperialFamily'},
    李治: {relationship: '第九子', source: 'tangJinPrince'},
    长孙氏: {relationship: '妻 · 文德皇后', source: 'tangEmpress', consort: true},
    韦珪: {relationship: '妃嫔 · 纪国太妃为后来称号', source: 'tangWeiConsort', consort: true}
  });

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
    return {scenario: {id, dataVersion: versionFor(id)}, date: scenario.date, ruler: scenario.ruler, difficulty,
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
    for (const [name, born, refDeath, job] of [['李治', 628, 683, '晋王'], ['韦珪', 597, 665, '贵妃']]) {
      if (state.people.some(person => person.name === name)) continue;
      state.people.push({name, born, refDeath, job, group: '皇室', alive: true, health: 95, ill: false, ability: 60, loyalty: 80});
    }
    for (const person of state.people) {
      if (person.refDeath > 0 && person.refDeath <= scenario.year) {
        person.alive = false;
        person.job = '已故';
        continue;
      }
      if (Object.hasOwn(offices639, person.name)) {
        person.job = offices639[person.name];
        if (person.office21) delete person.office21.ranked;
      }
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
      (readableVersions.has(data.dataVersion) || data.id === 'tang-639' && readableLateVersions.has(data.dataVersion)) &&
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
    ['dai-bing', '代州', '州', 112.94904, 39.06039, 'daizhou', '大唐', null, 639],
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

  const foreignSeats639 = [
    {key: 'mireuksa', name: '益山弥勒寺', level: '王室营建遗址', lon: 127.0308, lat: 36.0117,
      source: 'baekjeMireuksa', locationSource: 'unescoBaekje', polity: '百济',
      note: '西塔铭文纪年为639年。百济国都仍为泗沘，益山记录为王室营建地点。'},
    {key: 'ctesiphon', name: '泰西封', level: '萨珊故都', lon: 44.581, lat: 33.094,
      source: 'ctesiphon', locationSource: 'ctesiphonLocation', polity: '阿拉伯哈里发国',
      note: '637年陷落。坐标参考萨勒曼帕克的拱门遗址。萨珊残余政权保留在本剧本中，639年驻跸确地待考。'},
    {key: 'medina', name: '麦地那', level: '国都', lon: 39.61083, lat: 24.46833,
      source: 'medina', locationSource: 'medinaLocation', polity: '阿拉伯哈里发国', confidence: '国都约定位',
      note: '欧麦尔在位时的哈里发政权治所。以今先知清真寺位置标注古城附近。'},
    {key: 'my-son', name: '美山圣地', level: '王室宗教遗址', lon: 108.10917, lat: 15.77384,
      source: 'mySon', locationSource: 'mySonLocation', polity: '林邑',
      note: '位于今越南广南。占婆王室圣地的考古范围跨越多个世纪。639年的王廷常驻地和当时各寺塔范围待考。'},
    {key: 'kibi-ike', name: '吉备池废寺', level: '百济大寺推定址', lon: 135.834024, lat: 34.504562,
      source: 'naraKibi', locationSource: 'kibiCoordinate', polity: '倭国', confidence: '遗址存在 · 古名推定',
      note: '舒明十一年记有倭国百济大寺的营建。吉备池废寺是推定寺址，百济宫和舒明当年实际驻跸地点另考。'}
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
  // The late snapshot is cataloged independently. Grouped counties inherit their
  // prefecture's source and circuit; locality-specific notes override the group note.
  const prefectures639 = [
    ['jiang-hedong', '绛州', 'hedongRevised', '正平', [
      ['zhengping', '正平'], ['taiping', '太平'], ['quwo', '曲沃'], ['wenxi', '闻喜'], ['jishan', '稷山'],
      ['yicheng', '翼城'], ['jiang', '绛'], ['yuan', '垣']
    ], '北浍州早已废，小乡并翼城。垣由邵州转入，具体年次在新旧志间有异。', '河东道'],
    ['jin-pingyang', '晋州', 'hedongRegister', '临汾', [
      ['linfen', '临汾'], ['xiangling', '襄陵'], ['yueyang', '岳阳'], ['jishi', '冀氏'], ['hongtong', '洪洞'],
      ['shenshan', '神山'], ['xihe', '西河']
    ], '贞观十二年移至平阳古城；西河县仍存，霍邑等吕州县尚未转入。', '河东道'],
    ['xi-hedong', '隰州', 'hedongRegister', '隰川', [
      ['xichuan', '隰川'], ['wenquan', '温泉'], ['daning', '大宁'], ['shilou', '石楼'], ['pu', '蒲'], ['yonghe', '永和']
    ], '贞观初省诸州后接收蒲、永和等；隰州都督府已废。', '河东道'],
    ['fen-bing', '汾州', 'hedongRegister', '隰城', [['xicheng', '隰城'], ['jiexiu', '介休'], ['xiaoyi', '孝义'], ['pingyao', '平遥']],
      '贞观元年复领介休、平遥，文水还并州。灵石在十七年方来属；隰城和隰州的隰川分列。', '河东道'],
    ['luu-hedong', '吕州', 'hedongRegister', '霍邑', [['huoyi', '霍邑'], ['zhaocheng', '赵城'], ['fenxi', '汾西'], ['lingshi', '灵石']],
      '治霍邑。贞观十七年方废，三县归晋州，灵石归汾州。', '河东道'],
    ['ci-hedong', '慈州', 'hedongRevised', '吉昌', [
      ['jichang', '吉昌'], ['wencheng', '文城'], ['changning', '昌宁'], ['luxiang', '吕香'], ['wucheng', '仵城']
    ], '南汾州改慈州，旧志系武德八年，新志系贞观八年。两说下 639 年均已改名。', '河东道'],
    ['lu-hedong', '潞州', 'hedongRegister', '上党', [
      ['shangdang', '上党'], ['zhangzi', '长子'], ['tunliu', '屯留'], ['lucheng', '潞城'], ['huguan', '壶关']
    ], '贞观十年衔为都督府。韩州属县至十七年才入潞州。', '河东道'],
    ['han-hedong', '韩州', 'hedongRegister', '襄垣', [
      ['xiangyuan', '襄垣'], ['licheng', '黎城'], ['she', '涉'], ['tongdi', '铜鞮'], ['xiang', '乡']
    ], '治襄垣。州条倒叙用武乡，按县条取当时乡县名；武字属后加。', '河东道'],
    ['ze-hedong', '泽州', 'hedongRegister', '晋城', [
      ['jincheng', '晋城'], ['duanshi', '端氏'], ['lingchuan', '陵川'], ['huoze', '濩泽'], ['qinshui', '沁水'], ['gaoping', '高平']
    ], '贞观元年已移治晋城，盖州诸县来属。濩泽至天宝方改阳城。', '河东道'],
    ['qin-hedong', '沁州', 'hedongRegister', '沁源', [['qinyuan', '沁源'], ['hechuan', '和川'], ['mianshang', '绵上']],
      '铜鞮已转韩州，故录沁源、和川、绵上三县。', '河东道'],
    ['ji-hedong', '箕州', 'hedongRegister', '辽山', [
      ['liaoshan', '辽山'], ['yushe', '榆社'], ['heshun', '和顺'], ['pingcheng', '平城']
    ], '武德八年改辽州为箕州，先天方改仪州。与辽西同名州分列。', '河东道'],
    ['yu-hedong', '蔚州', 'hedongRegister', null, [['lingqiu', '灵丘'], ['feihu', '飞狐']],
      '采用旧领两县的口径。贞观五年迁出寄治区，州治当时所属的具体县待考。', '河东道'],
    ['xin-hedong', '忻州', 'hedongRegister', '秀容', [['xiurong', '秀容'], ['dingxiang', '定襄']],
      '秀容为治所。此定襄为忻州县，与朔州北的同名城分录。', '河东道'],
    ['lan-hedong', '岚州', 'hedongRegister', '宜芳', [['yifang', '宜芳'], ['jingle', '静乐'], ['hehe', '合河']],
      '太和八年已省，合河为临津更名；后期岚谷县未设。', '河东道'],
    ['shi-hedong', '石州', 'hedongRegister', '离石', [
      ['lishi', '离石'], ['pingyi', '平夷'], ['dinghu', '定胡'], ['linquan', '临泉'], ['fangshan', '方山']
    ], '定胡在贞观七年已并孟门，石州都督府六年撤去。', '河东道'],
    ['shuo-hedong', '朔州', 'hedongRegister', '善阳', [['shanyang', '善阳']],
      '常宁武德四年省，后复置的马邑县尚未设立。贞观十四年移置于恒安的云州仍待分期考证。', '河东道'],
    ['xiang-hebei', '相州', 'hebeiRegister', '安阳', [
      ['anyang', '安阳'], ['ye', '邺'], ['linlu', '林虑'], ['linzhang', '临漳'], ['huanshui', '洹水'], ['yaocheng', '尧城'],
      ['tangyin', '汤阴'], ['fuyang', '滏阳'], ['chengan', '成安']
    ], '贞观元年磁州已废。滏阳据磁州条作县名，相州总条用淦阳。内黄、临河至十七年才来属。', '河北道'],
    ['wei-ji', '魏州', 'hebeiRegister', '贵乡', [
      ['guixiang', '贵乡'], ['changle', '昌乐'], ['yuancheng', '元城'], ['shen', '莘'], ['wuyang', '武阳'], ['linhuang', '临黄'],
      ['guancheng', '观城'], ['dunqiu', '顿丘'], ['fanshui', '繁水'], ['wei', '魏'], ['guanshi', '冠氏'], ['guantao', '馆陶']
    ], '贞观初废莘、毛、澶，保留各县直接辖属。漳阴已省，十七年元城、武阳、观城方省，十八年才省繁水。', '河北道'],
    ['bo-hebei', '博州', 'hebeiRegister', '聊城', [
      ['liaocheng', '聊城'], ['wushui', '武水'], ['tangyi', '堂邑'], ['qingping', '清平'], ['boping', '博平'], ['gaotang', '高唐']
    ], '早期九县中的莘亭、灵泉、茌平已省。武水、堂邑在贞观元年还属博州。', '河北道'],
    ['ming-hebei', '洺州', 'hebeiRegister', '永年', [
      ['yongnian', '永年'], ['mingshui', '洺水'], ['pingen', '平恩'], ['qingzhang', '清漳'], ['quzhou', '曲周'],
      ['jize', '鸡泽'], ['wuan', '武安'], ['linming', '临洺'], ['feixiang', '肥乡'], ['handan', '邯郸']
    ], '武德末武安、临洺、肥乡来属。邯郸于贞观元年随磁州省并来属。', '河北道'],
    ['xing-hebei', '邢州', 'hebeiRevised', '龙冈', [
      ['longgang', '龙冈'], ['bairen', '柏仁'], ['neiqiu', '内丘'], ['nanhe', '南和'], ['shahe', '沙河'],
      ['pingxiang', '平乡'], ['ren', '任'], ['julu', '钜鹿'], ['qingshan', '青山']
    ], '柏仁至天宝年间方改尧山。旧志邢州总条倒叙使用尧山。青山据新志龙冈条断代。', '河北道'],
    ['wei-jiujun', '卫州', 'hebeiRegister', '汲', [
      ['ji', '汲'], ['wei', '卫'], ['qingqi', '清淇'], ['gongcheng', '共城'], ['xinxiang', '新乡']
    ], '贞观元年州治迁汲，博望六年已省，清淇十七年方废。', '河北道'],
    ['li-liyang', '黎州', 'hebeiRevised', '黎阳', [['liyang', '黎阳'], ['linhe', '临河'], ['neihuang', '内黄'], ['chanshui', '澶水']],
      '本州治黎阳，贞观十七年方撤。营州体系同名羁縻黎州为另一建制。', '河北道'],
    ['bei-hebei', '贝州', 'hebeiRegister', '清河', [
      ['qinghe', '清河'], ['wucheng', '武城'], ['zhangnan', '漳南'], ['liting', '历亭'], ['qingyang', '清阳'],
      ['shu', '鄃'], ['zongcheng', '宗城'], ['jingcheng', '经城'], ['linqing', '临清']
    ], '武德八年还治清河。武德末省析置的夏津。天宝改鄃为夏津属后事。', '河北道'],
    ['zhao-hebei', '赵州', 'hebeiRegister', '平棘', [
      ['pingji', '平棘'], ['gaoyi', '高邑'], ['zanhuang', '赞皇'], ['yuanshi', '元氏'], ['yingtao', '廮陶'],
      ['luancheng', '栾城'], ['xiangcheng', '象城'], ['baixiang', '柏乡'], ['fangzi', '房子']
    ], '武德四年大陸更名象城。禋城与邢州钜鹿等异期改隶分别处理。', '河北道'],
    ['ji-xindu', '冀州', 'hebeiRegister', '信都', [
      ['xindu', '信都'], ['hengshui', '衡水'], ['wuyi', '武邑'], ['zaoqiang', '枣强'], ['nangong', '南宫'], ['tangyang', '堂阳']
    ], '贞观元年还治信都。下博和武强到十七年才由深州还属。', '河北道'],
    ['shen-hebei', '深州', 'hebeiRegister', '饶阳', [
      ['raoyang', '饶阳'], ['anping', '安平'], ['lucheng', '鹿城'], ['wuqiang', '武强'], ['xiabo', '下博']
    ], '贞观元年省芜蒌，鹿城、武强、下博来属。贞观十七年方撤。', '河北道'],
    ['ding-hebei', '定州', 'hebeiRegister', '安喜', [
      ['anxi', '安喜'], ['yifeng', '义丰'], ['beiping', '北平'], ['shenze', '深泽'], ['wuji', '毋极'],
      ['tangchang', '唐昌'], ['xinle', '新乐'], ['hengyang', '恒阳'], ['tang', '唐'], ['wangdu', '望都'], ['gucheng', '鼓城']
    ], '贞观初鼓城来属，五年罢都督府。唐昌至天宝方改陉邑。安平尚属深州。', '河北道'],
    ['yi-hebei', '易州', 'hebeiRegister', '易', [
      ['yi', '易'], ['laishui', '涞水'], ['yongle', '永乐'], ['suicheng', '遂城'], ['nai', '乃']
    ], '乃县早期亦有关联涞水的古称，北义州撤后归易州。永乐和乃分别在天宝、武周年间改名。', '河北道'],
    ['ying-hebei', '瀛州', 'hebeiRegister', '河间', [
      ['hejian', '河间'], ['leshou', '乐寿'], ['wenan', '文安'], ['shucheng', '束城'], ['renqiu', '任丘'],
      ['gaoyang', '高阳'], ['mao', '鄚'], ['pingshu', '平舒'], ['boye', '博野'], ['qingyuan', '清苑']
    ], '鄚县亦作靺。已经省武垣及丰利，景城已移沧州，景云二年方置鄚州。', '河北道'],
    ['cang-hebei', '沧州', 'hebeiRegister', '清池', [
      ['qingchi', '清池'], ['raoan', '饶安'], ['wudi', '无棣'], ['yangxin', '阳信'], ['leling', '乐陵'],
      ['jingcheng', '景城'], ['changlu', '长芦'], ['nanpi', '南皮'], ['lucheng', '鲁城'], ['yanshan', '盐山']
    ], '贞观初还治清池。无棣已在贞观八年复置，阳信仍在沧州。', '河北道'],
    ['de-hebei', '德州', 'hebeiRegister', '安德', [
      ['ande', '安德'], ['bo', '般'], ['pingyuan', '平原'], ['changhe', '长河'], ['jiangling', '将陵'],
      ['pingchang', '平昌'], ['dihe', '滴河'], ['yanci', '厌次']
    ], '滴河亦作滳河，与厌次在贞观十七年才归复置后的棣州。', '河北道'],
    ['guan-hebei', '观州', 'hebeiRegister', '弓高', [
      ['gonggao', '弓高'], ['tiao', '蓚'], ['fucheng', '阜城'], ['dongguang', '东光'], ['anling', '安陵'], ['husu', '胡苏']
    ], '此为弓高的观州，和已省的景州分录。观津已省，胡苏于贞观元年复来属。州于十七年方撤。', '河北道'],
    ['zheng-henan', '郑州', 'zhengzhouRegister', '管城', [
      ['guancheng', '管城'], ['xingyang', '荥阳'], ['xingze', '荥泽'], ['fanshui', '汜水'], ['mi', '密'],
      ['xinzheng', '新郑'], ['yuanwu', '原武'], ['yangwu', '阳武']
    ], '贞观七年从虎牢移治管城，旧志武德初另见成皋。中牟于龙朔二年才入郑州。', '河南道'],
    ['ru-henan', '汝州', 'henanRegister', '梁', [['liang', '梁'], ['jiacheng', '郏城'], ['lushan', '鲁山']],
      '贞观八年由伊州改称汝州。梁县为承休更名后的建制。', '河南道'],
    ['xu-xuchang', '许州', 'henanRegister', '长社', [
      ['changshe', '长社'], ['changge', '长葛'], ['xuchang', '许昌'], ['yanling', '鄢陵'], ['fugou', '扶沟'],
      ['linying', '临颍'], ['xiangcheng', '襄城'], ['yangdi', '阳翟'], ['ye', '叶']
    ], '贞观十三年九县名录，长社为州治，许昌另为所领县。', '河南道'],
    ['bian-henan', '汴州', 'henanRegister', '浚仪', [
      ['junyi', '浚仪'], ['fengqiu', '封丘'], ['yongqiu', '雍丘'], ['chenliu', '陈留'], ['zhongmu', '中牟'], ['weishi', '尉氏']
    ], '贞观元年开封并入浚仪，延和年间才复置为县。', '河南道'],
    ['chen-henan', '陈州', 'henanRegister', '宛丘', [['wanqiu', '宛丘'], ['taikang', '太康'], ['xiangcheng', '项城'], ['yinshui', '溵水']],
      '贞观元年省扶乐、箕城及新平，项城、溵水来属。', '河南道'],
    ['song-henan', '宋州', 'henanRegister', '宋城', [
      ['songcheng', '宋城'], ['ningling', '宁陵'], ['gushu', '谷熟'], ['xiayi', '下邑'], ['dangshan', '砀山'],
      ['yucheng', '虞城'], ['xiangyi', '襄邑']
    ], '柘城已省，永淳方复置。单父、楚丘至贞观十七年方转入。', '河南道'],
    ['cao-henan', '曹州', 'henanRegister', '济阴', [['jiyin', '济阴'], ['yuanju', '冤句'], ['lihu', '离狐'], ['chengshi', '乘氏'], ['kaocheng', '考城']],
      '贞观元年省定陶、蒙泽归济阴，成武在贞观十七年方来属。', '河南道'],
    ['pu-henan', '濮州', 'henanRegister', '鄄城', [['juancheng', '鄄城'], ['leize', '雷泽'], ['linpu', '临濮'], ['puyang', '濮阳'], ['fan', '范']],
      '范县于贞观八年改属。府州总条与雷泽县条的廪城省废年次有异，两说下 639 年均已省。州级点位继续核查。', '河南道'],
    ['si-dong', '泗州', 'henanRegister', '宿预', [['suyu', '宿预'], ['xucheng', '徐城'], ['xiapi', '下邳'], ['lianshui', '涟水'], ['hong', '虹']],
      '从贞观八年虹县来属后的记法。开元二十三年方移治临淮。', '河南道'],
    ['hai-henan', '海州', 'henanRegister', '朐山', [['qushan', '朐山'], ['donghai', '东海'], ['muyang', '沐阳'], ['huairen', '怀仁']],
      '唐初东海县治郁州。沐阳在总章年间才转隶泗州。', '河南道'],
    ['yan-henan', '兖州', 'henanRegister', '瑕丘', [
      ['xiaqiu', '瑕丘'], ['rencheng', '任城'], ['pinglu', '平陆'], ['gongqiu', '龚丘'], ['qufu', '曲阜'], ['zou', '邹'],
      ['sishui', '泗水'], ['bocheng', '博城']
    ], '曲阜已复置，博城尚未改称乾封。贞观十四年始置兖州都督府。', '河南道'],
    ['xu-peng', '徐州', 'henanRegister', '彭城', [['pengcheng', '彭城'], ['xiao', '萧'], ['pei', '沛'], ['feng', '丰'], ['teng', '滕'], ['fuli', '符离']],
      '贞观元年诸阳入符离，贞观十七年谯州撤并后蕲县才来属。', '河南道'],
    ['yi-henan', '沂州', 'henanRegister', '临沂', [['linyi', '临沂'], ['fei', '费'], ['cheng', '承'], ['xintai', '新泰'], ['yishui', '沂水']],
      '贞观初承县来属，八年增新泰、沂水。都督府与营令异文待核。', '河南道'],
    ['mi-henan', '密州', 'henanRegister', '诸城', [['zhucheng', '诸城'], ['anqiu', '安丘'], ['gaomi', '高密'], ['ju', '莒']],
      '贞观八年莒州废，莒县转隶。安丘尚未改称辅唐。', '河南道'],
    ['qi-henan', '齐州', 'henanRegister', '历城', [
      ['licheng', '历城'], ['shancha', '山茌'], ['zhue', '祝阿'], ['linyi', '临邑'], ['pingling', '平陵'],
      ['linji', '临济'], ['tingshan', '亭山'], ['zhangqiu', '章丘']
    ], '贞观元年废源阳及谭州。贞观十七年前长清仍属济州。', '河南道'],
    ['qing-henan', '青州', 'henanRegister', '益都', [
      ['yidu', '益都'], ['linqu', '临朐'], ['linzi', '临淄'], ['beihai', '北海'], ['qiancheng', '千乘'],
      ['shouguang', '寿光'], ['bochang', '博昌']
    ], '贞观元年已罢青州都督府，此处按武德末改隶后县名。', '河南道'],
    ['zi-henan', '淄州', 'henanRegister', '淄川', [['zichuan', '淄川'], ['changshan', '长山'], ['gaoyuan', '高苑'], ['putai', '蒲台'], ['zouping', '邹平']],
      '淄州武德末所省的莱芜尚未重置，蒲台在贞观十七年棣州复置时转隶。', '河南道'],
    ['lai-henan', '莱州', 'henanRegister', '掖', [
      ['ye', '掖'], ['jiaoshui', '胶水'], ['jimo', '即墨'], ['changyang', '昌阳'], ['wendeng', '文登'], ['huang', '黄']
    ], '文登、黄县已来属。如意元年新设的登州尚未出现。', '河南道'],
    ['yin-henan', '颍州', 'henanRegister', '汝阴', [['ruyin', '汝阴'], ['yingshang', '颍上'], ['xiacai', '下蔡'], ['qinqiu', '寝丘']],
      '信州于武德六年改颍州。下蔡已来属，寝丘在神龙年间才改沈丘。', '河南道'],
    ['qiao-henan', '谯州', 'henanRegister', '临涣', [['linhuan', '临涣'], ['yongcheng', '永城'], ['shansang', '山桑'], ['qi', '蕲']],
      '谯州与亳州所领谯县分记。十七年才废谯州，三县入亳，蕲入徐。县治銍城与州治确切范围待考。', '河南道'],
    ['tang-biyang', '唐州', 'tangzhouRegister', '比阳', [
      ['biyang', '比阳'], ['ciqiu', '慈丘'], ['pingshi', '平氏'], ['tongbai', '桐柏'], ['huyang', '湖阳'], ['fangcheng', '方城']
    ], '州条记贞观三年已省显冈，九年显州改名唐州。比阳县条有更名年次异文。至德后才割属山南东道。', '河南道'],
    ['yi-guan', '宜州', 'yizhouGuan', '华原', [['huayuan', '华原'], ['yijun', '宜君'], ['tongguan', '同官'], ['tumen', '土门']],
      '贞观十三年仍有宜州。十七年省州及土门，华原、同官始入雍州。宜君改隶和重置有异文。', '关内道'],
    ['guang-ling', '广州', 'guangzhou', '南海', [
      ['nanhai', '南海'], ['zengcheng', '增城'], ['qingyuan', '清远'], ['baoan', '宝安'], ['zhenyang', '浈阳'],
      ['han-kuang', '浛洭'], ['sihui', '四会'], ['huameng', '化蒙'], ['huaiji', '怀集'], ['jianan', '洊安']
    ], '治南海。宝安在至德年间方改东莞。十三年废浈州，洊安按广州州条入录，洊水县条作宾州。', '岭南道'],
    ['shao-ling', '韶州', 'shaozhou', '曲江', [['qujiang', '曲江'], ['shixing', '始兴'], ['lechang', '乐昌'], ['wengyuan', '翁源']],
      '贞观八年已省临泷、良化。', '岭南道'],
    ['xun-ling', '循州', 'xunzhou', '归善', [['guishan', '归善'], ['heyuan', '河源'], ['boluo', '博罗'], ['xingning', '兴宁'], ['haifeng', '海丰']],
      '贞观二年废循州都督府。按旧领五县及县条入录，罗阳县省废确年待考。', '岭南道'],
    ['gang-ling', '冈州', 'gangzhou', '新会', [['xinhui', '新会'], ['yining', '义宁']],
      '采用广州州条及新会县条所载贞观十三年复州口径。冈州总条系于五年，封乐存续待对勘。', '岭南道'],
    ['duan-ling', '端州', 'duanzhou', '高要', [['gaoyao', '高要'], ['pingxing', '平兴']],
      '按州条岁末口径，十三年博林与清泰已省。', '岭南道'],
    ['kang-ling', '康州', 'kangzhou', '端溪', [['duanxi', '端溪'], ['ansui', '安遂'], ['yuecheng', '悦城'], ['ducheng', '都城']],
      '贞观十二年复置康州。安遂尚未改称晋康。', '岭南道'],
    ['wu-ling', '梧州', 'wuzhou', '苍梧', [['cangwu', '苍梧'], ['kaijiang', '开江'], ['mengling', '孟陵'], ['suiyue', '绥越']],
      '孟陵和绥越在贞观八年来属，十三年豪静已废。戎城改隶年待考。', '岭南道'],
    ['rong-ling', '容州', 'rongzhou', '北流', [
      ['beiliu', '北流'], ['haoshi', '豪石'], ['dangchang', '宕昌'], ['weilong', '渭龙'], ['nanliu', '南流'], ['lingcheng', '陵城'], ['puning', '普宁']
    ], '采用州条贞观元年改名容州的记法。新安十一年废。开元才升为都督府。', '岭南道'],
    ['lian-ling', '廉州', 'lianzhou', '合浦', [['hepu', '合浦'], ['dalian', '大廉'], ['fengshan', '封山'], ['dongluo', '东罗'], ['cailong', '蔡龙']],
      '贞观八年从越州改称廉州。十二年安昌、珠池已并入合浦，高城并入蔡龙。', '岭南道'],
    ['lei-ling', '雷州', 'leizhou', '海康', [['haikang', '海康'], ['xuwen', '徐闻'], ['tieba', '铁杷'], ['shenchuan', '椹川']],
      '贞观八年从东合州改称雷州。旧领四县采用铁杷、椹川分立的记法。', '岭南道'],
    ['jiao-ling', '交州', 'jiaozhou', '宋平', [
      ['songping', '宋平'], ['jiaozhi', '交趾'], ['nanding', '南定'], ['luping', '陆平'], ['zhuyuan', '朱鸢'],
      ['longbian', '龙编'], ['pingdao', '平道'], ['wuping', '武平']
    ], '唐初交州州治参考红河三角洲宋平一带。贞观年间的仙州已废，具体年次有州、县条异文。调露元年才改安南都护府。', '岭南道'],
    ['ai-ling', '爱州', 'aizhou', '九真', [
      ['jiuzhen', '九真'], ['longan', '隆安'], ['xupu', '胥浦'], ['junan', '军安'], ['rinan', '日南'], ['yifeng', '移风'],
      ['wubian', '无编', '据县条和州内旧领县数入录，贞观十三年直属情况待进一步核对。']
    ], '采用州条贞观十年省真州后的名录。隆安和军安沿用分年古称。无编据县条及旧领县数列入，仍待进一步核对。', '岭南道'],
    ['huan-ling', '驩州', 'huanzhou', '九德', [['jiude', '九德'], ['puyang', '浦阳']],
      '此为南德州改名后的驩州，和改名为演州的旧驩州分列。先录已核县名。', '岭南道'],
    ['yan-ling-south', '演州', 'huanzhou', '安人', [['anren', '安人'], ['fuyan', '扶演'], ['xiyuan', '西源']],
      '贞观十三年省相景入扶演。贞观十六年方废演州。', '岭南道'],
    ['feng-ling-south', '峰州', 'fengzhouSouth', '嘉宁', [['jianing', '嘉宁'], ['xinchang', '新昌'], ['anren', '安仁']],
      '贞观元年已省石堤、封溪及竹辂。后期增设承化等县。', '岭南道'],
    ['jing-ling-south', '景州', 'jingzhouSouth', '北景', [['beijing', '北景'], ['youwen', '由文'], ['zhuwu', '朱吾']],
      '贞观二年置南景州，八年改名。三县系寄治名录。历史同名旧县所在位置不能代替贞观寄治范围。', '岭南道'],
    ['yi-shu', '益州', 'jianYi', '成都', [
      ['chengdu', '成都'], ['luo', '雒'], ['jiulong', '九陇'], ['pi', '郫'], ['shuangliu', '双流'],
      ['xinjin', '新津'], ['jinyuan', '晋原'], ['qingcheng', '青城'], ['tanglong', '唐隆'], ['daojiang', '导江'],
      ['xindu', '新都'], ['shifang', '什邡'], ['deyang', '德阳'], ['xinfan', '新繁'], ['wenjiang', '温江'], ['mianzhu', '绵竹']
    ], '治成都。贞观时仍称益州。濛州所领三县已归益州，蜀县至贞观十七年方置。'],
    ['mei-shu', '眉州', 'jianMei', '通义', [
      ['tongyi', '通义'], ['danleng', '丹棱'], ['hongya', '洪雅'], ['qingshen', '青神'], ['longshan', '隆山']
    ], '治通义。隆山由陵州改隶，洪雅在犍州废后归眉州。'],
    ['mian-shu', '绵州', 'jianMian', '巴西', [
      ['baxi', '巴西'], ['fucheng', '涪城'], ['changlong', '昌隆'], ['weicheng', '魏城'], ['wanan', '万安'],
      ['shenquan', '神泉'], ['yanquan', '盐泉'], ['longan', '龙安'], ['xianwu', '显武']
    ], '治巴西。昌明、罗江分别是昌隆、万安的后起县名，金山与文义已省。'],
    ['shi-shu', '始州', 'jianShi', '普安', [
      ['puan', '普安'], ['huangan', '黄安'], ['yonggui', '永归'], ['zitong', '梓潼'],
      ['yinping', '阴平'], ['wulian', '武连'], ['linjin', '临津']
    ], '武德初复称始州，治普安。先天年间方改为剑州。'],
    ['zi-shu', '梓州', 'jianZi', '郪', [
      ['qi', '郪'], ['shehong', '射洪'], ['tongquan', '通泉'], ['xuanwu', '玄武'],
      ['yanting', '盐亭'], ['feiwu', '飞乌'], ['yongtai', '永泰']
    ], '治郪。玄武自益州来属，铜山尚未设置。'],
    ['long-lang', '隆州', 'jianLong', '阆中', [
      ['langzhong', '阆中'], ['jinan', '晋安'], ['nanbu', '南部'], ['cangxi', '苍溪'],
      ['xishui', '西水'], ['fengguo', '奉国'], ['xinjing', '新井'], ['xinzheng', '新政']
    ], '武德初由巴西郡改州。贞观元年奉国复隶，先天年间方改称阆州。'],
    ['guo-shu', '果州', 'jianGuo', '南充', [
      ['nanchong', '南充'], ['xiangru', '相如'], ['xichong', '西充'], ['langchi', '郎池']
    ], '武德四年由隆州析置，治南充。'],
    ['sui-shu', '遂州', 'jianSui', '方义', [
      ['fangyi', '方义'], ['changjiang', '长江'], ['qingshi', '青石']
    ], '治方义。贞观十年复置都督府。'],
    ['pu-shu', '普州', 'jianPu', '安岳', [
      ['anyue', '安岳'], ['longkang', '隆康'], ['anju', '安居'],
      ['puci', '普慈'], ['lezhi', '乐至'], ['longkan', '隆龛']
    ], '治安岳。隆康和隆龛在贞观仍为两县，分别见后世普康与崇龛沿革。'],
    ['ling-shu', '陵州', 'jianLing', '仁寿', [
      ['renshou', '仁寿'], ['guiping', '贵平'], ['jingyan', '井研'], ['shijian', '始建']
    ], '治仁寿。隆山已隶眉州，籍县尚未设置。'],
    ['zi-ziyang', '资州', 'jianZiyang', '磐石', [
      ['panshi', '磐石'], ['ziyang', '资阳'], ['niupi', '牛鞞'], ['neijiang', '内江'],
      ['yueshan', '月山'], ['longshui', '龙水'], ['yinshan', '银山'], ['danshan', '丹山']
    ], '治磐石。丹山在贞观四年置，六年省，七年复置。'],
    ['rong-shu', '荣州', 'jianRong', '大牢', [
      ['dalao', '大牢'], ['gongjing', '公井'], ['weiyuan', '威远'],
      ['xuchuan', '旭川'], ['ziguan', '资官'], ['heyi', '和义']
    ], '贞观六年从公井徙治大牢。和义已从泸州来属，州治迁旭川是永徽时事。'],
    ['jian-yangan', '简州', 'jianYangan', '阳安', [
      ['yang-an', '阳安'], ['jinshui', '金水'], ['pingquan', '平泉']
    ], '从益州析置，治阳安。阳安县条回溯北魏的辖县，与唐初三县分列。'],
    ['jia-shu', '嘉州', 'jianJia', '龙游', [
      ['longyou', '龙游'], ['pingqiang', '平羌'], ['emei', '峨眉'],
      ['jiajiang', '夹江'], ['yujin', '玉津'], ['suishan', '绥山']
    ], '治龙游。犍为县此时仍属戎州，罗目尚未设置。'],
    ['qiong-shu', '邛州', 'jianQiong', '依政', [
      ['yizheng', '依政'], ['linqiong', '临邛'], ['anren', '安仁'],
      ['pujiang', '蒲江'], ['linxi', '临溪'], ['huojing', '火井']
    ], '治依政。显庆年间方移治临邛，安仁至贞观十七年始省。'],
    ['ya-shu', '雅州', 'jianYa', '严道', [
      ['yandao', '严道'], ['lushan', '卢山'], ['mingshan', '名山'], ['baizhang', '百丈'], ['rongjing', '荣经']
    ], '治严道。百丈已由镇改县，阳山与汉源归巂州。'],
    ['lu-shu', '泸州', 'jianLu', '泸川', [
      ['luchuan', '泸川'], ['fushi', '富世'], ['jiangan', '江安'],
      ['hejiang', '合江'], ['mianshui', '绵水'], ['jingnan', '泾南']
    ], '治泸川。采用贞观十三年岁末已省思隶、思逢的记法，具体月日待考。'],
    ['rong-bodao', '戎州', 'jianRongBodao', '僰道', [
      ['bodao', '僰道'], ['qianwei', '犍为'], ['nanxi', '南溪'],
      ['kaibian', '开边'], ['yima', '𨚲䣕'], ['fulai', '抚来']
    ], '治僰道。抚来已置，开边已还属。𨚲䣕至天宝方改义宾。'],
    ['mao-shu', '茂州', 'jianMao', '汶山', [
      ['wenshan', '汶山'], ['wenchuan', '汶川'], ['shiquan', '石泉'], ['tonghua', '通化']
    ], '贞观八年南会州更名茂州，治汶山。'],
    ['xi-jian', '巂州', 'jianXi', '越巂', [
      ['yuexi', '越巂'], ['qiongbu', '邛部'], ['kequan', '可泉'], ['suqi', '苏祁'], ['taideng', '台登'],
      ['qiongdu', '邛都'], ['kunming', '昆明'], ['yangshan', '阳山'], ['hanyuan', '汉源'], ['heji', '和集']
    ], '治越巂。旧志列旧领十县，邛都由会川条回溯补列，和集置于贞观八年。'],
    ['song-min', '松州', 'longSong', '嘉诚', [
      ['jiacheng', '嘉诚'], ['jiaochuan', '交川'], ['tonggui', '通轨']
    ], '治嘉诚。通轨由当州条回溯，尚未升置当州。永徽以后区域调整，本期开局仍属陇右道。', '陇右道'],
    ['wen-min', '文州', 'longWen', '曲水', [['qushui', '曲水'], ['changsong', '长松']],
      '治曲水。正西已并入曲水。贞观属陇右道并隶松州都督。', '陇右道'],
    ['fu-min', '扶州', 'longFu', '同昌', [['tongchang', '同昌'], ['tieyi', '帖夷'], ['shangan', '尚安'], ['qianchuan', '钳川']],
      '治同昌。尚安至至德方改万全。贞观属陇右道并隶松州都督。', '陇右道'],
    ['long-min', '龙州', 'longLong', '江油', [['jiangyou', '江油'], ['mapan', '马盘']],
      '治江油。马盘至天宝方改清川。贞观属陇右道。', '陇右道'],
    ['liang-han', '梁州', 'shanLiang', '南郑', [
      ['nanzheng', '南郑'], ['baocheng', '褒城'], ['chenggu', '城固'], ['xi', '西'], ['jinniu', '金牛']
    ], '治南郑。城固、褒城的更名年次在州条与县条有异，均早于开局。三泉仍属利州。', '山南道'],
    ['feng-han', '凤州', 'shanFeng', '梁泉', [
      ['liangquan', '梁泉'], ['liangdang', '两当'], ['hechi', '河池'], ['huanghua', '黄花']
    ], '治梁泉，黄花为武德时析置。', '山南道'],
    ['xing-han', '兴州', 'shanXing', '顺政', [['shunzheng', '顺政'], ['changju', '长举'], ['mingshui', '鸣水']],
      '治顺政，长举已迁离盘头城。', '山南道'],
    ['li-han', '利州', 'shanLi', '绵谷', [
      ['miangu', '绵谷'], ['jiameng', '葭萌'], ['yichang', '益昌'], ['yiqing', '义清'],
      ['qiping', '岐坪'], ['jinggu', '景谷'], ['sanquan', '三泉']
    ], '治绵谷，贞观六年罢都督。嘉川尚属山南静州，三泉至天宝方改隶梁州。', '山南道'],
    ['tong-ba', '通州', 'shanTong', '通川', [
      ['tongchuan', '通川'], ['san-gang', '三冈'], ['shigu', '石鼓'], ['dongxiang', '东乡'],
      ['xuanhan', '宣汉'], ['xinning', '新宁'], ['yongmu', '永穆']
    ], '治通川。宣汉、永穆已来属，巴渠未置。贞观五年罢都督府。', '山南道'],
    ['yang-han', '洋州', 'shanYang', '西乡', [
      ['xixiang', '西乡'], ['huangjin', '黄金'], ['xingshi', '兴势'], ['yangyuan', '洋源']
    ], '治西乡。兴势至贞观二十三年改称兴道，洋源置县年次存在州、县条异文。', '山南道'],
    ['he-ba', '合州', 'shanHe', '石镜', [['shijing', '石镜'], ['hanchu', '汉初'], ['chishui', '赤水'], ['xinming', '新明']],
      '治石镜。属山南道，贞观十年督领归遂州。', '山南道'],
    ['ji-han', '集州', 'shanJi', '难江', [['nanjiang', '难江'], ['fuyang', '符阳']],
      '治难江，符阳于贞观八年来属。旧领县一与州条沿革不合，开局据所载迁隶录两县。地平在十七年方来属。', '山南道'],
    ['ba-han', '巴州', 'shanBa', '化城', [
      ['huacheng', '化城'], ['pandao', '盘道'], ['zengkou', '曾口'], ['guiren', '归仁'],
      ['shining', '始宁'], ['qizhang', '奇章'], ['enyang', '恩阳']
    ], '治化城，贞观初已复领归仁。清化、大牟至贞观十七年方转入。', '山南道'],
    ['peng-ba', '蓬州', 'shanPeng', '良山', [
      ['liangshan', '良山'], ['dayin', '大寅'], ['yilong', '仪陇'],
      ['fuyu', '伏虞'], ['dangqu', '宕渠'], ['xianan', '咸安']
    ], '开局按大寅成为州治之前治良山的分期。良山采用旧志县条定名，州初置条另作安固。', '山南道'],
    ['bi-han', '壁州', 'shanBi', '诺水', [['nuoshui', '诺水'], ['guangna', '广纳'], ['baishi', '白石']],
      '治诺水，贞观八年符阳归集州。', '山南道'],
    ['jin-han', '金州', 'shanJin', '西城', [
      ['xicheng', '西城'], ['xunyang', '洵阳'], ['huangtu', '黄土'],
      ['shiquan', '石泉'], ['ankang', '安康'], ['pingli', '平利']
    ], '治西城。黄土、安康采用贞观县名，淯阳、汉阴是后起称呼。', '山南道'],
    ['kai-ba', '开州', 'shanKai', '盛山', [['shengshan', '盛山'], ['xinpu', '新浦'], ['wanshi', '万世']],
      '治盛山。万世至贞观二十三年方改为万岁。', '山南道'],
    ['qu-ba', '渠州', 'shanQu', '流江', [['liujiang', '流江'], ['penshui', '濆水'], ['shian', '始安'], ['penshan', '濆山']],
      '治流江。始安至天宝改渠江。濆水、濆山根据县条收录，潾山条名与隶属异文待核。', '山南道'],
    ['yu-ba', '渝州', 'shanYu', '巴', [
      ['ba', '巴'], ['jiangjin', '江津'], ['wanshou', '万寿'], ['nanping', '南平']
    ], '治巴县。采用贞观十三年岁末霸州已废、南平归渝州的记法，具体月日待考。', '山南道'],
    ['jun-han', '均州', 'shanJun', '武当', [['wudang', '武当'], ['yunxiang', '郧乡'], ['fengli', '丰利']],
      '贞观八年复设，治武当，并接收旧上州丰利县。', '山南道'],
    ['fang-han', '房州', 'shanFang', '房陵', [['fangling', '房陵'], ['yongqing', '永清'], ['zhushan', '竹山'], ['shangyong', '上庸']],
      '贞观十年由竹山迁治原迁州城，光迁改称房陵。', '山南道'],
    ['xiang-han', '襄州', 'shanXiang', '襄阳', [
      ['xiangyang', '襄阳'], ['anyang', '安养'], ['gucheng', '谷城'], ['yiqing', '义清'],
      ['jingshan', '荆山'], ['ludao', '率道'], ['lexiang', '乐乡']
    ], '治襄阳，贞观六年罢都督府。采用贞观八年归并重阳后暂用荆山的记法，开元时改南漳。', '山南道'],
    ['jing-han', '荆州', 'shanJing', '江陵', [
      ['jiangling', '江陵'], ['zhijiang', '枝江'], ['dangyang', '当阳'], ['changlin', '长林'],
      ['anxing', '安兴'], ['shishou', '石首'], ['songzi', '松滋'], ['gongan', '公安']
    ], '治江陵。贞观十年以后改督四州，江陵府为唐肃宗时事。', '山南道'],
    ['xia-han', '硖州', 'shanXia', '夷陵', [
      ['yiling', '夷陵'], ['yidu', '宜都'], ['changyang', '长阳'], ['yuanan', '远安'], ['bashan', '巴山']
    ], '治夷陵。贞观八年接收旧东松州三县，夷道入宜都，次年移治陆抗故垒。', '山南道'],
    ['kui-ba', '夔州', 'shanKui', '人复', [['renfu', '人复'], ['wushan', '巫山'], ['yunan', '云安'], ['dachang', '大昌']],
      '治人复。贞观十四年设置都督府，二十三年人复改奉节。', '山南道'],
    ['lang-chu', '朗州', 'jiangLang', '武陵', [['wuling', '武陵'], ['longyang', '龙阳']],
      '治武陵。贞观时隶荆州都督，天宝以前仍属江南道。', '江南道'],
    ['yue-chu', '岳州', 'jiangYue', '巴陵', [
      ['baling', '巴陵'], ['huarong', '华容'], ['yuanjiang', '沅江'], ['xiangyin', '湘阴']
    ], '治巴陵。武德六年由巴州改岳州，罗县已省。与山南巴州分列。', '江南道'],
    ['e-chu', '鄂州', 'jiangE', '江夏', [
      ['jiangxia', '江夏'], ['yongxing', '永兴'], ['wuchang', '武昌'], ['puqi', '蒲圻']
    ], '治江夏。汉阳与沔川仍属沔州，唐年县尚未设置。', '江南道'],
    ['li-chu', '澧州', 'jiangLi', '澧阳', [
      ['liyang', '澧阳'], ['anxiang', '安乡'], ['shimen', '石门'], ['cili', '慈利'], ['chongyi', '崇义']
    ], '治澧阳，孱陵已省。天宝时方改属山南东道。', '江南道'],
    ['tai-linhai', '台州', 'jiangRegisterNew', '临海', [['linhai', '临海'], ['shifeng', '始丰', '贞观八年复置，之后才改称唐兴。']],
      '治临海。《新唐书》记章安于武德八年省，今按旧志所列临海、始丰二县入录。', '江南道'],
    ['wu-jinhua', '婺州', 'jiangCoast', '金华', [
      ['jinhua', '金华'], ['yiwu', '义乌'], ['yongkang', '永康'], ['xinan', '信安'], ['longqiu', '龙丘', '贞观八年置，仍隶婺州。']
    ], '治金华。衢州已废，信安和龙丘在复置衢州之前仍归婺州。', '江南道'],
    ['kuo-kuocang', '括州', 'jiangCoast', '括苍', [
      ['kuocang', '括苍'], ['songyang', '松阳'], ['yongjia', '永嘉'], ['angu', '安固']
    ], '治括苍，贞观元年罢都督府并接收东嘉州两县。此时尚称括州，处州及温州为后起。', '江南道'],
    ['mu-zhishan', '睦州', 'jiangCoast', '雉山', [['zhishan', '雉山'], ['suian', '遂安'], ['tonglu', '桐庐']],
      '治雉山，建德县及其州治为后期复置和迁治。遂安与宣州绥安分别入录。', '江南道'],
    ['rao-poyang', '饶州', 'jiangGan', '鄱阳', [
      ['poyang', '鄱阳'], ['yugan', '余干'], ['yiyang', '弋阳', '原饶州属县，乾元元年转隶信州。']
    ], '治鄱阳。开局按武德省乐平、开元复置的考订，旧志旧领四县统计与逐条年次有差异。', '江南道'],
    ['qian-gan', '虔州', 'jiangGan', '赣', [
      ['gan', '赣'], ['qianhua', '虔化'], ['nankang', '南康'], ['yudu', '雩都']
    ], '治赣。旧志四县口径，南安、大庾为后起。', '江南道'],
    ['fu-linchuan', '抚州', 'jiangGan', '临川', [['linchuan', '临川'], ['nancheng', '南城'], ['chongren', '崇仁']],
      '治临川。武德七年邵武转建州，次年省宜黄。', '江南道'],
    ['ji-luling', '吉州', 'jiangGan', '庐陵', [
      ['luling', '庐陵'], ['taihe', '太和'], ['anfu', '安福'], ['xingan', '新淦']
    ], '治庐陵，依迁治前位于子阳城的参考点。武德八年并永新等县于太和，永新至显庆年间才复置。', '江南道'],
    ['jiang-xunyang', '江州', 'jiangGan', '浔阳', [['xunyang', '浔阳'], ['duchang', '都昌'], ['pengze', '彭泽']],
      '治浔阳，贞观八年省楚城。彭泽沿用两唐书所记武德八年归江州的沿革，旧志县条另有至德奏置记载。', '江南道'],
    ['yuan-yichun', '袁州', 'jiangGan', '宜春', [['yichun', '宜春'], ['pingxiang', '萍乡'], ['xinyu', '新喻']],
      '治宜春，留用贞观旧名新喻。', '江南道'],
    ['tan-changsha', '潭州', 'jiangXiang', '长沙', [
      ['changsha', '长沙'], ['hengshan', '衡山', '贞观时属潭州，神龙三年才转属衡州。'],
      ['liling', '醴陵'], ['xiangxiang', '湘乡'], ['yiyang', '益阳']
    ], '治长沙，武德七年省新康。湘潭当时仍属衡州。', '江南道'],
    ['heng-linzheng', '衡州', 'jiangXiang', '临蒸', [
      ['linzheng', '临蒸', '衡州治。旧志作临蒸，新志作临烝，开元二十年更名衡阳。'],
      ['xiangtan', '湘潭'], ['leiyang', '耒阳'], ['xinning', '新宁'], ['you', '攸']
    ], '治临蒸，贞观元年接收旧南云州的攸县，此时衡山县仍属潭州。', '江南道'],
    ['yong-lingling', '永州', 'jiangXiang', '零陵', [
      ['lingling', '零陵'], ['xiangyuan', '湘源'], ['qiyang', '祁阳', '贞观元年省，四年复置。']
    ], '治零陵，灌阳在本期开局已省。', '江南道'],
    ['dao-yingdao', '道州', 'jiangXiang', '营道', [
      ['yingdao', '营道'], ['jianghua', '江华'], ['tangxing', '唐兴', '治泠道一带，与台州后来改称唐兴的始丰县分列。']
    ], '治营道，贞观八年改南营州为道州并省永阳，十七年才废州归永州。', '江南道'],
    ['chen-chengui', '郴州', 'jiangXiang', '郴', [
      ['chen', '郴'], ['luyang', '卢阳'], ['yizhang', '义章'], ['linwu', '临武'], ['pingyang', '平阳']
    ], '治郴，义章、平阳在武德八年复置。按《新唐书》采用贞观八年省晋兴的记法。', '江南道'],
    ['shao-shaoyang', '邵州', 'jiangXiang', '邵阳', [['shaoyang', '邵阳'], ['wugang', '武冈']],
      '治邵阳，按旧志州县详条采用贞观十年由南梁州改邵州。', '江南道'],
    ['lian-guiyang', '连州', 'jiangXiang', '桂阳', [['guiyang', '桂阳'], ['yangshan', '阳山'], ['lianshan', '连山']],
      '治桂阳，按旧志江南州次和潭州督领复原，与郴州属县及今湖南同名地域分列。', '江南道'],
    ['qian-pengshui', '黔州', 'qianRegister', '彭水', [
      ['pengshui', '彭水'], ['shicheng', '石城'], ['hongdu', '洪杜'], ['yinglong', '盈隆'], ['xinning', '信宁']
    ], '治彭水，依两唐书所记贞观十一年信宁归黔州。石城、盈隆及洪杜沿用贞观时期县名。', '江南道'],
    ['chen-yuanling', '辰州', 'qianRegister', '沅陵', [
      ['yuanling', '沅陵'], ['luxi', '卢溪'], ['xupu', '溆浦'], ['mayang', '麻阳'], ['chenxi', '辰溪'],
      ['daxiang', '大乡'], ['santing', '三亭', '贞观九年析大乡设置，天授二年才随大乡改隶溪州。']
    ], '治沅陵。龙标转巫州，三亭和大乡仍隶辰州。与治郴的郴州分列。', '江南道'],
    ['shi-qingjiang', '施州', 'qianRegister', '清江', [['qingjiang', '清江'], ['kaiyi', '开夷'], ['jianshi', '建始']],
      '治清江，贞观八年接收旧业州的建始县，开夷在本期开局仍存。', '江南道'],
    ['wu-longbiao', '巫州', 'qianRegister', '龙标', [['longbiao', '龙标'], ['langxi', '朗溪'], ['yelang', '夜郎']],
      '贞观八年设州，治龙标，九年罢思征。夜郎与黔北珍州后来设置的同名县分列。', '江南道'],
    ['yi-suiyang', '夷州', 'qianRegister', '绥阳', [['suiyang', '绥阳'], ['dushang', '都上'], ['jiweng', '鸡翁'], ['gaofu', '高富']],
      '依旧志采用贞观十一年徙治绥阳并接收高富的记法。新志牢州条对绥阳改隶次序另有记载。', '江南道'],
    ['bo-gongshui', '播州', 'qianRegister', '恭水', [
      ['gongshui', '恭水'], ['gaoshan', '高山'], ['gongshan', '贡山'], ['keying', '柯盈'], ['xieshi', '邪施'], ['shiyan', '释燕']
    ], '依贞观十三年岁末已复置播州及六县开局，确月未详。次年才改县名，恭水当时尚未称遵义。', '江南道'],
    ['si-wuchuan', '思州', 'qianRegister', '务川', [['wuchuan', '务川'], ['siwang', '思王'], ['ningyi', '宁夷']],
      '治务川。从旧志采用贞观四年由务州改思州、宁夷暂留思州的记法。', '江南道'],
    ['fei-fuchuan', '费州', 'qianRegister', '涪川', [['fuchuan', '涪川'], ['fuyang', '扶阳'], ['duotian', '多田'], ['chengle', '城乐']],
      '治涪川。贞观十一年省相永和万资，多田与城乐已经由思州改隶。', '江南道'],
    ['nan-longyang', '南州', 'qianRegister', '隆阳', [['longyang', '隆阳'], ['sanxi', '三溪'], ['danxi', '丹溪']],
      '治隆阳，后改南川。按《新唐书》确认早期丹溪设置，后续罢并年代待核。', '江南道'],
    ['guang-guangshan', '光州', 'huaiWest', '光山', [
      ['guangshan', '光山'], ['dingcheng', '定城'], ['lean', '乐安'], ['yincheng', '殷城'], ['gushi', '固始']
    ], '治光山，太极元年才迁定城。定城、殷城于贞观元年转隶光州。', '淮南道'],
    ['qi-qichun', '蕲州', 'huaiWest', '蕲春', [['qichun', '蕲春'], ['lanxi', '兰溪'], ['yongning', '永宁'], ['huangmei', '黄梅']],
      '治蕲春。用唐初的兰溪和永宁县名，蕲水、广济属后起改名。', '淮南道'],
    ['shen-yiyang', '申州', 'huaiWest', '义阳', [['yiyang', '义阳'], ['zhongshan', '钟山'], ['luoshan', '罗山']],
      '治义阳，武德八年罢南罗州后收罗山县。隋末郢州与后起的郢州分别看待。', '淮南道'],
    ['huang-huanggang', '黄州', 'huaiWest', '黄冈', [['huanggang', '黄冈'], ['huangpi', '黄陂'], ['macheng', '麻城']],
      '治黄冈，贞观元年已罢都督府。唐末才迁至邾城一带。', '淮南道'],
    ['an-anlu', '安州', 'huaiWest', '安陆', [
      ['anlu', '安陆'], ['yunmeng', '云梦'], ['xiaochang', '孝昌'], ['yingcheng', '应城'], ['jiyang', '吉阳'], ['yingshan', '应山']
    ], '治安陆，从旧志采用贞观十二年罢都督府的记法。《括地志》序略所录都督府存续有异。', '淮南道'],
    ['mian-hanyang', '沔州', 'huaiWest', '汉阳', [['hanyang', '汉阳'], ['zhanchuan', '𣿭川', '《新唐书》作汊川。武德四年析汉阳置。']],
      '治汉阳。从旧志记载归淮南道。汉阳与𣿭川并入鄂州是中晚唐的屡次改制。', '淮南道'],
    ['quan-min', '泉州', 'minRegister', '闽', [
      ['min', '闽'], ['changle', '长乐'], ['lianjiang', '连江'], ['nanan', '南安'], ['putian', '莆田'], ['longxi', '龙溪']
    ], '治闽县，取两唐书长溪已并入连江的记法。此时尚无福州名，南安、莆田、龙溪亦未另设武荣州。', '岭南道'],
    ['jian-jianan', '建州', 'minRegister', '建安', [['jianan', '建安'], ['shaowu', '邵武']],
      '治建安，按旧领二县入录。贞观三年绥城并入邵武，唐兴、建阳、沙、将乐后续复置时间另见两志。', '岭南道'],
    ['hua-zheng', '华州', 'guanRegister', '郑', [['zheng', '郑'], ['huayin', '华阴']],
      '治郑，武德五年渭南还属雍州；下邽仍属同州。', '关内道'],
    ['tong-fengyi', '同州', 'guanRegister', '冯翊', [
      ['fengyi', '冯翊'], ['xiagui', '下邽'], ['pucheng', '蒲城'], ['chaoyi', '朝邑'], ['chengcheng', '澄城'],
      ['baishui', '白水'], ['heyang', '郃阳'], ['hancheng', '韩城'], ['hexi', '河西']
    ], '治冯翊。贞观八年省长宁并收西韩州诸县，河西仍用当时县名。', '关内道'],
    ['qi-yong', '岐州', 'guanRegister', '雍', [
      ['yong', '雍'], ['chencang', '陈仓'], ['mei', '郿'], ['qishan', '岐山'], ['fufeng', '扶风'],
      ['linyou', '麟游'], ['purun', '普润'], ['qiyang', '岐阳']
    ], '治雍县。扶风沿用贞观八年改围川的州条记法，同年省虢、凤泉。岐阳为贞观七年析置。', '关内道'],
    ['long-qianyuan', '陇州', 'guanRegister', '汧源', [
      ['qianyuan', '汧源'], ['qianyang', '汧阳'], ['nanyou', '南由'], ['wushan', '吴山'], ['huating', '华亭']
    ], '治汧源。贞观元年以长蛇更名吴山，南由已在武德四年归州。', '关内道'],
    ['bin-xinping', '豳州', 'guanRegister', '新平', [['xinping', '新平'], ['sanshui', '三水'], ['yongshou', '永寿'], ['yilu', '宜禄']],
      '治新平，宜禄贞观二年置。开元十三年才把豳改作邠。', '关内道'],
    ['jing-anding', '泾州', 'guanRegister', '安定', [
      ['anding', '安定'], ['chungu', '鹑觚'], ['liangyuan', '良原'], ['yinpan', '阴盘'], ['linjing', '临泾']
    ], '治安定。鹑觚与阴盘后改灵台、潘原。', '关内道'],
    ['ning-dingan', '宁州', 'guanRegister', '定安', [
      ['dingan', '定安'], ['luochuan', '罗川'], ['xiangle', '襄乐'], ['pengyuan', '彭原'],
      ['fengyi', '丰义'], ['dingping', '定平'], ['guiyi', '归义']
    ], '治定安。归义至贞观十七年才省入定平，罗川天宝初改真宁。', '关内道'],
    ['yuan-pinggao', '原州', 'guanRegister', '平高', [['pinggao', '平高'], ['pingliang', '平凉'], ['baiquan', '百泉']],
      '治平高。督领按贞观十年省去亭、达、要三州后的记载，他楼和萧关作为县均为后起。', '关内道'],
    ['qing-honghua', '庆州', 'guanRegister', '弘化', [
      ['honghua', '弘化'], ['lepan', '乐蟠'], ['tongchuan', '同川'], ['maling', '马岭'],
      ['baima', '白马'], ['panjiao', '蟠交'], ['huachi', '华池'], ['luoyuan', '洛源']
    ], '治弘化，贞观五年罢都督府并隶原州都督府，贞观八年收旧北永州洛源。保留蟠交旧名。', '关内道'],
    ['fu-luojiao', '鄜州', 'guanRegister', '洛交', [
      ['luojiao', '洛交'], ['luochuan', '洛川'], ['sanchuan', '三川'], ['zhiluo', '直罗'], ['fulu', '伏陆']
    ], '治洛交。贞观九年由大都督府改回都督府，据《元和郡县图志》十六年罢府。', '关内道'],
    ['fang-zhongbu', '坊州', 'guanRegister', '中部', [['zhongbu', '中部'], ['fucheng', '鄜城']],
      '治中部。宜君此时仍属宜州，升平为天宝年间新增。', '关内道'],
    ['dan-yichuan', '丹州', 'guanRegister', '义川', [
      ['yichuan', '义川'], ['fenchuan', '汾川'], ['xianning', '咸宁'], ['yunyan', '云岩'], ['menshan', '门山']
    ], '治义川。贞观已罢本州都督府，门山仍属丹州，广德才属延州。', '关内道'],
    ['yan-fushi', '延州', 'guanRegisterNew', '肤施', [
      ['fushi', '肤施'], ['yanan', '延安'], ['linzhen', '临真'], ['jinming', '金明'],
      ['fenglin', '丰林'], ['yanchuan', '延川'], ['jincheng', '金城'], ['bajiao', '罢交'], ['anmin', '安民']
    ], '治肤施。安民按新志在废北基州后入延州，旧志作安人。开局保留延安、金城、罢交的当时县名。', '关内道'],
    ['sheng-yulin', '胜州', 'guanRegister', '榆林', [['yulin', '榆林'], ['hebin', '河滨']],
      '治榆林，贞观八年罢威州，河滨入胜州。同州早期河滨县为另一建制。', '关内道'],
    ['cheng-shanglu', '成州', 'longRegister', '上禄', [['shanglu', '上禄'], ['changdao', '长道'], ['tonggu', '同谷']],
      '治上禄。贞观元年取废西康州同谷县，潭水转宕州。建安城与上禄县名分别指城与行政治所。', '陇右道'],
    ['wei-xiangwu', '渭州', 'longRegister', '襄武', [
      ['xiangwu', '襄武'], ['longxi', '陇西'], ['zhang', '鄣'], ['weiyuan', '渭源']
    ], '治襄武。武阳、首阳均为后来的改名。', '陇右道'],
    ['wu-jiangli', '武州', 'longyou', '将利', [['jiangli', '将利'], ['fujin', '覆津'], ['pandi', '盘堤']],
      '治将利，贞观元年建威并入将利。', '陇右道'],
    ['tao-lintan', '洮州', 'longRegister', '临潭', [
      ['lintan', '临潭'], ['meixiang', '美相', '州治移洮阳城后在洪和旧城置美相，并存至天宝。']
    ], '治临潭县洮阳城，贞观十二年省博陵，洮州都督府至永徽元年才置。', '陇右道'],
    ['min-yile', '岷州', 'longRegister', '溢乐', [
      ['yile', '溢乐'], ['jicheng', '基城'], ['hezheng', '和政'], ['dangyi', '当夷']
    ], '治溢乐。贞观十二年罢都督府，基城和当夷沿用当年县名。', '陇右道'],
    ['die-hechuan', '叠州', 'longRegister', '合川', [['hechuan', '合川']],
      '武德三年迁交戍城，贞观二年并乐川、叠川于合川，十三年置都督府。', '陇右道'],
    ['dang-huaidao', '宕州', 'longRegister', '怀道', [
      ['huaidao', '怀道'], ['lianggong', '良恭'], ['tanshui', '潭水', '贞观元年由成州转属，随后省入良恭，省并确年待考。']
    ], '治怀道。贞观三年和戎省入怀道。采用潭水在开局仍存的暂定分期。', '陇右道'],
    ['fang-changfen', '芳州', 'longRegister', '常芬', [['changfen', '常芬'], ['hengxiang', '恒香'], ['danling', '丹岭']],
      '治常芬。贞观二年置恒香并收回丹岭。地名库的芳州与叠州坐标共点，常芬独立治所待核。', '陇右道'],
    ['shang-shangluo', '商州', 'shanWest', '上洛', [
      ['shangluo', '上洛'], ['shangluo-east', '商洛'], ['fengyang', '丰阳'], ['luonan', '洛南'], ['shangjin', '上津']
    ], '治上洛，上津在贞观十年由废上州转入，上洛与商洛分列。', '山南道'],
    ['gui-zigui', '归州', 'shanWest', '秭归', [['zigui', '秭归'], ['badong', '巴东'], ['xingshan', '兴山']],
      '治秭归，兴山在贞观十七年前仍治高阳城。', '山南道'],
    ['wan-nanpu', '万州', 'shanWest', '南浦', [['nanpu', '南浦'], ['wuning', '武宁'], ['liangshan', '梁山']],
      '治南浦，贞观八年由浦州改万州。与贞观元年已废的早期山南西部万州分别入册。', '山南道'],
    ['zhong-linjiang', '忠州', 'shanWest', '临江', [
      ['linjiang', '临江'], ['fengdu', '丰都'], ['nanbin', '南宾'], ['dianjiang', '垫江'], ['qingshui', '清水']
    ], '治临江，贞观八年由临州改忠州。清水在天宝才改称桂溪。', '山南道'],
    ['fu-fuling', '涪州', 'shanWestNew', '涪陵', [
      ['fuling', '涪陵'], ['wulong', '武龙'], ['lewen', '乐温'], ['yongan', '永安'], ['longhua', '隆化']
    ], '治涪陵。贞观十一年已置隆化，先天才改宾化。温山转入涪州的确年续考。', '山南道'],
    ['gui-ling', '桂州', 'lingRegisterNew', '临桂', [
      ['lingui', '临桂', '采用新志贞观八年省福禄后改始安为临桂的记法。'],
      ['xingan', '兴安'], ['chunhua', '纯化'], ['linyuan', '临源'], ['yongfu', '永福'], ['yangshuo', '阳朔'],
      ['xiang', '象'], ['jianling', '建陵'], ['lipu', '荔浦'], ['chongren', '崇仁']
    ], '开局取荔州已废后的县属。灵川有武德四年和龙朔二年两种置县记载，暂取新志较晚的记法。', '岭南道'],
    ['he-linhe', '贺州', 'lingRegister', '临贺', [
      ['linhe', '临贺'], ['guiling', '桂岭'], ['fengcheng', '冯乘'], ['fengyang', '封阳'], ['fuchuan', '富川']
    ], '治临贺。封阳按新志贞观九年复置，绥越已转梧州。', '岭南道'],
    ['zhao-pingle', '昭州', 'lingRegister', '平乐', [['pingle', '平乐'], ['gongcheng', '恭城'], ['yongfeng', '永丰']],
      '治平乐，贞观八年由乐州改称昭州。永丰后转桂州，藤州永平后转昭州。', '岭南道'],
    ['fu-longping', '富州', 'lingRegisterNew', '龙平', [['longping', '龙平']],
      '治龙平，贞观八年由静州改富州。采用新志武德末省安乐、归化和博劳的记法，旧志旧领三县的口径存疑。', '岭南道'],
    ['meng-lishan', '蒙州', 'lingRegisterNew', '立山', [['lishan', '立山'], ['dongqu', '东区'], ['chunyi', '纯义']],
      '治立山。南恭州已改蒙州，立山析置的县于贞观十二年撤，纯义尚未改称正义。', '岭南道'],
    ['xiang-wuhua', '象州', 'lingRegisterNew', '武化', [
      ['wuhua', '武化'], ['yangshou', '阳寿'], ['guilin', '桂林'], ['wuxian', '武仙'], ['wude', '武德'], ['changfeng', '长风']
    ], '治武化。贞观十二年与十三年两种迁治记载在这一岁末开局均处于迁治之后。', '岭南道'],
    ['liu-maping', '柳州', 'lingRegisterNew', '马平', [
      ['maping', '马平'], ['longcheng', '龙城'], ['xiude', '修德'], ['yashan', '崖山']
    ], '治马平。贞观八年改南昆州，十二年省新平。洛容、洛封确切置年及象县转属待核。', '岭南道'],
    ['rong-rongshui', '融州', 'lingRegister', '融水', [['rongshui', '融水'], ['linzang', '临牂'], ['huangshui', '黄水']],
      '治融水，贞观十三年省安修。临牂、黄水后来才并为武阳。', '岭南道'],
    ['yong-xuanhua', '邕州', 'lingRegisterNew', '宣化', [
      ['xuanhua', '宣化'], ['wuyuan', '武缘'], ['jinxing', '晋兴'], ['langning', '朗宁'], ['hengshan', '横山']
    ], '治宣化。贞观六年或八年改南晋州的异文均早于本期开局。如和仍属钦州。', '岭南道'],
    ['gui-yuping', '贵州', 'lingRegister', '郁平', [
      ['yuping', '郁平'], ['yulin', '郁林'], ['huaize', '怀泽'], ['chaoshui', '潮水'], ['madu', '马度']
    ], '治郁平，旧南尹州府已罢。马度为马岭武德年间更名，后废年代待核。石南、兴德转隶及州治迁移另考。', '岭南道'],
    ['heng-ningpu', '横州', 'lingRegisterNew', '宁浦', [
      ['ningpu', '宁浦'], ['leshan', '乐山'], ['lingshan', '岭山'], ['chunfeng', '淳风']
    ], '治宁浦，由南简州改称横州，贞观十二年省蒙泽。从旧志与新志异文中取淳风仍为开局旧名。', '岭南道'],
    ['bin-lingfang', '宾州', 'lingRegisterNew', '岭方', [['lingfang', '岭方'], ['langya', '琅邪'], ['ancheng', '安城']],
      '治岭方，贞观十二年省思干。安城至德才改保城。', '岭南道'],
    ['cheng-shanglin', '澄州', 'lingRegisterNew', '上林', [
      ['shanglin', '上林'], ['wuyu', '无虞'], ['zhige', '止戈'], ['heshui', '贺水']
    ], '治上林，采用旧领四县及新志逐县沿革。旧志州条对上林、止戈曾隶宾州另有叙述。', '岭南道'],
    ['xiu-changlin', '绣州', 'lingRegister', '常林', [['changlin', '常林'], ['alin', '阿林'], ['luoxiu', '罗绣']],
      '治常林，采用省归诚以后移至归诚旧城的记载。皇化已转出。', '岭南道'],
    ['qin-qinjiang', '钦州', 'lingRegisterNew', '钦江', [
      ['qinjiang', '钦江'], ['anjing', '安京'], ['neiting', '内亭'], ['zunhua', '遵化'], ['lingshan', '灵山'], ['ruhe', '如和']
    ], '治钦江。南宾在贞观十年改灵山，如和至景龙才转邕州。海平贞观十年已省。', '岭南道'],
    ['yi-longcheng', '义州', 'lingRegister', '龙城', [
      ['longcheng', '龙城'], ['anyi', '安义'], ['liancheng', '连城'], ['yicheng', '义城']
    ], '治龙城，贞观六年复置州。与柳州龙城县及其他同名州分别记录。', '岭南道'],
    ['luo-shicheng', '罗州', 'lingRegisterNew', '石城', [
      ['shicheng', '石城'], ['wuchuan', '吴川'], ['nanhe', '南河'], ['zhaoyi', '招义'], ['linglv', '零绿']
    ], '治石城。武德六年徙治，旧治石龙等县已转南石州。', '岭南道'],
    ['dou-xinyi', '窦州', 'lingRegisterNew', '信义', [
      ['xinyi', '信义'], ['huaide', '怀德'], ['tane', '潭峨'], ['teliang', '特亮']
    ], '治信义。贞观六年复置南扶州，取新志八年改窦州的记法。旧志旧领五县与可识别的县名数有异。', '岭南道'],
    ['xin-xinxing', '新州', 'lingRegisterNew', '新兴', [
      ['xinxing', '新兴'], ['suolu', '索卢'], ['yongshun', '永顺']
    ], '治新兴。新昌、单牒记为后省，省并年代待核。暂录两志可互证的县。', '岭南道'],
    ['feng-fengchuan', '封州', 'lingRegisterNew', '封川', [['fengchuan', '封川'], ['kaijian', '开建']],
      '治封川。旧领先后统计与新志列县有差异，封兴裁撤年及同期其他县名仍待考。', '岭南道'],
    ['shuang-shuangshui', '泷州', 'lingRegisterNew', '泷水', [['shuangshui', '泷水'], ['kaiyang', '开阳']],
      '治泷水。据新志，贞观十八年才接收药州永宁和安南。怀德当时已属窦州。', '岭南道'],
    ['yao-nanjian', '药州', 'lingRegisterNew', null, [['yongning', '永宁'], ['annan', '安南'], ['yongye', '永业']],
      '采用贞观八年改南建州、十八年废州的记法。治所和安遂县在康州复置后的隶属待考。', '岭南道'],
    ['chun-yangchun', '春州', 'lingRegister', '阳春', [['yangchun', '阳春']],
      '治阳春。流南、西城已见早期设置，撤并具体时间不详，暂采用旧领一县的记法。', '岭南道'],
    ['gao-xiping', '高州', 'lingRegister', '西平', [
      ['xiping', '西平'], ['qi-an', '齐安'], ['duling', '杜陵'], ['liangde', '良德'], ['dianbai', '电白'], ['lianjiang', '连江']
    ], '按新志高涼县于武德五年已更名西平。贞观二十三年才分置恩州并徙治良德。', '岭南道'],
    ['bian-shilong', '辩州', 'lingRegister', '石龙', [
      ['shilong', '石龙'], ['lingluo', '陵罗'], ['longhua', '龙化'], ['luobian', '罗辩']
    ], '治石龙。贞观九年由南石州改辩州，慈廉、罗肥已省。采用旧领四县口径。', '岭南道'],
    ['bai-bobai', '白州', 'lingRegisterNew', '博白', [
      ['bobai', '博白'], ['jianning', '建宁'], ['zhouluo', '周罗'], ['longhao', '龙豪']
    ], '治博白。贞观十二年已省朗平与淳良。大都置废年次待核。', '岭南道'],
    ['gong-wulin', '龚州', 'lingRegister', '武林', [
      ['wulin', '武林'], ['pingnan', '平南'], ['suijian', '隋建'], ['datong', '大同'],
      ['guiping', '桂平'], ['dabin', '大宾'], ['huanghua', '皇化']
    ], '暂按武林为开局府治。两志均记贞观十二至十三年吸收浔州三县，迁平南的确年待考。西平省县从新志。', '岭南道'],
    ['teng-yongping', '藤州', 'lingRegisterNew', '永平', [
      ['yongping', '永平'], ['anchang', '安昌'], ['ganyi', '感义'], ['liangshi', '梁石'], ['luofeng', '罗风']
    ], '按先治永平的记载，沿用旧治分期。永平转昭州、镡津重设及戎城转隶的具体年代待考。', '岭南道'],
    ['yan-anji', '燕州', 'lingRegisterNew', '安基', [['anji', '安基'], ['ningfeng', '宁风'], ['xinle', '新乐']],
      '贞观八年由泰州复名燕州并移治安基，十二年省龙阳、承恩。与幽州辖境燕州分别登记。', '岭南道'],
    ['shan-shanxian', '陕州', 'centralRegister', '陕', [
      ['shan', '陕'], ['xiao', '崤'], ['taolin', '桃林'], ['ruicheng', '芮城'], ['hebei', '河北']
    ], '治陕县。崤至贞观十四年才改硖石；芮城、河北两县于贞观元年已来属，旧府已罢。', '河南道'],
    ['guo-hongnong', '虢州', 'centralRegister', '弘农', [
      ['hongnong', '弘农'], ['wenxiang', '阌乡'], ['hucheng', '湖城'], ['zhuyang', '朱阳'], ['yucheng', '玉城'], ['lushi', '卢氏']
    ], '贞观八年废鼎州，虢州由卢氏徙治弘农。按旧志，开元前仍属河南道。', '河南道'],
    ['yu-ruyang', '豫州', 'centralRegister', '汝阳', [
      ['ruyang', '汝阳'], ['langshan', '朗山'], ['wufang', '吴房'], ['yancheng', '郾城'], ['xincai', '新蔡'],
      ['xinxi', '新息'], ['zhenyang', '真阳'], ['shangcai', '上蔡'], ['baoxin', '褒信']
    ], '治汝阳。蔡州为后起名称。吴房贞观八年复县，平舆和西平在本期均已省。旧领数量与分期县条存在差异。', '河南道'],
    ['hua-baima', '滑州', 'centralRegister', '白马', [
      ['baima', '白马'], ['weinan', '卫南'], ['weicheng', '韦城'], ['kuangcheng', '匡城'],
      ['zuocheng', '胙城'], ['suanzao', '酸枣'], ['lingchang', '灵昌']
    ], '治白马。贞观八年并长垣于匡城并接收酸枣，两唐书记酸枣转隶年次有异。', '河南道'],
    ['yun-xuchang', '郓州', 'centralRegister', '须昌', [['xuchang', '须昌'], ['yuncheng', '郓城'], ['shouzhang', '寿张']],
      '贞观八年由郓城迁州治至须昌。钜野本期属戴州。', '河南道'],
    ['ji-lu', '济州', 'centralRegister', '卢', [
      ['lu', '卢'], ['pingyin', '平阴'], ['changqing', '长清'], ['donga', '东阿'], ['yanggu', '阳谷']
    ], '治卢县。范县已改隶濮州。长清改隶齐州有贞观十七年与天宝十三载两说，均在本期开局之后。', '河南道'],
    ['dai-shanfu', '戴州', 'henanRegister', '单父', [
      ['shanfu', '单父'], ['chuqiu', '楚丘'], ['chengwu', '成武'], ['juye', '钜野'],
      ['jinxiang', '金乡'], ['fangyu', '方舆']
    ], '贞观十七年才撤州，本期仍有钜野等六县。戴州及载州写法互见，方舆尚未改名鱼台。', '河南道'],
    ['huai-henei', '怀州', 'northwestHenan', '河内', [
      ['henei', '河内'], ['wude', '武德'], ['xiuwu', '修武'], ['huojia', '获嘉'], ['wuzhi', '武陟'],
      ['wen', '温'], ['heyang', '河阳'], ['jiyuan', '济源'], ['wangwu', '王屋']
    ], '治河内，旧领九县。贞观元年罢府。温、河阳、济源、王屋于显庆二年才改隶。', '河北道'],
    ['heng-zhending', '恒州', 'northwestHenan', '真定', [
      ['zhending', '真定'], ['gaocheng', '藁城'], ['shiyi', '石邑'], ['jiumen', '九门'], ['lingshou', '灵寿'], ['xingtang', '行唐']
    ], '治真定，镇州为后起改名。藁城采用新志字形。灵寿归恒州取旧志说，新志另见隶井州。', '河北道'],
    ['jing-jingxing', '井州', 'northwestHenan', '井陉', [['jingxing', '井陉'], ['fangshan', '房山'], ['luquan', '鹿泉']],
      '贞观十七年才废州，以旧志三县为开局口径。鹿泉并、复年次有异。', '河北道'],
    ['yu-anyi', '虞州', 'centralRegister', '安邑', [['anyi', '安邑'], ['xie', '解'], ['xia', '夏'], ['tongxiang', '桐乡']],
      '治安邑，贞观十七年才罢州并分隶诸县。解县与蒲州另设的虞乡县分列。', '河东道'],
    ['tai-longmen', '泰州', 'puzhou', '龙门', [['longmen', '龙门'], ['wanquan', '万泉'], ['fenyin', '汾阴'], ['rui', '芮']],
      '治龙门，贞观十七年废州及芮县。芮县与陕州芮城县分列。', '河东道'],
    ['deng-rang', '邓州', 'shanWest', '穰', [
      ['rang', '穰'], ['nanyang', '南阳'], ['xinye', '新野'], ['xiangcheng', '向城'], ['xincheng', '新城'], ['neixiang', '内乡']
    ], '治穰县。贞观三年新城徙治临湍聚，天宝初才改县名临湍。', '山南道'],
    ['jing-diping', '静州', 'shanWest', '地平', [
      ['diping', '地平'], ['jiachuan', '嘉川'], ['damou', '大牟'], ['qinghua', '清化']
    ], '治地平，贞观十七年才废州并分四县。与岭南曾称静州的富州分别登记。', '山南道'],
    ['bo-qiao', '亳州', 'henanRegister', null, [
      ['qiao', '谯'], ['chengfu', '城父'], ['guyang', '谷阳'], ['luyi', '鹿邑'], ['cuo', '酇']
    ], '亳州与谯州同时存在。谯县在贞观十七年前另有旧治，仍以州治参考点定位亳州。谯州属县到十七年才有部分转入亳州。', '河南道'],
    ['sui-suixian', '隋州', 'shanWest', '隋', [['sui', '隋'], ['guanghua', '光化'], ['zaoyang', '枣阳']],
      '治隋县，取贞观十年自唐州转入枣阳后的隶属。沿用当时隋州字形。', '山南道'],
    ['wen-jingshan', '温州', 'shanWest', '京山', [['jingshan', '京山'], ['fushui', '富水'], ['changshou', '长寿']],
      '治京山。贞观八年废鄀州后收长寿，十七年才废温州复置郢州。与江南后起温州分列。', '山南道'],
    ['fu-mianyang', '复州', 'shanWest', '沔阳', [['mianyang', '沔阳'], ['jingling', '竟陵'], ['jianli', '监利']],
      '治沔阳，贞观七年自竟陵徙治。与治汉阳的沔州分列。', '山南道'],
    ['chao-haiyang', '潮州', 'lingRegisterNew', '海阳', [['haiyang', '海阳'], ['chaoyang', '潮阳'], ['chengxiang', '程乡']],
      '治海阳，潮阳在永徽初省之前仍存。循州都督府在贞观二年已罢。', '岭南道'],
    ['pan-dingchuan', '潘州', 'lingRegisterNew', '定川', [
      ['dingchuan', '定川'], ['nanchang', '南昌'], ['panshui', '潘水'], ['luchuan', '陆川'], ['wenshui', '温水']
    ], '暂按自南昌移定川以后、徙治茂名前入录。陆川、温水转禺州及定川、宕川转牢州的分期有异，保留待考。', '岭南道'],
    ['rang-rangjiang', '瀼州', 'lingBorder', '瀼江', [
      ['rangjiang', '瀼江'], ['boling', '波零'], ['hushan', '鹄山'], ['hongyuan', '弘远']
    ], '两志记贞观十二年置。州治在新志作瀼江，旧志作临江，有校勘异文。边界和有效控制范围待考。', '岭南道'],
    ['long-wuqin', '笼州', 'lingBorder', null, [
      ['wuqin', '武勤'], ['wuli', '武礼'], ['luolong', '罗龙'], ['funan', '扶南'], ['longe', '龙额'], ['wuguan', '武观'], ['wujiang', '武江']
    ], '贞观十二年设州。武勤与州治的共址关系及诸县治所待进一步核对。扶南县仅指州下建制。', '岭南道'],
    ['huan-zhengping', '环州', 'lingBorder', '正平', [
      ['zhengping', '正平'], ['fuling', '福零'], ['longyuan', '龙源'], ['raomian', '饶勉'],
      ['sien', '思恩'], ['wushi', '武石'], ['geliang', '歌良'], ['dumeng', '都蒙']
    ], '贞观十二年设州，以正平为州治。同名环州的关内沿革另存。边界待考。', '岭南道'],
    ['gu-leyu', '古州', 'lingBorder', null, [['leyu', '乐预'], ['gushu', '古书'], ['lexing', '乐兴']],
      '两志带出贞观十二年设州。乐预宝应才改名乐山。关内同名建制与州治确切地点分开核对。', '岭南道'],
  ];

  // These communities retained local civil administration. A governorate's recorded
  // supervision is separate from control of any site and from the state totals.
  const communities639 = [
    ['lang-rong', '郎州', 'rongCommunities', '南中地方部众', [
      ['wei', '味'], ['tongle', '同乐'], ['shengma', '升麻'], ['tongqi', '同起'],
      ['xinfeng', '新丰'], ['longdi', '陇堤'], ['quanma', '泉麻']
    ], '武德元年置南宁州，武德八年复治南中并改郎州。贞观元年罢都督，州继续存续。', '剑南道'],
    ['kun-rong', '昆州', 'rongCommunities', '南中地方部众', [
      ['yining', '益宁'], ['jinning', '晋宁'], ['anning', '安宁'], ['qinzang', '秦臧']
    ], '武德元年复州，按两唐书补齐四县。与巂州昆明县分别入录。', '剑南道'],
    ['qu-rong', '曲州', 'rongCommunities', '南中地方部众', [['zhuti', '朱提'], ['tangxing', '唐兴']],
      '武德初置恭州，八年改曲州。朱提以前称安上。', '剑南道'],
    ['xie-rong', '协州', 'rongCommunities', '南中地方部众', [['dongan', '东安'], ['xian', '西安'], ['hujin', '湖津']],
      '武德元年复置。湖津从旧志，新志作胡津。后置靖州另待定年。', '剑南道'],
    ['li-rong', '黎州', 'rongCommunities', '南中地方部众', [['liangshui', '梁水'], ['jiang', '绛']],
      '武德七年设西宁州，贞观八年改黎州。以近音异写棃校旧志黎字。与河北黎州及大足元年所置黎州分列。', '剑南道'],
    ['pan-rong', '盘州', 'rongCommunities', '南中地方部众', [
      ['futang', '附唐'], ['pingyi', '平夷'], ['panshui', '盘水']
    ], '贞观八年由西平州改盘州。西平州始置年份两志异文。', '剑南道'],
    ['zeng-rong', '曾州', 'rongCommunities', '南中地方部众', [
      ['zeng', '曾'], ['sanbu', '三部'], ['shenquan', '神泉'], ['longting', '龙亭'], ['changhe', '长和']
    ], '武德四年置，按新志分读旧志无标点县名。', '剑南道'],
    ['gou-rong', '钩州', 'rongCommunities', '南中地方部众', [['wangshui', '望水'], ['tangfeng', '唐封']],
      '武德七年置南龙州，贞观十一年改钩州。', '剑南道'],
    ['mao-rong', '髳州', 'rongCommunities', '南中地方部众', [
      ['pushui', '濮水'], ['qingling', '青蛉'], ['qixing', '岐星'], ['tongshan', '铜山']
    ], '武德四年置西濮州，贞观十一年更名。青蛉采用旧志和新志均见的沿用名称。', '剑南道'],
    ['yin-rong', '尹州', 'rongCommunities', '南中地方部众', [
      ['mayi', '马邑'], ['tianchi', '天池'], ['yanquan', '盐泉'], ['baiquan', '百泉'], ['yongquan', '涌泉']
    ], '武德四年置。与关内银州及原南尹州的岭南贵州分列。', '剑南道'],
    ['kuang-rong', '匡州', 'rongCommunities', '南中地方部众', [['bonong', '勃弄'], ['kuangchuan', '匡川']],
      '原南云州，贞观初改匡州，改名有三年和八年两说。', '剑南道'],
    ['pou-rong', '裒州', 'rongCommunities', '南中地方部众', [['yangbi', '杨彼'], ['leqiang', '乐强']],
      '武德置州，始置年有四年和七年异文。', '剑南道'],
    ['zong-rong', '宗州', 'rongCommunities', '南中地方部众', [
      ['zongju', '宗居'], ['shita', '石塔'], ['hexi', '河西']
    ], '本西宗州，贞观十一年去西字。河西县与关内同州的同名属县分别记录。', '剑南道'],
    ['mi-rong', '靡州', 'rongCommunities', '南中地方部众', [['moyu', '磨豫'], ['qibu', '七部']],
      '本西豫州，贞观三年更名。新志作縻。都督府始末待核，州先列入戎州所录督领。', '剑南道'],
    ['wei-rong', '微州', 'rongCommunities', '南中地方部众', [['shenli', '深利'], ['shibu', '十部']],
      '本西利州，贞观十一年更名。与山南利州分列。', '剑南道'],
    ['yao-rong', '姚州', 'rongCommunities', '姚州地方部众', [['lunan', '泸南'], ['changming', '长明']],
      '武德四年置。两志所载不同阶段的姚州督领需继续核验，县名依旧志。', '剑南道'],
    ['chun-tao', '淳州', 'localRegister639', '洮州境入附部众', [['suogong', '索恭'], ['wucheng', '乌城']],
      '贞观十二年设于洮州境内。之后督领和置废另待校对。', '陇右道'],
    ['ru-tao', '儒州', 'localRegister639', '拓拔部入附部众', [],
      '贞观五年置西盐州，八年改儒州。以旧洪和郡蓝川地为记名，区分同有西盐旧名的位州。', '陇右道'],
    ['cong-song', '丛州', 'localRegister639', '党项入附部众', [
      ['ningyuan', '宁远'], ['linquan', '临泉'], ['linhe', '临河']
    ], '贞观间设州。采用新志明确列出的三县，旧志五县统计及部落名断句待考。', '陇右道'],
    ['yan-stone-song', '岩州', 'longSong', '入附羌部', [['jinchi', '金池'], ['gansong', '甘松'], ['danyan', '丹岩']],
      '贞观五年置西金州，八年改岩州。与岭南岩州分列。', '陇右道'],
    ['nuo-song', '诺州', 'longSong', '入附羌部', [['nuochuan', '诺川'], ['guide', '归德'], ['liwei', '篱渭']],
      '贞观五年置。同名县另按隶属辨认。', '陇右道'],
    ['e-song', '蛾州', 'longSong', '入附羌部', [['changping', '常平'], ['nachuan', '那川']],
      '贞观五年置，州治与两县地理位置待考。', '陇右道'],
    ['peng-song', '彭州', 'localRegister639', '党项入附部众', [
      ['hongchuan', '洪川'], ['guiyuan', '归远'], ['linjin', '临津'], ['guizheng', '归正']
    ], '贞观三年设洪州，七年改彭州。与江南洪州及后来益州析置的彭州分别入录。', '陇右道'],
    ['gui-song', '轨州', 'localRegister639', '细封步赖部', [
      ['tongchuan', '通川'], ['yucheng', '玉成'], ['jinyuan', '金原'], ['eche', '俄彻']
    ], '贞观二年置。玉成从新志，旧志作玉城。州与管理军政督领的轨州都督府分别入录。', '陇右道'],
    ['gai-song', '盖州', 'localRegister639', '入附羌部', [
      ['xiangshui', '湘水'], ['hetang', '河唐'], ['quling', '曲岭'], ['kuchuan', '枯川']
    ], '贞观四年置西唐州，八年改名。州名旧志另作盍，县名按新志断为四县。督领分期有异。', '陇右道'],
    ['zhi-song', '直州', 'longSong', '入附羌部', [['jichuan', '集川'], ['xinchuan', '新川']],
      '贞观五年置西集州，八年改直州。与山南集州分列。', '陇右道'],
    ['si-song', '肆州', 'longSong', '入附羌部', [
      ['guitang', '归唐'], ['fangcong', '芳丛'], ['yanshui', '盐水'], ['moshan', '磨山']
    ], '贞观五年置。保存以地方部众自理的羁縻管理关系。', '陇右道'],
    ['wei-song', '位州', 'longSong', '入附羌部', [['weifeng', '位丰'], ['xishi', '西使']],
      '贞观四年置西盐州，八年改位州。与关内盐州分列。', '陇右道'],
    ['yu-song', '玉州', 'longSong', '入附羌部', [['yushan', '玉山'], ['daihe', '带河']],
      '贞观五年置。与山南曾设的玉州分列。', '陇右道'],
    ['zhang-song', '嶂州', 'longSong', '入附羌部', [
      ['luoping', '洛平'], ['xianchuan', '显川'], ['guichuan', '桂川'], ['xianping', '显平']
    ], '贞观四年置。新志另列静边州都督府督领，相关转隶需分年核对。', '陇右道'],
    ['you-song', '祐州', 'longSong', '入附羌部', [['kuochuan', '廓川'], ['guiding', '归定']],
      '贞观四年置。与幽州及旧名相近的建制分列。', '陇右道'],
    ['tai-song', '台州', 'longSong', '党项入附部众', [],
      '贞观六年置西沧州，八年改台州，无领县记载。与治临海的江南台州分列。', '陇右道'],
    ['qiao-song', '桥州', 'longSong', '入附羌部', [],
      '贞观六年设，无领县记载。旧志先后列多处都督督领，精确时序尚待核实。', '陇右道'],
    ['xu-song', '序州', 'longSong', '党项入附部众', [],
      '贞观十年置，无领县记载。', '陇右道'],
    ['chong-ying', '崇州', 'localRegister639', '奚可汗部', [['changli', '昌黎']],
      '武德末有崇州、贞观初又见北黎州。两志以贞观八年复名，昌黎沿用本期开局记法。', '河北道'],
    ['xian-ying', '鲜州', 'localRegister639', '奚部落', [],
      '武德五年置。宾从见较晚寄治记载，贞观时县名与治所待核。', '河北道'],
    ['yuan-pinggao-local', '缘州', 'guanRegister', '寄治平高县界的突厥部众', [],
      '贞观六年于他楼城设寄治缘州。参考平高县界定位，开局不划定寄治辖境。', '关内道'],
    ['lao-yiquan', '牢州', 'qianRegister', '黔中羁縻州部众', [
      ['yiquan', '义泉'], ['yangchuan', '洋川'], ['suiyang-past', '绥养'], ['lean', '乐安'],
      ['yilin', '宜林'], ['furong', '芙蓉'], ['yechuan', '瑘川']
    ], '取智州于贞观十一年改牢州并治义泉的记载，罢州有十六、十七年异文。绥养与夷州州治绥阳分录。', '江南道'],
    ['zang-qian', '牂州', 'qianRegister', '黔中羁縻州部众', [], '旧志记为唐初设置，领两县。县名和治所继续核对。', '江南道'],
    ['chong-qian', '充州', 'qianRegister', '黔中羁縻州部众', [], '旧志记为唐初设置，辖县分期及治所待核。', '江南道'],
    ['ying-qian', '应州', 'qianRegister', '黔中羁縻州部众', [], '旧志记为唐初设置，县名和治所待考。与安陆应州分录。', '江南道'],
    ['yan-qian', '琰州', 'qianRegister', '黔中羁縻州部众', [], '旧志记为唐初设置，县名和治所待考。', '江南道'],
    ['zhuang-qian', '庄州', 'qianRegister', '黔中羁縻州部众', [], '旧志记武德四年已入黔府督领。早期治所及升格设府年代待核。', '江南道'],
    ['lin-ling-south', '林州', 'linzhouSouth', '林邑来附部众', [['linyi', '林邑'], ['jinlong', '金龙'], ['haijie', '海界']],
      '贞观九年在驩州南界设寄治建制。林邑国仍存，林州寄治名录不代表林邑领土并入唐。确切驻地未考。', '岭南道'],
    ['yi-wing', '翼州', 'jianWing', '翼州部众', [
      ['yizhen', '翼针'], ['yishui', '翼水'], ['zuofeng', '左封']
    ], '武德六年从左封徙治翼针。州在此时为茂州属羁縻建制。'],
    ['wei-mao', '维州', 'jianWei', '入附羌部', [
      ['jinchuan', '金川'], ['dinglian', '定廉']
    ], '贞观初复置，属茂州。旧志州条和县条分别记贞观二、三年，开局沿用复置后建制。'],
    ['tu-mao', '涂州', 'jianTu', '临涂羌部', [
      ['duanyuan', '端源'], ['lintu', '临涂'], ['xilian', '悉怜']
    ], '贞观二年曾省，五年于端源戍复置。采用复置后的属县名录。'],
    ['yan-mao', '炎州', 'jianYan', '入附羌部', [
      ['dafeng', '大封'], ['muxian', '慕仙'], ['yichuan', '义川']
    ], '贞观五年置西封州，八年改称炎州。'],
    ['che-mao', '彻州', 'jianChe', '入附羌部', [
      ['wenche', '文彻'], ['eer', '俄耳'], ['wenjin', '文进']
    ], '贞观五年置，旧志记董凋贞领部入附。'],
    ['xiang-mao', '向州', 'jianXiang', '入附羌部', [['beizuo', '贝左'], ['xianger', '向贰']],
      '取贞观五年置州说，旧志另有追记督领条目。'],
    ['ran-mao', '冉州', 'jianRan', '敛才羌部', [['moshan', '磨山'], ['yuxi', '玉溪'], ['jinshui', '金水']],
      '贞观五年置西冉州，九年去西字。旧志登记四县，其中同名条目的县名待核。'],
    ['qiong-mao', '穹州', 'jianQiongLocal', '入附羌部', [],
      '贞观五年置西博州，八年改名。旧志记五县，县名待核。'],
    ['zuo-mao', '笮州', 'jianZuo', '白苟羌部', [['suidu', '遂都'], ['tingquan', '亭劝'], ['beisi', '北思']],
      '贞观七年置西恭州，八年改名。县名断句以旧志记三县分读。'],
    ['ju-song', '崌州', 'longSong', '党项部众', [['jiangyuan', '江源'], ['luoji', '洛稽']],
      '贞观元年招慰党项后置，治所待考。', '陇右道'],
    ['yi-song', '懿州', 'longSong', '党项部众', [['jidang', '吉当'], ['tangwei', '唐位']],
      '贞观五年置西吉州，八年改名。', '陇右道'],
    ['kuo-song', '阔州', 'longSong', '党项部众', [['kuoyuan', '阔源'], ['luowu', '落吴']],
      '贞观五年置，领党项户。', '陇右道'],
    ['lin-song', '麟州', 'longSong', '入附羌部', [
      ['xiachuan', '硖川'], ['heshan', '和善'], ['lianju', '敛具'], ['xiayuan', '硖源'],
      ['sanjiao', '三交'], ['ligong', '利恭'], ['dongling', '东陵']
    ], '贞观五年置西麟州，八年去西字。与北方麟州分开。', '陇右道'],
    ['ya-song', '雅州', 'longSong', '入附羌部', [['xincheng', '新城'], ['sanquan', '三泉'], ['shilong', '石陇']],
      '贞观五年置西雅州，八年去西字。与治严道的剑南雅州分开。', '陇右道'],
    ['ke-song', '可州', 'longSong', '党项部众', [['yicheng', '义诚'], ['qinghua', '清化'], ['jingfang', '静方']],
      '贞观四年置西义州，八年改名。', '陇右道'],
    ['yuan-song', '远州', 'longSong', '入附羌部', [['luoshui', '罗水'], ['xiaobuchuan', '小部川']],
      '贞观四年置。', '陇右道'],
    ['feng-song', '奉州', 'longSong', '入附羌部', [['fengde', '奉德'], ['sian', '思安'], ['yongci', '永慈']],
      '贞观三年置西仁州，八年改名。', '陇右道']
  ];

  const prefectureSeats639 = [
    ['jiang-hedong', [111.21615, 35.61641], '正平参考点取今新绛一带。', 'tgaz639'],
    ['jin-pingyang', [111.51543, 36.07804], '临汾参考点取平阳古城一带。', 'tgaz639'],
    ['xi-hedong', [110.93065, 36.68763], '隰川参考点取今隰县一带。', 'tgaz639'],
    ['fen-bing', [111.77903, 37.26340], '隰城参考点取今汾阳一带。', 'tgaz639'],
    ['luu-hedong', [111.72808, 36.56382], '霍邑参考点取今霍州一带。', 'tgaz639'],
    ['ci-hedong', [110.67517, 36.09563], '吉昌参考点取今吉县一带。', 'tgaz639'],
    ['lu-hedong', [113.10349, 36.18354], '上党参考点取今长治古城一带。', 'tgaz639'],
    ['han-hedong', [113.04076, 36.53459], '襄垣参考点取今襄垣一带。', 'tgaz639'],
    ['ze-hedong', [112.83916, 35.50432], '晋城参考点取今晋城古城一带。', 'tgaz639'],
    ['qin-hedong', [112.32956, 36.49712], '沁源参考点取沁河上游。', 'tgaz639'],
    ['ji-hedong', [113.36811, 37.07428], '辽山参考点取今左权一带。', 'tgaz639'],
    ['yu-hedong', [114.22922, 39.43774], '贞观五年迁治后的参考点取今蔚县一带。', 'tgaz639'],
    ['xin-hedong', [112.73120, 38.39856], '秀容参考点取今忻州古城一带。', 'tgaz639'],
    ['lan-hedong', [111.69323, 38.39095], '宜芳参考点取今岚县旧城一带。', 'tgaz639'],
    ['shi-hedong', [111.13518, 37.51011], '离石参考点取今离石一带。', 'tgaz639'],
    ['shuo-hedong', [112.42152, 39.30807], '善阳参考点取今朔州旧城一带。', 'tgaz639'],
    ['xiang-hebei', [114.34550, 36.09834], '安阳参考点取今安阳旧城一带。', 'tgaz639'],
    ['wei-ji', [115.11642, 36.41840], '贵乡参考点取今大名一带，具体城址仍待核。', 'tgaz639'],
    ['bo-hebei', [115.98869, 36.44774], '聊城参考点取今聊城一带。', 'tgaz639'],
    ['ming-hebei', [114.72307, 36.70103], '永年参考点取今永年广府一带。', 'tgaz639'],
    ['xing-hebei', 17, '龙冈参考点沿用今邢台旧城一带。'],
    ['wei-jiujun', [114.07027, 35.41038], '汲县参考点取今卫辉一带。', 'tgaz639'],
    ['li-liyang', [114.54432, 35.66839], '黎阳参考点取今浚县一带。', 'tgaz639'],
    ['bei-hebei', [115.58614, 37.08367], '清河参考点取今清河古城一带。', 'tgaz639'],
    ['zhao-hebei', [114.77218, 37.75293], '平棘参考点取今赵县一带。', 'tgaz639'],
    ['ji-xindu', [115.56381, 37.56598], '信都参考点取今冀州旧城一带。', 'tgaz639'],
    ['shen-hebei', [115.73602, 38.24599], '饶阳参考点取今饶阳一带。', 'tgaz639'],
    ['ding-hebei', [114.97504, 38.52006], '安喜参考点取今定州一带。', 'tgaz639'],
    ['yi-hebei', [115.49348, 39.34904], '易县参考点取今易县一带。', 'tgaz639'],
    ['ying-hebei', [116.08553, 38.43570], '河间参考点取今河间一带。', 'tgaz639'],
    ['de-hebei', [116.57841, 37.33210], '安德参考点取今德州陵城一带。', 'tgaz639'],
    ['zheng-henan', [113.64131, 34.75808], '管城参考点取今郑州古城一带。', 'tgaz639'],
    ['ru-henan', [112.83702, 34.16176], '梁县参考点取今汝州市区一带。', 'tgaz639'],
    ['xu-xuchang', [113.81975, 34.03139], '长社参考点取今许昌旧城一带。', 'tgaz639'],
    ['bian-henan', 22, '浚仪参考点取今开封旧城一带。'],
    ['chen-henan', [114.88245, 33.73398], '宛丘参考点取今淮阳古城一带。', 'tgaz639'],
    ['song-henan', [115.64607, 34.44766], '宋城参考点取今商丘古城一带。', 'tgaz639'],
    ['cao-henan', [115.56662, 35.07399], '济阴参考点取今菏泽西南一带。', 'tgaz639'],
    ['si-dong', 23, '宿预大概位于今宿迁一带。河道变迁，早期州治确址待考。'],
    ['hai-henan', [119.12601, 34.58221], '朐山参考点取今连云港海州古城一带。', 'tgaz639'],
    ['yan-henan', [116.82370, 35.55670], '瑕丘参考点取今兖州古城一带。', 'tgaz639'],
    ['xu-peng', [117.18768, 34.26963], '彭城参考点取今徐州古城一带。', 'tgaz639'],
    ['yi-henan', [118.34095, 35.07156], '临沂参考点取今临沂旧城一带。', 'tgaz639'],
    ['mi-henan', [119.40398, 35.99336], '诸城参考点取今诸城旧城一带。', 'tgaz639'],
    ['qi-henan', 5, '历城参考点沿用今济南旧城一带。'],
    ['qing-henan', [118.47236, 36.68287], '益都参考点取今青州古城一带。', 'tgaz639'],
    ['zi-henan', [118.01110, 36.69828], '淄川参考点取今淄川旧城一带。', 'tgaz639'],
    ['lai-henan', [119.93800, 37.17543], '掖县参考点取今莱州旧城一带。', 'tgaz639'],
    ['yin-henan', [115.80901, 32.90306], '汝阴参考点取今阜阳颍州一带。', 'tgaz639'],
    ['guang-ling', 10, '治南海，参考点取今广州古城一带。'],
    ['jiao-ling', [105.850, 21.034], '取今河内一带参考点。', 'jiaozhouSite'],
    ['ai-ling', [105.813, 19.852], '取今清化一带参考点。', 'aizhouSite'],
    ['huan-ling', [105.6734, 18.671], '取今荣市一带参考点。', 'huanzhouSite'],
    ['yan-ling-south', [105.570, 19.0031], '取今乂安一带参考点。', 'yanzhouSouthSite'],
    ['feng-ling-south', [105.256, 21.419], '取今红河与泸江汇合区域的参考点。', 'fengzhouSouthSite'],
    ['yi-shu', 6, '以成都旧城一带约定位。'],
    ['qiong-shu', [103.69, 30.40], '治依政，参考点取今邛崃羊安一带。现代行政区坐标只作方位参考。'],
    ['mian-shu', [104.74, 31.46], '治巴西，参考点取今绵阳旧城一带。'],
    ['mei-shu', [103.83, 30.05], '治通义，参考点取今眉山东坡旧城一带。'],
    ['long-lang', [105.97, 31.58], '治阆中，参考点取阆中古城一带。'],
    ['guo-shu', [106.09, 30.80], '治南充，参考点取今南充旧城一带。'],
    ['jia-shu', [103.77, 29.55], '治龙游，参考点取今乐山旧城一带。'],
    ['ya-shu', [103.00, 29.98], '治严道，参考点取今雅安雨城区一带，和汉晋严道的旧址分开理解。'],
    ['lu-shu', [105.44, 28.89], '治泸川，参考点取今泸州旧城一带。'],
    ['rong-bodao', [104.62, 28.76], '治僰道，参考点取今宜宾旧城一带。'],
    ['mao-shu', [103.84, 31.68], '治汶山，参考点取今茂县凤仪一带。'],
    ['xi-jian', [102.27, 27.90], '治越巂，参考点取今西昌旧城一带。'],
    ['song-min', [103.60, 32.64], '治嘉诚，参考点取今松潘老城一带。'],
    ['liang-han', 19, '治南郑，参考点取今汉中旧城一带。'],
    ['li-han', 20, '治绵谷，参考点取今广元旧城一带。'],
    ['xiang-han', 21, '治襄阳，参考点取襄阳古城一带。'],
    ['jing-han', 7, '治江陵，参考点取江陵旧城一带。'],
    ['ba-han', [106.77, 31.85], '治化城，参考点取今巴中旧城一带。'],
    ['jin-han', [109.01, 32.68], '治西城，参考点取今安康旧城一带。'],
    ['yu-ba', [106.57, 29.56], '治巴县，参考点取今重庆渝中一带。'],
    ['e-chu', [114.30, 30.55], '治江夏，参考点取今武汉武昌旧城一带。'],
    ['yue-chu', [113.10, 29.36], '治巴陵，参考点取今岳阳旧城一带。'],
    ['li-chu', [111.76, 29.64], '治澧阳，参考点取今澧县旧城一带。'],
    ['tai-linhai', [121.12060, 28.84313], '临海参考点取今临海旧城一带。', 'tgaz639'],
    ['wu-jinhua', [119.64992, 29.10471], '金华参考点取今金华旧城一带。', 'tgaz639'],
    ['kuo-kuocang', [119.93570, 28.44851], '括苍参考点取今丽水旧城一带。', 'tgaz639'],
    ['mu-zhishan', [118.96516, 29.61229], '雉山参考点取今淳安境新安江水库一带。', 'tgaz639'],
    ['rao-poyang', [116.66383, 28.99417], '鄱阳参考点取今鄱阳旧城一带。', 'tgaz639'],
    ['qian-gan', [114.93248, 25.84700], '赣县参考点取今赣州旧城一带。', 'tgaz639'],
    ['fu-linchuan', [116.33858, 27.98513], '临川参考点取今抚州旧城一带。', 'tgaz639'],
    ['ji-luling', [115.13931, 27.33241], '庐陵参考点取迁治前的子阳城一带。', 'tgaz639'],
    ['jiang-xunyang', [115.98568, 29.72236], '浔阳参考点取今九江旧城一带。', 'tgaz639'],
    ['yuan-yichun', [114.39896, 27.79190], '宜春参考点取今宜春旧城一带。', 'tgaz639'],
    ['tan-changsha', [112.97813, 28.19820], '长沙参考点取今长沙旧城一带。', 'tgaz639'],
    ['heng-linzheng', [112.59704, 26.90162], '临蒸参考点取今衡阳旧城一带。', 'tgaz639'],
    ['yong-lingling', [111.61256, 26.21034], '零陵参考点取今零陵旧城一带。', 'tgaz639'],
    ['dao-yingdao', [111.37109, 25.57253], '营道参考点取今道县旧城一带。', 'tgaz639'],
    ['chen-chengui', [113.02514, 25.80272], '郴县参考点取今郴州旧城一带。', 'tgaz639'],
    ['shao-shaoyang', [111.47494, 27.24932], '邵阳参考点取今邵阳旧城一带。', 'tgaz639'],
    ['lian-guiyang', [112.37812, 24.77970], '桂阳参考点取今连州旧城一带。', 'tgaz639'],
    ['qian-pengshui', [108.17096, 29.29206], '彭水参考点取今彭水旧城一带。', 'tgaz639'],
    ['chen-yuanling', [110.39697, 28.45819], '沅陵参考点取今沅陵旧城一带。', 'tgaz639'],
    ['shi-qingjiang', [109.47861, 30.27226], '清江参考点取今恩施旧城一带。', 'tgaz639'],
    ['wu-longbiao', [109.81185, 27.19513], '龙标参考点依唐初州治记录，古城范围待考。', 'tgaz639'],
    ['yi-suiyang', [107.72446, 27.97121], '绥阳参考点取 TGAZ 所录旧址一带。', 'tgaz639'],
    ['bo-gongshui', [106.93160, 27.69562], '恭水参考点取 TGAZ 所录旧址一带。', 'tgaz639'],
    ['si-wuchuan', [108.49393, 28.56075], '务川参考点取 TGAZ 所录旧址一带。', 'tgaz639'],
    ['fei-fuchuan', [108.24183, 27.94015], '涪川参考点取 TGAZ 所录旧址一带。', 'tgaz639'],
    ['nan-longyang', [106.64256, 29.03938], '隆阳参考点取 TGAZ 所录旧址一带。', 'tgaz639'],
    ['guang-guangshan', [114.89877, 32.00970], '光山参考点取迁定城之前的州治一带。', 'tgaz639'],
    ['qi-qichun', [115.47425, 30.30481], '蕲春参考点取今蕲州旧城一带。', 'tgaz639'],
    ['shen-yiyang', [114.06924, 32.13112], '义阳参考点取今信阳旧城一带。', 'tgaz639'],
    ['huang-huanggang', [114.79912, 30.84584], '黄冈参考点取今武汉新洲一带，为唐末迁治前位置。', 'tgaz639'],
    ['an-anlu', [113.68892, 31.26371], '安陆参考点取今安陆旧城一带。', 'tgaz639'],
    ['mian-hanyang', [114.26899, 30.55224], '汉阳参考点取今武汉汉阳旧城一带。', 'tgaz639'],
    ['quan-min', [119.32158, 26.07395], '闽县参考点取今福州旧城一带。', 'tgaz639'],
    ['jian-jianan', [118.32378, 27.03886], '建安参考点取今建瓯旧城一带。', 'tgaz639'],
    ['hua-zheng', [109.75989, 34.51963], '郑县参考点取今华州旧城一带。', 'tgaz639'],
    ['tong-fengyi', [109.93905, 34.79724], '冯翊参考点取今大荔旧城一带。', 'tgaz639'],
    ['qi-yong', [107.38592, 34.52252], '雍县参考点取今凤翔旧城一带。', 'tgaz639'],
    ['long-qianyuan', [106.85296, 34.89141], '汧源参考点取今陇县旧城一带。', 'tgaz639'],
    ['bin-xinping', [108.07799, 35.03966], '新平参考点取今彬州旧城一带。', 'tgaz639'],
    ['jing-anding', [107.36339, 35.32881], '安定参考点取泾州旧城一带。', 'tgaz639'],
    ['ning-dingan', [107.93047, 35.50143], '定安参考点取今宁县旧城一带。', 'tgaz639'],
    ['yuan-pinggao', [106.27810, 36.01410], '平高参考点取今固原旧城一带。', 'tgaz639'],
    ['qing-honghua', [107.87602, 36.00516], '弘化参考点取今庆城旧城一带。', 'tgaz639'],
    ['fu-luojiao', [109.36716, 35.99563], '洛交参考点取今富县旧城一带。', 'tgaz639'],
    ['fang-zhongbu', [109.61326, 35.57102], '中部参考点取 TGAZ 所录杏城一带。', 'tgaz639'],
    ['dan-yichuan', [110.13022, 36.28440], '义川参考点取今宜川旧城一带。', 'tgaz639'],
    ['yan-fushi', [109.46991, 36.59181], '肤施参考点取今延安旧城一带。', 'tgaz639'],
    ['sheng-yulin', [110.79623, 39.76624], '榆林参考点取今托克托旧城区一带。', 'tgaz639'],
    ['cheng-shanglu', [105.17829, 34.19136], '上禄参考点取 TGAZ 所录旧址一带。', 'tgaz639'],
    ['wei-xiangwu', [104.65988, 34.98360], '襄武参考点取今陇西旧城一带。', 'tgaz639'],
    ['wu-jiangli', [104.92928, 33.39484], '将利参考点取 TGAZ 所录旧址一带。', 'tgaz639'],
    ['tao-lintan', [103.35958, 34.68872], '临潭参考点取贞观复移的洮阳旧城一带。', 'tgaz639'],
    ['min-yile', [104.03025, 34.43646], '溢乐参考点取今岷县旧城一带。', 'tgaz639'],
    ['die-hechuan', [103.21825, 34.06211], '合川参考点取 TGAZ 所录交戍城一带。', 'tgaz639'],
    ['dang-huaidao', [104.36540, 33.79080], '怀道参考点取 TGAZ 所录旧址一带。', 'tgaz639'],
    ['feng-han', [106.62294, 33.94525], '梁泉参考点取凤州旧城一带。', 'tgaz639'],
    ['tong-ba', [107.50009, 31.22697], '通川参考点取今达州旧城一带。', 'tgaz639'],
    ['ji-han', [106.83276, 32.36176], '难江参考点取今南江旧城一带。', 'tgaz639'],
    ['peng-ba', [106.58998, 31.36639], '良山参考点取迁治前的州治一带。', 'tgaz639'],
    ['bi-han', [107.24596, 31.92513], '诺水参考点取今通江旧城一带。', 'tgaz639'],
    ['shang-shangluo', [109.93246, 33.86989], '上洛参考点取今商州旧城一带。', 'tgaz639'],
    ['gui-zigui', [110.69416, 30.99962], '秭归参考点取旧县城遗址一带。', 'tgaz639'],
    ['wan-nanpu', [108.37360, 30.81286], '南浦参考点取今万州旧城一带。', 'tgaz639'],
    ['zhong-linjiang', [108.03158, 30.29858], '临江参考点取今忠县旧城一带。', 'tgaz639'],
    ['fu-fuling', [107.39096, 29.70278], '涪陵参考点取今涪陵旧城一带。', 'tgaz639'],
    ['gui-ling', [110.28626, 25.28006], '临桂参考点取今桂林旧城一带。', 'tgaz639'],
    ['he-linhe', [111.65885, 24.33682], '临贺参考点取临贺故城一带。', 'tgaz639'],
    ['zhao-pingle', [110.63487, 24.64235], '平乐参考点取今平乐旧城一带。', 'tgaz639'],
    ['fu-longping', [110.80361, 24.16912], '龙平参考点取 TGAZ 所录旧址一带。', 'tgaz639'],
    ['meng-lishan', [110.57577, 24.11503], '立山参考点取 TGAZ 所录旧址一带。', 'tgaz639'],
    ['xiang-wuhua', [109.88030, 24.07734], '武化参考点取迁治后的州治一带。', 'tgaz639'],
    ['liu-maping', [109.40440, 24.30999], '马平参考点取今柳州旧城一带。', 'tgaz639'],
    ['rong-rongshui', [109.24854, 25.06544], '融水参考点取今融水旧城一带。', 'tgaz639'],
    ['yong-xuanhua', [108.31185, 22.79288], '宣化参考点取今南宁旧城一带。', 'tgaz639'],
    ['heng-ningpu', [109.25940, 22.67920], '宁浦参考点取 TGAZ 所录旧址一带。', 'tgaz639'],
    ['bin-lingfang', [108.83554, 23.18870], '岭方参考点取 TGAZ 所录旧址一带。', 'tgaz639'],
    ['cheng-shanglin', [108.59114, 23.44216], '上林参考点取 TGAZ 所录旧址一带。', 'tgaz639'],
    ['xiu-changlin', [110.07166, 23.39457], '常林参考点取贞观迁治后的归诚故城一带。', 'tgaz639'],
    ['qin-qinjiang', [108.62, 21.97], '钦江参考点沿用旧图的钦州治所位置，城址范围待核。'],
    ['yi-longcheng', [111.00085, 22.92906], '龙城参考点取 TGAZ 所录旧址一带。', 'tgaz639'],
    ['luo-shicheng', [110.32371, 21.74403], '石城参考点取今廉江一带。', 'tgaz639'],
    ['dou-xinyi', [110.87321, 22.20830], '信义参考点取 TGAZ 所录旧址一带。', 'tgaz639'],
    ['xin-xinxing', [112.22508, 22.70292], '新兴参考点取今新兴旧城一带。', 'tgaz639'],
    ['feng-fengchuan', [111.50941, 23.40005], '封川参考点取 TGAZ 所录封水入江口附近。', 'tgaz639'],
    ['chun-yangchun', [111.79068, 22.17591], '阳春参考点取今阳春旧城一带。', 'tgaz639'],
    ['gao-xiping', [111.88705, 21.86499], '西平参考点取贞观二十三年迁治前的旧址。', 'tgaz639'],
    ['bian-shilong', [110.62531, 21.65403], '石龙参考点取今化州旧城一带。', 'tgaz639'],
    ['bai-bobai', [109.97141, 22.27587], '博白参考点取今博白旧城一带。', 'tgaz639'],
    ['shan-shanxian', [111.36268, 34.65606], '陕县参考点取 TGAZ 所录旧城区一带。', 'tgaz639'],
    ['guo-hongnong', [110.86538, 34.52751], '弘农参考点取 TGAZ 所录迁治后的州治一带。', 'tgaz639'],
    ['yu-ruyang', [114.34600, 33.00754], '汝阳参考点取今汝南旧城一带。', 'tgaz639'],
    ['hua-baima', [114.62544, 35.62207], '白马参考点取滑台古城一带。', 'tgaz639'],
    ['yun-xuchang', [116.42073, 35.92291], '须昌参考点取贞观迁治后的东平一带。', 'tgaz639'],
    ['ji-lu', [116.59802, 36.39659], '卢县参考点取 TGAZ 所录旧址一带。', 'tgaz639'],
    ['dai-shanfu', [116.07925, 34.79790], '单父参考点取今单县旧城一带。', 'tgaz639'],
    ['huai-henei', [112.93699, 35.08930], '河内参考点取今沁阳旧城一带。', 'tgaz639'],
    ['heng-zhending', [114.56364, 38.14011], '真定参考点取今正定旧城一带。', 'tgaz639'],
    ['yu-anyi', [111.04242, 35.06200], '安邑参考点取今运城安邑一带。', 'tgaz639'],
    ['tai-longmen', [110.66239, 35.57609], '龙门参考点取今河津一带。', 'tgaz639'],
    ['deng-rang', [112.08096, 32.68483], '穰县参考点取今邓州旧城一带。', 'tgaz639'],
    ['jing-diping', [106.42335, 32.12825], '地平参考点取 TGAZ 所录旧址一带。', 'tgaz639'],
    ['bo-qiao', [115.77091, 33.87929], '州治参考点取今亳州旧城一带。贞观十七年前县治是否共址仍待核。', 'tgaz639'],
    ['sui-suixian', [113.36982, 31.71511], '隋县参考点取今随州旧城一带。', 'tgaz639'],
    ['wen-jingshan', [113.11685, 31.02481], '京山参考点取 TGAZ 所录旧址一带。', 'tgaz639'],
    ['fu-mianyang', [113.23660, 30.18954], '沔阳参考点取贞观迁治后的旧址一带。', 'tgaz639'],
    ['chao-haiyang', [116.63666, 23.66771], '海阳参考点取今潮州旧城一带。', 'tgaz639'],
    ['rang-rangjiang', [107.71925, 22.01563], '州治参考点沿用地名库约址，具体城址待考。', 'tgaz639'],
    ['huan-zhengping', [108.23782, 24.83764], '正平参考点取地名库约址，历史范围待考。', 'tgaz639'],
    ['yan-ling', [107.59183, 37.59266], '五原参考点取 TGAZ 所录贞观复州后的旧址。', 'tgaz639'],
    ['sui-north', [110.25407, 37.50098], '上县参考点取迁治后的绥德古城一带。', 'tgaz639'],
    ['kuo-long', [101.97263, 36.04010], '化隆参考点取 TGAZ 所录廓州旧址一带。', 'tgaz639'],
    ['ping-liao', [118.86195, 39.87732], '卢龙参考点取今卢龙旧城附近。', 'tgaz639'],
    ['tan-you', [116.84046, 40.37148], '密云参考点取 TGAZ 所录旧址一带。', 'tgaz639'],
    ['gui-you', [115.72881, 40.32557], '怀戎参考点取按贞观迁治分期记录的旧址。', 'tgaz639'],
    ['chu-huai', [119.14111, 33.50279], '山阳参考点取今淮安旧城一带。', 'tgaz639'],
    ['chu-ting', [118.30416, 32.31699], '清流参考点取今滁州旧城一带。', 'tgaz639'],
    ['he-huai', [118.36112, 31.71422], '历阳参考点取今和县旧城一带。', 'tgaz639'],
    ['hao-huai', [117.64022, 32.90163], '钟离参考点取 TGAZ 所录旧址一带。', 'tgaz639'],
    ['lu-huai', [117.27646, 31.86446], '合肥参考点取今合肥旧城一带。', 'tgaz639'],
    ['shu-huai', [116.56720, 30.63035], '怀宁参考点取今潜山古皖城一带。', 'tgaz639'],
    ['shou-huai', [116.77711, 32.57575], '寿春参考点取今寿县旧城一带。', 'tgaz639'],
    ['she-south', [118.43394, 29.86577], '歙县参考点取今歙县旧城一带。', 'tgaz639'],
    ['qiao-henan', [116.44054, 33.81089], '临涣参考点取地名库所录早期州治，具体旧城范围待考。', 'tgaz639'],
    ['tang-biyang', [113.31919, 32.72317], '比阳参考点取今泌阳旧城一带。', 'tgaz639'],
    ['shao-ling', [113.60342, 24.81021], '曲江参考点取今韶州旧城一带。', 'tgaz639'],
    ['xun-ling', [114.41498, 23.08979], '归善参考点取今惠州旧城一带。', 'tgaz639'],
    ['gang-ling', [113.03840, 22.52658], '新会参考点取今新会旧城一带。', 'tgaz639'],
    ['duan-ling', [112.45316, 23.05692], '高要参考点取今肇庆旧城一带。', 'tgaz639'],
    ['kang-ling', [111.77102, 23.14679], '端溪参考点取今德庆旧城一带。', 'tgaz639'],
    ['wu-ling', [111.30857, 23.48690], '苍梧参考点取今梧州旧城一带。', 'tgaz639'],
    ['rong-ling', [110.34752, 22.71418], '北流参考点取迁治普宁之前的旧址。', 'tgaz639'],
    ['lei-ling', [110.08791, 20.90196], '海康参考点取今雷州旧城一带。', 'tgaz639'],
    ['shi-shu', [105.46332, 32.03340], '普安参考点取今剑阁普安古城一带。', 'tgaz639'],
    ['zi-shu', [105.08757, 31.09462], '郪县参考点取 TGAZ 所录旧址一带。', 'tgaz639'],
    ['sui-shu', [105.57021, 30.50392], '方义参考点取今遂宁旧城一带。', 'tgaz639'],
    ['pu-shu', [105.32452, 30.11270], '安岳参考点取 TGAZ 所录旧址一带。', 'tgaz639'],
    ['ling-shu', [104.14377, 30.00445], '仁寿参考点取今仁寿旧城一带。', 'tgaz639'],
    ['zi-ziyang', [104.84836, 29.78475], '磐石参考点取今资中旧城一带。', 'tgaz639'],
    ['rong-shu', [104.11562, 29.45124], '大牢参考点取贞观复州期的旧址。', 'tgaz639'],
    ['jian-yangan', [104.55041, 30.39027], '阳安参考点取今简阳旧城一带。', 'tgaz639'],
    ['wen-min', [104.67808, 32.94800], '曲水参考点取今文县旧城一带。', 'tgaz639'],
    ['fu-min', [104.22585, 33.25882], '同昌参考点取 TGAZ 所录旧址一带。', 'tgaz639'],
    ['long-min', [104.82484, 32.19813], '江油参考点取 TGAZ 所录唐初旧址。', 'tgaz639'],
    ['yang-han', [107.76037, 32.99027], '贞观州治西乡参考点取迁治前旧址。', 'tgaz639'],
    ['he-ba', [106.25956, 30.00394], '石镜参考点取今合川旧城一带。', 'tgaz639'],
    ['kai-ba', [108.41950, 31.18791], '盛山参考点取今开州旧城一带。', 'tgaz639'],
    ['qu-ba', [106.96224, 30.84433], '流江参考点取今渠县旧城一带。', 'tgaz639'],
    ['fang-han', [110.72715, 32.05897], '房陵参考点取贞观十年迁治后的旧址。', 'tgaz639'],
    ['xia-han', [111.28713, 30.70423], '夷陵参考点取贞观九年迁治后宜昌旧城一带。', 'tgaz639'],
    ['kui-ba', [109.52513, 31.05475], '人复参考点取今奉节旧城一带。', 'tgaz639'],
    ['lang-chu', [111.69130, 29.03481], '武陵参考点取今常德旧城一带。', 'tgaz639'],
    ['long-wuqin', [107.90538, 22.64334], '地名库所录早期州治约址。与武勤县共址的记载待核。', 'tgaz639'],
    ['gu-leyu', [108.51667, 25.92254], '地名库所录早期州治约址。各县分别定位待核。', 'tgaz639'],
    ['cang-hebei', [117.02410, 38.20913], '按贞观元年迁回清池的记载，用清池县考订点，取今沧县旧州一带。', 'tgaz639'],
    ['guan-hebei', [116.41618, 37.92406], '州治参考点取今阜城西南一带的弓高故城。', 'tgaz639'],
    ['jing-jingxing', [114.04595, 38.19603], '州治参考点取 TGAZ 所录贞观井陉县旧址。', 'tgaz639'],
    ['pu-henan', [115.50356, 35.67287], '州治参考点按旧志取鄄城古城，采用地名库的鄄城县点。', 'tgaz639'],
    ['xing-han', [106.16131, 33.33240], '州治参考点用顺政县记载，取今略阳旧城一带。', 'tgaz639'],
    ['jun-han', [111.16658, 32.68161], '取地名库记录的迁治前的武当县延岑城。', 'tgaz639'],
    ['lian-ling', [109.47007, 21.91326], '州治参考点取北宋移治前的合浦旧县城一带。', 'tgaz639'],
    ['gui-yuping', [109.60844, 23.09909], '州治参考点基于郁平县地理记录，取今贵港旧城一带。', 'tgaz639'],
    ['shuang-shuangshui', [111.43831, 22.54706], '州治参考点取正式关联泷州的泷水县旧城。', 'tgaz639'],
    ['gong-wulin', [110.58173, 23.51466], '以武林县治所约址标记，另有此期已迁平南的可能。', 'tgaz639'],
    ['yan-anji', [110.73591, 23.47564], '按迁安基的沿革采用安基县参考点。', 'tgaz639'],
    ['pan-dingchuan', [109.96384, 22.60781], '以定川县治所约址标记，与贞观后期迁治茂名的记录区分。', 'tgaz639']
  ];

  const governorates639 = [
    ['gao-xiping-office', '高州都督府', 'gao-xiping', 'lingRegister', null,
      ['gao-xiping', 'chun-yangchun', 'luo-shicheng', 'bian-shilong']],
    ['gong-wulin-office', '龚州都督府', 'gong-wulin', 'lingRegister', 'gui-ling-office',
      ['gong-wulin', 'meng-lishan', 'bin-lingfang', 'cheng-shanglin', 'yan-anji']],
    ['gui-ling-office', '桂州都督府', 'gui-ling', 'lingRegister', null, [
      'gui-ling', 'zhao-pingle', 'he-linhe', 'fu-longping', 'wu-ling', 'rong-ling', 'lian-ling', 'xiu-changlin',
      'qin-qinjiang', 'heng-ningpu', 'yong-xuanhua', 'rong-rongshui', 'liu-maping', 'gui-yuping', 'xiang-wuhua', 'bin-lingfang',
      'teng-yongping', 'bai-bobai'
    ]],
    ['yong-xuanhua-office', '邕州都督府', 'yong-xuanhua', 'lingRegister', 'gui-ling-office', ['yong-xuanhua']],
    ['die-hechuan-office', '叠州都督府', 'die-hechuan', 'longyou', null,
      ['die-hechuan', 'min-yile', 'tao-lintan', 'dang-huaidao']],
    ['yuan-pinggao-office', '原州都督府', 'yuan-pinggao', 'guanRegister', null,
      ['yuan-pinggao', 'qing-honghua', 'huining-hui', 'yin-north']],
    ['fu-luojiao-office', '鄜州都督府', 'fu-luojiao', 'fuCommand', null,
      ['fu-luojiao', 'fang-zhongbu', 'yan-fushi']],
    ['sheng-yulin-office', '胜州都督府', 'sheng-yulin', 'kuodi', null, ['sheng-yulin']],
    ['qian-pengshui-office', '黔州都督府', 'qian-pengshui', 'qianCommand', null, [
      'qian-pengshui', 'si-wuchuan', 'chen-yuanling', 'shi-qingjiang', 'lao-yiquan', 'fei-fuchuan', 'yi-suiyang',
      'wu-longbiao', 'ying-qian', 'bo-gongshui', 'chong-qian', 'zhuang-qian', 'zang-qian', 'yan-qian'
    ]],
    ['tan-changsha-office', '潭州都督府', 'tan-changsha', 'jiangXiang', null,
      ['tan-changsha', 'heng-linzheng', 'chen-chengui', 'lian-guiyang', 'yong-lingling', 'shao-shaoyang', 'dao-yingdao']],
    ['lu-hedong-office', '潞州都督府', 'lu-hedong', 'hedongRegister', null, ['lu-hedong']],
    ['xiang-hebei-office', '相州都督府', 'xiang-hebei', 'hebeiRegister', null,
      ['xiang-hebei', 'wei-jiujun', 'li-liyang', 'wei-ji', 'ming-hebei', 'xing-hebei', 'bei-hebei']],
    ['xu-xuchang-office', '许州都督府', 'xu-xuchang', 'henanRegister', null, ['xu-xuchang', 'tang-biyang', 'chen-henan', 'yin-henan']],
    ['xu-peng-office', '徐州都督府', 'xu-peng', 'henanRegister', null, ['xu-peng', 'si-dong', 'qiao-henan']],
    ['qi-henan-office', '齐州都督府', 'qi-henan', 'henanRegister', null, ['qi-henan', 'qing-henan', 'zi-henan', 'lai-henan', 'mi-henan']],
    ['guang-ling-office', '广州都督府', 'guang-ling', 'guangzhou', null,
      ['guang-ling', 'shao-ling', 'xun-ling', 'gang-ling', 'duan-ling', 'kang-ling', 'lei-ling', 'dan']],
    ['jiao-ling-office', '交州都督府', 'jiao-ling', 'jiaozhou', null, ['jiao-ling', 'feng-ling-south', 'ai-ling', 'huan-ling']],
    ['huan-ling-office', '驩州都督府', 'huan-ling', 'huanzhou', null,
      ['huan-ling', 'yan-ling-south', 'lin-ling-south', 'jing-ling-south']],
    ['yi-shu-office', '益州都督府', 'yi-shu', 'jianYi', null,
      ['yi-shu', 'mian-shu', 'jian-yangan', 'jia-shu', 'ling-shu', 'ya-shu', 'mei-shu', 'qiong-shu']],
    ['mao-shu-office', '茂州都督府', 'mao-shu', 'jianMao', 'yi-shu-office',
      ['mao-shu', ...communities639.filter(row => row[0].endsWith('-mao') || row[0] === 'yi-wing').map(row => row[0])]],
    ['xi-jian-office', '巂州都督府', 'xi-jian', 'jianXi', 'yi-shu-office', ['xi-jian']],
    ['sui-shu-office', '遂州都督府', 'sui-shu', 'jianSui', null, ['sui-shu', 'guo-shu', 'pu-shu', 'he-ba']],
    ['lu-shu-office', '泸州都督府', 'lu-shu', 'jianLu', null, ['lu-shu']],
    ['rong-bodao-office', '戎州都督府', 'rong-bodao', 'jianRongBodao', null,
      ['rong-bodao', ...communities639.filter(row => row[0].endsWith('-rong')).map(row => row[0])]],
    ['song-min-office', '松州都督府', 'song-min', 'longSong', null,
      ['song-min', 'wen-min', 'fu-min', ...communities639.filter(row => row[0].endsWith('-song')).map(row => row[0])]],
    ['liang-han-office', '梁州都督府', 'liang-han', 'shanLiang', null, ['liang-han', 'yang-han', 'ji-han', 'bi-han']],
    ['jing-han-office', '荆州都督府', 'jing-han', 'shanJing', null, ['jing-han', 'xia-han', 'li-chu', 'lang-chu', 'yue-chu']]
  ];

  function additions639() {
    const located = new Set(prefectureSeats639.map(([key]) => key));
    const divisions = prefectures639.flatMap(([key, name, source, capital, counties, note, area = '剑南道']) => {
      return [{key, name, level: '州', parent: null, area, source, note},
        ...counties.map(([slug, county, countyNote]) => ({key: slug + '-' + key, name: county + '县', level: '县', parent: key, area, source,
          note: countyNote ?? (county === capital ? name + '治县。' : '贞观十三年该州属县，据州县沿革复原。'),
          ...(county === capital && located.has(key) ? {seatAt: key} : {})}))];
    });
    for (const [key, name, source, localCommunity, counties, note, area = '剑南道'] of communities639) {
      divisions.push({key, name, level: '州', parent: null, area, source, note, localCommunity});
      for (const [slug, county] of counties) divisions.push({key: slug + '-' + key, name: county + '县',
        level: '县', parent: key, area, source, localCommunity, note: '按旧志所录羁縻建制入册。'});
    }
    for (const [key, name, host, source, parent] of governorates639) {
      divisions.push({key, name, source, parent, level: '都督府',
        area: prefectures639.find(row => row[0] === host)[6] ?? '剑南道',
        note: '督领仅列当前资料已核州。都督府与州县民政分别入册。',
        ...(located.has(host) ? {seatAt: host} : {})});
    }
    return divisions;
  }

  function seatForPlace(place, scenarioId) {
    if (place === 1) return 'yong';
    if ([5, 10, 17, 22, 23].includes(place) && scenarioId !== 'tang-639') return undefined;
    if (scenarioId === 'tang-639') {
      const site = {
        11: 'gui-ling', 12: 'long-qianyuan', 18: 'hua-baima', 24: 'jiang-xunyang',
        25: 'tan-changsha', 26: 'heng-linzheng', 30: 'jiao-ling'
      }[place];
      if (site) return site;
    }
    return regionalSites.find(([, index]) => index === place)?.[0]
      ?? prefectureSeats639.find(([, index]) => index === place)?.[0];
  }

  const southernLandmarks = {
    润州: 'run', 常州: 'chang-south', 苏州: 'su-south', 湖州: 'hu-south',
    杭州: 'hang-south', 越州: 'yue-south', 宣州: 'xuan-south'
  };

  const correctedLandmarks639 = {
    阆州: 'long-lang', 绵州: 'mian-shu', 邛州: 'qiong-shu', 眉州: 'mei-shu', 泸州: 'lu-shu',
    巴州: 'ba-han', 金州: 'jin-han', 渝州: 'yu-ba', 岳州: 'yue-chu', 鄂州: 'e-chu', 澧州: 'li-chu',
    徐州: 'xu-peng', 海州: 'hai-henan', 兖州: 'yan-henan', 青州: 'qing-henan', 密州: 'mi-henan',
    博州: 'bo-hebei', 德州: 'de-hebei', 魏州: 'wei-ji', 相州: 'xiang-hebei', 洺州: 'ming-hebei',
    定州: 'ding-hebei', 赵州: 'zhao-hebei', 潞州: 'lu-hedong', 晋州: 'jin-pingyang',
    郴州: 'chen-chengui', 永州: 'yong-lingling', 泉州: 'quan-min', 黄州: 'huang-huanggang', 蕲州: 'qi-qichun',
    商州: 'shang-shangluo', 南晋州: 'yong-xuanhua', 钦州: 'qin-qinjiang', 恒州: 'heng-zhending',
    梧州: 'wu-ling', 容州: 'rong-ling', 端州: 'duan-ling', 循州: 'xun-ling'
  };

  function hostCountyName(key) {
    return prefectures639.find(row => row[0] === key)?.[3];
  }

  function seatForFrontier(name, scenarioId) {
    if (scenarioId === 'tang-639' && Object.hasOwn(correctedLandmarks639, name)) return correctedLandmarks639[name];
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
      : ['ying-liao', 'chang-liao', 'shi-liao', 'shun-liao', 'chong-ying', 'xian-ying'];
    if (earlier) offices['su-governorate'] = ['su-hex', 'gua-hex', 'sha-hex'];
    else {
      offices['xia-governorate'] = ['xia', 'sui-north', 'yin-north'];
      offices['dai-bing-office'] = ['dai-bing', 'xin-hedong', 'yu-hedong', 'shuo-hedong', 'ling'];
      offices['hong-governorate'] = ['hong', 'rao-poyang', 'fu-linchuan', 'ji-luling', 'qian-gan', 'yuan-yichun', 'jiang-xunyang', 'e-chu'];
      offices['shan-long-office'] = ['shan-long'];
      offices['lan-governorate'] = ['lan-long', 'he-long', 'kuo-long', 'liang-hex'];
      offices['gui-song-office'] = ['gui-song'];
      offices['yao-rong-office'] = ['yao-rong'];
      for (const [key, , , , , commandedDistricts] of governorates639) offices[key] = commandedDistricts;
    }
    return offices;
  }

  function seats(id, includeGazetteer = true) {
    const {year} = get(id);
    const lateRegister = year === 639 ? new Map(divisions(id).map(row => [row.key, row])) : null;
    const selected = seatBase.filter(row => year >= (row[8] ?? 0) && year <= (row[9] ?? Infinity));
    const ids = new Set(selected.map(row => row[0]));
    const dated = selected.map(([key, name, level, lon, lat, source, polity, parent]) => ({
      key, name, level, lon, lat, source, polity, parent: ids.has(parent) ? parent : null,
      confidence: ['hainan', 'taiwan', 'qiongshan'].includes(key) ? '待考或推定' : '治所约定位',
      note: key === 'qiongshan' ? '按《旧唐书》崖州条取贞观十三年岁末琼州并入崖州。其他记载对设州、设县及归并时间有异。'
        : key === 'yiwu' ? (year === 626 ? '唐初由地方城主统领，文献记有对突厥的臣属。点位取哈密一带，未核定古城遗址。'
          : '贞观四年置西伊州，六年去西字。以哈密一带约定位，未核定古城遗址。')
          : key === 'huining-hui' ? '参考点取今靖远县城一带。会宁系建置与鸣沙所在的会州分列，贞观八年曾称粟州。'
            : key === 'dai-bing' ? '治雁门，参考点取 TGAZ 所录今代县一带。' : null,
      ...(key === 'dai-bing' ? {locationSource: 'tgaz639'} : {})
    }));
    const lateSeats = lateRegister ? prefectureSeats639.map(([key, site, note, locationSource]) => {
      const {name, source, note: historicalNote} = lateRegister.get(key);
      const [lon, lat] = Array.isArray(site) ? site : [H.places[site].lon, H.places[site].lat];
      return {key, name, level: '州', lon, lat, source, polity: '大唐', parent: null, confidence: '治所约定位', note: note + historicalNote,
        ...(locationSource ? {locationSource} : {})};
    }).concat(foreignSeats639.map(seat => ({confidence: '考古遗址参考点', ...seat, parent: null}))) : [];
    const countyPoints = [];
    if (year === 639 && includeGazetteer) {
      const gazetteer639 = typeof module !== 'undefined' ? require('./assets/atlas-23/tgaz-639.js') : TangGazetteer639;
      for (const [key, gazetteerRef, lon, lat] of gazetteer639) {
        const county = lateRegister.get(key);
        if (county?.level !== '县' || county.localCommunity || county.seatAt) continue;
        countyPoints.push({key, gazetteerRef, lon, lat, name: county.name, level: '县',
          parent: county.parent, source: 'tgaz639', polity: '大唐', confidence: '地名库约定位'});
      }
    }
    return dated.concat(lateSeats, countyPoints, regionalSites.map(([key, index, source, , note]) => {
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
      ['michuan-he', '米川县', '县', undefined, 'he-long', '依旧志河州州条，贞观十年废米州后改属河州。廓州县条另载归廓，新志记永徽六年转入廓州。'],
      ['shan-long-office', '鄯州都督府', '都督府', undefined, null, '旧志作贞观中置府，暂按开局期存在入录。置府确年与同期督州待核。'],
      ['kuo-long', '廓州', '州', null, null, '武德二年置。'],
      ['hualong-kuo', '化隆县', '县', 'kuo-long', 'kuo-long', '先天以后才改化成，天宝改广威。'],
      ['dahua-kuo', '达化县', '县', 'kuo-long', 'kuo-long', '《旧唐书》所列廓州旧领县。']
    ]],
    ['陇右道', 'localRegister639', [
      ['gui-song-office', '轨州都督府', '都督府', undefined, null, '贞观二年以细封步赖部置。已录督领保留轨州本州，其余督州分期仍待核。']
    ]],
    ['剑南道', 'rongCommunities', [
      ['yao-rong-office', '姚州都督府', '都督府', undefined, null, '新志追述武德四年设置姚州督领。为羁縻区域记载，早期府州级别和十三州确切督领尚待互证。']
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
      ['fen-bing', '汾州', '州', null, undefined, '文水在武德末归汾州，贞观初归并州。'],
      ['dai-bing', '代州', '州', null, null, '武德元年以原雁门郡置代州。'],
      ['dai-bing-office', '代州都督府', '都督府', undefined, null, '督领仅列已录州。贞观四年督灵州，十二年顺州已省。'],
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
      ['wutai-dai', '五台县', '县', 'dai-bing', 'dai-bing', '代州置州时所领。'],
      ['huaihua-dai', '怀化县', '县', undefined, 'dai-bing', '贞观十二年顺州废后入代州。高宗时方废。']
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
      ['fuchang-gu-luo', '福昌县', '县', undefined, 'gu-luo', '据旧志渑池县条，贞观六年穀州迁治福昌。'],
      ['mianchi-gu-luo', '渑池县', '县', undefined, 'gu-luo', '贞观元年州治迁至渑池，后来州治移福昌，渑池仍归穀州。'],
      ['yongning-gu-luo', '永宁县', '县', undefined, 'gu-luo', '贞观元年废熊州，永宁归穀州。'],
      ['changshui-gu-luo', '长水县', '县', undefined, 'gu-luo', '武德初属虢州，贞观元年改穀州。'],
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
      ['huoqiu-shou', '霍丘县', '县', 'shou-huai', 'shou-huai', '武德七年废蓼州后归寿州。'],
      ['huoshan-shou', '霍山县', '县', undefined, 'shou-huai', '贞观元年霍州废后入寿州。此为后改称盛唐的旧县。']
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
      ['hong-governorate', '洪州都督府', '都督府', undefined, null, '贞观二年起督洪、饶、抚、吉、虔、袁、江、鄂八州。'],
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
      ['sanyuan-yong', '三原县', '县', 'geography', undefined, 'yong', '贞观元年改华池为三原，仍隶雍州。'],
      ['yunyang-yong', '云阳县', '县', 'geography', undefined, 'yong', '贞观八年合两县入池阳，池阳复名云阳。'],
      ['fuping-yong', '富平县', '县', 'geography', undefined, 'yong', '隋旧，贞观仍隶雍州。武周另设宜州后方改隶。'],
      ['jingyang-yong', '泾阳县', '县', 'geography', undefined, 'yong', '隋旧，武德分置咸阳后仍属雍州。'],
      ['xinfeng-yong', '新丰县', '县', 'geography', undefined, 'yong', '隋旧，沿用新丰古城附近的唐初县名。'],
      ['xianyang-yong', '咸阳县', '县', 'geography', undefined, 'yong', '武德二年复置，同年移治杜邮。'],
      ['liquan-yong', '醴泉县', '县', 'geography', undefined, 'yong', '据县条贞观十年析云阳、咸阳再置。'],
      ['shiping-yong', '始平县', '县', 'geography', undefined, 'yong', '隋旧，尚未改为金城或兴平。'],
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
      ['hainan-wanan', '万安县', '县', 'tables', undefined, 'ya', '此处采用贞观十三年废琼州归崖州的记法。其早期沿革仍待对勘。'],
      ['hainan-rongqiong', '容琼县', '县', 'hainan', undefined, 'ya', '从崖州州条采用贞观十三年废琼州时移属的记法，置县和归并年次仍有异文。'],
      ['hainan-yande', '延德县', '县', 'hainan', undefined, 'zhen', '振州属隋旧县。贞观二年析置吉阳后仍在。'],
      ['hainan-jiyang', '吉阳县', '县', 'hainan', undefined, 'zhen', '贞观二年分延德设置。']
    ];
    const previous = rows.map(([key, name, level, source, first, later, note]) =>
      [key, name, level, source, first, later, note, key.startsWith('hainan-') ? '岭南道' : '关内道']);
    const regional = recordedRegions.flatMap(([area, source, records]) => records.map(([key, name, level, first, later, note]) =>
      [key, name, level, source, first, later, note, area]));
    const sharedSeats = {'yang-governorate': 'yang', 'xia-governorate': 'xia', 'ling-governorate': 'ling',
      'you-governorate': 'you', 'yan-liaoxi': 'you', 'yan-liaoxi-governorate': 'you', 'liaoxi-yan': 'you',
      'ying-governorate': 'ying-liao', 'liucheng-ying': 'ying-liao'};
    if (earlier) Object.assign(sharedSeats, {'yan-ling': 'ling', 'wuyuan-yan': 'ling', 'liao-ying': 'ying-liao'});
    else Object.assign(sharedSeats, {
      'yanmen-dai': 'dai-bing', 'dai-bing-office': 'dai-bing', 'yuzhang-hong': 'hong', 'hong-governorate': 'hong',
      'shan-long-office': 'shan-long', 'lan-governorate': 'lan-long', 'qin-governorate': 'qin-long', 'liang-governorate': 'liang-hex',
      'huangshui-shan': 'shan-long', 'fuhan-he': 'he-long', 'shanggui-qin': 'qin-long', 'wuquan-lan': 'lan-long',
      'wuyuan-yan': 'yan-ling', 'shang-sui': 'sui-north', 'hualong-kuo': 'kuo-long',
      'lulong-ping': 'ping-liao', 'miyun-tan': 'tan-you', 'huairong-gui': 'gui-you',
      'shanyang-chu': 'chu-huai', 'qingliu-chu': 'chu-ting', 'liyang-he': 'he-huai',
      'zhongli-hao': 'hao-huai', 'hefei-lu': 'lu-huai', 'huaining-shu': 'shu-huai',
      'shouchun-shou': 'shou-huai', 'she-she': 'she-south'
    });
    const recorded = previous.concat(regional).flatMap(([key, name, level, source, first, later, note, area]) => {
      const parent = earlier ? first : later;
      if (parent === undefined) return [];
      const seatAt = sharedSeats[key];
      const localCommunity = localCommunities[key];
      return [{key, name: typeof name === 'function' ? name(year) : name, level, source, parent, area: earlier ? null : area, note,
        ...(seatAt ? {seatAt} : {}), ...(localCommunity ? {localCommunity} : {})}];
    });
    return earlier ? recorded : recorded.concat(additions639());
  }

  function areaOf(id, key) {
    if (get(id).year !== 639) return null;
    if (['yong', 'changan', 'wannian', 'xia', 'huining-hui'].includes(key)) return '关内道';
    if (key === 'dai-bing') return '河东道';
    if (['hainan', 'ya', 'dan', 'zhen', 'qiongshan', 'yilun', 'ningyuan'].includes(key)) return '岭南道';
    if (['gan-hex', 'su-hex', 'sha-hex', 'shan-long', 'he-long', 'yiwu'].includes(key)) return '陇右道';
    if (Object.values(southernLandmarks).includes(key)) return '江南道';
    const latePrefecture = prefectures639.find(([id]) => id === key);
    if (latePrefecture) return latePrefecture[6] ?? '剑南道';
    return regionalSites.find(([id]) => id === key)?.[3]
      ?? recordedRegions.find(([, , rows]) => rows.some(([id]) => id === key))?.[0] ?? null;
  }

  return Object.freeze({get, scenarios, defaultId, versionFor, sources: Object.freeze({...H.sources, ...sources}),
    opening, finalizeOpening, valid, seats, divisions, areaOf, seatForPlace, seatForFrontier, hostCountyName, commandsAtOpening, family639});
})();

if (typeof module !== 'undefined') module.exports = TangScenarios23;
