#!/bin/zsh
# ./build.sh [release|debug] [adb-serial]   builds JStar; with a serial also installs and opens it. debug can be inspected (profile/)
cd ${0:A:h}; T=${1:-release}; A=build/outputs/apk/$T/jstar-$T.apk
J=/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home; [[ -d $J ]] && export JAVA_HOME=$J   # else your own JDK 17 or newer
./gradlew -q assemble${(C)T} || exit 1
[[ -z $2 ]] && { echo ${A:A}; exit 0; }
adb -s $2 install -r $A | tail -1 && adb -s $2 shell am start -W -n me.champdev.jstar/.MainActivity | grep TotalTime
