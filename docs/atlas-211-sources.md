# V2.1.1 亚洲地图资料与制图口径

## 地形与水文

底图以 WGS84 经纬度覆盖东经 25° 至 180°、北纬 80° 至南纬 12°。高分辨率底图为 7680×4320，切成 135 张 WebP。另有宽 1920 像素的全图及独立小地图。缩放时只加载可见分块。浏览器离线可使用已缓存分块和全图，Android 安装包含全部分块。地形、海岸和河湖使用现代地理数据，古代岸线、黄河河道等历史变化仍须按专项史料修订。疆域填色使用简化的陆海裁剪路径，底图海岸细节按栅格显示。

| 原始资料 | 版本与用途 |
| --- | --- |
| Natural Earth I with Shaded Relief, Water and Drainages | 2.0.0，21600×10800。用于地表自然色、地形阴影和地貌细节。 |
| Natural Earth 1:10m Land | 5.1.1，陆海掩模和海岸线。 |
| Natural Earth 1:10m Lakes | 5.0.0，湖泊。 |
| Natural Earth 1:10m Rivers + Lake Centerlines | 5.0.0，河流。 |
| Natural Earth 1:10m Bathymetry | 4.1.0，深海与大陆架色阶。 |

Natural Earth 的栅格和矢量为公有领域。加工包括裁切、增强原始山脊与沟谷在两种尺度上的阴影、按实测海深调整蓝色色阶、绘制河湖和裁瓦。 [使用条款](https://www.naturalearthdata.com/about/terms-of-use/) · [地形下载](https://naturalearth.s3.amazonaws.com/10m_raster/NE1_HR_LC_SR_W_DR.zip) · [物理地理资料目录](https://www.naturalearthdata.com/downloads/10m-physical-vectors/)

制图脚本 `tools/build_atlas_211.py` 使用 GDAL、NumPy、SciPy 和 Pillow。将原始 TIFF 与对应地理配准文件解压到同一目录。把下列四组矢量解压到另一个目录，再将 TIFF 和矢量目录作为脚本参数。

| 压缩包 | SHA-256 |
| --- | --- |
| [NE1_HR_LC_SR_W_DR.zip](https://naturalearth.s3.amazonaws.com/10m_raster/NE1_HR_LC_SR_W_DR.zip) | `8841d08155415f0556462846dcb845a4ccb8f12390b0e0ba36ffde55efadeb56` |
| [ne_10m_land.zip](https://naturalearth.s3.amazonaws.com/10m_physical/ne_10m_land.zip) | `e547d749445eaa0964aba76738090ec88f5e63c4585122170f98c67a7ea922dc` |
| [ne_10m_lakes.zip](https://naturalearth.s3.amazonaws.com/10m_physical/ne_10m_lakes.zip) | `0803a06f9c3cb4671d89b68c48b142aad9366ba40f665245e12a913fbc61722a` |
| [ne_10m_rivers_lake_centerlines.zip](https://naturalearth.s3.amazonaws.com/10m_physical/ne_10m_rivers_lake_centerlines.zip) | `ded71b01870855ccfe19b51f2ec14c9bb48fae23c0e9f3c11974d426433b5c38` |
| [ne_10m_bathymetry_all.zip](https://naturalearth.s3.amazonaws.com/10m_physical/ne_10m_bathymetry_all.zip) | `9c5ea31402e5eb322a49f56136bfdc2732ab4e60c85720a4f83606f08088e5c2` |

## 武德九年历史图

- 开局依 626 年 9 月 4 日的武德九年场景。使用雍州、长安、梁师都等开局名称。界面效果图的京兆府、贞观十道和南诏属于其他时期。保留武德时期已有的州名、州治、关隘及同期周边势力。
- `historical-626.js` 保存原有道路图、本局十二个模拟辖区和既有考订。`frontiers-211.js` 增加州治经纬度、史料卷次和对应的模拟辖区。点位采用今地推定。州治名称沿革及具体日期有待逐条考订，详情内提示。新增城镇作为历史节点进入地图，其人口与财政沿用所关联的模拟辖区。
- 疆域用公元 626 年势力范围的推定曲线和实际海岸掩模表达。河西、河套、阴山至燕山一线的唐与东突厥共用接边地理点。十二个模拟治理区边界为游戏近似。远处势力用名称标示。战争占领、灾情、军队行军和边区变化从本局状态绘制，和地形图独立。引擎可通过辖区的 `boundary211` 经纬度坐标覆盖初始行政边界。

[《资治通鉴》卷 191](https://zh.wikisource.org/wiki/資治通鑑_(胡三省音注)/卷191) · [《旧唐书》卷 38](https://skqs.dazhishi.com/show_gryomjqoya.html) · [《旧唐书》卷 39](https://zh.wikisource.org/wiki/舊唐書/卷39) · [《旧唐书》卷 40](https://zh.wikisource.org/wiki/舊唐書/卷40) · [中研院州县沿革考订](https://www11.ihp.sinica.edu.tw/storage/w2_file/4343LCJmDNz.pdf#page=3)

## 字体与美术

- 势力书法字使用 Ma Shan Zheng 的网页子集。授权为 SIL Open Font License 1.1，许可文本位于 `assets/fonts/MaShanZheng-OFL.txt`。普通界面以设备宋体及衬线字回退。 [Ma Shan Zheng](https://github.com/googlefonts/mashanzheng)
- 官员与帝王使用为本项目生成的写实示意画像。李世民、房玄龄、杜如晦、魏征、长孙无忌、李靖、长孙氏和李渊有独立图像。其余角色使用注明为同类人物的写实图像。都城、州治和关隘标记及金色操作图标在本项目以独立矢量绘制。图标和地图图层可随视野与存档变化。
- 用户效果图作为布局、色调、描边和密度的验收参考。游戏地形、疆界、UI、动作标识与运行数据各自独立。
