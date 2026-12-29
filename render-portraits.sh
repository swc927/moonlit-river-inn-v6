#!/bin/sh
set -eu
npm run build
node portraits-film.mjs
ffmpeg -loglevel error -y -framerate 24 -i dist/portrait-film/%04d.jpg \
 -ss 11 -i assets/Still-Waters.mp3 -ss 13 -i assets/Rain-on-Porcelain.mp3 \
 -i assets/Teahouse.mp3 -i assets/River.mp3 -i assets/Canal-Rain.mp3 \
 -filter_complex "[1:a]atrim=duration=11,asetpts=PTS-STARTPTS,volume=1.07,afade=t=in:d=0.55[a];[2:a]atrim=duration=37,asetpts=PTS-STARTPTS,volume=.759[b];[a][b]acrossfade=d=2:c1=qsin:c2=qsin[score];[3:a]atrim=duration=26,volume=.24,afade=t=out:st=22:d=4[room];[4:a]atrim=duration=15,volume=.58,afade=t=in:d=1.5,adelay=31000:all=1[boat];[5:a]atrim=duration=16,volume=.16,afade=t=in:d=1.2,afade=t=out:st=14:d=2,adelay=9500:all=1[rain];[score][room][boat][rain]amix=inputs=4:duration=first:normalize=0,alimiter=limit=.92:level=false:latency=true,afade=t=out:st=43.5:d=2.5[mix]" \
 -map 0:v -map "[mix]" -t 46 -c:v libx264 -preset fast -crf 19 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart dist/River-Portraits.mp4
