#!/bin/zsh
# Usage: pad.sh <serial> CODE...   presses keys from a virtual remote that is also a joystick, as many TV remotes are
# (up 103, down 108, left 105, right 106). keys.mjs cannot show bugs with those: its presses come from no device
D=$1; shift; J=$(mktemp)
{ echo '{"id":1,"command":"register","name":"TestPad","vid":1047,"pid":999,"bus":"bluetooth","configuration":[{"type":100,"data":[1,3]},{"type":101,"data":[103,105,106,108,304,305,307,308]},{"type":103,"data":[0,1]}],"abs_info":[{"code":0,"info":{"value":0,"minimum":-127,"maximum":127,"fuzz":0,"flat":15,"resolution":0}},{"code":1,"info":{"value":0,"minimum":-127,"maximum":127,"fuzz":0,"flat":15,"resolution":0}}]}'
  echo '{"id":1,"command":"delay","duration":1800}'
  for c in $@; do echo "{\"id\":1,\"command\":\"inject\",\"events\":[1,$c,1,0,0,0]}
{\"id\":1,\"command\":\"delay\",\"duration\":90}
{\"id\":1,\"command\":\"inject\",\"events\":[1,$c,0,0,0,0]}
{\"id\":1,\"command\":\"delay\",\"duration\":700}"; done; } > $J
adb -s $D push $J /data/local/tmp/pad.json >/dev/null 2>&1; adb -s $D shell 'uinput /data/local/tmp/pad.json; rm /data/local/tmp/pad.json' </dev/null; rm $J
