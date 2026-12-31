import * as THREE from "three/webgpu";
import {
  pass,
  mrt,
  output,
  normalView,
  emissive,
  packNormalToRGB,
  renderOutput,
} from "three/tsl";
import { ao } from "three/addons/tsl/display/GTAONode.js";
import { denoise } from "three/addons/tsl/display/DenoiseNode.js";
import { bloom } from "three/addons/tsl/display/BloomNode.js";
import { smaa } from "three/addons/tsl/display/SMAANode.js";
import { SkyMesh } from "three/addons/objects/SkyMesh.js";
import { CSMShadowNode } from "three/addons/csm/CSMShadowNode.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";

export type TimeOfDay = "morning" | "golden" | "dusk" | "night";

export interface ExactGraphicsEngine {
  renderer: THREE.WebGPURenderer;
  renderPipeline: THREE.RenderPipeline;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  sunLight: THREE.DirectionalLight;
  csm: CSMShadowNode;
  sunDir: THREE.Vector3;
  backendLabel: "WebGPU" | "WebGL2";
  sceneStats: { drawCalls: number; triangles: number };
  setTimeOfDay: (mode: TimeOfDay) => void;
  getTimeOfDay: () => TimeOfDay;
  updateSunFollow: (focus: THREE.Vector3) => void;
  render: () => void;
  resize: () => void;
  dispose: () => void;
  lampMaterials: THREE.MeshStandardMaterial[];
}

interface LightingPreset {
  elevation: number;
  azimuth: number;
  turbidity: number;
  rayleigh: number;
  mieCoefficient: number;
  mieDirectionalG: number;
  fogColor: number;
  fogDensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  sunIntensity: number;
  sunColor: number;
  exposure: number;
  bloomStrength: number;
  cloudCoverage: number;
  cloudDensity: number;
  lampEmissive: number;
}

const PRESETS: Record<TimeOfDay, LightingPreset> = {
  morning: {
    elevation: 38,
    azimuth: 158,
    turbidity: 3.6,
    rayleigh: 1.5,
    mieCoefficient: 0.0045,
    mieDirectionalG: 0.78,
    fogColor: 0xd4e4f2,
    fogDensity: 0.00028,
    hemiSky: 0xdceeff,
    hemiGround: 0x6c6356,
    hemiIntensity: 0.52,
    sunIntensity: 2.45,
    sunColor: 0xfff6e8,
    exposure: 0.58,
    bloomStrength: 0.14,
    cloudCoverage: 0.36,
    cloudDensity: 0.36,
    lampEmissive: 0.0,
  },
  golden: {
    elevation: 24,
    azimuth: 232,
    turbidity: 4.4,
    rayleigh: 1.75,
    mieCoefficient: 0.006,
    mieDirectionalG: 0.8,
    fogColor: 0xdce2e8,
    fogDensity: 0.0003,
    hemiSky: 0xffe8cc,
    hemiGround: 0x665b4c,
    hemiIntensity: 0.54,
    sunIntensity: 2.4,
    sunColor: 0xffd9a8,
    exposure: 0.58,
    bloomStrength: 0.2,
    cloudCoverage: 0.32,
    cloudDensity: 0.34,
    lampEmissive: 0.25,
  },
  dusk: {
    elevation: 5.5,
    azimuth: 262,
    turbidity: 7.5,
    rayleigh: 2.8,
    mieCoefficient: 0.012,
    mieDirectionalG: 0.86,
    fogColor: 0xb6847e,
    fogDensity: 0.00048,
    hemiSky: 0xffb38f,
    hemiGround: 0x3f3a47,
    hemiIntensity: 0.62,
    sunIntensity: 1.7,
    sunColor: 0xffa46e,
    exposure: 0.78,
    bloomStrength: 0.36,
    cloudCoverage: 0.38,
    cloudDensity: 0.44,
    lampEmissive: 2.6,
  },
  night: {
    elevation: -8,
    azimuth: 270,
    turbidity: 10,
    rayleigh: 0.25,
    mieCoefficient: 0.003,
    mieDirectionalG: 0.7,
    fogColor: 0x162238,
    fogDensity: 0.00055,
    hemiSky: 0x5677ab,
    hemiGround: 0x262a34,
    hemiIntensity: 0.85,
    sunIntensity: 0.82,
    sunColor: 0x9bb8eb,
    exposure: 1.06,
    bloomStrength: 0.54,
    cloudCoverage: 0.14,
    cloudDensity: 0.22,
    lampEmissive: 4.4,
  },
};

