#!/bin/zsh
# Usage: ./release.sh [--check]   publishes the version in app/build.gradle, signed with the local key. --check stops before publishing
set -e; cd ${0:A:h}
die() { echo "$1"; exit 1; }
V=$(sed -n "s/.*versionName '\([^']*\)'.*/\1/p" app/build.gradle); T=v$V; OUT=app/build/JStar.apk; NAMED=app/build/JStar-$V.apk   # same file twice: releases/latest/download/JStar.apk must keep working
[[ -n $V ]] || die "No versionName in app/build.gradle"
NOTES=$(awk -v h="## $V" '$0==h{f=1;next} /^## /{f=0} f' CHANGELOG.md); [[ -n ${NOTES//[[:space:]]/} ]] || die "Write a \"## $V\" section in CHANGELOG.md first"
[[ -f jstar-release.jks && -f jstar-release.pass ]] || die "jstar-release.jks and jstar-release.pass must be in this folder"
[[ -z $(git status --porcelain) ]] || die "Commit your changes first"
git fetch -q --tags origin; SHA=$(git rev-parse HEAD)
[[ $SHA == $(git rev-parse origin/main) ]] || die "Push main first: this commit is not what GitHub has"
[[ -z $(git tag -l $T) ]] || die "$T is already released. Raise versionCode and versionName in app/build.gradle"
R=$(gh run list --workflow build.yml --commit $SHA --limit 1 --json conclusion --jq '.[0].conclusion')
[[ $R == success ]] || die "GitHub's build of this commit has not passed yet (${R:-running or missing}). See: gh run list"

app/build.sh release >/dev/null
cp app/build/outputs/apk/release/jstar-release.apk $OUT
SIGNER=$(ls ${ANDROID_HOME:-~/Library/Android/sdk}/build-tools/*/apksigner | tail -1)
$SIGNER verify --print-certs $OUT | grep -q 'CN=JStar' || die "The APK is not signed with the JStar key"
cp $OUT $NAMED
(cd ${OUT:h}; shasum -a 256 ${OUT:t} ${NAMED:t} | tee JStar.sha256)
[[ $1 == --check ]] && { echo "Ready to release $T"; exit 0; }
gh release create $T $OUT $NAMED app/build/JStar.sha256 --target $SHA --title "JStar $V" --notes "$NOTES"
