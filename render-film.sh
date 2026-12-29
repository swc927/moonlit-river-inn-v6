#!/bin/sh
set -eu
npm run build
node film.mjs
ffmpeg -v error -y -framerate 24 -i dist/film/%04d.jpg -ss 12 -i assets/Still-Waters.mp3 \
 -t 39 -map 0:v:0 -map 1:a:0 -c:v libx264 -preset fast -crf 17 -pix_fmt yuv420p \
 -af 'afade=t=in:d=1,afade=t=out:st=36:d=3' -c:a aac -b:a 192k -movflags +faststart dist/Walkthrough.mp4
