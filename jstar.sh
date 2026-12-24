#!/bin/zsh
# Free RAM on the TV, launch the official JioHotstar app, then record memory until it dies.
# Usage: ./jstar.sh <ip:port>          free, launch, watch (10 min max)
#        ./jstar.sh <ip:port> --check  read-only snapshot
[[ $1 == *:* ]] || { echo "Usage: $0 <ip:port> [--check]"; exit 1; }
TV=$1; shift
PKG=in.startv.hotstar
OUT=${0:A:h}/logs/$(date +%Y%m%d-%H%M%S); mkdir -p $OUT
sh_() { adb -s $TV shell "$@" </dev/null; }

nc -z -G 3 ${TV%:*} ${TV#*:} 2>/dev/null || { echo "TV $TV unreachable. Turn it on."; exit 1; }
adb connect $TV >/dev/null
[[ $(adb -s $TV get-state 2>/dev/null) == device ]] || { echo "adb not authorized on $TV"; exit 1; }

snap() {
  echo "== $1"
  sh_ "grep -E 'MemTotal|MemAvailable|SwapTotal|SwapFree' /proc/meminfo; ps -A -o RSS,NAME | sort -rn | head -15"
}

snap before | tee $OUT/before.txt
[[ $1 == --check ]] && exit 0

# kill-all only touches background processes Android considers safe to kill.
sh_ "am force-stop $PKG; am kill-all"
sleep 3
snap after | tee $OUT/after.txt

adb -s $TV logcat -b main,system,crash,events -v time -T 1 </dev/null > $OUT/logcat.txt &
LOG=$!
trap 'kill $LOG 2>/dev/null' EXIT
sh_ "monkey -p $PKG -c android.intent.category.LEANBACK_LAUNCHER 1" >/dev/null 2>&1
echo "== Hotstar launched. Play a movie now. Watching until it dies."

sh_ "sleep 5; i=0; while [ \$i -lt 300 ]; do
  p=\$(pidof $PKG) || { echo DIED; break; }
  set -- \$(grep MemAvailable /proc/meminfo); free=\$2
  set -- \$(grep VmRSS /proc/\${p%% *}/status); 
  echo \$(date +%T) free=\$((free/1024))MB hotstar=\$((\$2/1024))MB
  i=\$((i+1)); sleep 2; done" | tee $OUT/watch.txt

echo "== Why it exited (newest first)"
sh_ "dumpsys activity exit-info $PKG" > $OUT/exit-info.txt
grep -E 'timestamp|process=|importance' $OUT/exit-info.txt | head -6
grep -iE 'lowmemorykiller|lmkd|am_kill|am_low_memory|FATAL|OutOfMemory|am_crash' $OUT/logcat.txt | tail -15
echo "Logs: $OUT"
