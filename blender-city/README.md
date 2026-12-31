# Delhi NCR 3D City Model — Headless Blender Pipeline

Replicates the 10-stage [Gizmo Labs Rome 3D city pipeline](https://gizmo-labs.com/guides/claude-code-blender-city/) adapted for New Delhi & NCR, complementing the live 60 FPS WebGL/WebGPU cycling simulator at the repository root.

## Stages
1. `make fetch` — Clip Geofabrik Northern Zone India extract with `osmium` (`01_fetch_osm.sh`)
2. `make dem` — NASA SRTM 30 m bare-earth morphological opening filter (`02_fetch_dem.py`)
3. `make process` — Extrusion prep with deterministic 600 m local median heights (`03_process_buildings.py`)
4. `make preview` — Fast 2D height-ramped pre-Blender QC plot (`04_check_map.py`)
5. `make scene` — Headless Blender 4.x assembly with shader bevels, terracotta pitched roofs & monument exclusion (`05_build_scene.py`)
6. `make qc` / `make qc-web` — Automated geometry assertions (`qc_tests.py`)
7. `make render` — 4K Cycles output using `config/delhi_ncr.json` cameras (`hero_aerial`, `kartavya_axis`, `yamuna_view`, `test_block`)

## Standalone Web Chunk QC (No Blender Required)
```bash
make qc-web
python3 scripts/04_check_map.py --chunks ../public/chunks --out renders/test/check_map.png
```
