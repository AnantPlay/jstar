#!/bin/zsh
# ./build.sh [release|debug] [adb-serial]   builds JStar; with a serial also installs and opens it. debug can be inspected (profile/)
cd ${0:A:h}; T=${1:-release}; A=build/outputs/apk/$T/jstar-$T.apk
G=$(ls ~/.gradle/wrapper/dists/gradle-8.14.3-bin/*/gradle-8.14.3/bin/gradle | head -1)
JAVA_HOME=/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home $G --offline -q assemble${(C)T} || exit 1
[[ -z $2 ]] && { echo ${A:A}; exit 0; }
adb -s $2 install -r $A | tail -1 && adb -s $2 shell am start -W -n me.champdev.jstar/.MainActivity | grep TotalTime
