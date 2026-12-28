#!/bin/bash
# Tải các bộ mẫu nhạc cụ (chỉ cần khi muốn dựng lại bài tự soạn hoặc tiếng động). Dùng: MAU=/duong/dan bash tai_mau.sh
set -e
MAU=${MAU:-/home/claude/nhac-lam/mau/g}; T=$(mktemp -d); mkdir -p "$MAU"; cd "$T"
for p in @minicut/music-samples-1@1.0.0 @minicut/music-samples-2@1.0.0 supersonic-scsynth-samples@0.107.2 @audio-samples/piano-velocity5 @audio-samples/piano-velocity9 @audio-samples/piano-velocity12 tonejs-instrument-guitar-acoustic-mp3 tonejs-instrument-harp-mp3; do npm pack --silent "$p"; done
for f in *.tgz; do d="$MAU/${f%.tgz}"; mkdir -p "$d"; tar xzf "$f" -C "$d" --no-same-owner; done
apt-get download musescore-general-soundfont; mkdir -p "$MAU/ms"; dpkg-deb -x musescore-general-soundfont_*.deb "$MAU/ms"
rm -r "$T"; echo "Xong: $MAU"
