#!/bin/sh
set -eu
npm run build
node supper-film.mjs
ffmpeg -y -loglevel error -framerate 24 -i dist/tea-film/%04d.jpg \
 -ss 15 -i assets/Rain-on-Porcelain.mp3 -ss 8 -i assets/Still-Waters.mp3 -i assets/Teahouse.mp3 \
 -filter_complex "[1:a]atrim=duration=10,asetpts=PTS-STARTPTS,volume=.731,afade=t=in:d=0.7[a];[2:a]atrim=duration=28,asetpts=PTS-STARTPTS,volume=1.15[b];[a][b]acrossfade=d=2:c1=qsin:c2=qsin[music];[3:a]atrim=duration=36,volume='if(lt(t,9),0.11,0.36)':eval=frame[room];[music][room]amix=inputs=2:normalize=0,alimiter=limit=.95:level=false:latency=true,afade=t=out:st=33.5:d=2.5[mix]" \
 -map 0:v -map "[mix]" -t 36 -c:v libx264 -preset fast -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart dist/Tea-and-Supper.mp4
