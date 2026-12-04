"""Exercise the emulator with a debug APK or an official V2.1/signed candidate pair."""
import os
from pathlib import Path
import re
import subprocess
import sys
from time import monotonic, sleep
from xml.etree import ElementTree

PACKAGE = "com.historical.simulator"
ACTIVITY = PACKAGE + "/.MainActivity"


def adb(*args):
    return subprocess.check_output(["adb", *args], text=True, timeout=100)


def center(node):
    left, top, right, bottom = map(int, re.findall(r"\d+", node.attrib["bounds"]))
    if left >= right or top >= bottom:
        return None
    return str((left + right) // 2), str((top + bottom) // 2)


def resume_after_launcher_anr(tree):
    system = [node for node in tree.iter("node") if node.get("package") == "android"]
    if not any(node.get("text") == "Pixel Launcher isn't responding" for node in system):
        return False
    button = next((node for node in system if node.get("text") == "Close app"), None)
    point = center(button) if button is not None else None
    if point is None:
        return False
    adb("shell", "input", "tap", *point)
    print("Closed the emulator's Pixel Launcher ANR. Resuming the app under test.", flush=True)
    launch()
    return True


def control(text, tap=False, timeout=55, optional=False):
    deadline = monotonic() + timeout
    visible = []
    launcher_recovered = False
    while monotonic() < deadline:
        try:
            adb("shell", "rm", "-f", "/sdcard/historical-simulator-window.xml")
            adb("shell", "uiautomator", "dump", "/sdcard/historical-simulator-window.xml")
            tree = ElementTree.fromstring(adb("exec-out", "cat", "/sdcard/historical-simulator-window.xml"))
            if not launcher_recovered and resume_after_launcher_anr(tree):
                launcher_recovered = True
                continue
            visible = []
            for node in tree.iter("node"):
                labels = tuple((node.get(key) or "").strip() for key in ("text", "content-desc"))
                if any(labels) or node.get("class") == "android.webkit.WebView":
                    visible.append((node.get("package"), node.get("class"), labels))
                immersive_intro = node.get("package") == "android" and "Got it" in labels
                if text in labels or immersive_intro:
                    point = center(node)
                    if point is not None:
                        if tap or immersive_intro:
                            adb("shell", "input", "tap", *point)
                        if not immersive_intro:
                            return True
                        break
        except subprocess.CalledProcessError as error:
            if subprocess.run(["adb", "get-state"], capture_output=True, timeout=8).returncode:
                raise AssertionError(f"Android emulator disconnected while waiting for: {text}") from error
        except ElementTree.ParseError:
            pass
        sleep(1)
    if optional:
        return False
    print("Last accessibility hierarchy:", visible, flush=True)
    print("Window focus:", [line.strip() for line in adb("shell", "dumpsys", "window").splitlines()
                            if "mCurrentFocus" in line], flush=True)
    print(adb("shell", "dumpsys", "webviewupdate"), flush=True)
    print(adb("logcat", "-d", "-t", "180", "AndroidRuntime:E", "chromium:E", "*:S"), flush=True)
    with Path("android-test-failure.png").open("wb") as screenshot:
        subprocess.run(["adb", "exec-out", "screencap", "-p"], stdout=screenshot, check=True)
    raise AssertionError(f"Control not visible on Android: {text}")


def tap(text):
    print("Android control:", text, flush=True)
    control(text, tap=True)


def tap_until_visible(text, expected, unchanged=None):
    tap(text)
    if control(expected, timeout=8, optional=True):
        return
    # Require the original screen to still be present before retrying a missed tap.
    control(unchanged or text)
    tap(text)
    control(expected)


def launch():
    result = adb("shell", "am", "start", "-W", "-n", ACTIVITY)
    print(result, flush=True)
    assert "Status: ok" in result


# Launch both versions offline so a published update dialog cannot interrupt a test.
adb("shell", "input", "keyevent", "KEYCODE_WAKEUP")
adb("shell", "wm", "dismiss-keyguard")
# Keep identical logical dimensions at lower pixel density for the software-rendered gesture test.
test_map_input = os.getenv("HISTSIM_ANDROID_MAP_INPUT")
adb("shell", "wm", "size", "540x1200" if test_map_input else "720x1600")
adb("shell", "wm", "density", "210" if test_map_input else "280")
adb("shell", "settings", "put", "secure", "immersive_mode_confirmations", "confirmed")
adb("shell", "cmd", "connectivity", "airplane-mode", "enable")
apks = [Path(arg) for arg in sys.argv[1:3]]
assert len(apks) in (1, 2)
if len(apks) == 2:
    assert "Success" in adb("install", str(apks[0]))
    assert f"versionCode={os.getenv('HISTSIM_BASELINE_VERSION_CODE', '21')}" in adb("shell", "dumpsys", "package", PACKAGE)
    launch()
    tap_until_visible("开始游戏", "大唐 · 开放")
    tap("大唐 · 开放")
    tap("登基")
    adb("shell", "input", "keyevent", "KEYCODE_HOME")
    sleep(2)  # V2.1 saves its active game when the activity is paused.
    assert "Success" in adb("install", "-r", str(apks[1]))
else:
    assert "Success" in adb("install", str(apks[0]))
assert "versionCode=26" in adb("shell", "dumpsys", "package", PACKAGE)
launch()
if len(apks) == 2:
    tap("继续游戏")
else:
    tap_until_visible("开始游戏", "大唐 · 开放")
    tap("大唐 · 开放")
    tap("登基")
control("存档")
if test_map_input:
    from check_map_android import check_map_gestures
    try:
        check_map_gestures(adb, PACKAGE, test_map_input)
    except Exception:
        subprocess.run(["adb", "logcat", "-d", "-t", "160", "AndroidRuntime:E", "chromium:E", "ActivityManager:W", "*:S"],
                       timeout=12, check=False)
        with Path("android-test-failure.png").open("wb") as screenshot:
            subprocess.run(["adb", "exec-out", "screencap", "-p"], stdout=screenshot, timeout=10)
        raise
tap_until_visible("推进时间", "国家消息中心", "626年9月4日")
tap("批准处置")
control("待御裁 0 件")
tap("×")
control("存档")
tap("帮助")
tap("退出")
tap("继续游戏")
control("存档")
adb("shell", "input", "keyevent", "KEYCODE_BACK")
tap("保存并退出")
deadline = monotonic() + 15
while monotonic() < deadline:
    if PACKAGE not in next((line for line in adb("shell", "dumpsys", "window").splitlines()
                            if "mCurrentFocus=" in line), ""):
        break
    sleep(1)
else:
    raise AssertionError("Game window remained in the foreground after exiting")
launch()
tap("继续游戏")
control("存档")
control("地图图层")
screenshot = os.getenv("HISTSIM_ANDROID_SCREENSHOT")
if screenshot:
    with Path(screenshot).open("wb") as png:
        subprocess.run(["adb", "exec-out", "screencap", "-p"], stdout=png, check=True)
if len(apks) == 2:
    print("PASS: The installed baseline save survived an in-place Android APK upgrade.")
print("PASS: Android WebView ran a national event, native exit saved and resumed the game.")

if len(sys.argv) == 4:
    from check_resource_android import hot_update_check
    hot_update_check(Path(sys.argv[3]), adb, tap, control, PACKAGE, ACTIVITY)

late_screenshot = os.getenv("HISTSIM_ANDROID_LATE_SCREENSHOT")
if late_screenshot:
    tap("帮助")
    tap("菜单")
    tap("确认")
    tap("确认")
    tap_until_visible("开始游戏", "大唐 · 开放")
    tap("大唐 · 开放")
    tap("选择历史年份")
    tap("639年 · 贞观十三年")
    tap("登基")
    control("贞观十三年")
    control("639年12月31日")
    if test_map_input:
        check_map_gestures(adb, PACKAGE, test_map_input)
    with Path(late_screenshot).open("wb") as png:
        subprocess.run(["adb", "exec-out", "screencap", "-p"], stdout=png, check=True)
    print("PASS: opened the independent 639 scenario in the offline Android WebView.")
