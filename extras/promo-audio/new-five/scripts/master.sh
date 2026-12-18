#!/bin/bash
# usage: master.sh in.wav outbase  -> measures, normalizes to ~-14 LUFS, writes outbase.wav (24bit 48k) + outbase.mp3
in=$1;ob=$2
I=$(ffmpeg -hide_banner -nostats -i "$in" -af ebur128 -f null - 2>&1 | grep -A1 "Integrated loudness" | grep " I:" | tail -1 | awk '{print $2}')
for pass in 1 2; do
 g=$(python3 -c "print(round(-14.0-($I)+${ADJ:-0},2))")
 ffmpeg -y -hide_banner -loglevel error -i "$in" -af "highpass=f=22,volume=${g}dB,aresample=192000,alimiter=limit=0.80:attack=2:release=60:level=disabled,aresample=48000,alimiter=limit=0.82:attack=1:release=40:level=disabled" -c:a pcm_s24le -ar 48000 "$ob.wav"
 M=$(ffmpeg -hide_banner -nostats -i "$ob.wav" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):" | tail -2 | awk '{print $2}' | tr '\n' ' ')
 got=$(echo $M | awk '{print $1}')
 echo "pass$pass gain=$g -> I/TP: $M"
 ADJ=$(python3 -c "print(round(${ADJ:-0}+(-14.0-($got)),2))")
done
ffmpeg -y -hide_banner -loglevel error -i "$ob.wav" -c:a libmp3lame -b:a 320k "$ob.mp3"
