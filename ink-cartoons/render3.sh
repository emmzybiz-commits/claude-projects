# sh render3.sh <story> : three parts at once -> silent.mp4
D=$1; for k in 0 1 2; do node render.mjs $D chunk $k/3 & done; wait
printf "file 'chunk0.mp4'\nfile 'chunk1.mp4'\nfile 'chunk2.mp4'\n" > $D/chunks.txt
ffmpeg -v error -y -f concat -i $D/chunks.txt -c copy $D/silent.mp4 && rm $D/chunk[012].mp4 $D/chunks.txt; ls -la $D/silent.mp4
