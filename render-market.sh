#!/bin/sh
set -eu
npm run build
node market-film.mjs
ffmpeg -y -loglevel error -framerate 24 -i dist/market-film/%04d.jpg \
  -ss 9 -i assets/Rain-on-Porcelain.mp3 -i assets/Canal-Rain.mp3 -i assets/River.mp3 \
  -filter_complex "[1:a]atrim=duration=42,asetpts=PTS-STARTPTS,volume=0.81,afade=t=in:d=0.95,afade=t=out:st=39:d=3[a];[2:a]atrim=duration=14,asetpts=PTS-STARTPTS,afade=t=in:d=0.5,afade=t=out:st=12:d=2[b];[3:a]atrim=duration=11,asetpts=PTS-STARTPTS,volume=1.17,afade=t=in:d=1.3,afade=t=out:st=9.5:d=1.5,adelay=31000:all=1[c];[a][b][c]amix=inputs=3:duration=longest:normalize=0[mix]" \
  -map 0:v:0 -map '[mix]' -t 42 -c:v libx264 -preset fast -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart dist/Winter-Market.mp4
