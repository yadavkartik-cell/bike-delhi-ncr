# Bike Delhi NCR — Engineering Architecture Rules

Modeled on the **Bike Delhi NCR: High-Resolution Exact-Replica 3D Open-World Game Blueprint**.

## Non-Negotiable Architecture Invariants

1. **COORDINATES**: All 3D positions use local East-North-Up (ENU) meters anchored at **Connaught Place Central Park** (`lat = 28.6315`, `lon = 77.2167`, `elev = 216.0m`), where `+X = East`, `+Y = Up`, `-Z = North`. NEVER pass raw lat/lon or Web Mercator meters into Three.js geometry.
2. **DRAW CALLS**: Never create individual `THREE.Mesh` instances per building. Always merge static buildings per 500m chunk inside a Web Worker into grouped zone/photo `BufferGeometries` (photo-projected atlas + procedural zone PBR materials). Use `THREE.InstancedMesh` for vehicles, trees, streetlights, curbs, bollards, and Metro pillars. Total scene draw calls must stay `<= 150`.
3. **VISUAL CRISP QUALITY**: Set `pixelRatio = Math.min(window.devicePixelRatio, 2)`, `anisotropy = 16` on road/facade textures, 3-cascade CSM shadows (`2048px`), `N8AO` ambient occlusion, subtle `Bloom`, `SMAA`, and `ACES Filmic` tone mapping.
4. **MEMORY HYGIENE**: Every chunk evicted beyond `1,850m` MUST call `geometry.dispose()` and dispose per-chunk materials/textures and remove its Rapier3D colliders.
5. **VERIFICATION**: Every feature must compile cleanly with `npx tsc --noEmit`, build via `npm run build`, and pass the Playwright bot cyclist QA test (`qa/bot_cyclist_test.ts`) with zero WebGL/console errors.
