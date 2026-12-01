# 历史模拟器(V2.1)

大唐黑金版开发分支，基于正式发布的 V2.0。应用继续使用 `com.historical.simulator`、原有签名证书和黑金大唐国徽。存档沿用 `historySimV1` 键及既有导出格式，载入时补齐模拟状态。

## 开发验证

- 执行 `node --test tests/simulation-21.test.js` 测试日历、中断、驿道、旧存档迁移、财政、诏令和工程。
- 安装 Playwright 和 Chromium 后执行 `python tests/check_web.py`，检查浏览器、网页离线启动与 WebView 接口。
- Android 使用 JDK 17、Gradle 8.9、Android SDK 35。执行 `gradle -p android assembleDebug lintDebug` 构建。GitHub Actions 从正式标签源码构建 V2.0 调试基线，用同一临时调试证书覆盖安装 V2.1，并验证旧存档、原生退出及奏报流程。
- `version.json` 的 `releaseReady` 等待完整验收。通过正式门槛后，工作流使用原签名、核验 V2.0 覆盖安装并发布唯一正式版本。APK 的显示标签是《历史模拟器(V2.1)》，稳定的更新下载名兼容 V2.0。

## 史料和推演口径

武德九年开局采用《旧唐书》地理志和职官志、《资治通鉴》及长安城考古资料。运行中的州治和道路标注可通过国史档案查询。游戏采用前推公历，事件日期用作推演触发点。历史疆界用虚线提示，行政色块代表经济和治理范围。驿道路程、未定官职和数值参数均为游戏近似。

[《资治通鉴》卷一九一](https://zh.wikisource.org/wiki/資治通鑑_(胡三省音注)/卷191) · [《旧唐书》卷三十九](https://zh.wikisource.org/wiki/舊唐書/卷39) · [《旧唐书》卷四十](https://zh.wikisource.org/wiki/舊唐書/卷40) · [隋唐长安城考古](https://tohoku-gakuin.repo.nii.ac.jp/record/2000279/files/20240625_hanJianhua.pdf#page=2)

## 法令与州县权限

诏令可以指定全国或单州、施行期限及执行力度。限期条款到期后恢复适用的上层或上一条款。州县在赈济授权和存粮底线以内自行处理，越权或无力处理才呈报。年度计帐和三年户籍独立记录，周期参照唐制，游戏按前推公历岁首结算。武德时期财政部门沿用民部称谓。 [《旧唐书》职官二](https://zh.wikisource.org/wiki/舊唐書/卷43) · [中研院州县沿革考订](https://www11.ihp.sinica.edu.tw/storage/w2_file/4343LCJmDNz.pdf#page=3)

## 自由对话接入

当前暂缓配置模型服务。召见界面可以查看当前官员职掌和奏报，诏令可以通过结构化参数在本地执行。自由文本对话等已有授权的 HTTPS 服务接入。可使用自托管模型或现有兼容接口，由服务端保管密钥，在用户同意后发送最小化的存档摘要。模型建议须作为可审阅的政务草案，由游戏规则重新校验并经玩家确认后执行。
