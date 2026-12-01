"""Prepare emulator-only candidates using the ephemeral runner debug certificate."""
import json
import os
from pathlib import Path
import subprocess
import sys

from tools.package_resource_update import game_assets, package


def main(apk, destination):
    original = game_assets(apk)
    version = json.loads(Path("version.json").read_text(encoding="utf-8"))
    marker = """<style>#hot-marker { position:fixed; right:170px; top:55px; z-index:25; padding:4px; background:#241811; }</style>
<div id="hot-marker">热更新资源已生效</div>""".encode("utf-8")
    first = original["index.html"] + marker
    broken = first + b"<script>localStorage.setItem('historySimV1','broken-trial');throw new Error('intentional emulator fixture');</script>"
    for revision, content in enumerate([first, broken], 1):
        root = destination / str(revision)
        source = dict(original, **{"index.html": content})
        notes = dict(version, notes=f"安卓验收资源 {revision}")
        package(source, original, root, notes, "0" * 40, revision)
        default_store = Path(os.environ.get("ANDROID_USER_HOME", Path.home() / ".android")) / "debug.keystore"
        env = dict(os.environ, KEYSTORE_PATH=os.environ.get("KEYSTORE_PATH", str(default_store)),
                   KEY_ALIAS="androiddebugkey", KEYSTORE_PASSWORD="android", KEY_PASSWORD="android")
        subprocess.run(["java", ".github/scripts/SignResourceUpdate.java", str(root / "resource-update.payload"),
                        str(root / "resource-update.txt")], env=env, check=True)
        for name in ("game-resources.zip", "resource-delta.json", "resource-update.payload"):
            (root / name).unlink()
        (root / "index.html").write_bytes(content)


if __name__ == "__main__":
    main(Path(sys.argv[1]), Path(sys.argv[2]))
