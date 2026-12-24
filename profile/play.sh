#!/bin/zsh
# Usage: play.sh <serial> [am start extras...]   opens JStar, browses home, presses Play on the free test episode
D=$1; shift; P=me.champdev.jstar; W=/in/shows/bigg-boss/14455/bbtam-day-105-grand-finale/1271700875/watch
cd ${0:A:h}; adb -s $D shell am force-stop in.startv.hotstar; adb -s $D shell am force-stop $P; sleep 1
adb -s $D shell am start -W -n $P/.MainActivity "$@" </dev/null | grep -E 'Error|Total'; sleep 5
adb -s $D forward tcp:9333 localabstract:webview_devtools_remote_$(adb -s $D shell pidof $P | tr -d '\r') >/dev/null
node cdp.mjs - "(async()=>{for(let i=0;i<4;i++){scrollBy(0,800);await new Promise(r=>setTimeout(r,400))}setTimeout(()=>next.router.push('$W'),100);return 'play'})()"
