# 公元前 361 年战国地图史料与覆盖

剧本以秦孝公元年开局，玩家扮演秦孝公嬴渠梁。栎阳为秦都。纪年采用公元前年份，开局月日暂未细定。[《史记·秦本纪》](https://zh.wikisource.org/wiki/史記/卷005) · [《史记·六国年表》](https://zh.wikisource.org/wiki/史記/卷015)

## 原型及当前地图

用户提供的《战国361地图原型》保存在 `assets/warring-361/prototype/`，包括原始 SVG、区域 JSON、交互预览及说明。原附件 SHA-256 为 `6c1bdf41e0c654e693113d56a2aad33f929e94a5621729628cf6f8fd2f4aaa73`。游戏开发预览使用原版颜色和区域形状，运行资产由 SVG 与 JSON 交叉核对后生成。说明文件将全部边界标为人工 Voronoi 游戏分区，将地名锚点标为粗略值。

| 原型势力 | 可操作游戏分区 | 有史源说明的城邑 | 有经纬度参考的城邑 |
| --- | ---: | ---: | ---: |
| 秦 | 4 | 3 | 2 |
| 魏 | 6 | 2 | 0 |
| 赵 | 4 | 1 | 0 |
| 燕 | 3 | 1 | 0 |
| 齐 | 4 | 1 | 0 |
| 韩 | 3 | 1 | 1 |
| 楚 | 8 | 2 | 1（候选） |
| 周 | 1 | 0 | 0 |
| 宋 | 1 | 1 | 0 |
| 鲁 | 1 | 1 | 1 |
| 卫 | 1 | 1 | 0 |
| 中山 | 1 | 1 | 0 |
| 巴、蜀、越、义渠 | 各 2 | 0 | 0 |
| 合计 | 45 | 15 | 5 |

15 处城邑中有 8 处记为开局都城。5 处使用独立地点参考，10 处使用原型示意锚点。已录 10 条地方建制与治地名录，秦 4 条、魏 3 条、楚 3 条。历史疆界及行政边界完成量均为零。原型势力数量及分区数量只表示现有素材范围。

## 地方建制的年代

- 名录分别记录早期见载年代、前 361 年的沿置判断和可对应的原型地区。魏上郡有秦孝公元年记载。秦郑县有春秋时期建制记载，开局归属仍需核实。地图中的上郡、西河和陈可从名录定位至原型分区，辖境和历史行政区划待独立复原。[《史记·秦本纪》](https://zh.wikisource.org/wiki/史記/卷005) · [《华县志》](https://dfz.shaanxi.gov.cn/zslm/fzzlk/xbsxsxz/xbsxz/wns_16202/201405/P020240923622131799669.pdf#page=51)
- 西河有魏文侯时吴起任西河守的记载。邺在魏文侯时有西门豹守邺，后世文献称西门豹为邺令。两条先按边地和邑登记，核查前 361 年设置及管辖范围。[《史记·孙子吴起列传》](https://ctext.org/shiji/sun-zi-wu-qi-lie-zhuan/zhs) · [《史记·魏世家》](https://zh.wikisource.org/wiki/史記/卷044) · [先秦县制研究述评](https://iqh.ruc.edu.cn/old/zglsdlyj/lsdl_xsdt/ztsp/c675eeae45d04989bab440714341bb76.htm)
- 楚申、息有《左传》追述的早期置县记录。故息国位置可参考今河南息县西南。两个县在开局时的治所、沿置及辖境仍待考。[《左传·哀公十七年》](https://ctext.org/chun-qiu-zuo-zhuan/ai-gong-shi-qi-nian/zh) · [史念海《西周与春秋时期华族与非华族的杂居及其地理分布》（下）](https://zgld.cbpt.cnki.net/portal/journal/portal/client/paper/25e02e6938e7909fea235da9cfb73930)

## 城邑地望与地图定位

预览在“政区名录 → 城邑定位”提供按遗址位置居中和放大的操作。分区形状、城市的开局政治归属、城邑控制及存档关联继续使用现有运行数据。雍城参考点实际落在原型分区 `r004`，原型雍地区仍用 `r001`。交互单独显示这种空间错位，避免由遗址坐标推导疆界或改动玩家存档。

| 城邑 | 图上经纬度（经度，纬度） | 定位说明 |
| --- | --- | --- |
| 栎阳 | 109.31，34.64 | 公共索引中的遗址群参考点已舍入。考古报告确认三号古城年代，精确城址坐标仍待核对 |
| 雍 | 107.388611，34.532361 | 陕西省文物局保护规划所载城址区经纬度范围中点 |
| 郑 | 113.745278，34.408889 | 郑韩故城北城门考古报告的实测参考位置 |
| 郢 | 112.176194，30.403056 | 湖北考古业务资料所载纪南故城中心。前361年与楚郢都的对应仍属候选 |
| 曲阜 | 116.9972，35.6173 | 地方志核对故城位置，公共坐标索引供定位参考 |

公开资料仅用于地点事实与原始数值。雍城计算使用规划第 4 页的东经 107°22′52″ 至 107°23′46″、北纬 34°31′22″ 至 34°32′31″。纪南故城资料第 49 页的遗址中心为东经 112°10′34.3″、北纬 30°24′11″。栎阳城和曲阜鲁国故城索引不用于界线考证。[栎阳考古](https://culture.people.com.cn/n1/2018/0410/c1013-29917728-2.html) · [栎阳公开坐标](https://www.wikidata.org/wiki/Q11110399) · [秦雍城遗址保护规划](https://wwj.shaanxi.gov.cn/zfxxgk/fdzdgknr/ghxx/202212/P020221208571294975999.pdf#page=4) · [纪南故城考古工作](https://img.cjyun.org.cn/a/10695/202303/76adee32725a5022b1ed8a5e15c15640.pdf#page=49) · [曲阜鲁国故城方志](https://shandong-chorography.org/database/a/section/70/article/76/) · [曲阜公开坐标](https://commons.wikimedia.org/wiki/Category:Ruins_of_the_Capital_of_Lu)

## 已核对的材料与分歧

- 秦献公迁栎阳后，秦孝公开局仍以栎阳为都。阎良栎阳第三号古城的考古断代及出土陶文支持定位。雍作为秦旧都保留。献公末年的少梁之战可见于秦国史料，少梁附近疆域仍需复原。[《秦本纪》](https://zh.wikisource.org/wiki/史記/卷005) · [栎阳城考古发掘](https://culture.people.com.cn/n1/2018/0410/c1013-29917728-2.html)
- 邯郸在赵敬侯时期即为赵都。临淄区志有齐国故城定位。韩灭郑后迁都于郑，新郑郑韩故城可用于进一步精确定位。灵寿为中山复国后的都城，迁都纪年仍可复核。[《赵世家》](https://zh.wikisource.org/wiki/史記/卷043) · [临淄区志](https://shandong-chorography.org/database/c34/section/8/article/677/) · [《韩世家》](https://zh.wikisource.org/wiki/史記/卷045) · [郑州市文物局·郑韩故城](https://wwj.zhengzhou.gov.cn/country/3176064.jhtml) · [冯金忠·战国中山](https://mw.hebei.gov.cn/system/2023/08/18/030242432.shtml)
- 郑韩故城北城门发掘简报载东经 113°44′43″、北纬 34°24′32″，换算十进制度后用于绘图，表示发表报告中的考古参考点。秦早期的郑县位于今华州一带，前 361 年控制情形仍待核实。秦武公另置邽、冀、杜，在名录分条展示。[郑韩故城北城门发掘简报](https://m.hnswwkgyjy.cn/ueditor/php/upload/file/20220524/1653363777123789.pdf#page=1) · [《秦本纪》三家注](https://ctext.org/wiki.pl?chapter=375974&if=en&remap=gb) · [后晓荣《秦陇西郡置县考》](https://www.fdgwz.org.cn/Web/Show/412) · [《华县志》](https://dfz.shaanxi.gov.cn/zslm/fzzlk/xbsxsxz/xbsxz/wns_16202/201405/P020240923622131799669.pdf#page=51)
- 增补燕蓟、鲁曲阜、卫帝丘、宋商丘及楚陈。原型标记濮阳对应卫都帝丘，保留原型分区编号并用帝丘显示城邑。宋在战国初期是否迁彭城仍待考证，商丘以旧都记。楚陈以楚惠王时灭陈置县为据，与后来迁都时间分别处理。[北京都邑地望研究](https://wwj.beijing.gov.cn/bjww/resource/cms/article/bjww_362762/10864871/2020091610081023913.pdf#page=35) · [曲阜鲁国故城](https://shandong-chorography.org/database/a/section/70/article/76/) · [濮阳市历史沿革](https://www.puyang.gov.cn/channel/list/18.html) · [杨宽《战国史》](https://szzy.7lue.cn/read/c3d1eee1a1c2cbd9b68cea85cd75f8ff/78b746ecbdc07e2052e436b23b0ac696.md) · [《楚世家》](https://zh.wikisource.org/wiki/史記/卷040)
- 魏由安邑迁大梁的纪年有不同说法。地图保留两个城邑记录，开局都城待结合框架定年。楚郢都地望及纪南城使用年代存在分歧，地图只标注城邑与争议。[中国社会科学网·魏惠王迁都](https://www.cssn.cn/skgz/bwyc/202208/t20220803_5464162.shtml) · [尹弘兵《纪南城与楚郢都》](https://zgqywhw.ahnu.edu.cn/__local/5/DB/53/FAB861E58FCB29A14BF32802E6E_5B8FC8B2_299CF0.pdf?e=.pdf#page=4)
- 原型用单一周势力。《周本纪》与《读史方舆纪要》对东、西周分治的具体阶段有不同记述。王室、西周、东周与相邻诸侯应分别考证。黄河下游已有历史北流与分流的研究，后续绘制应区别各期水系。[《周本纪》](https://zh.wikisource.org/wiki/史記/卷004) · [《读史方舆纪要》卷一](https://zh.wikisource.org/zh-hans/读史方舆纪要/卷一) · [先秦黄河下游河道](https://paper.people.com.cn/rmlt/html/2020-09/01/content_2010936.htm)
- 已核对《中国历史地图集》第一册书目。正文图幅与再分发授权待核查。本阶段引用历史文献和考古报告的事实，未把其出版图像纳入游戏资源。[对外经济贸易大学图书馆馆藏](https://opac.uibe.edu.cn/opac/book/cf50d04e6765e47ca371cc29bc347140)
- 盘点可公开使用的数据。CHGIS 的通用时序图层始于公元前 221 年，无法作为前 361 年的现成边界。维基共享资源有可查的前 350 年地图，年代比开局晚十一年，纳入比对清单。尚未找到覆盖前 361 年全国且授权可再分发的矢量疆界与政区数据。[哈佛 CHGIS 项目说明](https://gis.harvard.edu/china-historical-gis) · [前350年战国形势图](https://commons.wikimedia.org/wiki/File:战国形势图（前350年）（简）.png)
- 魏长城调查与古籍对滨洛的描述给出不同证据范围。图中在相关分区详情标注秦魏河西和上郡、楚与巴地、洛邑三处历史问题，保留前 361 年的时间约束及未确定的边界。[陕西省长城保护总体规划](https://wwj.shaanxi.gov.cn/zfxxgk/fdzdgknr/ghxx/202209/P020220929419646405882.pdf#page=7) · [陕西魏长城资源调查](https://arts.cntv.cn/20100908/103381_print.shtml) · [东周王城研究](https://www.nopss.gov.cn/n1/2021/1026/c373410-32264810.html)

## 水系参考

“今河谷参考”独立显示黄河中游、渭水、泾水、汉水上中游、长江上游及淮水上中游。数据从 Natural Earth 1:10m 的公共领域河道资料裁切和简化，作为古地理考证的对照。黄河下游与其他未考定的下游河段排除在本图层之外。湖泊、地形、道路、渡口、历史海岸线与分期古河道仍待制作。[Natural Earth 河流数据](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-rivers-lake-centerlines/) · [Natural Earth 使用条款](https://www.naturalearthdata.com/about/terms-of-use/)

源包版本为 5.0.0，SHA-256 为 `ded71b01870855ccfe19b51f2ec14c9bb48fae23c0e9f3c11974d426433b5c38`。使用 `tools/build_warring_hydrography.py` 生成压缩矢量坐标。

## 地势参考

“今地势参考”可在底图上单独打开 500、1000、1600、2500 和 3500 米五级等高线。等高线使用 NOAA NCEI ETOPO 2022 的 60 角秒地表高程，按 3 格步长提取东经 101°–123°、北纬 25°–42° 的数据，再统一投影和裁切。生成的 812 段矢量等高线为秦岭等山系与盆地提供现今地势参照。古河谷的位置、城邑控制范围及疆界仍需按时代校核。[NOAA ETOPO 2022 数据与再分发许可](https://oceanwatch.pifsc.noaa.gov/erddap/griddap/ETOPO_2022_v1_60s.html)

通过 NOAA ERDDAP 获取的 NetCDF 文件 SHA-256 为 `547d07c9b86dd42ecbe9b9969f84d96faa9b94ebe23a81ba1ea9cec4bc86ae97`。使用 `tools/build_warring_terrain.py` 和 GDAL 生成运行资产。文件内的服务端生成时间可能使重复下载的文件哈希不同，生成的地势坐标可单独比较。[本次高程查询](https://oceanwatch.pifsc.noaa.gov/erddap/griddap/ETOPO_2022_v1_60s.nc?z%5B(25):3:(42)%5D%5B(101):3:(123)%5D)

## 关中东部古地理

“古地理证据”定位至关中东部，显示胡珂研究推定的阳华古湖东、西两部最大范围、魏长城华阴段已知遗存的示意走向，以及论文报告的九处全新世钻孔。研究复原的时段为战国至西汉早期。开局前 361 年的湖岸水位、渭河以北长城走向、当年修筑进度及秦魏国界均有待进一步证据。西部水域可能长期为沼泽。五处钻孔报告有湖沼相沉积，另四处报告未见该类沉积。钻孔记录的时代范围广于开局年份。[胡珂，《第四纪研究》46(3)，2026，516–530](https://doi.org/10.11928/j.issn.1001-7410.2026.03.07) · [陕西省长城保护总体规划](https://wwj.shaanxi.gov.cn/zfxxgk/fdzdgknr/ghxx/202209/P020220929419646405882.pdf#page=7)

胡珂图 5(b) 的湖沼估计和华阴段符号经坐标轴配准、掩膜提取、边界简化及长城示意线描绘后转为矢量，由期刊标注的 CC BY 3.0 许可使用。论文估计西部约 406 平方公里、东部约 628 平方公里。本次矢量按图形近似换算为西部 383 平方公里、东部 617 平方公里。两类数值均保留在数据中。表 1 的钻孔坐标由度分秒换算为十进制度。图层和原型政治分区分别存放，使用该图层不影响城邑归属、疆域变更或存档。[原图 5](http://data.geophy.cn//dzdqs-data/qs/2026/3/PIC/dsjyj-46-3-516-5.jpg) · [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)

图 5 的原始 JPG SHA-256 为 `5dd7219831bdd76435a8a40370bd275418f7655dec52a22af530fdc87117e2cc`。运行 `python tools/build_warring_yanghua.py <原图路径>` 可复现 `assets/warring-361/yanghua.js`，依赖 Pillow 与 Shapely。

## 可操作范围与验证

- 预览从“开始游戏 → 战国 · 地图开发预览”进入。支持单指拖动、双指缩放、点选、分尺度地名、选中描边和独立存档。
- 政治归属、军事控制与行政管理分开保存。支持逐城、逐区占领和割让，迁都、势力附属和兼并，行政单元依底层多边形重组，以及地图军队沿相邻单元移动和保存。已录原型的每个分区对应一个底层单元，独立分割须增加有依据的底层多边形。
- 本地十一项数据、动态及存档测试通过。原型存档迁移保留玩家已改变的政治、军控及都城数据。Chromium 的 920×410 横屏触屏及 Android 转发协议模拟测试均通过，实测地图坐标移动、双指缩放、短按、城邑定位、描边、名录、河谷、地势及古地理切换、割地改色和重新读档。缓存安装后成功断网重新打开地图与阳华古湖，并可定位雍城。Android 真机及完整地图验收尚未进行。
