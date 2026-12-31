import * as THREE from "three/webgpu";
import { KTX2Loader } from "three/examples/jsm/loaders/KTX2Loader.js";
import { DELHI_ORIGIN } from "../config/delhiOrigin";
import type { DelhiMaterialLibrary } from "./DelhiArchKit";

interface ChunkManifestEntry {
  cx: number;
  cz: number;
  file: string;
  bCount?: number;
  rCount?: number;
}

interface WorkerMeshBucket {
  pos: Float32Array;
  norm: Float32Array;
  uv: Float32Array;
}

interface WorkerChunkResult {
  cx: number;
  cz: number;
  empty: boolean;
  zones?: WorkerMeshBucket[];
  photo?: WorkerMeshBucket;
  roof?: WorkerMeshBucket;
  roofTile?: WorkerMeshBucket;
  road?: WorkerMeshBucket;
  bridge?: WorkerMeshBucket;
  park?: WorkerMeshBucket;
  water?: WorkerMeshBucket;
  viaduct?: WorkerMeshBucket;
  colliders?: Float32Array;
}

export class ChunkStreamer {
  private loaded = new Map<string, THREE.Group>();
  private pending = new Set<string>();
  private validChunks = new Set<string>();
  private manifestReady = false;
  private worker: Worker;
  private ktx2: KTX2Loader | null = null;
  private scene: THREE.Scene;
  private mats: DelhiMaterialLibrary;
  private onCollidersReady: (key: string, aabbs: Float32Array) => void;
  private onChunkEvicted: (key: string) => void;
  private lastCenterKey = "";

  constructor(
    scene: THREE.Scene,
    mats: DelhiMaterialLibrary,
    onCollidersReady: (key: string, aabbs: Float32Array) => void,
    onChunkEvicted: (key: string) => void
  ) {
    this.scene = scene;
    this.mats = mats;
    this.onCollidersReady = onCollidersReady;
    this.onChunkEvicted = onChunkEvicted;

    this.worker = new Worker(new URL("./ChunkWorker.ts", import.meta.url), {
      type: "module",
    });
    this.worker.onmessage = (e: MessageEvent<WorkerChunkResult>) =>
      this.handleWorkerMesh(e.data);

    this.loadManifest();
  }

  private async loadManifest() {
    try {
      const res = await fetch(new URL("./chunks/manifest.json", window.location.href).href);
      if (!res.ok) return;
      const list = (await res.json()) as ChunkManifestEntry[];
      for (const item of list) {
        this.validChunks.add(`${item.cx}_${item.cz}`);
      }
      this.manifestReady = true;
      this.lastCenterKey = ""; // Force stream pass on next update
    } catch {
      this.manifestReady = false;
    }
  }

  public getLoadedCount(): number {
    return this.loaded.size;
  }

  public getTotalAvailableChunks(): number {
    return this.validChunks.size;
  }

