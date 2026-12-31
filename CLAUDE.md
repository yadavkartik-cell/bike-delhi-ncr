# Bike Delhi NCR — Engineering Architecture Rules (v2.0 WebGPU + TSL/MRT)

Modeled on **Bike Delhi NCR: Exact-Graphics Master Prompt, Algorithms & Step-by-Step Build Guide (v2.0)**.

## Non-Negotiable Architecture Invariants

1. **RENDERING BACKEND**: Three.js `r187+` (`three/webgpu` & `three/tsl`) with `THREE.WebGPURenderer({ antialias: false, powerPreference: "high-performance" })` + `await renderer.init()` (automatic WebGL2 fallback), clamped to `Math.min(window.devicePixelRatio, 2)`.
2. **SINGLE-PASS MRT PIPELINE**: Use `THREE.RenderPipeline(renderer)` with `outputColorTransform = false`, `scenePass.setMRT(mrt({ output, normal: directionToColor(normalView), emissive }))`, half-res `ao()` (`resolutionScale = 0.5`) + `denoise()`, selective `bloom(emissive, 0.30, 0.4, 1.05)`, `renderOutput()` (ACES Filmic + sRGB), and final `smaa()`.
3. **LIGHTING & ATMOSPHERE**: 3-cascade `CSMShadowNode` (`2048px`, `maxFar: 420m`, `bias: -0.00025`, `normalBias: 0.04`), calibrated golden-hour `SkyMesh` (`elevation: 22°`, `azimuth: 235°`, `turbidity: 5.5`, `rayleigh: 1.6`, `mieCoefficient: 0.008`, `mieDirectionalG: 0.82`) + `FogExp2(0xe6d6c3, 0.00058)` + `PMREM` environment.
4. **COORDINATES**: Local East-North-Up (ENU) meters anchored at **Connaught Place Central Park** (`28.6315°N, 77.2167°E, elev=216.0m`), where `+X = East`, `+Y = Up`, `-Z = North`.
5. **DRAW CALLS & MEMORY**: Never instantiate one `THREE.Mesh` per building. Merge static buildings per 500m chunk inside `ChunkWorker.ts` with zero-copy `Float32Array` Transferables and `250m` hysteresis (`load <= 1600m`, `evict > 1850m`). Use `THREE.InstancedMesh` for vehicles, trees, colonnade pillars, and streetlamps. Keep draw calls `<= 150` and pause animations cleanly on `document.hidden`.
6. **DATA PATH**: Overture Maps `release/2026-12-16.0` + OSM + Google Open Buildings 2.5D + Copernicus 30m DEM.
7. **VERIFICATION**: Compile cleanly with `npx tsc --noEmit`, `npm run build`, and verify zero WebGL/WebGPU/console errors via Playwright visual & bot cyclist QA.
