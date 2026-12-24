#!/bin/zsh
# Usage: tv.sh <serial> <n>   whole-TV memory in MB: used RAM (apps + kernel), and dma-buf (screen, GPU and video decoder buffers)
for i in $(seq $2); do adb -s $1 shell dumpsys meminfo </dev/null | awk '
  function mb(s){gsub(/[,K]/,"",s);return s/1024}
  /Used RAM:/{u=mb($3)} /^ *DMA-BUF:/{d=mb($2)} /^ *GPU:/{g=mb($2)} /Free RAM:/{f=mb($3)}
  END{printf "used %.0f  dma-buf %.0f  (gpu %.0f)  free %.0f\n",u,d,g,f}'; done
