# 历史模拟器(V2.0)

大唐黑金版。以 626 年的大唐为开局，可在浏览器或 Android 上游玩。

- 网页版在主菜单提供八项设置，首次在线加载后支持离线启动。
- 已安装 V1.9 APK 的玩家可在游戏设置中检测更新，或下载正式版并直接覆盖安装。包名为 `com.historical.simulator`。
- 游戏沿用旧版主存档。存档管理支持本地备份、恢复和导入导出 JSON。新开局或导入会保留上一份存档。

## 开发与发布

运行 `python -m pip install playwright==1.56.0` 和 `python -m playwright install chromium` 准备浏览器后，用 `python tests/check_web.py` 检查网页功能。Android 使用 JDK 17、Gradle 8.9 和 Android SDK 35，运行 `gradle -p android assembleDebug` 构建调试 APK。

GitHub Actions 在开发分支构建调试和正式签名 APK，并在模拟器上验证 V1.9 的覆盖安装、原生退出和存档恢复。正式发布仅从 `main` 执行。工作流使用现有的 Android 签名机密，并验证正式 APK 的签名与公开的 V1.9 证书相同。正式发布同时提供 APK 和供游戏内更新使用的校验元数据。
