"""Run on an Android emulator with V1.9 and the signed candidate APK available."""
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


def tap(text):
    deadline = monotonic() + 45
    while monotonic() < deadline:
        try:
            adb("shell", "uiautomator", "dump", "/sdcard/historical-simulator-window.xml")
            tree = ElementTree.fromstring(adb("exec-out", "cat", "/sdcard/historical-simulator-window.xml"))
            for node in tree.iter("node"):
                if text in (node.get("text"), node.get("content-desc")):
                    left, top, right, bottom = map(int, re.findall(r"\d+", node.attrib["bounds"]))
                    if left < right and top < bottom:
                        adb("shell", "input", "tap", str((left + right) // 2), str((top + bottom) // 2))
                        return
        except (subprocess.CalledProcessError, ElementTree.ParseError):
            pass
        sleep(1)
    raise AssertionError(f"Control not visible on Android: {text}")


old_apk, new_apk = map(Path, sys.argv[1:])
assert "Success" in adb("install", str(old_apk))
assert "versionCode=19" in adb("shell", "dumpsys", "package", PACKAGE)
adb("shell", "am", "start", "-W", "-n", ACTIVITY)
tap("开始游戏")
tap("大唐 · 开放")
tap("登基")
adb("shell", "input", "keyevent", "KEYCODE_HOME")
sleep(2)  # V1.9 saves its active game when the activity is paused.
assert "Success" in adb("install", "-r", str(new_apk))
assert "versionCode=20" in adb("shell", "dumpsys", "package", PACKAGE)
adb("shell", "am", "start", "-W", "-n", ACTIVITY)
tap("继续游戏")
adb("shell", "input", "keyevent", "KEYCODE_BACK")
tap("继续游戏")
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
adb("shell", "am", "start", "-W", "-n", ACTIVITY)
tap("继续游戏")
tap("菜单")
print("PASS: original V1.9 APK upgraded in place, Android WebView loaded, native exit saved, game resumed")
