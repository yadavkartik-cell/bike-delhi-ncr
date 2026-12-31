import "./style.css";
import * as THREE from "three/webgpu";
import RAPIER from "@dimforge/rapier3d-compat";
import {
  createExactWebGPUEngine,
  type TimeOfDay,
} from "./engine/WebGPURendererSetup";
import {
  createDelhiMaterialLibrary,
  buildDelhiStreetscape,
} from "./world/DelhiArchKit";
import { buildHeroLandmarks } from "./world/HeroLandmarks";
import { ChunkStreamer } from "./world/ChunkStreamer";
import { BikeController, type VehicleType } from "./physics/BikeController";
import { DelhiTrafficSystem } from "./traffic/DelhiTrafficSystem";
import { DelhiSoundscape } from "./audio/DelhiSoundscape";
import { HERO_LANDMARKS, latLonToENU } from "./config/delhiOrigin";
import { initCreditsModal } from "./ui/CreditsModal";

interface QABridge {
  __QA_DROP__: (x: number, z: number, heading?: number) => void;
  __QA_TELEPORT_LANDMARK__: (id: string) => void;
  __QA_SET_TIME__: (mode: TimeOfDay) => void;
  __QA_SET_VEHICLE__: (v: VehicleType) => void;
  __QA_SET_VIEW__: (firstPerson: boolean) => void;
  __QA_SET_CREDITS__: (open: boolean) => void;
  __QA_STATE__: () => {
    x: number;
    y: number;
    z: number;
    heading: number;
    speed: number;
    speedKmh: number;
    fps: number;
    drawCalls: number;
    triangles: number;
    memoryMB: number;
    mode: string;
    vehicle: string;
    loadedChunks: number;
    totalChunks: number;
    nearestLandmark: string;
  };
}

const TIME_ORDER: TimeOfDay[] = ["morning", "golden", "dusk", "night"];
const TIME_META: Record<TimeOfDay, { label: string; icon: string; night: number }> = {
  morning: { label: "Morning", icon: "🌤", night: 0.0 },
  golden: { label: "Golden", icon: "☀", night: 0.05 },
  dusk: { label: "Dusk", icon: "🌇", night: 0.58 },
  night: { label: "Night", icon: "🌙", night: 1.0 },
};

const VEHICLE_LABELS: Record<VehicleType, string> = {
  bicycle: "Cycle",
  erickshaw: "E-Rickshaw",
  scooter: "Scooter",
};

function compassLabel(headingRad: number): string {
  // heading=0 faces -Z (North), +pi/2 faces -X (West), -pi/2 faces +X (East)
  const deg = ((-headingRad * 180) / Math.PI + 360) % 360;
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round(deg / 45) % 8];
}

function nearestLandmarkInfo(x: number, z: number): { name: string; hindi: string; dist: number } {
  let best = { name: "New Delhi", hindi: "नई दिल्ली", dist: Infinity };
  for (const lm of HERO_LANDMARKS) {
    const [lx, lz] = latLonToENU(lm.lon, lm.lat);
    const d = Math.hypot(x - lx, z - lz);
    if (d < best.dist) {
      best = { name: lm.name, hindi: lm.hindi, dist: d };
    }
  }
  return best;
}

