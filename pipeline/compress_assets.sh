#!/usr/bin/env bash
set -euo pipefail

# Convert PNG PBR atlases into GPU-native KTX2 UASTC + Zstd textures (~75% smaller VRAM)
shopt -s nullglob

for f in public/atlases/*_albedo.png; do
  echo "Encoding sRGB albedo atlas: $f"
  toktx --t2 --encode uastc --uastc_quality 2 --zcmp 12 --genmipmap --assign_oetf srgb "${f%.png}.ktx2" "$f"
done

for f in public/atlases/*_normal.png; do
  echo "Encoding linear normal atlas: $f"
  toktx --t2 --encode uastc --uastc_quality 3 --zcmp 12 --genmipmap --normal_mode --assign_oetf linear "${f%.png}.ktx2" "$f"
done

# Draco + KTX2 optimize hero monument GLB scans
for g in pipeline/raw_landmarks/*.glb; do
  base="$(basename "$g")"
  echo "Optimizing hero landmark: $g -> public/landmarks/$base"
  npx @gltf-transform/cli optimize "$g" "public/landmarks/$base" \
    --compress draco --texture-compress ktx2 --texture-size 2048
done

echo "Asset compression complete."
