import earcut from "earcut";

interface RawBuilding {
  id?: string;
  ext: [number, number][];
  holes: [number, number][][];
  h: number;
  y0: number;
  zone: number;
  color?: string | null;
  roof?: string;
  facades: Record<string, [number, number, number, number]>;
}

interface RawRoad {
  pts: [number, number, number][];
  w: number;
  cls: string;
  bridge: boolean;
  name?: string;
}

interface RawPoly {
  ext: [number, number][];
  name?: string;
}

interface RawViaduct {
  pts: [number, number, number][];
  line: "blue" | "yellow" | "rapid";
}

interface ChunkPayload {
  buildings: RawBuilding[];
  roads: RawRoad[];
  parks?: RawPoly[];
  water?: RawPoly[];
  viaducts?: RawViaduct[];
  meta: { cx: number; cz: number; size: number };
}

interface BufferBucket {
  pos: number[];
  norm: number[];
  uv: number[];
}

function makeBucket(): BufferBucket {
  return { pos: [], norm: [], uv: [] };
}

function pushTri(
  b: BufferBucket,
  a: [number, number, number],
  c: [number, number, number],
  d: [number, number, number],
  nx: number,
  ny: number,
  nz: number,
  ua: [number, number],
  ub: [number, number],
  uc: [number, number]
) {
  b.pos.push(a[0], a[1], a[2], c[0], c[1], c[2], d[0], d[1], d[2]);
  b.norm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
  b.uv.push(ua[0], ua[1], ub[0], ub[1], uc[0], uc[1]);
}

function pushQuad(
  b: BufferBucket,
  v0: [number, number, number],
  v1: [number, number, number],
  v2: [number, number, number],
  v3: [number, number, number],
  nx: number,
  ny: number,
  nz: number,
  u0: number,
  vMin: number,
  u1: number,
  vMax: number
) {
  pushTri(b, v0, v1, v2, nx, ny, nz, [u0, vMin], [u1, vMin], [u1, vMax]);
  pushTri(b, v0, v2, v3, nx, ny, nz, [u0, vMin], [u1, vMax], [u0, vMax]);
}

function signedArea(ring: [number, number][]): number {
  let s = 0;
  for (let i = 0; i < ring.length; i++) {
    const [x0, z0] = ring[i];
    const [x1, z1] = ring[(i + 1) % ring.length];
    s += x0 * z1 - x1 * z0;
  }
  return 0.5 * s;
}

function normalizeOuter(ring: [number, number][]): [number, number][] {
  return signedArea(ring) < 0 ? ring : [...ring].reverse();
}

function normalizeHole(ring: [number, number][]): [number, number][] {
  return signedArea(ring) > 0 ? ring : [...ring].reverse();
}

function triangulateFlatPoly(
  ext: [number, number][],
  holes: [number, number][][],
  y: number,
  uvScale: number,
  bucket: BufferBucket
) {
  if (ext.length < 3) return;
  const normExt = normalizeOuter(ext);
  const flat: number[] = [];
  const holeIndices: number[] = [];
  for (const [x, z] of normExt) flat.push(x, z);
  for (const hole of holes) {
    const nh = normalizeHole(hole);
    holeIndices.push(flat.length / 2);
    for (const [x, z] of nh) flat.push(x, z);
  }
  const indices = earcut(flat, holeIndices.length ? holeIndices : undefined, 2);
  for (let t = 0; t < indices.length; t += 3) {
    const i0 = indices[t] * 2;
    const i1 = indices[t + 1] * 2;
    const i2 = indices[t + 2] * 2;
    const a: [number, number, number] = [flat[i0], y, flat[i0 + 1]];
    const b: [number, number, number] = [flat[i1], y, flat[i1 + 1]];
    const c: [number, number, number] = [flat[i2], y, flat[i2 + 1]];
    // Ensure upward normal (+Y): cross(b-a, c-a).y > 0
    const ux = b[0] - a[0];
    const uz = b[2] - a[2];
    const vx = c[0] - a[0];
    const vz = c[2] - a[2];
    const crossY = uz * vx - ux * vz;
    if (crossY >= 0) {
      pushTri(bucket, a, b, c, 0, 1, 0, [a[0] * uvScale, a[2] * uvScale], [b[0] * uvScale, b[2] * uvScale], [c[0] * uvScale, c[2] * uvScale]);
    } else {
      pushTri(bucket, a, c, b, 0, 1, 0, [a[0] * uvScale, a[2] * uvScale], [c[0] * uvScale, c[2] * uvScale], [b[0] * uvScale, b[2] * uvScale]);
    }
  }
}

