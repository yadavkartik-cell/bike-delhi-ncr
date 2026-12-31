"""Automated geometry QC tests (Gizmo Labs pipeline rule).

Dual mode:
  1) Standalone Web chunk QC: python3 scripts/qc_tests.py --chunks ../public/chunks
  2) Blender .blend QC:     blender --background delhi_ncr.blend --python-exit-code 1 --python scripts/qc_tests.py
"""
import argparse
import glob
import json
import math
import os
import sys


def qc_chunks(chunks_dir: str):
    manifest_path = os.path.join(chunks_dir, "manifest.json")
    assert os.path.exists(manifest_path), f"Missing {manifest_path}"
    manifest = json.load(open(manifest_path))
    assert len(manifest) > 0, "Manifest is empty"

    missing_tiles = []
    bad_heights = []
    bad_polys = []
    total_buildings = 0
    total_roads = 0
    total_parks = 0
    total_water = 0

    for entry in manifest:
        fp = os.path.join(chunks_dir, entry["file"])
        if not os.path.exists(fp):
            missing_tiles.append(entry["file"])
            continue
        data = json.load(open(fp))
        for b in data.get("buildings", []):
            total_buildings += 1
            h = b.get("h", 0)
            if not isinstance(h, (int, float)) or math.isnan(h) or h <= 0 or h > 350:
                bad_heights.append((entry["file"], b.get("id"), h))
            ext = b.get("ext", [])
            if len(ext) < 3 or any(not (math.isfinite(p[0]) and math.isfinite(p[1])) for p in ext):
                bad_polys.append((entry["file"], b.get("id")))
        total_roads += len(data.get("roads", []))
        total_parks += len(data.get("parks", []))
        total_water += len(data.get("water", []))

    print(
        f"QC SUMMARY: tiles={len(manifest)} buildings={total_buildings} roads={total_roads} "
        f"parks={total_parks} water={total_water}"
    )
    print(f"  missing_tiles={len(missing_tiles)} bad_heights={len(bad_heights)} bad_polys={len(bad_polys)}")
    assert not missing_tiles, f"Missing tiles: {missing_tiles}"
    assert not bad_heights, f"Invalid building heights: {bad_heights[:5]}"
    assert not bad_polys, f"Invalid building polygons: {bad_polys[:5]}"
    print("QC PASS: All chunks closed, valid heights, zero missing tiles!")


def qc_blender():
    import bpy

    bad_roofs = 0
    for obj in bpy.data.objects:
        if obj.type != "MESH" or "Buildings" not in obj.name:
            continue
        for poly in obj.data.polygons:
            if poly.center.z > 0.5 and abs(poly.normal.z) > 0.9 and poly.normal.z < 0:
                bad_roofs += 1
    assert bad_roofs == 0, f"Found {bad_roofs} downward-facing roof faces!"
    print("BLENDER QC PASS: Zero inverted roof faces.")


def main():
    if "--chunks" in sys.argv:
        ap = argparse.ArgumentParser()
        ap.add_argument("--chunks", required=True)
        args = ap.parse_args()
        qc_chunks(args.chunks)
    else:
        qc_blender()


if __name__ == "__main__":
    main()
