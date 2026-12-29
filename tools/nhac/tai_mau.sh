#!/bin/bash
# Tải các bộ mẫu nhạc cụ, chỉ cần khi muốn dựng lại nhạc. Dùng: bash tai_mau.sh [thư mục đích]
# Dựng một bài sau khi tải: python3 dung.py sandau ; chấm bằng số: python3 danh_gia.py sandau
set -e
G=${1:-/home/claude}; H="$G/nhac-lam/mau"; mkdir -p "$G/sgossner" "$G/sfzinstruments" "$H/gh" "$H/g"
lay() { [ -d "$2/.git" ] || git clone -q --depth 1 --filter=blob:none --sparse "https://github.com/$1" "$2"; shift 2; }
# hai kho lớn: chỉ lấy thư mục cần (xem các đường dẫn VC, VS trong tap.py và trong.py)
lay sgossner/vcsl "$G/sgossner/vcsl"; (cd "$G/sgossner/vcsl" && git sparse-checkout set Aerophones Chordophones Electrophones/TX81Z Idiophones Membranophones)
lay sgossner/VSCO-2-CE "$G/sgossner/VSCO-2-CE"; (cd "$G/sgossner/VSCO-2-CE" && git sparse-checkout set Strings Brass Woodwinds "VSCO 1 Percussion")
lay sfzinstruments/virtuosity_drums "$G/sfzinstruments/virtuosity_drums"; (cd "$G/sfzinstruments/virtuosity_drums" && git sparse-checkout disable)
for r in karoryfer.meatbass karoryfer.growlybass karoryfer.shinyguitar karoryfer.emilyguitar karoryfer.black-and-green-guitars karoryfer.swirly-drums jlearman.jRhodes3d; do
  lay "sfzinstruments/$r" "$H/gh/$r"; echo '* -text' > "$H/gh/$r/.git/info/attributes"; (cd "$H/gh/$r" && git sparse-checkout disable && git checkout -q -f HEAD -- .); done # -text: vài kho đổi nhầm dấu xuống dòng trong tệp wav
lay freepats/spanish-classical-guitar "$H/gh/spanish-classical-guitar"; (cd "$H/gh/spanish-classical-guitar" && git sparse-checkout disable)
T=$(mktemp -d); cd "$T"; npm pack --silent supersonic-scsynth-samples@0.107.2; d="$H/g/supersonic-scsynth-samples-0.107.2"; mkdir -p "$d"; tar xzf supersonic-*.tgz -C "$d" --no-same-owner
apt-get download musescore-general-soundfont; mkdir -p "$H/g/ms"; dpkg-deb -x musescore-general-soundfont_*.deb "$H/g/ms"; cd /; rm -r "$T"; echo "Xong: $G"
