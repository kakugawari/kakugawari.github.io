set -e
# 0..299 を 10 秒の輪に。はじめの 1 秒は、300 から先と重ねて つなぐ
ffmpeg -v error -y -framerate 30 -i fr/%04d.jpg -filter_complex "[0]split=3[a][b][c];[a]trim=start_frame=300:end_frame=330,setpts=PTS-STARTPTS[x];[b]trim=start_frame=0:end_frame=30,setpts=PTS-STARTPTS[y];[c]trim=start_frame=30:end_frame=300,setpts=PTS-STARTPTS[z];[x][y]blend=all_expr='A*(1-N/30)+B*(N/30)'[m];[m][z]concat=n=2:v=1[v]" -map "[v]" -c:v ffv1 loop.mkv
ffmpeg -v error -y -i loop.mkv -frames:v 1 out/poster.png
for s in "720:1560 27" "720:1560 30" "720:1560 33" "860:1864 32"; do set -- $s; n=$(echo $1-$2 | tr : x); ffmpeg -v error -y -i loop.mkv -vf "scale=$1:flags=lanczos,format=yuv420p" -an -c:v libx264 -preset veryslow -crf $2 -profile:v high -level 4.0 -g 300 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart out/t-$n.mp4; ls -l out/t-$n.mp4; done
ffmpeg -v error -y -i loop.mkv -vf "select='not(mod(n,60))',scale=215:-1,tile=5x1" -frames:v 1 out/tile.png
