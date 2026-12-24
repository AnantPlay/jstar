#!/bin/zsh
# Usage: play.sh <serial> </in/.../watch> [am start extras...]   opens JStar, browses home, then plays that title
D=$1; W=$2; shift 2 || exit 1; P=me.champdev.jstar
cd ${0:A:h}; adb -s $D shell am force-stop in.startv.hotstar; adb -s $D shell am force-stop $P; sleep 1
adb -s $D shell am start -W -n $P/.MainActivity "$@" </dev/null | grep -E 'Error|Total'; sleep 5
adb -s $D forward tcp:9333 localabstract:webview_devtools_remote_$(adb -s $D shell pidof $P | tr -d '\r') >/dev/null
node cdp.mjs - "(async()=>{for(let i=0;i<4;i++){scrollBy(0,800);await new Promise(r=>setTimeout(r,400))}setTimeout(()=>next.router.push('$W'),100);return 'play'})()"