  public update(playerPos: THREE.Vector3) {
    if (!this.manifestReady) return;
    const S = DELHI_ORIGIN.chunkSize;
    const pcx = Math.floor(playerPos.x / S);
    const pcz = Math.floor(playerPos.z / S);
    const centerKey = `${pcx}_${pcz}`;
    if (centerKey === this.lastCenterKey && this.pending.size === 0) return;
    this.lastCenterKey = centerKey;

    // Load within 1,600m (LOD0 <= 550m, LOD1 <= 1,600m)
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        const cx = pcx + dx;
        const cz = pcz + dz;
        const key = `${cx}_${cz}`;
        if (!this.validChunks.has(key)) continue;
        const dist = Math.hypot(
          (cx + 0.5) * S - playerPos.x,
          (cz + 0.5) * S - playerPos.z
        );
        if (dist <= 1600 && !this.loaded.has(key) && !this.pending.has(key)) {
          this.pending.add(key);
          this.worker.postMessage({
            cx,
            cz,
            url: new URL(`./chunks/chunk_${cx}_${cz}.json`, window.location.href).href,
          });
        }
      }
    }

    // Hysteresis eviction beyond 1,850m (250m deadband eliminates border thrash)
    for (const [key, group] of this.loaded.entries()) {
      const [cx, cz] = key.split("_").map(Number);
      const dist = Math.hypot(
        (cx + 0.5) * S - playerPos.x,
        (cz + 0.5) * S - playerPos.z
      );
      if (dist > 1850) {
        this.scene.remove(group);
        group.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if (mesh.isMesh) {
            mesh.geometry.dispose();
            const mat = mesh.material as THREE.MeshStandardMaterial;
            if (mat.userData?.perChunk) {
              mat.map?.dispose();
              mat.normalMap?.dispose();
              mat.dispose();
            }
          }
        });
        this.loaded.delete(key);
        this.onChunkEvicted(key);
      }
    }
  }

  private buildMesh(
    bucket: WorkerMeshBucket | undefined,
    mat: THREE.Material,
    castShadow: boolean,
    receiveShadow: boolean
  ): THREE.Mesh | null {
    if (!bucket || bucket.pos.length === 0) return null;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(bucket.pos, 3));
    geo.setAttribute("normal", new THREE.BufferAttribute(bucket.norm, 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(bucket.uv, 2));
    geo.computeBoundingSphere();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    return mesh;
  }

  private handleWorkerMesh(data: WorkerChunkResult) {
    const key = `${data.cx}_${data.cz}`;
    this.pending.delete(key);
    if (data.empty || this.loaded.has(key)) return;

    const group = new THREE.Group();
    group.name = `chunk_${key}`;

    // Zone-grouped procedural PBR buildings (typically 1-2 active zones per chunk)
    if (data.zones) {
      for (let z = 0; z < data.zones.length; z++) {
        const m = this.buildMesh(data.zones[z], this.mats.zones[z], true, true);
        if (m) group.add(m);
      }
    }

    // Tier-2 exact photo-projected walls (only attached if KTX2 atlas exists)
    if (data.photo && data.photo.pos.length > 0 && this.ktx2) {
      const exactMat = new THREE.MeshStandardMaterial({
        roughness: 0.78,
        metalness: 0.08,
      });
      exactMat.userData.perChunk = true;
      this.ktx2.load(new URL(`./atlases/atlas_${key}_albedo.ktx2`, window.location.href).href, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 16;
        exactMat.map = tex;
        exactMat.needsUpdate = true;
      });
      this.ktx2.load(new URL(`./atlases/atlas_${key}_normal.ktx2`, window.location.href).href, (ntex) => {
        exactMat.normalMap = ntex;
        exactMat.normalScale.set(1.2, 1.2);
        exactMat.needsUpdate = true;
      });
      const pm = this.buildMesh(data.photo, exactMat, true, true);
      if (pm) group.add(pm);
    }

    const roof = this.buildMesh(data.roof, this.mats.roof, false, true);
    if (roof) group.add(roof);
    const roofTile = this.buildMesh(data.roofTile, this.mats.roofTerracotta, true, true);
    if (roofTile) group.add(roofTile);
    const road = this.buildMesh(data.road, this.mats.road, false, true);
    if (road) {
      road.frustumCulled = false;
      road.renderOrder = 0;
      group.add(road);
    }
    const bridge = this.buildMesh(data.bridge, this.mats.bridgeDeck, true, true);
    if (bridge) {
      bridge.frustumCulled = false;
      bridge.renderOrder = 1;
      group.add(bridge);
    }
    const park = this.buildMesh(data.park, this.mats.park, false, true);
    if (park) {
      park.frustumCulled = false;
      park.renderOrder = -1;
      group.add(park);
    }
    const water = this.buildMesh(data.water, this.mats.water, false, true);
    if (water) {
      water.frustumCulled = false;
      water.renderOrder = 1;
      group.add(water);
    }
    const viaduct = this.buildMesh(
      data.viaduct,
      this.mats.concreteViaduct,
      true,
      true
    );
    if (viaduct) group.add(viaduct);

    this.scene.add(group);
    this.loaded.set(key, group);
    if (data.colliders && data.colliders.length > 0) {
      this.onCollidersReady(key, data.colliders);
    }
  }

  public dispose() {
    this.worker.terminate();
    this.ktx2?.dispose();
    for (const [, group] of this.loaded.entries()) {
      this.scene.remove(group);
      group.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh) mesh.geometry.dispose();
      });
    }
    this.loaded.clear();
  }
}
