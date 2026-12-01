#!/usr/bin/env bash
set -euo pipefail

if ! jq -e '.releaseReady == true' version.json >/dev/null; then
  printf '%s\n' 'This version is still in development and cannot be published.'
  exit 1
fi

tag="v$(jq -er .version version.json)"
title=$(jq -er .name version.json)
notes=$(jq -er .notes version.json)
metadata=release/apk-version.json
apk=release/historical-simulator.apk
checksum=$(jq -er .sha256 "$metadata")
printf '%s  %s\n' "$checksum" "$apk" | sha256sum --check
test "$(jq -er .url "$metadata")" = "https://github.com/$GITHUB_REPOSITORY/releases/download/$tag/historical-simulator.apk"

if status=$(gh release view "$tag" --json isDraft,targetCommitish --jq '[.isDraft,.targetCommitish] | @tsv'); then
  read -r is_draft target <<< "$status"
  if [[ "$is_draft" != true ]]; then
    echo "Release $tag is already published. The existing release is preserved."
    exit 0
  fi
  test "$target" = "$GITHUB_SHA"
  gh release upload "$tag" "$apk#$title.apk" "$metadata" release/resource-update.txt --clobber
else
  gh release create "$tag" "$apk#$title.apk" "$metadata" release/resource-update.txt --draft --target "$GITHUB_SHA" --title "$title" --notes "$notes"
fi

assets=$(gh release view "$tag" --json assets --jq '.assets | map(.name) | sort | join(" ")')
test "$assets" = 'apk-version.json historical-simulator.apk resource-update.txt'
gh release edit "$tag" --draft=false --latest