function drawMinimap(
  canvas: HTMLCanvasElement,
  px: number,
  pz: number,
  heading: number
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  const cx = w * 0.5;
  const cy = h * 0.5;
  const scale = 0.095; // pixels per meter (~700m radius radar)

  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, cx - 2, 0, Math.PI * 2);
  ctx.clip();

  // Warm radar backing
  ctx.fillStyle = "rgba(18, 22, 26, 0.85)";
  ctx.fillRect(0, 0, w, h);

  // Subtle range rings
  ctx.strokeStyle = "rgba(255, 248, 236, 0.1)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, cx * 0.45, 0, Math.PI * 2);
  ctx.arc(cx, cy, cx * 0.8, 0, Math.PI * 2);
  ctx.stroke();

  // Translate/rotate relative to player position (north-up for clean geography)
  const toMap = (wx: number, wz: number): [number, number] => [
    cx + (wx - px) * scale,
    cy + (wz - pz) * scale,
  ];

  // Draw CP Rings
  ctx.strokeStyle = "rgba(240, 232, 214, 0.48)";
  ctx.lineWidth = 2.5;
  const [cpX, cpZ] = toMap(0, 0);
  ctx.beginPath();
  ctx.arc(cpX, cpZ, 128 * scale, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cpX, cpZ, 264 * scale, 0, Math.PI * 2);
  ctx.stroke();

  // Central Park green dot
  ctx.fillStyle = "rgba(86, 148, 72, 0.72)";
  ctx.beginPath();
  ctx.arc(cpX, cpZ, 110 * scale, 0, Math.PI * 2);
  ctx.fill();

  // Janpath & Kartavya Path key axes
  const [igX, igZ] = latLonToENU(77.2295, 28.6129);
  ctx.strokeStyle = "rgba(240, 232, 214, 0.42)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  const [j0x, j0y] = toMap(0, 0);
  const [j1x, j1y] = toMap(0, igZ);
  ctx.moveTo(j0x, j0y);
  ctx.lineTo(j1x, j1y);
  const [k0x, k0y] = toMap(-1500, igZ);
  const [k1x, k1y] = toMap(igX + 200, igZ);
  ctx.moveTo(k0x, k0y);
  ctx.lineTo(k1x, k1y);
  ctx.stroke();

  // India Gate C-Hexagon
  const [miX, miZ] = toMap(igX, igZ);
  ctx.strokeStyle = "rgba(240, 232, 214, 0.52)";
  ctx.beginPath();
  ctx.arc(miX, miZ, 165 * scale, 0, Math.PI * 2);
  ctx.stroke();

  // Hero Landmark Beacons
  for (const lm of HERO_LANDMARKS) {
    const [lx, lz] = latLonToENU(lm.lon, lm.lat);
    const [mx, my] = toMap(lx, lz);
    if (Math.hypot(mx - cx, my - cy) > cx - 6) continue;
    ctx.fillStyle = "#e4b856";
    ctx.beginPath();
    ctx.arc(mx, my, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Player directional chevron
  ctx.translate(cx, cy);
  ctx.rotate(-heading);
  ctx.fillStyle = "#c85232";
  ctx.strokeStyle = "#fffaf0";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(6, 7);
  ctx.lineTo(0, 3.5);
  ctx.lineTo(-6, 7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Tiny "N" label at top
  ctx.fillStyle = "rgba(255, 248, 236, 0.72)";
  ctx.font = "700 9px Inter, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("N", cx, 13);
}

async function bootstrap() {
  const root = document.getElementById("canvas-root")!;
  const loader = document.getElementById("loader")!;
  const brandEl = document.getElementById("hud-brand")!;
  const locEl = document.getElementById("hud-location")!;
  const locNameEl = document.getElementById("loc-name")!;
  const locSubEl = document.getElementById("loc-sub")!;
  const aerialCta = document.getElementById("aerial-cta")!;
  const clusterEl = document.getElementById("hud-cluster")!;
  const hintsEl = document.getElementById("hud-hints")!;
  const touchEl = document.getElementById("touch-controls")!;
  const perfEl = document.getElementById("hud-perf")!;
  const perfBackendEl = document.getElementById("perf-backend")!;
  const perfFpsEl = document.getElementById("perf-fps")!;
  const perfDcEl = document.getElementById("perf-dc")!;
  const perfChunksEl = document.getElementById("perf-chunks")!;
  const perfMemEl = document.getElementById("perf-mem")!;
  const speedEl = document.getElementById("hud-speed")!;
  const odoEl = document.getElementById("hud-odo")!;
  const compassEl = document.getElementById("hud-compass")!;
  const minimapCanvas = document.getElementById("minimap") as HTMLCanvasElement;

  const btnTime = document.getElementById("btn-time")!;
  const timeIcon = document.getElementById("time-icon")!;
  const timeLabel = document.getElementById("time-label")!;
  const btnVehicle = document.getElementById("btn-vehicle")!;
  const vehLabel = document.getElementById("veh-label")!;
  const btnCam = document.getElementById("btn-cam")!;
  const camLabel = document.getElementById("cam-label")!;
  const btnAudio = document.getElementById("btn-audio")!;
  const audioIcon = document.getElementById("audio-icon")!;
  const btnAerial = document.getElementById("btn-aerial")!;
  const btnDestinations = document.getElementById("btn-destinations")!;
  const drawer = document.getElementById("landmark-drawer")!;
  const btnCloseDrawer = document.getElementById("btn-close-drawer")!;
  const landmarkList = document.getElementById("landmark-list")!;
  const btnStartCp = document.getElementById("btn-start-cp")!;
  const btnStartIg = document.getElementById("btn-start-ig")!;

  const isQA = new URLSearchParams(window.location.search).has("qa");
  if (isQA) perfEl.classList.remove("hidden");

  await RAPIER.init();
  const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
  const engine = await createExactWebGPUEngine(root);
  perfBackendEl.textContent = engine.backendLabel;

  const mats = createDelhiMaterialLibrary(engine.renderer as unknown as {
    getMaxAnisotropy?: () => number;
    capabilities?: { getMaxAnisotropy?: () => number };
  });
  // CSMShadowNode applies automatically to all MeshStandardMaterial receivers/casters
  const csmSetup = (_m: unknown) => {};
  engine.lampMaterials.push(mats.lampGlow);

  // Infinite-horizon player-following ground grid (fine 100m quads = zero depth precision drift!)
  const groundGeo = new THREE.PlaneGeometry(8000, 8000, 80, 80);
  groundGeo.rotateX(-Math.PI / 2);
  mats.ground.map!.repeat.set(60, 60);
  const ground = new THREE.Mesh(groundGeo, mats.ground);
  ground.position.y = -0.18;
  ground.renderOrder = -2;
  ground.receiveShadow = true;
  engine.scene.add(ground);

  // Hero Monuments & Authentic Delhi Streetscape
  const heroLandmarks = buildHeroLandmarks(engine.scene, mats, csmSetup);
  const streetscape = buildDelhiStreetscape(engine.scene, mats, csmSetup);
  const traffic = new DelhiTrafficSystem(engine.scene, csmSetup);
  const soundscape = new DelhiSoundscape();

  // Dynamic Rapier3D building colliders managed per chunk
  const chunkColliders = new Map<string, RAPIER.Collider[]>();
  const streamer = new ChunkStreamer(
    engine.scene,
    mats,
    (key, aabbs) => {
      const list: RAPIER.Collider[] = [];
      for (let i = 0; i < aabbs.length; i += 6) {
        const hx = Math.max(0.5, (aabbs[i + 3] - aabbs[i]) * 0.5);
        const hy = Math.max(0.5, (aabbs[i + 4] - aabbs[i + 1]) * 0.5);
        const hz = Math.max(0.5, (aabbs[i + 5] - aabbs[i + 2]) * 0.5);
        const desc = RAPIER.ColliderDesc.cuboid(hx, hy, hz).setTranslation(
          (aabbs[i] + aabbs[i + 3]) * 0.5,
          (aabbs[i + 1] + aabbs[i + 4]) * 0.5,
          (aabbs[i + 2] + aabbs[i + 5]) * 0.5
        );
        list.push(world.createCollider(desc));
      }
      chunkColliders.set(key, list);
    },
    (key) => {
      chunkColliders.get(key)?.forEach((c) => world.removeCollider(c, false));
      chunkColliders.delete(key);
    }
  );

  const syncModeUI = (mode: "AERIAL" | "DROPPING" | "RIDING") => {
    const isAerial = mode === "AERIAL";
    brandEl.classList.toggle("hidden", !isAerial);
    aerialCta.classList.toggle("hidden", !isAerial);
    locEl.classList.toggle("hidden", isAerial);
    clusterEl.classList.toggle("hidden", isAerial);
    hintsEl.classList.toggle("hidden", isAerial);
    touchEl.classList.toggle("hidden", isAerial);
    btnCam.classList.toggle("hidden", isAerial);
    btnAerial.classList.toggle("hidden", isAerial);
    root.style.cursor = isAerial ? "crosshair" : "default";
  };

  const bike = new BikeController(world, engine.scene, {
    onBellOrHorn: (v) => soundscape.ringBellOrHorn(v),
    onModeChange: (m) => syncModeUI(m),
    onVehicleChange: (v) => {
      vehLabel.textContent = VEHICLE_LABELS[v];
    },
  });

  // Ensure initial chunks stream immediately around CP origin
  streamer.update(new THREE.Vector3(0, 0, 0));

  const creditsModal = initCreditsModal();

  const applyTime = (mode: TimeOfDay) => {
    engine.setTimeOfDay(mode);
    const meta = TIME_META[mode];
    timeIcon.textContent = meta.icon;
    timeLabel.textContent = meta.label;
    mats.setNightFactor(meta.night);
    bike.setNightFactor(meta.night);
    traffic.setNightFactor(meta.night);
    streetscape.setNightFactor(meta.night);
  };
  applyTime("golden");

  // Populate landmark selector drawer
  for (const lm of HERO_LANDMARKS) {
    const btn = document.createElement("button");
    btn.className = "landmark-item";
    btn.innerHTML = `
      <div class="lm-row">
        <span class="lm-en">${lm.name}</span>
        <span class="lm-hi">${lm.hindi}</span>
      </div>
      <div class="lm-sub">${lm.subtitle}</div>
    `;
    btn.addEventListener("click", () => {
      soundscape.unlock();
      const [lx, lz] = latLonToENU(lm.lon, lm.lat);
      const sx = lx + lm.dropOffset[0];
      const sz = lz + lm.dropOffset[1];
      streamer.update(new THREE.Vector3(sx, 0, sz));
      bike.setAerialFocus(lx, lz, 340, 195);
      bike.dropAt(sx, sz, engine.camera.position, lm.heading);
      drawer.classList.add("hidden");
    });
    landmarkList.appendChild(btn);
  }

  // Click anywhere during aerial flyover to swoop right down onto that street
  const raycaster = new THREE.Raycaster();
  engine.renderer.domElement.addEventListener("pointerdown", (e: PointerEvent) => {
    soundscape.unlock();
    if (bike.mode !== "AERIAL") return;
    if (e.button !== 0) return;
    const ndc = new THREE.Vector2(
      (e.clientX / window.innerWidth) * 2 - 1,
      -(e.clientY / window.innerHeight) * 2 + 1
    );
    raycaster.setFromCamera(ndc, engine.camera);
    const hits = raycaster.intersectObject(ground);
    if (hits.length) {
      const p = hits[0].point;
      bike.dropAt(p.x, p.z, engine.camera.position);
    }
  });

  // UI Button Bindings
  btnTime.addEventListener("click", () => {
    const idx = TIME_ORDER.indexOf(engine.getTimeOfDay());
    applyTime(TIME_ORDER[(idx + 1) % TIME_ORDER.length]);
  });
  btnVehicle.addEventListener("click", () => {
    soundscape.unlock();
    bike.cycleVehicle();
  });
  btnCam.addEventListener("click", () => {
    bike.toggleCameraView();
    camLabel.textContent = bike.isFirstPerson() ? "Handlebar" : "Chase";
  });
  btnAudio.addEventListener("click", () => {
    soundscape.unlock();
    const next = !soundscape.isMuted();
    soundscape.setMuted(next);
    audioIcon.textContent = next ? "🔇" : "🔊";
  });
  btnAerial.addEventListener("click", () => bike.returnToAerial());
  btnDestinations.addEventListener("click", () =>
    drawer.classList.toggle("hidden")
  );
  btnCloseDrawer.addEventListener("click", () => drawer.classList.add("hidden"));
  btnStartCp.addEventListener("click", () => {
    soundscape.unlock();
    bike.dropAt(0, 128, engine.camera.position, -Math.PI / 2);
  });
  btnStartIg.addEventListener("click", () => {
    soundscape.unlock();
    const [igX, igZ] = latLonToENU(77.2295, 28.6129);
    streamer.update(new THREE.Vector3(igX - 150, 0, igZ));
    bike.dropAt(igX - 150, igZ, engine.camera.position, -Math.PI / 2);
  });

  // Toggle perf chip with F3 & update camera label on C key
  window.addEventListener("keydown", (e) => {
    if (e.code === "F3") {
      e.preventDefault();
      perfEl.classList.toggle("hidden");
    } else if (e.code === "KeyC") {
      camLabel.textContent = bike.isFirstPerson() ? "Handlebar" : "Chase";
    }
  });

  // Touch input bindings
  let tThrottle = 0, tBrake = 0, tSteer = 0;
  const syncTouch = () => bike.setTouchInput(tThrottle, tBrake, tSteer);
  const bindHold = (id: string, down: () => void, up: () => void) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      soundscape.unlock();
      down();
      syncTouch();
    });
    const end = () => {
      up();
      syncTouch();
    };
    el.addEventListener("pointerup", end);
    el.addEventListener("pointerleave", end);
    el.addEventListener("pointercancel", end);
  };
  bindHold("touch-left-btn", () => (tSteer = 1), () => (tSteer = 0));
  bindHold("touch-right-btn", () => (tSteer = -1), () => (tSteer = 0));
  bindHold("touch-go-btn", () => (tThrottle = 1), () => (tThrottle = 0));
  bindHold("touch-brake-btn", () => (tBrake = 1), () => (tBrake = 0));
  document.getElementById("touch-bell-btn")?.addEventListener("click", () => {
    soundscape.ringBellOrHorn(bike.vehicleType);
  });

  // Expose QA bridge for Playwright Bot Cyclist
  let fps = 60;
  let prev = performance.now();
  let hudAccum = 0;

  const qa = window as unknown as QABridge;
  qa.__QA_DROP__ = (x: number, z: number, heading?: number) => {
    streamer.update(new THREE.Vector3(x, 0, z));
    bike.dropAt(x, z, engine.camera.position, heading, true);
    bike.update(0.016, engine.camera);
  };
  qa.__QA_TELEPORT_LANDMARK__ = (id: string) => {
    const lm = HERO_LANDMARKS.find((l) => l.id === id);
    if (!lm) return;
    const [lx, lz] = latLonToENU(lm.lon, lm.lat);
    const tx = lx + lm.dropOffset[0];
    const tz = lz + lm.dropOffset[1];
    streamer.update(new THREE.Vector3(tx, 0, tz));
    bike.dropAt(tx, tz, engine.camera.position, lm.heading, true);
    bike.update(0.016, engine.camera);
  };
  qa.__QA_SET_TIME__ = (mode: TimeOfDay) => applyTime(mode);
  qa.__QA_SET_VEHICLE__ = (v: VehicleType) => bike.setVehicle(v);
  qa.__QA_SET_VIEW__ = (fp: boolean) => {
    if (bike.isFirstPerson() !== fp) bike.toggleCameraView();
    camLabel.textContent = bike.isFirstPerson() ? "Handlebar" : "Chase";
  };
  qa.__QA_SET_CREDITS__ = (open: boolean) => creditsModal.setOpen(open);
  qa.__QA_STATE__ = () => {
    const p = bike.visualGroup.position;
    const mem = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory;
    const near = nearestLandmarkInfo(p.x, p.z);
    return {
      x: p.x,
      y: p.y,
      z: p.z,
      heading: bike.getHeading(),
      speed: bike.getSpeed(),
      speedKmh: bike.getSpeedKmh(),
      fps: Math.round(fps),
      drawCalls: engine.sceneStats.drawCalls,
      triangles: engine.sceneStats.triangles,
      memoryMB: mem ? Math.round(mem.usedJSHeapSize / 1048576) : 0,
      backend: engine.backendLabel,
      mode: bike.mode,
      vehicle: bike.vehicleType,
      loadedChunks: streamer.getLoadedCount(),
      totalChunks: streamer.getTotalAvailableChunks(),
      nearestLandmark: near.name,
    };
  };

  // Pause animation cleanly on tab hide (prevents battery/GPU drain per v2 spec)
  let tabHidden = document.hidden;
  document.addEventListener("visibilitychange", () => {
    tabHidden = document.hidden;
    if (!tabHidden) prev = performance.now();
  });

  // Fade loader smoothly once scene & shaders initialize
  requestAnimationFrame(() => {
    setTimeout(() => loader.classList.add("done"), 350);
  });

  // Main 60 FPS Game Loop
  function animate(now: number) {
    requestAnimationFrame(animate);
    if (tabHidden) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
    prev = now;
    fps = THREE.MathUtils.lerp(fps, 1 / dt, 0.1);
    const tSec = now * 0.001;

    world.step();
    bike.update(dt, engine.camera);
    const activePos =
      bike.mode === "AERIAL" ? engine.camera.position : bike.visualGroup.position;
    ground.position.x = Math.floor(activePos.x / 200) * 200;
    ground.position.z = Math.floor(activePos.z / 200) * 200;
    streamer.update(activePos);
    traffic.update(dt, bike.visualGroup.position);
    heroLandmarks.update(tSec);
    streetscape.update(tSec);
    mats.updateWater(tSec);
    soundscape.update(dt, bike.getSpeed(), bike.vehicleType, bike.mode === "RIDING");
    engine.updateSunFollow(activePos);
    engine.render();

    hudAccum += dt;
    if (hudAccum >= 0.08) {
      hudAccum = 0;
      const bp = bike.visualGroup.position;
      if (bike.mode === "RIDING" || bike.mode === "DROPPING") {
        speedEl.textContent = String(Math.round(bike.getSpeedKmh()));
        odoEl.textContent = `${(bike.distanceMeters / 1000).toFixed(2)} km`;
        compassEl.textContent = compassLabel(bike.getHeading());
        const near = nearestLandmarkInfo(bp.x, bp.z);
        locNameEl.textContent = near.name;
        const distTxt =
          near.dist < 1000 ? `${Math.round(near.dist)} m` : `${(near.dist / 1000).toFixed(1)} km`;
        locSubEl.textContent = `${near.hindi} · ${distTxt}`;
        drawMinimap(minimapCanvas, bp.x, bp.z, bike.getHeading());
      }
      if (!perfEl.classList.contains("hidden")) {
        const mem = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory;
        perfBackendEl.textContent = engine.backendLabel;
        perfFpsEl.textContent = `${Math.round(fps)} FPS`;
        perfDcEl.textContent = `${engine.sceneStats.drawCalls} DC`;
        perfChunksEl.textContent = `${streamer.getLoadedCount()} CH`;
        perfMemEl.textContent = `${mem ? Math.round(mem.usedJSHeapSize / 1048576) : 0} MB`;
      }
    }
  }
  requestAnimationFrame(animate);
}

bootstrap();
