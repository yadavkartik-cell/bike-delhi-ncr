import * as THREE from "three";
import { latLonToENU } from "../config/delhiOrigin";

interface VehicleAgent {
  spline: THREE.CatmullRomCurve3;
  t: number;
  speed: number;
  laneOffset: number;
}

export class DelhiTrafficSystem {
  private autoLower: THREE.InstancedMesh;
  private autoRoof: THREE.InstancedMesh;
  private autoGlass: THREE.InstancedMesh;
  private autoWheels: THREE.InstancedMesh;
  private autoHeadlights: THREE.InstancedMesh;
  private autoTaillights: THREE.InstancedMesh;

  private buses: THREE.InstancedMesh;
  private busWheels: THREE.InstancedMesh;
  private busLights: THREE.InstancedMesh;

  private cars: THREE.InstancedMesh;
  private carGlass: THREE.InstancedMesh;
  private carWheels: THREE.InstancedMesh;
  private carHeadlights: THREE.InstancedMesh;
  private carTaillights: THREE.InstancedMesh;

  private metroCoaches: THREE.InstancedMesh;
  private metroStripes: THREE.InstancedMesh;
  private metroGlass: THREE.InstancedMesh;

  private headlightMat: THREE.MeshStandardMaterial;
  private taillightMat: THREE.MeshStandardMaterial;

  private autoAgents: VehicleAgent[] = [];
  private busAgents: VehicleAgent[] = [];
  private carAgents: VehicleAgent[] = [];
  private metroTrains: { spline: THREE.CatmullRomCurve3; t: number; speed: number; color: number }[] = [];

  private dummy = new THREE.Object3D();
  private child = new THREE.Object3D();
  private matTmp = new THREE.Matrix4();
  private pt = new THREE.Vector3();
  private tan = new THREE.Vector3();
  private side = new THREE.Vector3();
  private disposables: { dispose: () => void }[] = [];

