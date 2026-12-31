# Bike Delhi NCR

A high-resolution, 60 FPS, browser-based 3D open-world cycling simulator inspired by **Bike Around NYC**, engineered directly from the **Bike Delhi NCR Complete Engineering Blueprint**.

## Architecture Highlights

- **Local ENU Tangent Plane Projection (`src/config/delhiOrigin.ts`)** — Anchored at Connaught Place Central Park (`28.6315°N, 77.2167°E, elev=216.0m`) with `+X = East`, `+Y = Up`, `-Z = North` to guarantee sub-millimeter 32-bit float precision across the NCR.
- **3-Tier Progressive Fidelity Pipeline (`pipeline/`)**
  - `extract_delhi.sql` — DuckDB Overture Maps (`release/2026-12-16.0`) S3 Parquet extractor for buildings, stepped `building_part` volumes, and transportation segments.
  - `merge_heights_and_slice.py` — Height fusion (Overture + Google Open Buildings 2.5D + Copernicus 30m DEM), architectural zone classification (0–5), landmark exclusion zones, and 500m × 500m spatial chunk slicing. Includes pure-stdlib `--mock-cp` generator exporting **73 Core Delhi NCR chunks** covering Connaught Place, Janpath, Kartavya Path, India Gate, Khan Market, Lodhi Garden, Humayun's Tomb, Chandni Chowk / Red Fort, Qutub Minar, Lotus Temple, AIIMS Flyover, and DLF CyberHub.
  - `project_street_facades.py` — Street-photo homography projection, occlusion mask inpainting hook (YOLOv8/SAM2/LaMa), Sobel relief normal map synthesis (with Depth Anything V2 hook), and 2048×2048 albedo/normal atlas packer.
  - `compress_assets.sh` — Batch `toktx --t2 --uastc` KTX2 compression & `@gltf-transform/cli` Draco optimization.
- **High-DPI WebGPU Rendering Stack (`src/engine/WebGPURendererSetup.ts`)** — Three.js **r187** `WebGPURenderer` (automatic WebGL2 fallback) at up to `2× DPR`, single-pass MRT `THREE.RenderPipeline` (color + `directionToColor(normalView)` + emissive in one pass), half-res denoised `GTAONode`, selective HDR `BloomNode`, `renderOutput()` ACES Filmic + sRGB conversion, final `SMAANode`, calibrated `SkyMesh` with drifting clouds (Morning / Golden Hour / Dusk / Night presets), `FogExp2(0xe6d6c3, 0.00058)`, `PMREM` environment reflections, and 3-cascade `CSMShadowNode` (`2048px`, `maxFar: 420m`).
- **Web Worker & Hysteresis Chunk Streamer (`src/world/ChunkWorker.ts`, `src/world/ChunkStreamer.ts`)** — Off-thread `earcut` extrusion (including interior courtyard holes), **miter-clamped road ribbons** (`<= 2.0 × width`, 28m Metro T-piers), zero-copy transferable `Float32Array` buffers, `1,600m` load radius, and `1,850m` eviction deadband with full GPU/Rapier disposal.
- **Authentic Delhi Architecture & Hero Monuments (`src/world/DelhiArchKit.ts`, `src/world/HeroLandmarks.ts`)** — Procedural PBR Albedo/Normal/Roughness/Emissive textures for all 6 Delhi zones, radial fluted Doric colonnades, Neem & Amaltas avenue trees, vintage streetlamps, bilingual Hindi/English road signboards, rooftop Sintex water tanks, and detailed 3D replicas of **India Gate & Canopy** (rideable arch opening), **Connaught Place Central Park & 63m waving Tricolour**, **Red Fort (Lahori Gate)**, **Qutub Minar**, **Lotus Temple (27 marble petals & 9 pools)**, **Humayun's Tomb**, **Jantar Mantar**, **Lodhi Garden**, **Rashtrapati Bhavan**, and **DLF CyberHub**.
- **Rapier3D Physics & Vehicles (`src/physics/BikeController.ts`)** — Aerial flyover click-to-drop with `1.1s` cubic ease-out swoop, arcade-sim longitudinal physics, speed-damped steering with centripetal chassis lean (`±32°`), switchable **City Cycle**, **E-Rickshaw**, and **Delhi Scooter** rigs, dynamic chase / 1st-person handlebar camera, and touch controls.
- **Living Delhi Traffic & Audio (`src/traffic/DelhiTrafficSystem.ts`, `src/audio/DelhiSoundscape.ts`)** — GPU-instanced green-and-yellow auto-rickshaws (180), orange/red DTC buses, cars, and 6-coach silver DMRC Metro trains on elevated viaducts; procedural Web Audio freehub clicks, wind rush, playable brass cycle bell, horn, and distant city hum.

## Controls

| Key | Action |
|---|---|
| `W / A / S / D` or Arrow Keys | Pedal, Steer, Brake / Reverse |
| `Shift` | Sprint / Boost |
| `Space` | Hard Brake |
| `B` / `H` | Ring Cycle Bell / Horn |
| `V` | Switch Vehicle (Cycle → E-Rickshaw → Scooter) |
| `C` | Toggle 3rd-Person Chase / 1st-Person Handlebar Camera |
| `M` | Return to Aerial Flyover |
| `F3` | Toggle Live FPS / Draw Call / Chunk Telemetry |

## Local Development

```bash
npm install
python3 pipeline/merge_heights_and_slice.py --mock-cp
npm run dev
```

## Verification & QA

```bash
npx tsc --noEmit
npm run build
npx playwright test
```

## Headless Blender 3D City Pipeline (`blender-city/`)

Replicates the 10-stage [Gizmo Labs Rome 3D city pipeline](https://gizmo-labs.com/guides/claude-code-blender-city/) adapted for Delhi NCR (`config/delhi_ncr.json`, `Makefile`, Geofabrik/osmium extractor, NASA SRTM bare-earth filter, 600 m local median building heights, fast 2D QC check map, headless Blender 4.x scene builder with `ShaderNodeBevel`, terracotta pitched roofs & monument exclusion, and automated `qc_tests.py` assertions).

## Credits, CC0 Assets & Licenses

See [`CREDITS.md`](./CREDITS.md) (or click **Credits** inside the live app — **279 entries across 17 sections**) for complete attribution covering:
- **Actively bundled CC0 PBR textures & HDRI** from **Poly Haven** (`kloofendal_48d_partly_cloudy_puresky`, `asphalt_02`, `sandstone_blocks_08`, `grey_plaster_03`, `pavement_03`, `red_brick_03`, `clay_roof_tiles_02`, `grass_medium_01`), **Three.js r187**, **Rapier3D**, **earcut**, **Lucide**, **Google Fonts**, and OpenStreetMap/Overture pipeline schemas.
- **Complete reference attribution catalogs** from *Bike Around NYC* (`https://bikenyc.netlify.app/`) and the *Gizmo Labs Blender City Guide* (`https://gizmo-labs.com/guides/claude-code-blender-city/`).

## Deployment (GitHub Pages & Cloudflare Pages)

- **GitHub Pages (Live)**: https://yadavkartik-cell.github.io/bike-delhi-ncr/ — deployed automatically via `.github/workflows/deploy-pages.yml` on pushes to `main` using relative asset paths (`base: "./"`).
- **Cloudflare Pages + R2**: See `wrangler.toml` and `scripts/deploy_r2.sh` to deploy `dist/` with immutable R2 caching.