/**
 * Algorithm 5: Miter-clamped road ribbon generator.
 * Computes perpendicular segment normals, averages tangent bisectors at interior vertices
 * (clamped <= 2.0 * width to avoid spikes on acute turns), and subdivides spans > 32m.
 */
function buildRibbon(
  pts: [number, number, number][],
  halfW: number,
  bucket: BufferBucket,
  tileLen = 18
) {
  if (pts.length < 2) return;
  // Subdivide long spans > 32m for crisp CSM shadows & fog interpolation
  const dense: [number, number, number][] = [pts[0]];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const len = Math.hypot(b[0] - a[0], b[2] - a[2]);
    if (len < 0.05) continue;
    const steps = Math.max(1, Math.ceil(len / 32));
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      dense.push([
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
      ]);
    }
  }
  if (dense.length < 2) return;

  // Segment unit normals in XZ plane
  const segNormals: [number, number][] = [];
  for (let i = 0; i < dense.length - 1; i++) {
    const dx = dense[i + 1][0] - dense[i][0];
    const dz = dense[i + 1][2] - dense[i][2];
    const len = Math.hypot(dx, dz) || 1;
    segNormals.push([-dz / len, dx / len]);
  }

  // Compute clamped miter offset per vertex (max miter length = 2.0 * halfW, i.e. <= 2.0 * width)
  const leftEdge: [number, number, number][] = [];
  const rightEdge: [number, number, number][] = [];
  const maxMiter = halfW * 2.0;

  for (let i = 0; i < dense.length; i++) {
    let ox = 0;
    let oz = 0;
    if (i === 0) {
      ox = segNormals[0][0] * halfW;
      oz = segNormals[0][1] * halfW;
    } else if (i === dense.length - 1) {
      const last = segNormals[segNormals.length - 1];
      ox = last[0] * halfW;
      oz = last[1] * halfW;
    } else {
      const n0 = segNormals[i - 1];
      const n1 = segNormals[i];
      let mx = n0[0] + n1[0];
      let mz = n0[1] + n1[1];
      const mLen = Math.hypot(mx, mz);
      if (mLen < 1e-4) {
        ox = n0[0] * halfW;
        oz = n0[1] * halfW;
      } else {
        mx /= mLen;
        mz /= mLen;
        const cosHalf = Math.max(0.25, mx * n0[0] + mz * n0[1]);
        const dist = Math.min(maxMiter, halfW / cosHalf);
        ox = mx * dist;
        oz = mz * dist;
      }
    }
    const p = dense[i];
    leftEdge.push([p[0] + ox, p[1], p[2] + oz]);
    rightEdge.push([p[0] - ox, p[1], p[2] - oz]);
  }

  let distAcc = 0;
  for (let i = 0; i < dense.length - 1; i++) {
    const segLen = Math.hypot(
      dense[i + 1][0] - dense[i][0],
      dense[i + 1][2] - dense[i][2]
    );
    if (segLen < 0.05) continue;
    const uStart = distAcc / tileLen;
    const uEnd = (distAcc + segLen) / tileLen;
    const v0 = leftEdge[i];
    const v1 = rightEdge[i];
    const v2 = rightEdge[i + 1];
    const v3 = leftEdge[i + 1];
    // Outward upward (+Y) winding in Three.js XZ plane
    pushTri(bucket, v0, v2, v1, 0, 1, 0, [0, uStart], [1, uEnd], [1, uStart]);
    pushTri(bucket, v0, v3, v2, 0, 1, 0, [0, uStart], [0, uEnd], [1, uEnd]);
    distAcc += segLen;
  }
}

function pushBox(bucket: BufferBucket, cx: number, cy: number, cz: number, sx: number, sy: number, sz: number) {
  const hx = sx * 0.5;
  const hy = sy * 0.5;
  const hz = sz * 0.5;
  const x0 = cx - hx, x1 = cx + hx;
  const y0 = cy - hy, y1 = cy + hy;
  const z0 = cz - hz, z1 = cz + hz;
  pushQuad(bucket, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], 0, 0, 1, 0, 0, 1, 1);
  pushQuad(bucket, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], 0, 0, -1, 0, 0, 1, 1);
  pushQuad(bucket, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], 1, 0, 0, 0, 0, 1, 1);
  pushQuad(bucket, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], -1, 0, 0, 0, 0, 1, 1);
  pushQuad(bucket, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], 0, 1, 0, 0, 0, 1, 1);
}

