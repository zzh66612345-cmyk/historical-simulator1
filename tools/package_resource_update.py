#!/usr/bin/env python3
"""Package the actual game assets from an APK and write a manifest for signing."""
import argparse
import base64
import hashlib
import json
import re
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

PATH = re.compile(r"(?:[A-Za-z0-9_-]+/)*[A-Za-z0-9_-][A-Za-z0-9_.-]*\.(?:html|js|css|webp|png|svg|woff2?|json|webmanifest|txt)")
REQUIRED = {"index.html", "interface.js", "save-system.js", "resource-update.js"}
ANDROID_PROFILES = {"dexopt/baseline.prof", "dexopt/baseline.profm"}


def game_assets(apk):
    with ZipFile(apk) as archive:
        # Android's release baseline profiles are tied to the shell's DEX files.
        names = [name[7:] for name in archive.namelist()
                 if name.startswith("assets/") and not name.endswith("/") and name[7:] not in ANDROID_PROFILES]
        if any(not PATH.fullmatch(name) for name in names):
            raise ValueError("APK contains an unrecognized game resource path")
        return {name: archive.read("assets/" + name) for name in names}


def previous_manifest(path):
    lines = path.read_text(encoding="utf-8").splitlines()
    if not lines or lines[0] != "HISTSIM-RESOURCES-1" or not lines[-1].startswith("SIGNATURE\t"):
        raise ValueError("Invalid previous asset inventory")
    hashes = {}
    for line in lines[5:-1]:
        name, size, checksum = line.split("\t")
        if not PATH.fullmatch(name) or int(size) <= 0 or not re.fullmatch(r"[0-9a-f]{64}", checksum):
            raise ValueError("Invalid previous asset entry")
        hashes[name] = checksum
    return hashes


def package(files, baseline, out, version, commit, revision):
    if not REQUIRED <= files.keys():
        raise ValueError("Missing required bootstrap resources")
    if not re.fullmatch(r"[0-9a-f]{40}", commit) or revision <= 0:
        raise ValueError("Invalid commit or revision")
    if len(files) > 1024 or not all(PATH.fullmatch(name) and len(name) <= 160 for name in files):
        raise ValueError("Resource inventory contains unsupported names")
    if not all(0 < len(data) <= 16 * 1024 * 1024 for data in files.values()):
        raise ValueError("Resource size exceeds the client limit")
    if sum(map(len, files.values())) > 64 * 1024 * 1024:
        raise ValueError("Resource package exceeds the client limit")
    notes = version["notes"]
    if len(notes) > 6000:
        raise ValueError("Release notes exceed the client limit")

    files = dict(sorted(files.items()))
    inventory = [{"path": name, "size": len(data), "sha256": hashlib.sha256(data).hexdigest()}
                 for name, data in files.items()]
    old_hashes = {name: hashlib.sha256(value).hexdigest() if isinstance(value, bytes) else value
                  for name, value in baseline.items()}
    changed = [entry for entry in inventory if old_hashes.get(entry["path"]) != entry["sha256"]]
    deleted = sorted(set(baseline) - set(files))
    out.mkdir(parents=True, exist_ok=True)
    metadata = {"version": version["version"], "shellVersionCode": version["versionCode"], "revision": revision,
                "commit": commit, "notes": notes, "totalBytes": sum(entry["size"] for entry in inventory),
                "deltaBytes": sum(entry["size"] for entry in changed), "changed": changed, "deleted": deleted,
                "files": inventory}
    (out / "resource-delta.json").write_text(json.dumps(metadata, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    payload = ["HISTSIM-RESOURCES-1", str(version["versionCode"]), str(revision), commit,
               base64.b64encode(notes.encode("utf-8")).decode("ascii")]
    payload.extend(f'{entry["path"]}\t{entry["size"]}\t{entry["sha256"]}' for entry in inventory)
    (out / "resource-update.payload").write_bytes(("\n".join(payload) + "\n").encode("utf-8"))
    with ZipFile(out / "game-resources.zip", "w", ZIP_DEFLATED, compresslevel=6) as archive:
        for name, data in files.items():
            archive.writestr(name, data)
    return metadata


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--apk", type=Path, required=True)
    comparison = parser.add_mutually_exclusive_group()
    comparison.add_argument("--baseline", type=Path)
    comparison.add_argument("--baseline-manifest", type=Path)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--commit", required=True)
    parser.add_argument("--revision", required=True, type=int)
    args = parser.parse_args()
    version = json.loads(Path("version.json").read_text(encoding="utf-8"))
    files = game_assets(args.apk)
    baseline = game_assets(args.baseline) if args.baseline else {}
    if args.baseline_manifest:
        baseline = previous_manifest(args.baseline_manifest)
    package(files, baseline, args.output, version, args.commit, args.revision)


if __name__ == "__main__":
    main()
