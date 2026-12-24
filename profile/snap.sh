#!/bin/zsh
# Usage: snap.sh <adb-serial> <label> [package]   saves meminfo + screenshot, prints totals
E=$1; L=$2; P=${3:-com.hotstartv.lite}; O=${0:A:h}
adb -s $E shell dumpsys meminfo </dev/null > $O/$L-system.txt
adb -s $E shell dumpsys meminfo $P </dev/null > $O/$L-app.txt
adb -s $E exec-out screencap -p </dev/null > $O/$L.png
echo "[$L]"
# System-wide PSS list includes the WebView renderer, which is a separate process.
sed -n '/Total PSS by process/,/Total PSS by OOM/p' $O/$L-system.txt | grep -E 'hotstar|jstar|webview|media.*(codec|c2)'
grep -E 'Java Heap:|Native Heap:|Graphics:|TOTAL PSS' $O/$L-app.txt
adb -s $E shell "grep -E 'MemAvailable|SwapFree' /proc/meminfo" </dev/null
