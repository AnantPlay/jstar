#!/bin/zsh
# Usage: sample.sh <serial> <package> <n>   app + newest page process PSS in MB, n readings
for i in $(seq $3); do adb -s $1 shell "dumpsys meminfo" </dev/null | sed -n '/Total PSS by process/,/Total PSS by OOM/p' | awk -v p=$2 '
  function mb(s){gsub(/[,K:]/,"",s);return s/1024}
  index($0,p){a+=mb($1)} /sandboxed_process0/{split($0,x,"pid ");id=x[2]+0;if(id>top){top=id;r=mb($1)}}
  END{printf "app %.0f + page %.0f = %.0f MB\n",a,r,a+r}'; done
