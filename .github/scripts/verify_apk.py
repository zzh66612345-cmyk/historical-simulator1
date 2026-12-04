import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
from zipfile import ZipFile


parser = argparse.ArgumentParser()
parser.add_argument("apk", type=Path)
parser.add_argument("aapt")
parser.add_argument("--metadata", action="store_true")
args = parser.parse_args()

version = json.loads(Path("version.json").read_text())
badging = subprocess.run(
    [args.aapt, "dump", "badging", str(args.apk)], text=True, check=True, capture_output=True
).stdout
package = re.search(r"^package: name='([^']+)' versionCode='([0-9]+)' versionName='([^']+)'", badging, re.M)
assert package and package.groups() == (
    "com.historical.simulator", str(version["versionCode"]), version["version"]
), "APK package name or version differs from the release configuration"
assert f"application-label:'{version['name']}'" in badging, "APK display name is inconsistent"

with ZipFile(args.apk) as apk:
    core_assets = ("index.html", "interface.css", "interface.js", "save-system.js", "resource-update.js", "icon.svg",
                   "tang-palace.svg", "changan-626.webp", "manifest.webmanifest", "sw.js", "version.json",
                  "historical-626.js", "simulation-21.js", "map-21.js", "governance-21.js", "controls-21.js",
                  "court-ai-21.js", "court-dialog-21.js", "frontiers-211.js", "atlas-ui-211.js", "atlas-ui-211.css",
                  "scenarios-23.js", "world-23.js", "atlas-23.js",
                  "state-22.js", "history-22.js", "works-22.js", "court-22.js", "interface-22.js")
    release_assets = list(core_assets) + [path.as_posix() for path in Path("assets").glob("*/*") if path.is_file()]
    for asset in release_assets:
        assert apk.read(f"assets/{asset}") == Path(asset).read_bytes(), f"Incorrect packaged asset: {asset}"

if args.metadata:
    repository = os.environ["GITHUB_REPOSITORY"]
    tag = f"v{version['version']}"
    with args.apk.open("rb") as package_file:
        checksum = hashlib.file_digest(package_file, "sha256").hexdigest()
    metadata = {
        "versionCode": version["versionCode"],
        "versionName": version["version"],
        "url": f"https://github.com/{repository}/releases/download/{tag}/{args.apk.name}",
        "sha256": checksum,
        "sizeBytes": args.apk.stat().st_size,
        "notes": version["notes"],
    }
    args.apk.with_name("apk-version.json").write_text(
        json.dumps(metadata, ensure_ascii=False, indent=2) + "\n"
    )
