# V2.3 史料与地图覆盖

开发基线为已发布的 V2.2.1，提交 `f04fd86dceaaa59248e9f7bce792b6bec5da51df`。新开局剧本资料版本为 `tang-sources-2026-12-02.2`。此前的开发版存档继续按原快照读取。

## 剧本时间及证据分类

| 剧本 | 开局 | 已核内容 | 时间精度 |
|---|---|---|---|
| 武德九年 | 0626-09-04 | 保留原版开局及 626 年存续的朔方梁氏政权。十道尚未设置。 | 日期沿用原版的公历模拟；史书使用当时历法。 |
| 贞观十三年 | 0639-12-31 | 唐太宗在位、朔方归唐、颉利旧汗廷终结、十道框架、琼州废入崖州。 | 统计见于贞观十三年。现取岁末作为模拟断面，具体统计日期待考。 |

游戏详情标注治所约定位、存在史料争议的内容及本局推演。现版本新增的财政、人口、兵力数值是经营系统的开局参数；史籍中的州县及户籍统计另记。保留旧版 12 个经营区域的索引和保存数据。639 年地图关闭 626 年疆域线，但仍可操作旧版经营区域。

## 已查阅资料与使用范围

- 《旧唐书》地理志用于核对雍州、唐初十道、贞观十三年州县总数及海南沿革。贞观十三年所载全国基准为州 358、县 1551。崖州本条记贞观元年置都督府、十三年废琼州。琼州条回述武德初海南建制，与专条用词有别，故采用专条及考订并标明争议。[卷三十八](https://zh.wikisource.org/wiki/舊唐書/卷38) · [卷四十一](https://zh.wikisource.org/wiki/舊唐書/卷41) · [中研院《旧唐书地理志补旧县之表解》](https://www11.ihp.sinica.edu.tw/storage/w2_file/4343LCJmDNz.pdf#page=26) · [严耕望《括地志序略都督府管州考略》](https://www11.ihp.sinica.edu.tw/storage/w2_file/4069rLMkBJw.pdf#page=16)
- 《资治通鉴》及《旧唐书》列传用于核对朔方、突厥、吐谷浑、唐初朝廷及部分周边首都和君主。历史档案分别记录 639 年思摩册命和仍待厘清的部众渡河时间。[《资治通鉴》卷一九一](https://zh.wikisource.org/wiki/資治通鑑/卷191) · [卷一九四](https://zh.wikisource.org/wiki/資治通鑑/卷194) · [《旧唐书》卷六十六](https://zh.wikisource.org/wiki/舊唐書/卷66) · [卷一九四上](https://zh.wikisource.org/wiki/舊唐書/卷194上) · [卷一九八](https://zh.wikisource.org/wiki/舊唐書/卷198) · [卷一九九上](https://zh.wikisource.org/wiki/舊唐書/卷199上)
- 郭声波《中国行政区划通史·唐代卷》附有《贞观十三年（639）唐朝行政与统治区划图》。已核对出版及馆藏目录，另定位到公开预览书目中有 639 年治所标注的《唐代郡县图》。现有资料未确认附图原件可公开下载及用于游戏分发，代码未纳入该图或其数字描摹。[暨南大学历史系](https://lsx.jnu.edu.cn/2016/0330/c1983a18106/page.psp) · [对外经贸大学馆藏](https://opac.uibe.edu.cn/opac/book/9f09dc22acf2e4cc492cae387960a157) · [《唐代郡县图》](https://www.ditushu.com/book/503)
- 《中国历史地图集》第五册可查《左图右史》的研究索引。出版图版权与公开网页可读性属于不同事项，当前游戏资产没有加入该出版图的图像或数据。[左图右史](https://history-map.osgeo.cn/)
- CHGIS V6 州级数据正式条款限制公开再分发及商业使用。县点 Dataverse 页面显示 CC0 1.0，但同一数据集的下载说明明确限制再分发及商业使用。当前仅列为考证资料，两份 CHGIS 均未纳入游戏资产。可查的县点也无法直接证明县界。[州级点 Dataverse](https://doi.org/10.7910/DVN/WW1PD6) · [县级点 Dataverse](https://doi.org/10.7910/DVN/Q9VOF5) · [县级下载说明](https://dataverse.harvard.edu/api/access/datafile/3048161)

## 关中与海南的州县名录修订

- 两期各录 29 个行政建制。626 年补录稷州以及武功县、好畤县、盩厔县等 21 个建制。639 年补录上述县入雍州后的归属等 18 个建制。近世地方志在置州年度、个别县名等细节有差异，此阶段采用两个开局时间截面能核对的归属。新增的名录条目暂不绘制坐标或县界。[《旧唐书》卷三十八](https://zh.wikisource.org/wiki/舊唐書/卷38) · [正德《武功县志》](https://zh.wikisource.org/wiki/武功縣志_(四庫全書本)/卷1) · [陕西省《乾县志》](https://dfz.shaanxi.gov.cn/zslm/fzzlk/xbsxsxz/xbsxz/xys_16200/201405/P020240923608886808323.pdf#page=65) · [《长安志》卷十七](https://zh.wikisource.org/zh-hans/長安志_(四庫全書本)/卷17)
- 海南补录崖州平昌到文昌的更名，以及儋州、振州的部分县名。舍城有合城异文，颜罗、颜卢和颜城的文献表述也有差异。琼州归并采用旧志记录和岁末截面的约定，另有记载仍列琼州，保留待考说明。[《旧唐书》卷四十一](https://zh.wikisource.org/wiki/舊唐書/卷41) · [中研院《旧唐书地理志补旧县之表解》](https://www11.ihp.sinica.edu.tw/storage/w2_file/4343LCJmDNz.pdf#page=26)
- “稷州归并议”进入 626 剧本的时间演进，玩家批准才撤州并调整县的隶属，驳回则沿用本局现状。模拟呈报日期取 627 年年中。

## 自然地理与矢量覆盖

Natural Earth 的 1:50m 数据许可为公有领域。用 `tools/build_atlas_23.py` 对陆地、湖泊、河流进行 WGS84 裁剪、保拓扑概览简化和离线打包，生成 544 个陆地面、157 个湖面、359 条河线。数据窗口沿用现有地图的东经 25°–180°、南纬 12°–北纬 80°，尚未覆盖日界线另一侧的亚洲极东端，也未提供历史时期河湖海岸复原。[Natural Earth 使用条款](https://www.naturalearthdata.com/about/terms-of-use/) · [陆地](https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-land/) · [湖泊](https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-lakes/) · [河流](https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-rivers-lake-centerlines/)

```sh
python3 -m pip install pyshp==3.1.11 shapely==2.2.0
python3 tools/build_atlas_23.py land.zip rivers.zip lakes.zip assets/atlas-23/geography.js
```

| ZIP | SHA-256 |
|---|---|
| `ne_50m_land.zip` | `0b8e670cf80dce9cbebe2a193bc44ba5602758c22e1fa603980553646d7ff162` |
| `ne_50m_rivers_lake_centerlines.zip` | `c607d9d7e7702827a7996fff6dc17b87a338c5ed3b52d12c402e0c9669cc7b56` |
| `ne_50m_lakes.zip` | `f28d42c286d96b57a17aac2cbeb432f8c65532c20063495711fbc64e24666df3` |

## 当前覆盖与验收门槛

| 验收项 | 626 年 | 639 年 |
|---|---|---|
| 新增带出处治所 / 地理记名 | 14 个，含 4 州、4 县、朔方及周边都城 | 16 个，含 5 州、5 县、1 都督府及周边都城 |
| 政治疆域 | 保留并标记旧版推演图 | 先显示政权名称及已核治所，缺正式疆域 |
| 州县名录及直属关系 | 已录 5 州、24 县，集中在关中、海南 | 已录 5 州、23 县、1 都督府，集中在关中、海南、夏州 |
| 周边政权 | 沿用旧模拟，部分治所可查 | 更新部分君主及废止的阵营索引，其他政权与部落仍待逐年核对 |
| 自然地理 | 共享离线现代底图，历史水系和亚洲极东端未覆盖 | 同左 |
| 地图拓扑 | 实测海岸部件以及共边判定，历史政治与行政面网未覆盖 | 同左 |
| 动态疆域 / 行政 | 朔方归附、稷州归并接入事件，治所主权、军事及管辖分开记录 | 治所模型可保存改动，全国动态边界与经营联动未接入 |
| 触摸 / 性能 | 第一阶段原生模拟器通过拖动、缩放和点击，实机性能待验 | 仍需本阶段原生触控与实机性能验收 |

下一步优先完成两期全国州县名录以及经许可的研究图阅览，分区考证政治边界与隶属；随后编译共享边界并接入实际军政、财政及人口流程。验收不能用旧版推演区、自然地理面或单个治所替代全国历史疆域。
