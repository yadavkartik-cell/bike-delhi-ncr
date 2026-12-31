import * as THREE from "three";
import { Sky } from "three/examples/jsm/objects/Sky.js";
import { CSM } from "three/examples/jsm/csm/CSM.js";
import {
  EffectComposer,
  RenderPass,
  EffectPass,
  BloomEffect,
  SMAAEffect,
  SMAAPreset,
  ToneMappingEffect,
  ToneMappingMode,
} from "postprocessing";
import { N8AOPostPass } from "n8ao";

export type TimeOfDay = "morning" | "golden" | "dusk" | "night";

export interface HighResEngine {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  composer: EffectComposer;
  csm: CSM;
  sunDir: THREE.Vector3;
  setTimeOfDay: (mode: TimeOfDay) => void;
  getTimeOfDay: () => TimeOfDay;
  dispose: () => void;
  resize: () => void;
  lampMaterials: THREE.MeshStandardMaterial[];
  sceneStats: { drawCalls: number; triangles: number };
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
  bloomIntensity: number;
  lampEmissive: number;
  windowGlow: number;
}

const PRESETS: Record<TimeOfDay, LightingPreset> = {
  morning: {
    elevation: 38,
    azimuth: 118,
    turbidity: 4.2,
    rayleigh: 1.35,
    mieCoefficient: 0.0055,
    mieDirectionalG: 0.78,
    fogColor: 0xdce6f0,
    fogDensity: 0.00042,
    hemiSky: 0xdff0ff,
    hemiGround: 0x6f685c,
    hemiIntensity: 0.85,
    sunIntensity: 3.1,
    sunColor: 0xfff7e8,
    exposure: 1.0,
    bloomIntensity: 0.22,
    lampEmissive: 0.0,
    windowGlow: 0.0,
  },
  golden: {
    elevation: 21,
    azimuth: 238,
    turbidity: 5.5,
    rayleigh: 1.65,
    mieCoefficient: 0.0085,
    mieDirectionalG: 0.83,
    fogColor: 0xe8d3bd,
    fogDensity: 0.00054,
    hemiSky: 0xffe4c4,
    hemiGround: 0x5f5446,
    hemiIntensity: 0.72,
    sunIntensity: 3.0,
    sunColor: 0xffd7a8,
    exposure: 1.02,
    bloomIntensity: 0.34,
    lampEmissive: 0.35,
    windowGlow: 0.08,
  },
  dusk: {
    elevation: 4.5,
    azimuth: 262,
    turbidity: 8.5,
    rayleigh: 2.9,
    mieCoefficient: 0.014,
    mieDirectionalG: 0.88,
    fogColor: 0xb98276,
    fogDensity: 0.00068,
    hemiSky: 0xffad85,
    hemiGround: 0x35323d,
    hemiIntensity: 0.58,
    sunIntensity: 1.75,
    sunColor: 0xff9d66,
    exposure: 1.05,
    bloomIntensity: 0.48,
    lampEmissive: 2.4,
    windowGlow: 0.55,
  },
  night: {
    elevation: -8,
    azimuth: 270,
    turbidity: 10,
    rayleigh: 0.25,
    mieCoefficient: 0.003,
    mieDirectionalG: 0.7,
    fogColor: 0x101829,
    fogDensity: 0.00072,
    hemiSky: 0x3a527a,
    hemiGround: 0x1a1c22,
    hemiIntensity: 0.42,
    sunIntensity: 0.42,
    sunColor: 0x89a8d8,
    exposure: 0.95,
    bloomIntensity: 0.65,
    lampEmissive: 4.2,
    windowGlow: 1.0,
  },
};

