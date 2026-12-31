"""Stage 5: Fast 2D Pre-Blender Quality Check Map. Supports matplotlib or pure Pillow fallback."""
import argparse
import glob
import json
import math
import os


def height_color(h: float):
    # Inferno-inspired ramp: dark plum -> terracotta -> amber -> warm gold
    t = max(0.0, min(1.0, h / 55.0))
    if t < 0.35:
        u = t / 0.35
        return (int(58 + u * 130), int(24 + u * 36), int(84 - u * 20))
    if t < 0.7:
        u = (t - 0.35) / 0.35
        return (int(188 + u * 50), int(60 + u * 112), int(64 - u * 26))
    u = (t - 0.7) / 0.3
    return (int(238 + u * 17), int(172 + u * 72), int(38 + u * 96))


def load_from_chunks(chunks_dir: str):
    polys, parks, water = [], [], []
    for fp in sorted(glob.glob(os.path.join(chunks_dir, "chunk_*.json"))):
        d = json.load(open(fp))
        for b in d.get("buildings", []):
            polys.append({"coords": [(p[0], -p[1]) for p in b["ext"]], "height": b.get("h", 10.0), "zone": b.get("zone", 0)})
        for p in d.get("parks", []):
            parks.append([(pt[0], -pt[1]) for pt in p["ext"]])
        for w in d.get("water", []):
            water.append([(pt[0], -pt[1]) for pt in w["ext"]])
    return polys, parks, water


def render_pillow(polys, parks, water, out_path: str, inner_r: float = 1500.0):
    from PIL import Image, ImageDraw

    W, H = 1280, 1280
    img = Image.new("RGB", (W, H), (15, 23, 42))
    draw = ImageDraw.Draw(img)

    # Frame core Delhi NCR cleanly around CP + India Gate + Chandni Chowk + Lodhi
    min_x, max_x = -2200.0, 2800.0
    min_y, max_y = -3200.0, 3200.0
    scale = min((W - 120) / (max_x - min_x), (H - 120) / (max_y - min_y))
    ox = (W - (max_x - min_x) * scale) * 0.5
    oy = (H - (max_y - min_y) * scale) * 0.5

    def to_px(x, y):
        return (ox + (x - min_x) * scale, oy + (max_y - y) * scale)

    for ext in parks:
        if len(ext) >= 3:
            draw.polygon([to_px(x, y) for x, y in ext], fill=(38, 78, 52))
    for ext in water:
        if len(ext) >= 3:
            draw.polygon([to_px(x, y) for x, y in ext], fill=(32, 92, 138))
    for b in polys:
        if len(b["coords"]) >= 3:
            draw.polygon([to_px(x, y) for x, y in b["coords"]], fill=height_color(b["height"]))

    # Draw 1.5 km inner zone dashed circle around CP (0, 0) & India Gate marker
    cx, cy = to_px(0, 0)
    r_px = inner_r * scale
    draw.ellipse((cx - r_px, cy - r_px, cx + r_px, cy + r_px), outline=(56, 189, 248), width=3)
    draw.ellipse((cx - 8, cy - 8, cx + 8, cy + 8), fill=(56, 189, 248))
    igx, igy = to_px(1252, -2071)
    draw.ellipse((igx - 9, igy - 9, igx + 9, igy + 9), fill=(250, 204, 21), outline=(15, 23, 42), width=2)

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    img.save(out_path, "PNG")
    print(f"Saved QC check map ({len(polys)} buildings, {len(parks)} parks, {len(water)} water) -> {out_path}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--config", required=False, default="config/delhi_ncr.json")
    ap.add_argument("--chunks", required=False, help="Build check map directly from WebGL/WebGPU chunk JSONs")
    ap.add_argument("--out", default="renders/test/check_map.png")
    args = ap.parse_args()

    inner_r = 1500.0
    if os.path.exists(args.config):
        inner_r = json.load(open(args.config)).get("inner_radius_m", 1500.0)

    if args.chunks:
        polys, parks, water = load_from_chunks(args.chunks)
    else:
        records = json.load(open("data/processed/buildings_local.json"))
        polys = [{"coords": r["coords"], "height": r["height"], "zone": 0} for r in records]
        parks, water = [], []

    render_pillow(polys, parks, water, args.out, inner_r)


if __name__ == "__main__":
    main()
