#!/usr/bin/env bash
set -euo pipefail

jq -e '.releaseReady == true' version.json >/dev/null
tag="v$(jq -er .version version.json)"
test "$(gh api "repos/$GITHUB_REPOSITORY/releases/latest" --jq '.tag_name')" = "$tag"
test "$(gh release view "$tag" --json isDraft,isPrerelease --jq '.isDraft or .isPrerelease')" = false

# An APK must first publish a new shell if any of its native source or build changes.
git diff --quiet "refs/tags/$tag" "$GITHUB_SHA" -- android
existing=$(mktemp -d)
trap 'rm -rf "$existing"' EXIT
gh release download "$tag" --dir "$existing" --pattern apk-version.json --pattern resource-update.txt
test "$(jq -er .versionCode "$existing/apk-version.json")" = "$(sed -n '2p' release/resource-update.txt)"
test "$(sed -n '3p' release/resource-update.txt)" -gt "$(sed -n '3p' "$existing/resource-update.txt")"
gh release upload "$tag" release/resource-update.txt --clobber