export function createHighResEngine(container: HTMLElement): HighResEngine {
  const renderer = new THREE.WebGLRenderer({
    antialias: false, // Handled cleanly by SMAA pass
    powerPreference: "high-performance",
    stencil: false,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping; // Applied once in post-processing
  renderer.domElement.style.display = "block";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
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

  // Atmospheric Sky (Golden Hour Delhi by default)
  const sky = new Sky();
  sky.scale.setScalar(12000);
  scene.add(sky);
  const skyUniforms = sky.material.uniforms;

  // Starfield visible at dusk/night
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
    fog: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  const sunDir = new THREE.Vector3();
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  let envRT: THREE.WebGLRenderTarget | null = null;

  const hemi = new THREE.HemisphereLight(
    PRESETS.golden.hemiSky,
    PRESETS.golden.hemiGround,
    PRESETS.golden.hemiIntensity
  );
  scene.add(hemi);

  // 3-Cascade Shadow Maps (Razor-sharp near bike, clean skyline silhouettes far)
  const csm = new CSM({
    maxFar: 460,
    cascades: 3,
    mode: "practical",
    parent: scene,
    shadowMapSize: 2048,
    lightDirection: new THREE.Vector3(-0.6, -0.45, -0.6).normalize(),
    lightIntensity: PRESETS.golden.sunIntensity,
    shadowBias: -0.00028,
    lightMargin: 60,
    camera,
  });
  csm.fade = true;

  // High-Res Post-Processing Pipeline: Render -> N8AO -> Bloom + SMAA + ACES
  const sceneStats = { drawCalls: 0, triangles: 0 };
  const composer = new EffectComposer(renderer, {
    frameBufferType: THREE.HalfFloatType,
  });
  const renderPass = new RenderPass(scene, camera);
  const origRender = renderPass.render.bind(renderPass);
  renderPass.render = (r, inputBuffer, outputBuffer, deltaTime, stencilTest) => {
    origRender(r, inputBuffer, outputBuffer, deltaTime, stencilTest);
    sceneStats.drawCalls = r.info.render.calls;
    sceneStats.triangles = r.info.render.triangles;
  };
  composer.addPass(renderPass);

  // Detect software/SwiftShader WebGL gracefully for crisp perf in headless QA
  const gl = renderer.getContext();
  const debugExt = gl.getExtension("WEBGL_debug_renderer_info");
  const gpuRenderer = debugExt
    ? String(gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL))
    : "";
  const isSoftware = /swiftshader|llvmpipe|software/i.test(gpuRenderer);

  const n8aoPass = new N8AOPostPass(
    scene,
    camera,
    window.innerWidth,
    window.innerHeight
  );
  n8aoPass.configuration.aoRadius = 2.8;
  n8aoPass.configuration.distanceFalloff = 1.2;
  n8aoPass.configuration.intensity = 1.65;
  n8aoPass.configuration.halfRes = true;
  n8aoPass.configuration.aoSamples = isSoftware ? 8 : 16;
  n8aoPass.configuration.denoiseSamples = isSoftware ? 4 : 8;
  composer.addPass(n8aoPass);

  const bloom = new BloomEffect({
    luminanceThreshold: 1.02,
    intensity: PRESETS.golden.bloomIntensity,
    mipmapBlur: true,
  });
  const smaa = new SMAAEffect({ preset: isSoftware ? SMAAPreset.MEDIUM : SMAAPreset.HIGH });
  const toneMap = new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC });
  composer.addPass(new EffectPass(camera, bloom, smaa, toneMap));

  const lampMaterials: THREE.MeshStandardMaterial[] = [];
  let currentMode: TimeOfDay = "golden";

  function applySkyAndEnv(mode: TimeOfDay) {
    currentMode = mode;
    const p = PRESETS[mode];
    const phi = THREE.MathUtils.degToRad(90 - p.elevation);
    const theta = THREE.MathUtils.degToRad(p.azimuth);
    sunDir.setFromSphericalCoords(1, phi, theta).normalize();

    skyUniforms["turbidity"].value = p.turbidity;
    skyUniforms["rayleigh"].value = p.rayleigh;
    skyUniforms["mieCoefficient"].value = p.mieCoefficient;
    skyUniforms["mieDirectionalG"].value = p.mieDirectionalG;
    skyUniforms["sunPosition"].value.copy(sunDir);

    sky.visible = mode !== "night";
    stars.material.opacity = mode === "night" ? 0.9 : mode === "dusk" ? 0.25 : 0;

    fog.color.setHex(p.fogColor);
    fog.density = p.fogDensity;
    (scene.background as THREE.Color).setHex(p.fogColor);

    hemi.color.setHex(p.hemiSky);
    hemi.groundColor.setHex(p.hemiGround);
    hemi.intensity = p.hemiIntensity;

    const lightDir =
      mode === "night"
        ? new THREE.Vector3(0.4, -0.8, 0.35).normalize()
        : sunDir.clone().negate();
    csm.lightDirection.copy(lightDir);
    for (const light of csm.lights) {
      light.intensity = p.sunIntensity;
      light.color.setHex(p.sunColor);
    }

    bloom.intensity = p.bloomIntensity;
    renderer.toneMappingExposure = p.exposure;

    for (const mat of lampMaterials) {
      mat.emissiveIntensity = p.lampEmissive;
    }

    // Bake PMREM environment from sky dome for realistic glass & chrome reflections
    const envScene = new THREE.Scene();
    if (mode === "night") {
      envScene.background = new THREE.Color(0x162440);
      const moon = new THREE.Mesh(
        new THREE.SphereGeometry(2, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0x9ab8ea })
      );
      moon.position.set(10, 14, 10);
      envScene.add(moon);
    } else {
      const envSky = new Sky();
      envSky.scale.setScalar(100);
      envSky.material.uniforms["turbidity"].value = p.turbidity;
      envSky.material.uniforms["rayleigh"].value = p.rayleigh;
      envSky.material.uniforms["mieCoefficient"].value = p.mieCoefficient;
      envSky.material.uniforms["mieDirectionalG"].value = p.mieDirectionalG;
      envSky.material.uniforms["sunPosition"].value.copy(sunDir);
      envScene.add(envSky);
    }
    const nextEnv = pmrem.fromScene(envScene, 0.02);
    if (envRT) envRT.dispose();
    envRT = nextEnv;
    scene.environment = envRT.texture;
  }

  applySkyAndEnv("golden");

  const resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    composer.setSize(w, h);
    n8aoPass.setSize(w, h);
    csm.updateFrustums();
  };
  window.addEventListener("resize", resize);

  const dispose = () => {
    window.removeEventListener("resize", resize);
    if (envRT) envRT.dispose();
    pmrem.dispose();
    csm.dispose();
    composer.dispose();
    renderer.dispose();
  };

  return {
    renderer,
    scene,
    camera,
    composer,
    csm,
    sunDir,
    setTimeOfDay: applySkyAndEnv,
    getTimeOfDay: () => currentMode,
    dispose,
    resize,
    lampMaterials,
    sceneStats,
  };
}
