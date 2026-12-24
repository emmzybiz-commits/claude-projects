# sh finish.sh <dir> "<output name>" <seconds>
D="$1"
ffmpeg -v error -y -i $D/silent.mp4 -i $D/narration.wav -i $D/fx.wav -i $D/music.wav -filter_complex "[1:a]aresample=48000,highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,volume=1.9,apad,asplit[v][k];[3:a]volume=.5[m0];[m0][k]sidechaincompress=threshold=.05:ratio=4:attack=10:release=220[m];[2:a]volume=.62[f];[v][m][f]amix=3:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=9,aresample=48000[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -t $3 -movflags +faststart "$D/$2.mp4"
