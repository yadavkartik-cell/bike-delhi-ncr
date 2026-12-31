import * as THREE from "three";
import { latLonToENU } from "../config/delhiOrigin";
import type { DelhiMaterialLibrary } from "./DelhiArchKit";

export interface BuiltHeroLandmarks {
  group: THREE.Group;
  update: (timeSec: number) => void;
  dispose: () => void;
}

function makeIndiaFlagTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 340;
  const ctx = c.getContext("2d")!;
  // Saffron, White, India Green
  ctx.fillStyle = "#FF671F";
  ctx.fillRect(0, 0, 512, 113);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 113, 512, 114);
  ctx.fillStyle = "#046A38";
  ctx.fillRect(0, 227, 512, 113);

  // Ashoka Chakra (24 spokes)
  const cx = 256;
  const cy = 170;
  const r = 42;
  ctx.strokeStyle = "#06038D";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 2;
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    ctx.stroke();
  }
  ctx.fillStyle = "#06038D";
  ctx.beginPath();
  ctx.arc(cx, cy, 6, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function makeIndiaGateInscriptionTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 96;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#d4ad82";
  ctx.fillRect(0, 0, 512, 96);
  ctx.fillStyle = "#4d2f1c";
  ctx.font = "bold 48px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("I  N  D  I  A", 256, 48);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createWavingFlag(
  width: number,
  height: number,
  flagTex: THREE.CanvasTexture
): { mesh: THREE.Mesh; geo: THREE.PlaneGeometry; basePos: Float32Array; mat: THREE.MeshStandardMaterial } {
  const geo = new THREE.PlaneGeometry(width, height, 22, 10);
  // Anchor left edge at x=0
  geo.translate(width * 0.5, 0, 0);
  const basePos = new Float32Array(geo.attributes.position.array as Float32Array);
  const mat = new THREE.MeshStandardMaterial({
    map: flagTex,
    side: THREE.DoubleSide,
    roughness: 0.72,
    metalness: 0.0,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return { mesh, geo, basePos, mat };
}

export function buildHeroLandmarks(
  scene: THREE.Scene,
  mats: DelhiMaterialLibrary,
  csmSetup: (mat: THREE.Material) => void
): BuiltHeroLandmarks {
  const root = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];
  const flags: { geo: THREE.PlaneGeometry; basePos: Float32Array; speed: number; amp: number }[] = [];
  const flames: THREE.Mesh[] = [];

  const flagTex = makeIndiaFlagTexture();
  const igInscription = makeIndiaGateInscriptionTexture();
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd9a848, roughness: 0.28, metalness: 0.85 });
  const darkIronMat = new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.5, metalness: 0.8 });
  const terracottaMat = new THREE.MeshStandardMaterial({ color: 0xb84a39, roughness: 0.82, metalness: 0.03 });
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xff9a2e });
  const inscriptionMat = new THREE.MeshStandardMaterial({ map: igInscription, roughness: 0.8 });
  const marblePoolMat = new THREE.MeshStandardMaterial({ color: 0x1b6d85, roughness: 0.14, metalness: 0.6 });
  csmSetup(mats.sandstoneRed);
  csmSetup(mats.sandstoneBuff);
  csmSetup(mats.marbleWhite);
  csmSetup(terracottaMat);
  disposables.push(flagTex, igInscription, brassMat, darkIronMat, terracottaMat, flameMat, inscriptionMat, marblePoolMat);

  // =========================================================================
  // 1. CONNAUGHT PLACE CENTRAL PARK & 63m FLAGPOLE (0, 0)
  // =========================================================================
  {
    const cp = new THREE.Group();
    // Concentric red brick walkways & plaza center
    const outerRing = new THREE.Mesh(new THREE.RingGeometry(42, 48, 48), mats.brickHeritage);
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.y = 0.08;
    const innerPlaza = new THREE.Mesh(new THREE.CircleGeometry(22, 48), mats.sandstoneBuff);
    innerPlaza.rotation.x = -Math.PI / 2;
    innerPlaza.position.y = 0.12;
    // Four radial brick paths crossing Central Park
    for (let i = 0; i < 4; i++) {
      const path = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 114), mats.brickHeritage);
      path.rotation.x = -Math.PI / 2;
      path.rotation.z = (i * Math.PI) / 4;
      path.position.y = 0.07;
      cp.add(path);
    }
    // Fountain ring surrounding the monumental mast
    const basinOuter = new THREE.Mesh(new THREE.TorusGeometry(11, 0.75, 10, 40), mats.marbleWhite);
    basinOuter.rotation.x = Math.PI / 2;
    basinOuter.position.y = 0.45;
    const basinWater = new THREE.Mesh(new THREE.CircleGeometry(10.8, 36), mats.water);
    basinWater.rotation.x = -Math.PI / 2;
    basinWater.position.y = 0.55;
    // Stepped white plinth
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.8, 3.2, 16), mats.marbleWhite);
    plinth.position.y = 1.6;
    plinth.castShadow = true;
    // 63m Flagpole Mast
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.65, 63, 12), mats.marbleWhite);
    mast.position.y = 31.5;
    mast.castShadow = true;
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.6, 12, 12), brassMat);
    finial.position.y = 63.3;

    // Iconic 18m x 12m Indian Tricolour!
    const flag = createWavingFlag(18, 12, flagTex);
    flag.mesh.position.set(0.35, 56.2, 0);
    flags.push({ geo: flag.geo, basePos: flag.basePos, speed: 3.1, amp: 1.05 });
    disposables.push(flag.geo, flag.mat);

    cp.add(outerRing, innerPlaza, basinOuter, basinWater, plinth, mast, finial, flag.mesh);
    root.add(cp);
  }

  // =========================================================================
  // 2. INDIA GATE & NATIONAL WAR MEMORIAL CANOPY (28.6129°N, 77.2295°E)
  // =========================================================================
  {
    const [igX, igZ] = latLonToENU(77.2295, 28.6129);
    const ig = new THREE.Group();
    ig.position.set(igX, 0, igZ);
    // Align east-west along Kartavya Path so cyclist rides straight THROUGH the arch!
    ig.rotation.y = Math.PI / 2;

    // Base red sandstone plinths flanking the clear 11m rideable road opening
    const leftPier = new THREE.Mesh(new THREE.BoxGeometry(8.2, 22, 11.4), mats.sandstoneBuff);
    leftPier.position.set(-9.6, 11, 0);
    leftPier.castShadow = leftPier.receiveShadow = true;
    const rightPier = new THREE.Mesh(new THREE.BoxGeometry(8.2, 22, 11.4), mats.sandstoneBuff);
    rightPier.position.set(9.6, 11, 0);
    rightPier.castShadow = rightPier.receiveShadow = true;

    // Red Bharatpur sandstone stepped base dado
    const leftBase = new THREE.Mesh(new THREE.BoxGeometry(9.4, 3.2, 12.6), mats.sandstoneRed);
    leftBase.position.set(-9.6, 1.6, 0);
    const rightBase = new THREE.Mesh(new THREE.BoxGeometry(9.4, 3.2, 12.6), mats.sandstoneRed);
    rightBase.position.set(9.6, 1.6, 0);

    // Semicircular central arch spandrel (extruded shape with semicircular cutout!)
    const archShape = new THREE.Shape();
    archShape.moveTo(-13.7, 22);
    archShape.lineTo(-13.7, 31.5);
    archShape.lineTo(13.7, 31.5);
    archShape.lineTo(13.7, 22);
    archShape.lineTo(5.5, 22);
    archShape.absarc(0, 22, 5.5, 0, Math.PI, false);
    archShape.lineTo(-13.7, 22);

    const archGeo = new THREE.ExtrudeGeometry(archShape, {
      depth: 11.4,
      bevelEnabled: true,
      bevelThickness: 0.35,
      bevelSize: 0.25,
      bevelSegments: 2,
    });
    archGeo.translate(0, 0, -5.7);
    const archMesh = new THREE.Mesh(archGeo, mats.sandstoneBuff);
    archMesh.castShadow = archMesh.receiveShadow = true;
    disposables.push(archGeo);

    // Stepped entablature frieze + cornice + "INDIA" plaques (both sides)
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(29.8, 2.2, 13.8), mats.sandstoneRed);
    cornice.position.y = 32.5;
    cornice.castShadow = true;
    const attic = new THREE.Mesh(new THREE.BoxGeometry(26.4, 5.6, 10.6), mats.sandstoneBuff);
    attic.position.y = 36.4;
    attic.castShadow = true;
    const crown = new THREE.Mesh(new THREE.BoxGeometry(22.2, 1.8, 9.6), mats.sandstoneRed);
    crown.position.y = 40.0;
    const topBowl = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 5.2, 2.2, 20), mats.sandstoneBuff);
    topBowl.position.y = 41.8;

    const plaqueF = new THREE.Mesh(new THREE.PlaneGeometry(14, 2.6), inscriptionMat);
    plaqueF.position.set(0, 36.4, 5.38);
    const plaqueB = new THREE.Mesh(new THREE.PlaneGeometry(14, 2.6), inscriptionMat);
    plaqueB.position.set(0, 36.4, -5.38);
    plaqueB.rotation.y = Math.PI;

    // Eternal flame altar glowing beside the pier edge
    const altar = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.6, 2.0), mats.sandstoneRed);
    altar.position.set(0, 0.8, 8.8);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.5, 8), flameMat);
    flame.position.set(0, 2.3, 8.8);
    flames.push(flame);

    ig.add(leftPier, rightPier, leftBase, rightBase, archMesh, cornice, attic, crown, topBowl, plaqueF, plaqueB, altar, flame);

    // Grand Sandstone Canopy (Chhatri) 105m east of India Gate!
    const canopy = new THREE.Group();
    canopy.position.set(0, 0, 105);
    const cPlinth = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 11.2, 2.4, 8), mats.sandstoneRed);
    cPlinth.position.y = 1.2;
    canopy.add(cPlinth);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 13.5, 10), mats.sandstoneBuff);
      col.position.set(Math.cos(a) * 5.8, 9.0, Math.sin(a) * 5.8);
      col.castShadow = true;
      canopy.add(col);
    }
    const chajja = new THREE.Mesh(new THREE.CylinderGeometry(10.5, 11.8, 1.2, 8), mats.sandstoneRed);
    chajja.position.y = 16.0;
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(6.8, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
      mats.sandstoneBuff
    );
    dome.position.y = 16.5;
    dome.castShadow = true;
    const cFinial = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.8, 8), brassMat);
    cFinial.position.y = 24.4;
    canopy.add(chajja, dome, cFinial);
    ig.add(canopy);

    root.add(ig);
  }

  // =========================================================================
  // 3. RED FORT (LAHORI GATE) (28.6562°N, 77.2410°E)
  // =========================================================================
  {
    const [rfX, rfZ] = latLonToENU(77.241, 28.6562);
    const rf = new THREE.Group();
    rf.position.set(rfX, 0, rfZ);

    // Massive red sandstone curtain rampart wall facing west toward Chandni Chowk!
    const wall = new THREE.Mesh(new THREE.BoxGeometry(24, 19, 280), mats.sandstoneRed);
    wall.position.set(0, 9.5, 0);
    wall.castShadow = wall.receiveShadow = true;
    rf.add(wall);

    // Scalloped merlon battlements along the rampart edge
    const merlonGeo = new THREE.BoxGeometry(2.2, 2.4, 3.2);
    const merlons = new THREE.InstancedMesh(merlonGeo, mats.sandstoneRed, 52);
    const dm = new THREE.Object3D();
    for (let i = 0; i < 52; i++) {
      dm.position.set(-11.5, 20.1, -135 + i * 5.2);
      dm.updateMatrix();
      merlons.setMatrixAt(i, dm.matrix);
    }
    rf.add(merlons);
    disposables.push(merlonGeo);

    // Twin iconic Lahori Gate octagonal bastion towers + marble chhatris
    for (const sz of [-22, 22]) {
      const bastion = new THREE.Mesh(new THREE.CylinderGeometry(12.5, 14.2, 29, 8), mats.sandstoneRed);
      bastion.position.set(-10, 14.5, sz);
      bastion.castShadow = true;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(13.2, 13.2, 1.4, 8), mats.marbleWhite);
      band.position.set(-10, 29.2, sz);
      const chhatri = new THREE.Mesh(
        new THREE.SphereGeometry(6.8, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
        mats.marbleWhite
      );
      chhatri.position.set(-10, 32.5, sz);
      chhatri.castShadow = true;
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.45, 3.2, 8), brassMat);
      spire.position.set(-10, 40.5, sz);
      rf.add(bastion, band, chhatri, spire);
    }

    // Central Lahori Gate dark archway portal + Independence Day rampart Tricolour!
    const gateArch = new THREE.Mesh(new THREE.BoxGeometry(10, 12, 16), darkIronMat);
    gateArch.position.set(-10, 6, 0);
    const upperPavilion = new THREE.Mesh(new THREE.BoxGeometry(14, 5.5, 28), mats.sandstoneRed);
    upperPavilion.position.set(-6, 22, 0);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 22, 8), mats.marbleWhite);
    mast.position.set(-6, 35, 0);
    const flag = createWavingFlag(9.5, 6.2, flagTex);
    flag.mesh.position.set(-5.8, 42.5, 0);
    flags.push({ geo: flag.geo, basePos: flag.basePos, speed: 2.8, amp: 0.7 });
    disposables.push(flag.geo, flag.mat);

    rf.add(gateArch, upperPavilion, mast, flag.mesh);
    root.add(rf);
  }

  // =========================================================================
  // 4. QUTUB MINAR COMPLEX (28.5245°N, 77.1855°E)
  // =========================================================================
  {
    const [qmX, qmZ] = latLonToENU(77.1855, 28.5245);
    const qm = new THREE.Group();
    qm.position.set(qmX, 0, qmZ);

    // 5 tapered fluted storeys totaling 72.5m!
    const storeys = [
      { y: 14.5, h: 29, rTop: 5.5, rBot: 7.2, mat: mats.sandstoneRed },
      { y: 36.5, h: 15, rTop: 4.3, rBot: 5.3, mat: mats.sandstoneRed },
      { y: 49.5, h: 11, rTop: 3.3, rBot: 4.2, mat: mats.sandstoneBuff },
      { y: 59.5, h: 9.5, rTop: 2.4, rBot: 3.2, mat: mats.marbleWhite },
      { y: 68.5, h: 8.5, rTop: 1.5, rBot: 2.3, mat: mats.marbleWhite },
    ];
    for (const s of storeys) {
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(s.rTop, s.rBot, s.h, 24), s.mat);
      seg.position.y = s.y;
      seg.castShadow = seg.receiveShadow = true;
      qm.add(seg);
      // Carved projecting balcony ring
      const bal = new THREE.Mesh(new THREE.CylinderGeometry(s.rTop + 1.05, s.rTop + 0.25, 1.35, 24), mats.sandstoneBuff);
      bal.position.y = s.y + s.h * 0.5;
      qm.add(bal);
    }
    const ironPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 7.2, 12), darkIronMat);
    ironPillar.position.set(22, 3.6, 18);
    qm.add(ironPillar);
    root.add(qm);
  }

  // =========================================================================
  // 5. LOTUS TEMPLE (28.5535°N, 77.2588°E) — 27 White Marble Petals + 9 Pools
  // =========================================================================
  {
    const [ltX, ltZ] = latLonToENU(77.2588, 28.5535);
    const lt = new THREE.Group();
    lt.position.set(ltX, 0, ltZ);

    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(36, 40, 3.8, 9), mats.sandstoneRed);
    plinth.position.y = 1.9;
    lt.add(plinth);

    // 9 shimmering turquoise reflecting pools encircling the lotus plinth
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const pool = new THREE.Mesh(new THREE.CircleGeometry(14, 10), marblePoolMat);
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(Math.cos(a) * 48, 0.14, Math.sin(a) * 48);
      lt.add(pool);
    }

    // Build curved lotus petal geometry
    const petalShape = new THREE.Shape();
    petalShape.moveTo(0, 0);
    petalShape.quadraticCurveTo(9, 10, 6.5, 22);
    petalShape.quadraticCurveTo(0, 29, 0, 29);
    petalShape.quadraticCurveTo(-6.5, 22, -9, 10);
    petalShape.closePath();
    const petalGeo = new THREE.ExtrudeGeometry(petalShape, { depth: 0.75, bevelEnabled: true, bevelSize: 0.18, bevelThickness: 0.2, bevelSegments: 2 });
    petalGeo.translate(0, 0, -0.375);
    disposables.push(petalGeo);

    const tiers = [
      { r: 22, tilt: 0.62, scale: 0.92, offset: 0, count: 9 },
      { r: 16, tilt: 0.34, scale: 1.08, offset: Math.PI / 9, count: 9 },
      { r: 10.5, tilt: -0.14, scale: 1.18, offset: 0, count: 9 },
    ];
    for (const tier of tiers) {
      for (let i = 0; i < tier.count; i++) {
        const a = (i / tier.count) * Math.PI * 2 + tier.offset;
        const pivot = new THREE.Group();
        pivot.position.set(Math.cos(a) * tier.r, 3.6, Math.sin(a) * tier.r);
        pivot.rotation.y = -a + Math.PI / 2;
        const petal = new THREE.Mesh(petalGeo, mats.marbleWhite);
        petal.rotation.x = tier.tilt;
        petal.scale.setScalar(tier.scale);
        petal.castShadow = petal.receiveShadow = true;
        pivot.add(petal);
        lt.add(pivot);
      }
    }
    root.add(lt);
  }

  // =========================================================================
  // 6. HUMAYUN'S TOMB (28.5933°N, 77.2507°E) — Double Marble Dome + Charbagh
  // =========================================================================
  {
    const [htX, htZ] = latLonToENU(77.2507, 28.5933);
    const ht = new THREE.Group();
    ht.position.set(htX, 0, htZ);

    const terrace = new THREE.Mesh(new THREE.BoxGeometry(92, 6.8, 92), mats.sandstoneRed);
    terrace.position.y = 3.4;
    terrace.castShadow = terrace.receiveShadow = true;
    const body = new THREE.Mesh(new THREE.BoxGeometry(46, 20, 46), mats.sandstoneRed);
    body.position.y = 16.8;
    body.castShadow = true;
    // White marble trim drum & soaring bulbous double dome
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 11.8, 7.5, 24), mats.marbleWhite);
    drum.position.y = 30.5;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(12.2, 24, 18), mats.marbleWhite);
    dome.scale.set(1, 1.15, 1);
    dome.position.y = 36.8;
    dome.castShadow = true;
    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.65, 5.2, 8), brassMat);
    finial.position.y = 52.8;
    ht.add(terrace, body, drum, dome, finial);

    // 4 Corner chhatri pavilions
    for (const sx of [-16, 16]) {
      for (const sz of [-16, 16]) {
        const ch = new THREE.Mesh(new THREE.SphereGeometry(3.4, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), mats.marbleWhite);
        ch.position.set(sx, 29.8, sz);
        const col = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, 3.6, 8), mats.sandstoneRed);
        col.position.set(sx, 28.0, sz);
        ht.add(ch, col);
      }
    }
    root.add(ht);
  }

  // =========================================================================
  // 7. JANTAR MANTAR (28.6271°N, 77.2166°E) — Terracotta Observatory
  // =========================================================================
  {
    const [jmX, jmZ] = latLonToENU(77.2166, 28.6271);
    const jm = new THREE.Group();
    jm.position.set(jmX - 38, 0, jmZ);
    const triShape = new THREE.Shape();
    triShape.moveTo(0, 0);
    triShape.lineTo(36, 0);
    triShape.lineTo(36, 22);
    triShape.closePath();
    const triGeo = new THREE.ExtrudeGeometry(triShape, { depth: 4.5, bevelEnabled: false });
    const samrat = new THREE.Mesh(triGeo, terracottaMat);
    samrat.castShadow = true;
    const arcL = new THREE.Mesh(new THREE.TorusGeometry(10, 1.4, 8, 20, Math.PI), mats.marbleWhite);
    arcL.rotation.z = Math.PI;
    arcL.position.set(28, 10, 2.2);
    const rama = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 6, 12, 1, true), terracottaMat);
    rama.position.set(-14, 3, 14);
    jm.add(samrat, arcL, rama);
    disposables.push(triGeo);
    root.add(jm);
  }

  // =========================================================================
  // 8. LODHI GARDEN HERITAGE TOMB (28.5931°N, 77.2197°E)
  // =========================================================================
  {
    const [lgX, lgZ] = latLonToENU(77.2197, 28.5931);
    const tomb = new THREE.Group();
    tomb.position.set(lgX, 0, lgZ);
    const oct = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 12, 8), mats.sandstoneBuff);
    oct.position.y = 6;
    oct.castShadow = true;
    const dm = new THREE.Mesh(new THREE.SphereGeometry(11.5, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), mats.sandstoneRed);
    dm.position.y = 12;
    dm.castShadow = true;
    tomb.add(oct, dm);
    root.add(tomb);
  }

  // =========================================================================
  // 9. RASHTRAPATI BHAVAN DOME (West End of Kartavya Path)
  // =========================================================================
  {
    const [rbX, rbZ] = latLonToENU(77.1995, 28.6129);
    const domeBase = new THREE.Mesh(new THREE.CylinderGeometry(20, 22, 14, 24), mats.sandstoneBuff);
    domeBase.position.set(rbX - 20, 35, rbZ);
    const rbDome = new THREE.Mesh(new THREE.SphereGeometry(19.5, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), mats.sandstoneRed);
    rbDome.position.set(rbX - 20, 42, rbZ);
    rbDome.castShadow = true;
    root.add(domeBase, rbDome);
  }

  // =========================================================================
  // 10. DLF CYBERHUB GURUGRAM AMPHITHEATRE CANOPY
  // =========================================================================
  {
    const [chX, chZ] = latLonToENU(77.0895, 28.495);
    const chPlaza = new THREE.Mesh(new THREE.CylinderGeometry(42, 44, 0.5, 24), mats.concreteViaduct);
    chPlaza.position.set(chX, 0.25, chZ);
    chPlaza.receiveShadow = true;
    const canopy = new THREE.Mesh(new THREE.CylinderGeometry(36, 32, 2.2, 24), mats.zones[4]);
    canopy.position.set(chX, 18, chZ);
    canopy.castShadow = true;
    const ringGlow = new THREE.Mesh(new THREE.TorusGeometry(34, 0.7, 8, 36), mats.lampGlow);
    ringGlow.rotation.x = Math.PI / 2;
    ringGlow.position.set(chX, 16.8, chZ);
    const colGeo = new THREE.CylinderGeometry(1.15, 1.45, 18, 12);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const col = new THREE.Mesh(colGeo, mats.concreteViaduct);
      col.position.set(chX + Math.cos(a) * 26, 9, chZ + Math.sin(a) * 26);
      col.castShadow = true;
      root.add(col);
    }
    disposables.push(colGeo);
    root.add(chPlaza, canopy, ringGlow);
  }

  // =========================================================================
  // 11. SANSAD BHAVAN / OLD PARLIAMENT HOUSE (28.6172°N, 77.2081°E)
  // =========================================================================
  {
    const [sbX, sbZ] = latLonToENU(77.2081, 28.6172);
    const sb = new THREE.Group();
    sb.position.set(sbX, 0, sbZ);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(86, 88, 4.2, 48), mats.sandstoneRed);
    base.position.y = 2.1;
    base.receiveShadow = true;
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(72, 72, 16, 48), mats.sandstoneBuff);
    drum.position.y = 12.2;
    drum.castShadow = drum.receiveShadow = true;
    const upperRing = new THREE.Mesh(new THREE.CylinderGeometry(84, 85, 3.2, 48), mats.sandstoneBuff);
    upperRing.position.y = 21.8;
    const domeDrum = new THREE.Mesh(new THREE.CylinderGeometry(28, 30, 8.5, 32), mats.sandstoneRed);
    domeDrum.position.y = 26;
    const centralDome = new THREE.Mesh(new THREE.SphereGeometry(26, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), mats.sandstoneBuff);
    centralDome.position.y = 30.2;
    centralDome.castShadow = true;
    // Iconic perimeter ring of 144 sandstone columns (GPU-instanced = 1 draw call!)
    const pGeo = new THREE.CylinderGeometry(0.95, 1.05, 16.5, 8);
    const pMesh = new THREE.InstancedMesh(pGeo, mats.sandstoneBuff, 72);
    const dm = new THREE.Object3D();
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      dm.position.set(Math.cos(a) * 81.5, 12.4, Math.sin(a) * 81.5);
      dm.updateMatrix();
      pMesh.setMatrixAt(i, dm.matrix);
    }
    pMesh.castShadow = true;
    disposables.push(pGeo);
    sb.add(base, drum, upperRing, domeDrum, centralDome, pMesh);
    root.add(sb);
  }

  // =========================================================================
  // 12. JAMA MASJID (28.6507°N, 77.2334°E) — 3 Marble Domes & Twin Minarets
  // =========================================================================
  {
    const [jmX, jmZ] = latLonToENU(77.2334, 28.6507);
    const jm = new THREE.Group();
    jm.position.set(jmX, 0, jmZ);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(92, 5.5, 92), mats.sandstoneRed);
    plinth.position.y = 2.75;
    plinth.receiveShadow = true;
    const hall = new THREE.Mesh(new THREE.BoxGeometry(26, 17, 68), mats.sandstoneRed);
    hall.position.set(22, 14, 0);
    hall.castShadow = hall.receiveShadow = true;
    const iwan = new THREE.Mesh(new THREE.BoxGeometry(29, 23, 18), mats.sandstoneRed);
    iwan.position.set(22, 17, 0);
    const iwanTrim = new THREE.Mesh(new THREE.BoxGeometry(29.4, 21.6, 15.2), mats.marbleWhite);
    iwanTrim.position.set(22, 16.5, 0);
    const iwanArch = new THREE.Mesh(new THREE.BoxGeometry(30.2, 15.5, 9.6), darkIronMat);
    iwanArch.position.set(22, 13.4, 0);
    // Side arched bays along the prayer hall facade
    for (const az of [-26, -18, 18, 26]) {
      const sideArch = new THREE.Mesh(new THREE.BoxGeometry(27, 9.5, 5.2), darkIronMat);
      sideArch.position.set(22, 10.6, az);
      jm.add(sideArch);
    }
    // 3 bulbous white marble domes
    const domeSpecs = [
      { z: 0, r: 9.8, y: 29.5 },
      { z: -20, r: 7.2, y: 27.5 },
      { z: 20, r: 7.2, y: 27.5 },
    ];
    for (const d of domeSpecs) {
      const dm = new THREE.Mesh(new THREE.SphereGeometry(d.r, 18, 14), mats.marbleWhite);
      dm.scale.set(1, 1.15, 1);
      dm.position.set(22, d.y, d.z);
      dm.castShadow = true;
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.45, 3.6, 8), brassMat);
      fin.position.set(22, d.y + d.r * 1.15 + 1.4, d.z);
      jm.add(dm, fin);
    }
    // Twin 40m flanking red sandstone & marble striped minarets
    for (const sz of [-36, 36]) {
      const min = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.6, 38, 12), mats.sandstoneRed);
      min.position.set(24, 24.5, sz);
      min.castShadow = true;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.3, 1.6, 12), mats.marbleWhite);
      band.position.set(24, 29, sz);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(2.8, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), mats.marbleWhite);
      cap.position.set(24, 44, sz);
      jm.add(min, band, cap);
    }
    jm.add(plinth, hall, iwan, iwanTrim, iwanArch);
    root.add(jm);
  }

  // =========================================================================
  // 13. AKSHARDHAM TEMPLE (28.6127°N, 77.2773°E) — Eastern Yamuna Bank
  // =========================================================================
  {
    const [akX, akZ] = latLonToENU(77.2773, 28.6127);
    const ak = new THREE.Group();
    ak.position.set(akX, 0, akZ);
    const lawn = new THREE.Mesh(new THREE.BoxGeometry(165, 0.25, 165), mats.park);
    lawn.position.y = 0.04;
    const pool = new THREE.Mesh(new THREE.BoxGeometry(122, 0.35, 122), mats.water);
    pool.position.y = 0.16;
    const base = new THREE.Mesh(new THREE.BoxGeometry(82, 5.2, 74), mats.sandstoneBuff);
    base.position.y = 2.6;
    base.receiveShadow = true;
    const body = new THREE.Mesh(new THREE.BoxGeometry(56, 16, 48), mats.sandstoneBuff);
    body.position.y = 13.2;
    body.castShadow = true;
    const portal = new THREE.Mesh(new THREE.BoxGeometry(57.2, 11.5, 12), darkIronMat);
    portal.position.y = 11.2;
    const centralShikhara = new THREE.Mesh(new THREE.ConeGeometry(16, 28, 12), mats.sandstoneRed);
    centralShikhara.position.y = 35;
    centralShikhara.castShadow = true;
    const finial = new THREE.Mesh(new THREE.SphereGeometry(1.4, 10, 10), brassMat);
    finial.position.y = 50;
    for (const [sx, sz] of [[-20, -16], [20, -16], [-20, 16], [20, 16], [0, -18], [0, 18]]) {
      const sub = new THREE.Mesh(new THREE.SphereGeometry(6.2, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), mats.sandstoneBuff);
      sub.position.set(sx, 21.5, sz);
      sub.castShadow = true;
      const pil = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 15.5, 8), mats.sandstoneBuff);
      pil.position.set(sx * 1.4, 12.8, sz * 1.4);
      ak.add(sub, pil);
    }
    ak.add(lawn, pool, base, body, portal, centralShikhara, finial);
    root.add(ak);
  }

  // =========================================================================
  // 14. YAMUNA RIVER CORRIDOR (Sparkling N-S Eastern Riverbank + Bridge)
  // =========================================================================
  {
    const yamuna = new THREE.Mesh(new THREE.PlaneGeometry(620, 12000), mats.water);
    yamuna.rotation.x = -Math.PI / 2;
    yamuna.position.set(4850, 0.08, 0);
    yamuna.renderOrder = 1;
    const bankGeo = new THREE.PlaneGeometry(90, 12000);
    bankGeo.rotateX(-Math.PI / 2);
    const bankW = new THREE.Mesh(bankGeo, mats.park);
    bankW.position.set(4500, 0.05, 0);
    const bankE = new THREE.Mesh(bankGeo, mats.park);
    bankE.position.set(5200, 0.05, 0);
    // Clean arched bridge connecting Central Delhi to Akshardham
    const brDeck = new THREE.Mesh(new THREE.BoxGeometry(740, 1.4, 18), mats.bridgeDeck);
    brDeck.position.set(4850, 4.5, 2070);
    brDeck.castShadow = brDeck.receiveShadow = true;
    disposables.push(bankGeo);
    root.add(yamuna, bankW, bankE, brDeck);
  }

  // Architectural warm uplighting for iconic night monument silhouettes
  const [igX2, igZ2] = latLonToENU(77.2295, 28.6129);
  const igLight = new THREE.PointLight(0xffcb7d, 180, 140, 1.4);
  igLight.position.set(igX2, 16, igZ2);
  const [ltX2, ltZ2] = latLonToENU(77.2588, 28.5535);
  const ltLight = new THREE.PointLight(0xffe7c2, 220, 150, 1.4);
  ltLight.position.set(ltX2, 22, ltZ2 + 12);
  const [rfX2, rfZ2] = latLonToENU(77.241, 28.6562);
  const rfLight = new THREE.PointLight(0xffb56b, 200, 150, 1.4);
  rfLight.position.set(rfX2 - 35, 22, rfZ2);
  const cpLight = new THREE.PointLight(0xffecd0, 160, 140, 1.4);
  cpLight.position.set(0, 48, 0);
  const [jmX2, jmZ2] = latLonToENU(77.2334, 28.6507);
  const jmLight = new THREE.PointLight(0xffd28c, 190, 140, 1.4);
  jmLight.position.set(jmX2, 26, jmZ2);
  root.add(igLight, ltLight, rfLight, cpLight, jmLight);

  scene.add(root);

  return {
    group: root,
    update(timeSec: number) {
      // Natural cloth wave animation for the Indian Tricolour flags
      for (const fl of flags) {
        const pos = fl.geo.attributes.position as THREE.BufferAttribute;
        const arr = pos.array as Float32Array;
        const base = fl.basePos;
        for (let i = 0; i < pos.count; i++) {
          const bx = base[i * 3];
          const by = base[i * 3 + 1];
          const edgeRatio = bx / 18;
          const wave =
            Math.sin(bx * 0.45 - timeSec * fl.speed) * fl.amp * edgeRatio +
            Math.sin(by * 0.6 - timeSec * (fl.speed * 0.7)) * 0.25 * edgeRatio;
          arr[i * 3 + 2] = wave;
        }
        pos.needsUpdate = true;
      }

      // Subtle eternal flame flicker at India Gate
      for (let i = 0; i < flames.length; i++) {
        const s = 0.88 + Math.sin(timeSec * 14 + i) * 0.14 + Math.cos(timeSec * 23) * 0.08;
        flames[i].scale.set(0.95, s, 0.95);
      }
    },
    dispose() {
      scene.remove(root);
      for (const d of disposables) d.dispose();
    },
  };
}