self.onmessage = async (e: MessageEvent<{ cx: number; cz: number; url: string }>) => {
  const { cx, cz, url } = e.data;
  let chunk: ChunkPayload;
  try {
    const res = await fetch(url);
    if (!res.ok) {
      self.postMessage({ cx, cz, empty: true });
      return;
    }
    chunk = (await res.json()) as ChunkPayload;
  } catch {
    self.postMessage({ cx, cz, empty: true });
    return;
  }

  const zoneBuckets: BufferBucket[] = [0, 1, 2, 3, 4, 5].map(() => makeBucket());
  const photoBucket = makeBucket();
  const roofBucket = makeBucket();
  const roofTileBucket = makeBucket();
  const roadBucket = makeBucket();
  const bridgeBucket = makeBucket();
  const parkBucket = makeBucket();
  const waterBucket = makeBucket();
  const viaductBucket = makeBucket();
  const colliders: number[] = [];

  const detHash = (x: number, z: number, h: number) => {
    const s = Math.sin(x * 12.9898 + z * 78.233 + h * 37.719) * 43758.5453;
    return s - Math.floor(s);
  };

  for (const b of chunk.buildings) {
    const rawExt = b.ext;
    if (rawExt.length < 3) continue;
    const ext = normalizeOuter(rawExt);
    const y0 = b.y0;
    const y1 = b.y0 + b.h;
    const zIdx = Math.max(0, Math.min(5, b.zone | 0));
    const bucket = zoneBuckets[zIdx];

    // Building AABB collider (compact for fast Rapier creation)
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    let avgX = 0, avgZ = 0;
    for (const [x, z] of ext) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
      avgX += x;
      avgZ += z;
    }
    avgX /= ext.length;
    avgZ /= ext.length;
    colliders.push(minX, y0, minZ, maxX, y1, maxZ);

    const hasHoles = Boolean(b.holes && b.holes.length > 0);
    const rndVal = detHash(avgX, avgZ, b.h);
    const isPitched =
      !hasHoles &&
      (zIdx === 3 || zIdx === 0) &&
      b.h <= 19.0 &&
      ext.length <= 8 &&
      rndVal < (zIdx === 3 ? 0.56 : 0.34);

    // Exterior walls
    const bayWidth = zIdx === 1 ? 14.0 : zIdx === 4 ? 12.0 : 12.5;
    const storeyRepeat = zIdx === 1 ? b.h : 12.8;
    for (let i = 0; i < ext.length; i++) {
      const [x0, z0] = ext[i];
      const [x1, z1] = ext[(i + 1) % ext.length];
      const dx = x1 - x0;
      const dz = z1 - z0;
      const len = Math.hypot(dx, dz) || 1;
      const nx = -dz / len;
      const nz = dx / len;
      const v0: [number, number, number] = [x0, y0, z0];
      const v1: [number, number, number] = [x1, y0, z1];
      const v2: [number, number, number] = [x1, y1, z1];
      const v3: [number, number, number] = [x0, y1, z0];

      const exactRect = b.facades?.[String(i)];
      if (exactRect) {
        const [u0, vMin, u1, vMax] = exactRect;
        pushQuad(photoBucket, v0, v1, v2, v3, nx, 0, nz, u0, vMin, u1, vMax);
      } else {
        const uRepeat = Math.max(1, Math.round(len / bayWidth));
        const vRepeat = zIdx === 1 ? 1 : Math.max(1, b.h / storeyRepeat);
        pushQuad(bucket, v0, v1, v2, v3, nx, 0, nz, 0, 0, uRepeat, vRepeat);
      }
    }

    // Courtyard interior hole walls
    for (const hole of b.holes || []) {
      const nh = normalizeHole(hole);
      for (let i = 0; i < nh.length; i++) {
        const [x0, z0] = nh[i];
        const [x1, z1] = nh[(i + 1) % nh.length];
        const dx = x1 - x0;
        const dz = z1 - z0;
        const len = Math.hypot(dx, dz) || 1;
        const nx = -dz / len;
        const nz = dx / len;
        const uRepeat = Math.max(1, Math.round(len / bayWidth));
        const vRepeat = Math.max(1, b.h / storeyRepeat);
        pushQuad(
          bucket,
          [x0, y0, z0],
          [x1, y0, z1],
          [x1, y1, z1],
          [x0, y1, z0],
          nx,
          0,
          nz,
          0,
          0,
          uRepeat,
          vRepeat
        );
      }
    }

    // Gizmo Labs Style Rooftop Detail: Pitched Terracotta Hip Roofs OR Flat Roofs + Parapets + Mumties
    if (isPitched) {
      // Base closure + pitched terracotta clay tile pyramid/hip cap
      triangulateFlatPoly(ext, [], y1, 0.08, roofTileBucket);
      const ridgeH = Math.min(4.2, Math.max(2.0, Math.min(maxX - minX, maxZ - minZ) * 0.22));
      const apex: [number, number, number] = [avgX, y1 + ridgeH, avgZ];
      for (let i = 0; i < ext.length; i++) {
        const [x0, z0] = ext[i];
        const [x1, z1] = ext[(i + 1) % ext.length];
        const a: [number, number, number] = [x0, y1, z0];
        const c: [number, number, number] = [x1, y1, z1];
        // Compute outward upward slope normal
        const ux = c[0] - a[0], uy = c[1] - a[1], uz = c[2] - a[2];
        const vx = apex[0] - a[0], vy = apex[1] - a[1], vz = apex[2] - a[2];
        let nx = uy * vz - uz * vy;
        let ny = uz * vx - ux * vz;
        let nz = ux * vy - uy * vx;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        nx /= nLen; ny /= nLen; nz /= nLen;
        const spanU = Math.max(1, Math.hypot(ux, uz) / 6.0);
        if (ny >= 0) {
          pushTri(roofTileBucket, a, c, apex, nx, ny, nz, [0, 0], [spanU, 0], [spanU * 0.5, 1.5]);
        } else {
          pushTri(roofTileBucket, a, apex, c, -nx, -ny, -nz, [0, 0], [spanU * 0.5, 1.5], [spanU, 0]);
        }
      }
    } else {
      // Watertight Earcut flat roof (supports courtyard holes!)
      triangulateFlatPoly(ext, b.holes || [], y1, 0.06, roofBucket);
      // Raised crisp parapet rim catching sun along roofline (Gizmo Labs shader-bevel skyline effect)
      const parapetH = zIdx === 1 ? 1.15 : 0.85;
      for (let i = 0; i < ext.length; i++) {
        const [x0, z0] = ext[i];
        const [x1, z1] = ext[(i + 1) % ext.length];
        const dx = x1 - x0;
        const dz = z1 - z0;
        const len = Math.hypot(dx, dz) || 1;
        if (len < 1.2) continue;
        const mx = (x0 + x1) * 0.5;
        const mz = (z0 + z1) * 0.5;
        const nx = -dz / len;
        const nz = dx / len;
        // Outward coping edge strip
        pushQuad(roofBucket, [x0, y1, z0], [x1, y1, z1], [x1, y1 + parapetH, z1], [x0, y1 + parapetH, z0], nx, 0, nz, 0, 0, 1, 0.25);
        pushQuad(roofBucket, [x1, y1, z1], [x0, y1, z0], [x0, y1 + parapetH, z0], [x1, y1 + parapetH, z1], -nx, 0, -nz, 0, 0, 1, 0.25);
        void mx;
        void mz;
      }
      // Rooftop stair-head mumty / mechanical penthouse box on taller non-courtyard buildings
      if (!hasHoles && b.h >= 14.0 && maxX - minX > 14 && maxZ - minZ > 14 && rndVal > 0.36) {
        const pw = Math.min(9.0, (maxX - minX) * 0.28);
        const pd = Math.min(9.0, (maxZ - minZ) * 0.28);
        const ph = 2.6 + (rndVal - 0.36) * 3.8;
        pushBox(roofBucket, avgX + (rndVal - 0.5) * 4, y1 + ph * 0.5, avgZ, pw, ph, pd);
      }
    }
  }

  // Smooth Road Ribbons & Elevated Delhi Flyovers
  for (const r of chunk.roads || []) {
    if (!r.pts || r.pts.length < 2) continue;
    const hw = (r.w || 10) * 0.5;
    if (r.bridge) {
      buildRibbon(r.pts, hw, bridgeBucket, 20);
      // Add concrete flyover deck underside & support piers
      for (let i = 0; i < r.pts.length - 1; i++) {
        const p0 = r.pts[i];
        const p1 = r.pts[i + 1];
        const mx = (p0[0] + p1[0]) * 0.5;
        const mz = (p0[2] + p1[2]) * 0.5;
        const len = Math.hypot(p1[0] - p0[0], p1[2] - p0[2]);
        const piers = Math.max(1, Math.floor(len / 34));
        for (let k = 0; k < piers; k++) {
          const t = (k + 0.5) / piers;
          const px = p0[0] + (p1[0] - p0[0]) * t;
          const pz = p0[2] + (p1[2] - p0[2]) * t;
          pushBox(viaductBucket, px, 3.1, pz, 1.8, 6.2, 3.2);
        }
        // Subtle safety parapet box side
        void mx;
        void mz;
      }
    } else {
      buildRibbon(r.pts, hw, roadBucket, 20);
    }
  }

  // Parks & Lawns
  for (const p of chunk.parks || []) {
    triangulateFlatPoly(p.ext, [], 0.04, 0.045, parkBucket);
  }

  // Reflecting Canals & Lakes
  for (const w of chunk.water || []) {
    triangulateFlatPoly(w.ext, [], 0.14, 0.05, waterBucket);
  }

  // Elevated DMRC Metro Viaduct Girders + Concrete T-Piers
  for (const v of chunk.viaducts || []) {
    if (!v.pts || v.pts.length < 2) continue;
    for (let i = 0; i < v.pts.length - 1; i++) {
      const p0 = v.pts[i];
      const p1 = v.pts[i + 1];
      const dx = p1[0] - p0[0];
      const dz = p1[2] - p0[2];
      const len = Math.hypot(dx, dz);
      if (len < 1) continue;
      // Box girder deck
      const nx = (-dz / len) * 4.4;
      const nz = (dx / len) * 4.4;
      const yTop = p0[1] - 0.1;
      const yBot = yTop - 1.9;
      pushTri(viaductBucket, [p0[0] + nx, yTop, p0[2] + nz], [p0[0] - nx, yTop, p0[2] - nz], [p1[0] - nx, yTop, p1[2] - nz], 0, 1, 0, [0, 0], [1, 0], [1, 1]);
      pushTri(viaductBucket, [p0[0] + nx, yTop, p0[2] + nz], [p1[0] - nx, yTop, p1[2] - nz], [p1[0] + nx, yTop, p1[2] + nz], 0, 1, 0, [0, 0], [1, 1], [0, 1]);
      pushQuad(viaductBucket, [p0[0] + nx, yBot, p0[2] + nz], [p1[0] + nx, yBot, p1[2] + nz], [p1[0] + nx, yTop, p1[2] + nz], [p0[0] + nx, yTop, p0[2] + nz], -dz / len, 0, dx / len, 0, 0, 1, 1);
      pushQuad(viaductBucket, [p1[0] - nx, yBot, p1[2] - nz], [p0[0] - nx, yBot, p0[2] - nz], [p0[0] - nx, yTop, p0[2] - nz], [p1[0] - nx, yTop, p1[2] - nz], dz / len, 0, -dx / len, 0, 0, 1, 1);
      // T-piers every 28m (Algorithm 5)
      const pierCount = Math.max(1, Math.floor(len / 28));
      for (let k = 0; k < pierCount; k++) {
        const t = (k + 0.5) / pierCount;
        const px = p0[0] + dx * t;
        const pz = p0[2] + dz * t;
        pushBox(viaductBucket, px, yBot * 0.5, pz, 1.9, yBot, 1.9);
        pushBox(viaductBucket, px, yBot - 0.55, pz, 7.6, 1.1, 2.2);
      }
    }
  }

  const pack = (b: BufferBucket) => ({
    pos: new Float32Array(b.pos),
    norm: new Float32Array(b.norm),
    uv: new Float32Array(b.uv),
  });

  const zonesOut = zoneBuckets.map(pack);
  const photoOut = pack(photoBucket);
  const roofOut = pack(roofBucket);
  const roofTileOut = pack(roofTileBucket);
  const roadOut = pack(roadBucket);
  const bridgeOut = pack(bridgeBucket);
  const parkOut = pack(parkBucket);
  const waterOut = pack(waterBucket);
  const viaductOut = pack(viaductBucket);
  const collidersOut = new Float32Array(colliders);

  const transferList: Transferable[] = [collidersOut.buffer];
  for (const item of [...zonesOut, photoOut, roofOut, roofTileOut, roadOut, bridgeOut, parkOut, waterOut, viaductOut]) {
    if (item.pos.byteLength > 0) {
      transferList.push(item.pos.buffer, item.norm.buffer, item.uv.buffer);
    }
  }

  const msg = {
    cx,
    cz,
    empty: false,
    zones: zonesOut,
    photo: photoOut,
    roof: roofOut,
    roofTile: roofTileOut,
    road: roadOut,
    bridge: bridgeOut,
    park: parkOut,
    water: waterOut,
    viaduct: viaductOut,
    colliders: collidersOut,
  };
  (self as unknown as Worker).postMessage(msg, transferList);
};
