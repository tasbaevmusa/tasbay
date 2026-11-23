#!/bin/bash
# Usage: ./add_voice.sh voice_raw.mp3   (ElevenLabs-тен жүктелген озвучка)
# Озвучканы ×1.15 жылдамдатып 30 сек-қа сыйдырады, музыканы дауыс астында бәсеңдетеді (ducking).
set -e
ffmpeg -y -i video_silent.mp4 -i "$1" -i music.wav -filter_complex \
"[1:a]silenceremove=start_periods=1:start_threshold=-45dB,atempo=1.15,adelay=300|300,volume=1.6,apad[v];\
[2:a]volume=0.55[m];[m][v]sidechaincompress=threshold=0.05:ratio=6:attack=20:release=400[md];\
[md][v]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95[a]" \
-map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -t 30 -movflags +faststart kurak_korpe_reels_FINAL.mp4
echo "Дайын: kurak_korpe_reels_FINAL.mp4"
