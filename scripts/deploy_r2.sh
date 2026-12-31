#!/usr/bin/env bash
set -euo pipefail

# Deploy Vite frontend to Cloudflare Pages and spatial assets to Cloudflare R2 ($0 egress)
BUCKET="${R2_BUCKET:-bike-delhi-ncr-assets}"
PROJECT="${CF_PAGES_PROJECT:-bike-delhi-ncr}"
IMMUTABLE_CACHE="public, max-age=31536000, immutable"

echo "1) Building production bundle..."
npx tsc --noEmit
npm run build

echo "2) Deploying frontend dist/ to Cloudflare Pages ($PROJECT)..."
npx wrangler pages deploy dist --project-name="$PROJECT"

echo "3) Uploading spatial chunks, KTX2 atlases & landmarks to R2 ($BUCKET)..."
upload_dir() {
  local dir="$1"
  local prefix="$2"
  local ctype="$3"
  if [[ ! -d "$dir" ]]; then
    echo "   Skipping missing directory: $dir"
    return
  fi
  find "$dir" -type f | sort | while read -r f; do
    rel="${f#$dir/}"
    echo "   PUT $prefix/$rel"
    npx wrangler r2 object put "$BUCKET/$prefix/$rel" \
      --file="$f" \
      --content-type="$ctype" \
      --cache-control="$IMMUTABLE_CACHE"
  done
}

upload_dir "public/chunks" "chunks" "application/json"
upload_dir "public/atlases" "atlases" "image/ktx2"
upload_dir "public/landmarks" "landmarks" "application/octet-stream"

echo "Deployment complete!"
