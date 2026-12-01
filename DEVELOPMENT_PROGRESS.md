# V2.2 开发进度

基线 `fe0c51aa03c5a74998e69440202c8b98e3250420`，GitHub 正式标签 `v2.1.2`。基线安卓 [Actions](https://github.com/zzh66612345-cmyk/historical-simulator1/actions/runs/46704568874) 成功，APK SHA-256 `710ba1cdf1568e08a1e3730e9e80452a63a75c598e2c75c36068a13403c7f370`。

已开始改造地图触控与 APK 下载。已运行 `node --check map-21.js` 和 `git diff --check`。本节继续记录功能验证，构建成功不能替代验收。

## 本地回归

- 模拟 16 项通过，包括原有常规政务和 V2.2 的内调平衡、人口群组、历史触发、成果倒退与离线奏对。
- Chromium 横屏地图回归通过，覆盖滚轮、鼠标和双指、图层、定位和视角存档。新界面离线测试通过，覆盖四本账簿、分期查询、朝会、项目验收与地图政区变化。
- Android Debug 构建及 lint 通过。独立 JVM APK 传输测试验证截断重连、Range 续传、整包比对及错误摘要清理。
- 下一步是固定提交并运行 Android 15 模拟器与原证书签名覆盖安装。用户实机验收单独记录。