export async function createExactWebGPUEngine(
  container: HTMLElement
): Promise<ExactGraphicsEngine> {
  const renderer = new THREE.WebGPURenderer({
    antialias: false, // Handled crisply by TSL SMAA node after renderOutput()
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = PRESETS.golden.exposure;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.style.display = "block";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";

  await renderer.init(); // Initializes WebGPU or falls back seamlessly to WebGL2
  container.appendChild(renderer.domElement);

  const backendRaw = (renderer as unknown as { backend?: { isWebGPUBackend?: boolean } }).backend;
  const backendLabel: "WebGPU" | "WebGL2" = backendRaw?.isWebGPUBackend
    ? "WebGPU"
    : "WebGL2";

  const scene = new THREE.Scene();
  scene.environmentIntensity = 0.45;
  // Warm Delhi golden-hour haze blends distant chunk boundaries naturally
  const fog = new THREE.FogExp2(PRESETS.golden.fogColor, PRESETS.golden.fogDensity);
  scene.fog = fog;
  scene.background = new THREE.Color(PRESETS.golden.fogColor);

  const camera = new THREE.PerspectiveCamera(
    58,
    window.innerWidth / window.innerHeight,
    0.25,
    4200
  );
  camera.position.set(0, 290, 440);

  // Calibrated Golden-Hour Delhi SkyMesh with soft drifting wisps
  const sky = new SkyMesh();
  sky.scale.setScalar(12000);
  sky.cloudScale.value = 0.00022;
  sky.cloudSpeed.value = 0.00004;
  sky.cloudElevation.value = 0.55;
  sky.showSunDisc.value = true;
  scene.add(sky);

  // Subtle starfield visible at dusk/night
  const starCount = 1400;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(Math.random() * 0.85 + 0.15);
    const r = 3600;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi);
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xe6efff,
    size: 2.2,
    sizeAttenuation: false,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    fog: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  stars.visible = false;
  scene.add(stars);

  const sunDir = new THREE.Vector3();
  const pmrem = new THREE.PMREMGenerator(renderer);
  let envRT: THREE.RenderTarget | null = null;
  let hdriEnvRT: THREE.RenderTarget | null = null;

  const hemi = new THREE.HemisphereLight(
    PRESETS.golden.hemiSky,
    PRESETS.golden.hemiGround,
    PRESETS.golden.hemiIntensity
  );
  scene.add(hemi);

  // 3-Cascade CSMShadowNode (2048px cascades covering near bike -> 420m skyline)
  const sunLight = new THREE.DirectionalLight(
    PRESETS.golden.sunColor,
    PRESETS.golden.sunIntensity
  );
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.bias = -0.00025;
  sunLight.shadow.normalBias = 0.04;
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 900;

  const csm = new CSMShadowNode(sunLight, {
    cascades: 3,
    maxFar: 420,
    mode: "practical",
    lightMargin: 80,
  });
  csm.fade = true;
  sunLight.shadow.shadowNode = csm;
  scene.add(sunLight);
  scene.add(sunLight.target);

  // Single-Pass MRT RenderPipeline: Color + View Normals + Emissive in 1 geometry pass
  const renderPipeline = new THREE.RenderPipeline(renderer);
  renderPipeline.outputColorTransform = false; // Applied explicitly via renderOutput() before SMAA

  const scenePass = pass(scene, camera);
  scenePass.setMRT(
    mrt({
      output,
      normal: packNormalToRGB(normalView),
      emissive,
    })
  );

  const sceneColor = scenePass.getTextureNode("output");
  const sceneDepth = scenePass.getTextureNode("depth");
  const sceneNormal = scenePass.getTextureNode("normal");
  const sceneEmissive = scenePass.getTextureNode("emissive");

  // Half-Resolution GTAO + Denoise (75% less fragment work, crisp contact shadows)
  const aoPass = ao(sceneDepth, sceneNormal, camera);
  aoPass.resolutionScale = 0.5;
  aoPass.radius.value = 2.4;
  aoPass.scale.value = 1.35;

  const denoisedAO = denoise(
    aoPass.getTextureNode(),
    sceneDepth,
    sceneNormal,
    camera
  );

  // Selective HDR Bloom on emissive lights, traffic signals & glass glints only
  const bloomPass = bloom(sceneEmissive, PRESETS.golden.bloomStrength, 0.4, 1.05);

  // Final TSL Composite -> ACES Filmic + sRGB -> SMAA
  const litHDR = sceneColor.mul(denoisedAO as unknown as THREE.Node<"float">).add(bloomPass);
  renderPipeline.outputNode = smaa(renderOutput(litHDR));

  const lampMaterials: THREE.MeshStandardMaterial[] = [];
  const sceneStats = { drawCalls: 0, triangles: 0 };
  let currentMode: TimeOfDay = "golden";

  function applySkyAndEnv(mode: TimeOfDay) {
    currentMode = mode;
    const p = PRESETS[mode];
    const phi = THREE.MathUtils.degToRad(90 - p.elevation);
    const theta = THREE.MathUtils.degToRad(p.azimuth);
    sunDir.setFromSphericalCoords(1, phi, theta).normalize();

    sky.turbidity.value = p.turbidity;
    sky.rayleigh.value = p.rayleigh;
    sky.mieCoefficient.value = p.mieCoefficient;
    sky.mieDirectionalG.value = p.mieDirectionalG;
    sky.sunPosition.value.copy(sunDir);
    sky.cloudCoverage.value = p.cloudCoverage;
    sky.cloudDensity.value = p.cloudDensity;

    sky.visible = mode !== "night";
    stars.visible = mode === "night" || mode === "dusk";
    stars.material.opacity = mode === "night" ? 0.92 : mode === "dusk" ? 0.25 : 0;

    fog.color.setHex(p.fogColor);
    fog.density = p.fogDensity;
    (scene.background as THREE.Color).setHex(p.fogColor);

    hemi.color.setHex(p.hemiSky);
    hemi.groundColor.setHex(p.hemiGround);
    hemi.intensity = p.hemiIntensity;

    sunLight.color.setHex(p.sunColor);
    sunLight.intensity = p.sunIntensity;
    if (mode === "night") {
      sunLight.position.set(180, 320, 140);
    } else {
      sunLight.position.copy(sunDir).multiplyScalar(320);
    }

    bloomPass.strength.value = p.bloomStrength;
    renderer.toneMappingExposure = p.exposure;
    scene.environmentIntensity = mode === "night" ? 0.35 : 0.48;

    for (const mat of lampMaterials) {
      mat.emissiveIntensity = p.lampEmissive;
    }

    // Use real Poly Haven CC0 kloofendal HDRI for crisp daylight glass/metal reflections when loaded
    if ((mode === "morning" || mode === "golden") && hdriEnvRT) {
      scene.environment = hdriEnvRT.texture;
      return;
    }

    // Fallback live SkyMesh PMREM environment (also used for dusk & night)
    const envScene = new THREE.Scene();
    if (mode === "night") {
      envScene.background = new THREE.Color(0x1f3254);
      const moon = new THREE.Mesh(
        new THREE.SphereGeometry(2, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xaac4f2 })
      );
      moon.position.set(10, 14, 10);
      envScene.add(moon);
    } else {
      const envSky = new SkyMesh();
      envSky.scale.setScalar(100);
      envSky.turbidity.value = p.turbidity;
      envSky.rayleigh.value = p.rayleigh;
      envSky.mieCoefficient.value = p.mieCoefficient;
      envSky.mieDirectionalG.value = p.mieDirectionalG;
      envSky.sunPosition.value.copy(sunDir);
      envSky.cloudCoverage.value = p.cloudCoverage;
      envSky.cloudDensity.value = p.cloudDensity;
      envScene.add(envSky);
    }
    const nextEnv = pmrem.fromScene(envScene, 0.02);
    if (envRT) envRT.dispose();
    envRT = nextEnv;
    scene.environment = envRT.texture;
  }

  applySkyAndEnv("golden");

  // Non-blocking load of Poly Haven CC0 sky HDRI (Greg Zaal & Jarod Guest)
  const hdrUrl = new URL("./hdri/kloofendal_48d_puresky_1k.hdr", window.location.href).href;
  new HDRLoader().load(
    hdrUrl,
    (hdrTex) => {
      hdrTex.mapping = THREE.EquirectangularReflectionMapping;
      try {
        hdriEnvRT = pmrem.fromEquirectangular(hdrTex);
        if (currentMode === "morning" || currentMode === "golden") {
          scene.environment = hdriEnvRT.texture;
        }
      } catch {
        // Keep procedural SkyMesh PMREM safely if backend rejects equirectangular conversion
      } finally {
        hdrTex.dispose();
      }
    },
    undefined,
    () => {
      // Graceful fallback to live SkyMesh PMREM
    }
  );

  const updateSunFollow = (focus: THREE.Vector3) => {
    const dir =
      currentMode === "night"
        ? new THREE.Vector3(0.45, 0.8, 0.35).normalize()
        : sunDir;
    sunLight.target.position.set(focus.x, 0, focus.z);
    sunLight.position.set(
      focus.x + dir.x * 320,
      dir.y * 320,
      focus.z + dir.z * 320
    );
  };

  const render = () => {
    renderPipeline.render();
    sceneStats.drawCalls = renderer.info.render.drawCalls;
    sceneStats.triangles = renderer.info.render.triangles;
  };

  const resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    csm.updateFrustums();
  };
  window.addEventListener("resize", resize);

  const dispose = () => {
    window.removeEventListener("resize", resize);
    if (envRT) envRT.dispose();
    if (hdriEnvRT) hdriEnvRT.dispose();
    pmrem.dispose();
    csm.dispose();
    starGeo.dispose();
    starMat.dispose();
    renderer.dispose();
  };

  return {
    renderer,
    renderPipeline,
    scene,
    camera,
    sunLight,
    csm,
    sunDir,
    backendLabel,
    sceneStats,
    setTimeOfDay: applySkyAndEnv,
    getTimeOfDay: () => currentMode,
    updateSunFollow,
    render,
    resize,
    dispose,
    lampMaterials,
  };
}
