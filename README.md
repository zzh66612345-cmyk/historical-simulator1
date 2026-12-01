# 历史模拟器(V2.1.1)

大唐黑金版开发分支，基于正式发布的 V2.1。应用继续使用 `com.historical.simulator`、原有签名证书和黑金大唐国徽。存档沿用 `historySimV1` 键及既有导出格式，载入时补齐模拟状态。

## 开发验证

- 执行 `node --test tests/simulation-21.test.js` 测试日历、中断、驿道、旧存档迁移、财政、诏令和工程。
- 安装 Playwright 和 Chromium 后执行 `python tests/check_web.py`，检查浏览器、网页离线启动与 WebView 接口。
- Android 使用 JDK 17、Gradle 8.9、Android SDK 35。执行 `gradle -p android assembleDebug lintDebug` 构建。GitHub Actions 从正式标签源码构建 V2.1 调试基线，用同一临时调试证书覆盖安装 V2.1.1，并验证旧存档、原生退出及奏报流程。
- `version.json` 的 `releaseReady` 控制签名验收。测试通过后，工作流用原签名证书构建 APK，核验 V2.1 覆盖安装，并在合入 `main` 后发布正式版本。APK 的显示标签是《历史模拟器(V2.1.1)》，更新使用现有稳定下载名。

- 执行 `python tests/check_atlas_211.py` 验证拖动、滚轮和双指缩放、五项独立图层、城池详情、小地图、侧栏及读档记忆。设置 `HISTSIM_CAPTURE_DIR` 可导出 1280×720 和 915×416 横屏运行截图。
- 第一阶段开发分支 `development/v2.1.1` 等待美术验收，`releaseReady` 为 `false`。亚洲地形、历史节点和美术资源资料见[来源与授权](docs/atlas-211-sources.md)。

## 史料和推演口径

武德九年开局采用《旧唐书》地理志和职官志、《资治通鉴》及长安城考古资料。运行中的州治和道路标注可通过国史档案查询。游戏采用前推公历，事件日期用作推演触发点。历史疆界用虚线提示，行政色块代表经济和治理范围。驿道路程、未定官职和数值参数均为游戏近似。

[《资治通鉴》卷一九一](https://zh.wikisource.org/wiki/資治通鑑_(胡三省音注)/卷191) · [《旧唐书》卷三十九](https://zh.wikisource.org/wiki/舊唐書/卷39) · [《旧唐书》卷四十](https://zh.wikisource.org/wiki/舊唐書/卷40) · [隋唐长安城考古](https://tohoku-gakuin.repo.nii.ac.jp/record/2000279/files/20240625_hanJianhua.pdf#page=2)

## 法令与州县权限

诏令可以指定全国或单州、施行期限及执行力度。限期条款到期后恢复适用的上层或上一条款。州县在赈济授权和存粮底线以内自行处理，越权或无力处理才呈报。年度计帐和三年户籍独立记录，周期参照唐制，游戏按前推公历岁首结算。武德时期财政部门沿用民部称谓。 [《旧唐书》职官二](https://zh.wikisource.org/wiki/舊唐書/卷43) · [中研院州县沿革考订](https://www11.ihp.sinica.edu.tw/storage/w2_file/4343LCJmDNz.pdf#page=3)

## 召见与自由对话

在游戏内打开 **设置 → AI设置**，填写你有权使用的 OpenAI 兼容接口及模型标识。有授权要求时，填写接口密钥。密钥仅保存在本次运行的内存中。接口须支持 `/v1/chat/completions` 和 JSON 输出。Android 可连接可信的 HTTPS 服务或手机本机模型。网页连接跨域服务时，该服务须允许游戏网页的来源。

在官员名册打开档案并点击 **召见**。发送时会向所选服务提交本局政务摘要、问题及最近两轮对话。模型可据此作答或拟定游戏支持的政令。预览确认后，游戏按当时的规则、余额和政务参数校验并执行，结果记入档案。玩家可免费接入自托管模型。安装包内提供离线军师、手动诏书和既有治理系统。

本地验证使用 llama.cpp 和 Qwen3-1.7B GGUF。参照以下命令在电脑上运行已下载的开放权重模型和游戏网页，然后访问 `http://127.0.0.1:8000`。在 AI 设置中填入 `http://127.0.0.1:8112` 和 `court-model`。

```sh
llama-server --model /path/to/Qwen3-1.7B-Q4_K_M.gguf --alias court-model \
  --host 127.0.0.1 --port 8112 --ctx-size 8192 --reasoning off \
  --cors-origins http://127.0.0.1:8000 --no-cors-credentials
python3 -m http.server 8000 --bind 127.0.0.1
```

实际模型回归可执行 `HISTSIM_MODEL_ENDPOINT=http://127.0.0.1:8112 HISTSIM_MODEL_NAME=court-model python3 tests/check_court_live.py`。测试网页端口由系统分配，须将该来源加入本地模型的允许列表，或者在仅用于测试的隔离环境内采用默认跨域配置。测试验证存档国库问答、凉州赈济草案及确认后真实执行。

[llama.cpp](https://github.com/ggml-org/llama.cpp) · [Qwen3-1.7B GGUF](https://huggingface.co/ggml-org/Qwen3-1.7B-GGUF)

[安卓资源更新与验收说明](docs/resource-updates.md)
