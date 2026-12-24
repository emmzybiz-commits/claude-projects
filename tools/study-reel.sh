#!/bin/sh
# Study a reference reel: download (yt-dlp), transcript (Whisper), frame contact sheet.
# Usage: sh tools/study-reel.sh <url> <name>   -> references/<name>/
set -e
URL="$1"; NAME="$2"; ROOT="$(cd "$(dirname "$0")/.." && pwd)"; D="$ROOT/references/$NAME"
mkdir -p "$D"; cd "$D"
[ -f reel.mp4 ] || python -m yt_dlp --no-playlist -q -f "b[ext=mp4]/b" -o "reel.%(ext)s" --write-info-json "$URL"
ffmpeg -y -v error -i reel.mp4 -vn -ac 1 -ar 16000 audio.wav
"${WHISPER_PYTHON:-python}" "$ROOT/tools/transcribe.py" audio.wav words.json
"${WHISPER_PYTHON:-python}" -c "
import json;w=json.load(open('words.json',encoding='utf-8'));out=[];line=[];st=None
for x in w:
  st=x['start'] if st is None else st; line.append(x['text'])
  if x['text'][-1:] in '.?!' or len(line)>14: out.append(f'[{st:5.1f}] '+' '.join(line)); line=[]; st=None
if line: out.append(f'[{st:5.1f}] '+' '.join(line))
open('transcript.txt','w',encoding='utf-8').write('\n'.join(out)+'\n')"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 reel.mp4)
FPS=$(python -c "print(20/float('$DUR'))")
ffmpeg -y -v error -i reel.mp4 -vf "fps=$FPS,scale=216:-2,drawtext=text='%{pts\:hms}':x=4:y=4:fontsize=14:fontcolor=yellow:box=1:boxcolor=black@0.6,tile=5x4" -frames:v 1 contact-sheet.jpg
echo "done: $D (duration ${DUR}s)"
