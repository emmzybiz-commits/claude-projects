# sh final.sh <story> "<name>" <seconds> : mix, phone copy, loudness, frame sheet, transcript of the final mix
D=$1; sh finish.sh $D "$2" $3; F="$D/$2.mp4"
ffmpeg -v error -y -i "$F" -vf scale=720:-2 -c:v libx264 -crf 24 -preset veryfast -c:a copy -movflags +faststart "$D/$2 (phone).mp4"
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,nb_frames -of compact "$F"; ls -la "$D/$2 (phone).mp4"
ffmpeg -hide_banner -nostats -i "$F" -af ebur128=peak=true -vn -f null - 2>&1 | grep -E "^ +(I|Peak):"
ffmpeg -v error -y -i "$F" -vf "fps=1/3,scale=180:-1,tile=10x4" -frames:v 1 $D/final-sheet.jpg
ffmpeg -v error -y -i "$F" -ac 1 -ar 16000 $D/check.wav
"${WHISPER_PYTHON:-python}" -I ../tools/transcribe.py $D/check.wav $D/check.json base.en >/dev/null 2>&1
python -I -X utf8 -c "
import json,re,sys
j=json.load(open('$D/check.json',encoding='utf8'));w=j if isinstance(j,list) else j.get('words',j)
print('HEARD:',' '.join(str(x.get('word',x.get('text',''))).strip() for x in w))"
rm $D/check.wav
