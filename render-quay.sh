#!/bin/sh
set -eu
npm run build
node quay-film.mjs
ffmpeg -v error -y -framerate 24 -i dist/quay-film/%04d.jpg \
  -ss 21 -i assets/Still-Waters.mp3 -i assets/Rain-on-Porcelain.mp3 -stream_loop -1 -i assets/Canal-Rain.mp3 \
  -filter_complex "[1:a]atrim=duration=7.8,asetpts=PTS-STARTPTS,afade=t=in:d=0.5,afade=t=out:st=6.14:d=1.65[a];[2:a]atrim=duration=33.86,asetpts=PTS-STARTPTS,volume=0.68,afade=t=in:d=1.65,afade=t=out:st=31.25:d=2.6,adelay=6140:all=1[b];[3:a]atrim=duration=33.86,asetpts=PTS-STARTPTS,afade=t=in:d=1.65,afade=t=out:st=31.25:d=2.6,adelay=6140:all=1[r];[a][b][r]amix=inputs=3:duration=longest:normalize=0[mix]" \
  -map 0:v:0 -map '[mix]' -t 40 -c:v libx264 -preset fast -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart dist/Porcelain-Quay-Walkthrough.mp4