  constructor(scene: THREE.Scene, csmSetup: (mat: THREE.Material) => void) {
    const [igX, igZ] = latLonToENU(77.2295, 28.6129);
    const [kmX, kmZ] = latLonToENU(77.2273, 28.6001);
    const [rfX, rfZ] = latLonToENU(77.241, 28.6562);
    const [chX, chZ] = latLonToENU(77.0895, 28.495);

    const makeCircleSpline = (r: number, cx = 0, cz = 0, segs = 36) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        pts.push(new THREE.Vector3(cx + Math.cos(a) * r, 0, cz + Math.sin(a) * r));
      }
      return new THREE.CatmullRomCurve3(pts, true);
    };

    const hexPts: THREE.Vector3[] = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      hexPts.push(new THREE.Vector3(igX + Math.cos(a) * 165, 0, igZ + Math.sin(a) * 165));
    }

    const roadSplines: THREE.CatmullRomCurve3[] = [
      makeCircleSpline(128, 0, 0, 48),       // CP Inner Circle
      makeCircleSpline(194, 0, 0, 48),       // CP Middle Circle
      makeCircleSpline(264, 0, 0, 56),       // CP Outer Circle
      new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 270), new THREE.Vector3(0, 0, igZ), new THREE.Vector3(0, 0, kmZ)]), // Janpath
      new THREE.CatmullRomCurve3([new THREE.Vector3(-1400, 0, igZ), new THREE.Vector3(0, 0, igZ), new THREE.Vector3(igX - 180, 0, igZ)]), // Kartavya Path
      new THREE.CatmullRomCurve3(hexPts, true), // India Gate C-Hexagon
      new THREE.CatmullRomCurve3([new THREE.Vector3(280, 0, 0), new THREE.Vector3(1650, 0, -90)]), // Barakhamba Rd
      new THREE.CatmullRomCurve3([new THREE.Vector3(rfX - 920, 0, rfZ), new THREE.Vector3(rfX - 130, 0, rfZ)]), // Chandni Chowk
      new THREE.CatmullRomCurve3([new THREE.Vector3(chX - 380, 0, chZ), new THREE.Vector3(chX + 380, 0, chZ)]), // CyberHub Blvd
      makeCircleSpline(95, kmX, kmZ, 24), // Khan Market Loop
    ];

    const metroSplines: { spline: THREE.CatmullRomCurve3; y: number; color: number }[] = [
      {
        spline: new THREE.CatmullRomCurve3([
          new THREE.Vector3(310, 0, -28),
          new THREE.Vector3(620, 0, -30),
          new THREE.Vector3(980, 0, -38),
          new THREE.Vector3(1380, 0, -68),
          new THREE.Vector3(1850, 0, -120),
        ]),
        y: 13.4,
        color: 0x1e60a8, // Blue Line
      },
      {
        spline: new THREE.CatmullRomCurve3([
          new THREE.Vector3(180, 0, -330),
          new THREE.Vector3(540, 0, -680),
          new THREE.Vector3(1050, 0, -1180),
          new THREE.Vector3(1560, 0, -1720),
          new THREE.Vector3(2050, 0, -2380),
        ]),
        y: 13.4,
        color: 0xe0aa22, // Yellow Line
      },
      {
        spline: new THREE.CatmullRomCurve3([
          new THREE.Vector3(chX - 320, 0, chZ - 90),
          new THREE.Vector3(chX + 320, 0, chZ - 90),
          new THREE.Vector3(chX + 320, 0, chZ + 90),
          new THREE.Vector3(chX - 320, 0, chZ + 90),
        ], true),
        y: 12.4,
        color: 0x2282a4, // Rapid Metro
      },
    ];

    // Shared detailed wheel, glass & emissive lamp materials (ultra-low draw calls!)
    const wheelTireGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 12);
    wheelTireGeo.rotateZ(Math.PI / 2);
    const autoWheelGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.16, 10);
    autoWheelGeo.rotateZ(Math.PI / 2);
    const busWheelGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.32, 12);
    busWheelGeo.rotateZ(Math.PI / 2);

    const tireMat = new THREE.MeshStandardMaterial({ color: 0x1b1d20, roughness: 0.88, metalness: 0.12 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x14202b, roughness: 0.08, metalness: 0.88 });
    this.headlightMat = new THREE.MeshStandardMaterial({
      color: 0xfff8e6,
      emissive: new THREE.Color(0xffe7aa),
      emissiveIntensity: 0.45,
      roughness: 0.15,
    });
    this.taillightMat = new THREE.MeshStandardMaterial({
      color: 0xc82424,
      emissive: new THREE.Color(0xff2c22),
      emissiveIntensity: 0.55,
      roughness: 0.25,
    });
    csmSetup(tireMat);
    csmSetup(glassMat);
    this.disposables.push(wheelTireGeo, autoWheelGeo, busWheelGeo, tireMat, glassMat, this.headlightMat, this.taillightMat);

    const headlightGeo = new THREE.BoxGeometry(0.28, 0.16, 0.08);
    const autoHeadGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.1, 10);
    autoHeadGeo.rotateX(Math.PI / 2);
    const taillightGeo = new THREE.BoxGeometry(0.32, 0.12, 0.08);
    this.disposables.push(headlightGeo, autoHeadGeo, taillightGeo);

    // 1. 180 Detailed Green-and-Yellow Delhi Auto-Rickshaws (chassis + canopy + dark windshield + 3 wheels + lamps!)
    const autoCount = 180;
    const lowerShape = new THREE.Shape();
    lowerShape.moveTo(-1.26, 0.0);
    lowerShape.lineTo(1.22, 0.0);
    lowerShape.lineTo(1.28, 0.5);
    lowerShape.lineTo(0.84, 0.78);
    lowerShape.lineTo(0.35, 0.78);
    lowerShape.lineTo(0.18, 0.45); // Side entry cutout!
    lowerShape.lineTo(-0.42, 0.45);
    lowerShape.lineTo(-0.56, 0.78);
    lowerShape.lineTo(-1.18, 0.78);
    lowerShape.lineTo(-1.26, 0.54);
    lowerShape.closePath();
    const autoLowerGeo = new THREE.ExtrudeGeometry(lowerShape, { depth: 1.28, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 1 });
    autoLowerGeo.translate(0, 0, -0.64);
    autoLowerGeo.rotateY(-Math.PI / 2);

    const roofShape = new THREE.Shape();
    roofShape.moveTo(-1.14, 0.0);
    roofShape.lineTo(0.82, 0.0);
    roofShape.lineTo(0.66, 0.56);
    roofShape.quadraticCurveTo(-0.18, 0.78, -1.06, 0.54);
    roofShape.closePath();
    const autoRoofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: 1.24, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 1 });
    autoRoofGeo.translate(0, 0, -0.62);
    autoRoofGeo.rotateY(-Math.PI / 2);

    const autoGlassGeo = new THREE.BoxGeometry(1.16, 0.42, 0.08);
    const autoGreenMat = new THREE.MeshStandardMaterial({ color: 0x117a34, roughness: 0.34, metalness: 0.25 });
    const autoYellowMat = new THREE.MeshStandardMaterial({ color: 0xf2bf24, roughness: 0.68, metalness: 0.08 });
    csmSetup(autoGreenMat);
    csmSetup(autoYellowMat);

    this.autoLower = new THREE.InstancedMesh(autoLowerGeo, autoGreenMat, autoCount);
    this.autoRoof = new THREE.InstancedMesh(autoRoofGeo, autoYellowMat, autoCount);
    this.autoGlass = new THREE.InstancedMesh(autoGlassGeo, glassMat, autoCount);
    this.autoWheels = new THREE.InstancedMesh(autoWheelGeo, tireMat, autoCount * 3);
    this.autoHeadlights = new THREE.InstancedMesh(autoHeadGeo, this.headlightMat, autoCount);
    this.autoTaillights = new THREE.InstancedMesh(taillightGeo, this.taillightMat, autoCount * 2);
    this.autoLower.castShadow = true;
    this.autoRoof.castShadow = true;
    scene.add(this.autoLower, this.autoRoof, this.autoGlass, this.autoWheels, this.autoHeadlights, this.autoTaillights);
    this.disposables.push(autoLowerGeo, autoRoofGeo, autoGlassGeo, autoGreenMat, autoYellowMat);

    for (let i = 0; i < autoCount; i++) {
      const spIdx = i % roadSplines.length;
      const sp = roadSplines[spIdx];
      const rank = Math.floor(i / roadSplines.length);
      const countInSp = Math.ceil(autoCount / roadSplines.length);
      this.autoAgents.push({
        spline: sp,
        t: (rank / countInSp + (spIdx * 0.07)) % 1,
        speed: (7.5 + (i % 5) * 0.85) / Math.max(sp.getLength(), 80),
        laneOffset: (rank % 2 === 0 ? 1 : -1) * 2.35, // Dedicated inner kerb lane for autos
      });
    }

    // 2. 28 Red, Orange & Blue Low-Floor DTC Buses with tinted glass, wheels & lights
    const busCount = 28;
    const busGeo = new THREE.BoxGeometry(2.55, 2.75, 11.4);
    const busWinCanvas = document.createElement("canvas");
    busWinCanvas.width = 512;
    busWinCanvas.height = 192;
    const bCtx = busWinCanvas.getContext("2d")!;
    bCtx.fillStyle = "#f4f4f2";
    bCtx.fillRect(0, 0, 512, 192);
    // Dark panoramic tinted side glass band
    bCtx.fillStyle = "#16242f";
    bCtx.fillRect(14, 30, 484, 72);
    bCtx.fillStyle = "#2b4254";
    for (let x = 22; x < 484; x += 64) bCtx.fillRect(x, 36, 52, 60);
    // Lower white stripe & wheel arches
    bCtx.fillStyle = "#eae6de";
    bCtx.fillRect(0, 118, 512, 10);
    bCtx.fillStyle = "#222528";
    bCtx.fillRect(0, 168, 512, 24);
    // Crisp DTC label
    bCtx.fillStyle = "rgba(255,255,255,0.9)";
    bCtx.font = "bold 22px Inter, sans-serif";
    bCtx.textAlign = "center";
    bCtx.fillText("DELHI TRANSPORT · DTC", 256, 152);
    const busWinTex = new THREE.CanvasTexture(busWinCanvas);
    busWinTex.colorSpace = THREE.SRGBColorSpace;
    const busMat = new THREE.MeshStandardMaterial({ map: busWinTex, color: 0xffffff, roughness: 0.32, metalness: 0.28 });
    csmSetup(busMat);
    this.buses = new THREE.InstancedMesh(busGeo, busMat, busCount);
    this.busWheels = new THREE.InstancedMesh(busWheelGeo, tireMat, busCount * 4);
    this.busLights = new THREE.InstancedMesh(headlightGeo, this.headlightMat, busCount * 2);
    this.buses.castShadow = true;
    const dtcColors = [new THREE.Color(0xc82b24), new THREE.Color(0xe66e1c), new THREE.Color(0x286fa8)];
    for (let i = 0; i < busCount; i++) {
      const spIdx = i % roadSplines.length;
      const sp = roadSplines[spIdx];
      const rank = Math.floor(i / roadSplines.length);
      this.buses.setColorAt(i, dtcColors[i % dtcColors.length]);
      this.busAgents.push({
        spline: sp,
        t: (0.12 + rank * 0.34 + spIdx * 0.05) % 1,
        speed: (8.5 + (i % 3) * 1.1) / Math.max(sp.getLength(), 120),
        laneOffset: (rank % 2 === 0 ? 1 : -1) * 6.4, // Dedicated outer bus lane
      });
    }
    if (this.buses.instanceColor) this.buses.instanceColor.needsUpdate = true;
    scene.add(this.buses, this.busWheels, this.busLights);
    this.disposables.push(busGeo, busWinTex, busMat);

    // 3. 64 Modern Delhi Cars (sleek sedan + dark greenhouse + 4 tires + headlights/taillights!)
    const carCount = 64;
    const carShape = new THREE.Shape();
    carShape.moveTo(-2.05, 0.0);
    carShape.lineTo(2.0, 0.0);
    carShape.lineTo(1.98, 0.54);
    carShape.lineTo(1.05, 0.66);
    carShape.lineTo(0.42, 1.22);
    carShape.lineTo(-1.05, 1.2);
    carShape.lineTo(-1.55, 0.64);
    carShape.lineTo(-2.05, 0.5);
    carShape.closePath();
    const carGeo = new THREE.ExtrudeGeometry(carShape, { depth: 1.72, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 1 });
    carGeo.translate(0, 0, -0.86);
    carGeo.rotateY(-Math.PI / 2);
    const carGlassGeo = new THREE.BoxGeometry(1.78, 0.44, 1.72);
    const carMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.18, metalness: 0.68 });
    csmSetup(carMat);
    this.cars = new THREE.InstancedMesh(carGeo, carMat, carCount);
    this.carGlass = new THREE.InstancedMesh(carGlassGeo, glassMat, carCount);
    this.carWheels = new THREE.InstancedMesh(wheelTireGeo, tireMat, carCount * 4);
    this.carHeadlights = new THREE.InstancedMesh(headlightGeo, this.headlightMat, carCount * 2);
    this.carTaillights = new THREE.InstancedMesh(taillightGeo, this.taillightMat, carCount * 2);
    this.cars.castShadow = true;
    const carPalette = [0xf2f2ef, 0xb8bec6, 0x263242, 0x7c8a96, 0x8f2d28, 0xd8c8a8, 0x3b4d5c].map((c) => new THREE.Color(c));
    for (let i = 0; i < carCount; i++) {
      const spIdx = i % roadSplines.length;
      const sp = roadSplines[spIdx];
      const rank = Math.floor(i / roadSplines.length);
      const countInSp = Math.ceil(carCount / roadSplines.length);
      this.cars.setColorAt(i, carPalette[i % carPalette.length]);
      this.carAgents.push({
        spline: sp,
        t: (0.04 + rank / countInSp + spIdx * 0.11) % 1,
        speed: (11.0 + (i % 4) * 1.4) / Math.max(sp.getLength(), 100),
        laneOffset: (rank % 2 === 0 ? 1 : -1) * 4.55, // Dedicated middle car lane (no auto/bus overlap!)
      });
    }
    if (this.cars.instanceColor) this.cars.instanceColor.needsUpdate = true;
    scene.add(this.cars, this.carGlass, this.carWheels, this.carHeadlights, this.carTaillights);
    this.disposables.push(carGeo, carGlassGeo, carMat);

    // 4. Elevated 6-Coach Silver DMRC Delhi Metro Trains with window strips
    const trainCount = 6;
    const coachesPerTrain = 6;
    const totalCoaches = trainCount * coachesPerTrain;
    const coachGeo = new THREE.BoxGeometry(3.15, 3.65, 19.2);
    const stripeGeo = new THREE.BoxGeometry(3.22, 0.5, 19.1);
    const mGlassGeo = new THREE.BoxGeometry(3.2, 1.05, 17.8);
    const coachMat = new THREE.MeshStandardMaterial({ color: 0xdce2e8, roughness: 0.2, metalness: 0.8 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, metalness: 0.25 });
    csmSetup(coachMat);
    this.metroCoaches = new THREE.InstancedMesh(coachGeo, coachMat, totalCoaches);
    this.metroStripes = new THREE.InstancedMesh(stripeGeo, stripeMat, totalCoaches);
    this.metroGlass = new THREE.InstancedMesh(mGlassGeo, glassMat, totalCoaches);
    this.metroCoaches.castShadow = true;

    let cIdx = 0;
    for (let i = 0; i < trainCount; i++) {
      const ms = metroSplines[i % metroSplines.length];
      this.metroTrains.push({
        spline: ms.spline,
        t: (i * 0.31) % 1,
        speed: 20 / Math.max(ms.spline.getLength(), 200),
        color: ms.color,
      });
      const col = new THREE.Color(ms.color);
      for (let k = 0; k < coachesPerTrain; k++) {
        this.metroStripes.setColorAt(cIdx++, col);
      }
    }
    if (this.metroStripes.instanceColor) this.metroStripes.instanceColor.needsUpdate = true;
    scene.add(this.metroCoaches, this.metroStripes, this.metroGlass);
    this.disposables.push(coachGeo, stripeGeo, mGlassGeo, coachMat, stripeMat);
  }

  public setNightFactor(factor: number) {
    this.headlightMat.emissiveIntensity = 0.45 + factor * 4.8;
    this.taillightMat.emissiveIntensity = 0.55 + factor * 3.8;
  }

  private setChildAt(mesh: THREE.InstancedMesh, index: number, parent: THREE.Object3D, lx: number, ly: number, lz: number, rx = 0) {
    this.child.position.set(lx, ly, lz);
    this.child.rotation.set(rx, 0, 0);
    this.child.scale.set(1, 1, 1);
    this.child.updateMatrix();
    this.matTmp.multiplyMatrices(parent.matrix, this.child.matrix);
    mesh.setMatrixAt(index, this.matTmp);
  }

  public update(dt: number, playerPos: THREE.Vector3) {
    // Autos (front is +Z after rotateY(-Math.PI/2) & lookAt)
    for (let i = 0; i < this.autoAgents.length; i++) {
      const a = this.autoAgents[i];
      a.spline.getPointAt(a.t, this.pt);
      const yieldFactor = this.pt.distanceToSquared(playerPos) < 42 ? 0.05 : 1.0;
      a.t = (a.t + a.speed * dt * yieldFactor) % 1;
      a.spline.getPointAt(a.t, this.pt);
      a.spline.getTangentAt(a.t, this.tan);
      this.side.set(-this.tan.z, 0, this.tan.x).normalize();

      const px = this.pt.x + this.side.x * a.laneOffset;
      const pz = this.pt.z + this.side.z * a.laneOffset;
      this.dummy.position.set(px, 0.22, pz);
      this.dummy.lookAt(px + this.tan.x, 0.22, pz + this.tan.z);
      this.dummy.updateMatrix();
      this.autoLower.setMatrixAt(i, this.dummy.matrix);

      this.setChildAt(this.autoRoof, i, this.dummy, 0, 0.76, 0);
      this.setChildAt(this.autoGlass, i, this.dummy, 0, 0.99, 0.93, -0.24);
      this.setChildAt(this.autoHeadlights, i, this.dummy, 0, 0.36, 1.29);
      this.setChildAt(this.autoTaillights, i * 2, this.dummy, -0.44, 0.42, -1.28);
      this.setChildAt(this.autoTaillights, i * 2 + 1, this.dummy, 0.44, 0.42, -1.28);
      this.setChildAt(this.autoWheels, i * 3, this.dummy, 0, 0.0, 0.95);
      this.setChildAt(this.autoWheels, i * 3 + 1, this.dummy, -0.62, 0.0, -0.82);
      this.setChildAt(this.autoWheels, i * 3 + 2, this.dummy, 0.62, 0.0, -0.82);
    }
    this.autoLower.instanceMatrix.needsUpdate = true;
    this.autoRoof.instanceMatrix.needsUpdate = true;
    this.autoGlass.instanceMatrix.needsUpdate = true;
    this.autoWheels.instanceMatrix.needsUpdate = true;
    this.autoHeadlights.instanceMatrix.needsUpdate = true;
    this.autoTaillights.instanceMatrix.needsUpdate = true;

    // DTC Buses
    for (let i = 0; i < this.busAgents.length; i++) {
      const b = this.busAgents[i];
      b.spline.getPointAt(b.t, this.pt);
      const yieldFactor = this.pt.distanceToSquared(playerPos) < 81 ? 0.08 : 1.0;
      b.t = (b.t + b.speed * dt * yieldFactor) % 1;
      b.spline.getPointAt(b.t, this.pt);
      b.spline.getTangentAt(b.t, this.tan);
      this.side.set(-this.tan.z, 0, this.tan.x).normalize();
      const px = this.pt.x + this.side.x * b.laneOffset;
      const pz = this.pt.z + this.side.z * b.laneOffset;
      this.dummy.position.set(px, 1.8, pz);
      this.dummy.lookAt(px + this.tan.x, 1.8, pz + this.tan.z);
      this.dummy.updateMatrix();
      this.buses.setMatrixAt(i, this.dummy.matrix);
      this.setChildAt(this.busWheels, i * 4, this.dummy, -1.24, -1.3, 3.6);
      this.setChildAt(this.busWheels, i * 4 + 1, this.dummy, 1.24, -1.3, 3.6);
      this.setChildAt(this.busWheels, i * 4 + 2, this.dummy, -1.24, -1.3, -3.5);
      this.setChildAt(this.busWheels, i * 4 + 3, this.dummy, 1.24, -1.3, -3.5);
      this.setChildAt(this.busLights, i * 2, this.dummy, -0.85, -0.75, 5.72);
      this.setChildAt(this.busLights, i * 2 + 1, this.dummy, 0.85, -0.75, 5.72);
    }
    this.buses.instanceMatrix.needsUpdate = true;
    this.busWheels.instanceMatrix.needsUpdate = true;
    this.busLights.instanceMatrix.needsUpdate = true;

    // Cars
    for (let i = 0; i < this.carAgents.length; i++) {
      const c = this.carAgents[i];
      c.spline.getPointAt(c.t, this.pt);
      const yieldFactor = this.pt.distanceToSquared(playerPos) < 55 ? 0.1 : 1.0;
      c.t = (c.t + c.speed * dt * yieldFactor) % 1;
      c.spline.getPointAt(c.t, this.pt);
      c.spline.getTangentAt(c.t, this.tan);
      this.side.set(-this.tan.z, 0, this.tan.x).normalize();
      const px = this.pt.x + this.side.x * c.laneOffset;
      const pz = this.pt.z + this.side.z * c.laneOffset;
      this.dummy.position.set(px, 0.28, pz);
      this.dummy.lookAt(px + this.tan.x, 0.28, pz + this.tan.z);
      this.dummy.updateMatrix();
      this.cars.setMatrixAt(i, this.dummy.matrix);
      this.setChildAt(this.carGlass, i, this.dummy, 0, 0.89, -0.18);
      this.setChildAt(this.carHeadlights, i * 2, this.dummy, -0.62, 0.34, 2.01);
      this.setChildAt(this.carHeadlights, i * 2 + 1, this.dummy, 0.62, 0.34, 2.01);
      this.setChildAt(this.carTaillights, i * 2, this.dummy, -0.62, 0.36, -2.06);
      this.setChildAt(this.carTaillights, i * 2 + 1, this.dummy, 0.62, 0.36, -2.06);
      this.setChildAt(this.carWheels, i * 4, this.dummy, -0.86, 0.04, 1.22);
      this.setChildAt(this.carWheels, i * 4 + 1, this.dummy, 0.86, 0.04, 1.22);
      this.setChildAt(this.carWheels, i * 4 + 2, this.dummy, -0.86, 0.04, -1.24);
      this.setChildAt(this.carWheels, i * 4 + 3, this.dummy, 0.86, 0.04, -1.24);
    }
    this.cars.instanceMatrix.needsUpdate = true;
    this.carGlass.instanceMatrix.needsUpdate = true;
    this.carWheels.instanceMatrix.needsUpdate = true;
    this.carHeadlights.instanceMatrix.needsUpdate = true;
    this.carTaillights.instanceMatrix.needsUpdate = true;

    // Elevated DMRC Metro 6-Coach Trains
    let idx = 0;
    for (const tr of this.metroTrains) {
      tr.t = (tr.t + tr.speed * dt) % 1;
      const len = Math.max(tr.spline.getLength(), 200);
      const coachStep = 20.4 / len;
      const yBase = tr.color === 0x2282a4 ? 12.2 : 13.3;
      for (let k = 0; k < 6; k++) {
        const tk = (tr.t - k * coachStep + 1) % 1;
        tr.spline.getPointAt(tk, this.pt);
        tr.spline.getTangentAt(tk, this.tan);
        this.dummy.position.set(this.pt.x, yBase, this.pt.z);
        this.dummy.lookAt(this.pt.x + this.tan.x, yBase, this.pt.z + this.tan.z);
        this.dummy.updateMatrix();
        this.metroCoaches.setMatrixAt(idx, this.dummy.matrix);
        this.setChildAt(this.metroStripes, idx, this.dummy, 0, -0.15, 0);
        this.setChildAt(this.metroGlass, idx, this.dummy, 0, 0.52, 0);
        idx++;
      }
    }
    this.metroCoaches.instanceMatrix.needsUpdate = true;
    this.metroStripes.instanceMatrix.needsUpdate = true;
    this.metroGlass.instanceMatrix.needsUpdate = true;
  }

  public dispose() {
    for (const d of this.disposables) d.dispose();
  }
}
