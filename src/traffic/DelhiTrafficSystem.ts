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
  private buses: THREE.InstancedMesh;
  private cars: THREE.InstancedMesh;
  private metroCoaches: THREE.InstancedMesh;
  private metroStripes: THREE.InstancedMesh;

  private autoAgents: VehicleAgent[] = [];
  private busAgents: VehicleAgent[] = [];
  private carAgents: VehicleAgent[] = [];
  private metroTrains: { spline: THREE.CatmullRomCurve3; t: number; speed: number; color: number }[] = [];

  private dummy = new THREE.Object3D();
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

    // 1. 180 Iconic Green-and-Yellow Delhi Auto-Rickshaws (contoured silhouettes!)
    const autoCount = 180;
    const lowerShape = new THREE.Shape();
    lowerShape.moveTo(-1.26, 0.0);
    lowerShape.lineTo(1.22, 0.0);
    lowerShape.lineTo(1.28, 0.52);
    lowerShape.lineTo(0.82, 0.78);
    lowerShape.lineTo(-1.18, 0.78);
    lowerShape.lineTo(-1.26, 0.55);
    lowerShape.closePath();
    const autoLowerGeo = new THREE.ExtrudeGeometry(lowerShape, { depth: 1.32, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 2 });
    autoLowerGeo.translate(0, 0, -0.66);
    autoLowerGeo.rotateY(-Math.PI / 2);

    const roofShape = new THREE.Shape();
    roofShape.moveTo(-1.15, 0.0);
    roofShape.lineTo(0.75, 0.0);
    roofShape.lineTo(0.62, 0.58);
    roofShape.quadraticCurveTo(-0.2, 0.78, -1.08, 0.56);
    roofShape.closePath();
    const autoRoofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: 1.24, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 2 });
    autoRoofGeo.translate(0, 0, -0.62);
    autoRoofGeo.rotateY(-Math.PI / 2);

    const autoGreenMat = new THREE.MeshStandardMaterial({ color: 0x157d36, roughness: 0.36, metalness: 0.22 });
    const autoYellowMat = new THREE.MeshStandardMaterial({ color: 0xf2bf24, roughness: 0.42, metalness: 0.14 });
    csmSetup(autoGreenMat);
    csmSetup(autoYellowMat);
    this.autoLower = new THREE.InstancedMesh(autoLowerGeo, autoGreenMat, autoCount);
    this.autoRoof = new THREE.InstancedMesh(autoRoofGeo, autoYellowMat, autoCount);
    this.autoLower.castShadow = true;
    this.autoRoof.castShadow = true;
    scene.add(this.autoLower, this.autoRoof);
    this.disposables.push(autoLowerGeo, autoRoofGeo, autoGreenMat, autoYellowMat);

    for (let i = 0; i < autoCount; i++) {
      const sp = roadSplines[i % roadSplines.length];
      this.autoAgents.push({
        spline: sp,
        t: Math.random(),
        speed: (7.5 + Math.random() * 5.0) / Math.max(sp.getLength(), 80),
        laneOffset: (i % 2 === 0 ? 1 : -1) * (2.6 + Math.random() * 1.6),
      });
    }

    // 2. 28 Red & Orange Low-Floor DTC Buses with tinted glass side texture
    const busCount = 28;
    const busGeo = new THREE.BoxGeometry(2.55, 3.05, 11.4);
    const busWinCanvas = document.createElement("canvas");
    busWinCanvas.width = 256;
    busWinCanvas.height = 128;
    const bCtx = busWinCanvas.getContext("2d")!;
    bCtx.fillStyle = "#f2f2f2";
    bCtx.fillRect(0, 0, 256, 128);
    bCtx.fillStyle = "#1c2c38";
    bCtx.fillRect(10, 22, 236, 46);
    bCtx.fillStyle = "#2b4252";
    for (let x = 18; x < 236; x += 38) bCtx.fillRect(x, 26, 30, 38);
    bCtx.fillStyle = "#e8e8e8";
    bCtx.fillRect(0, 74, 256, 6);
    const busWinTex = new THREE.CanvasTexture(busWinCanvas);
    busWinTex.colorSpace = THREE.SRGBColorSpace;
    const busMat = new THREE.MeshStandardMaterial({ map: busWinTex, color: 0xffffff, roughness: 0.36, metalness: 0.25 });
    csmSetup(busMat);
    this.buses = new THREE.InstancedMesh(busGeo, busMat, busCount);
    this.buses.castShadow = true;
    const dtcColors = [new THREE.Color(0xc82b24), new THREE.Color(0xe66e1c), new THREE.Color(0x286fa8)];
    for (let i = 0; i < busCount; i++) {
      const sp = roadSplines[i % roadSplines.length];
      this.buses.setColorAt(i, dtcColors[i % dtcColors.length]);
      this.busAgents.push({
        spline: sp,
        t: Math.random(),
        speed: (8.5 + Math.random() * 3.5) / Math.max(sp.getLength(), 120),
        laneOffset: (i % 2 === 0 ? 1 : -1) * 4.2,
      });
    }
    if (this.buses.instanceColor) this.buses.instanceColor.needsUpdate = true;
    scene.add(this.buses);
    this.disposables.push(busGeo, busWinTex, busMat);

    // 3. 64 Modern Delhi Cars (sleek sedan silhouette!)
    const carCount = 64;
    const carShape = new THREE.Shape();
    carShape.moveTo(-2.05, 0.0);
    carShape.lineTo(2.0, 0.0);
    carShape.lineTo(1.98, 0.56);
    carShape.lineTo(1.05, 0.68);
    carShape.lineTo(0.45, 1.24);
    carShape.lineTo(-1.05, 1.22);
    carShape.lineTo(-1.55, 0.66);
    carShape.lineTo(-2.05, 0.52);
    carShape.closePath();
    const carGeo = new THREE.ExtrudeGeometry(carShape, { depth: 1.72, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 2 });
    carGeo.translate(0, 0, -0.86);
    carGeo.rotateY(-Math.PI / 2);
    const carMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.22, metalness: 0.62 });
    csmSetup(carMat);
    this.cars = new THREE.InstancedMesh(carGeo, carMat, carCount);
    this.cars.castShadow = true;
    const carPalette = [0xf2f2ef, 0xb8bec6, 0x263242, 0x7c8a96, 0x8f2d28, 0xd8c8a8].map((c) => new THREE.Color(c));
    for (let i = 0; i < carCount; i++) {
      const sp = roadSplines[i % roadSplines.length];
      this.cars.setColorAt(i, carPalette[i % carPalette.length]);
      this.carAgents.push({
        spline: sp,
        t: Math.random(),
        speed: (10.5 + Math.random() * 6.5) / Math.max(sp.getLength(), 100),
        laneOffset: (i % 2 === 0 ? 1 : -1) * 3.5,
      });
    }
    if (this.cars.instanceColor) this.cars.instanceColor.needsUpdate = true;
    scene.add(this.cars);
    this.disposables.push(carGeo, carMat);

    // 4. Elevated 6-Coach Silver DMRC Delhi Metro Trains (2 draw calls!)
    const trainCount = 6; // 2 trains per corridor = 36 coaches
    const coachesPerTrain = 6;
    const totalCoaches = trainCount * coachesPerTrain;
    const coachGeo = new THREE.BoxGeometry(3.15, 3.65, 19.2);
    const stripeGeo = new THREE.BoxGeometry(3.22, 0.55, 19.1);
    const coachMat = new THREE.MeshStandardMaterial({ color: 0xdce2e8, roughness: 0.22, metalness: 0.78 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, metalness: 0.25 });
    csmSetup(coachMat);
    this.metroCoaches = new THREE.InstancedMesh(coachGeo, coachMat, totalCoaches);
    this.metroStripes = new THREE.InstancedMesh(stripeGeo, stripeMat, totalCoaches);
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
    scene.add(this.metroCoaches, this.metroStripes);
    this.disposables.push(coachGeo, stripeGeo, coachMat, stripeMat);
  }

  public update(dt: number, playerPos: THREE.Vector3) {
    // Autos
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
      this.dummy.position.set(px, 0.26, pz);
      this.dummy.lookAt(px + this.tan.x, 0.26, pz + this.tan.z);
      this.dummy.updateMatrix();
      this.autoLower.setMatrixAt(i, this.dummy.matrix);

      this.dummy.position.set(px, 1.02, pz);
      this.dummy.updateMatrix();
      this.autoRoof.setMatrixAt(i, this.dummy.matrix);
    }
    this.autoLower.instanceMatrix.needsUpdate = true;
    this.autoRoof.instanceMatrix.needsUpdate = true;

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
      this.dummy.position.set(px, 1.62, pz);
      this.dummy.lookAt(px + this.tan.x, 1.62, pz + this.tan.z);
      this.dummy.updateMatrix();
      this.buses.setMatrixAt(i, this.dummy.matrix);
    }
    this.buses.instanceMatrix.needsUpdate = true;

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
    }
    this.cars.instanceMatrix.needsUpdate = true;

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
        this.dummy.position.set(this.pt.x, yBase - 0.15, this.pt.z);
        this.dummy.updateMatrix();
        this.metroStripes.setMatrixAt(idx, this.dummy.matrix);
        idx++;
      }
    }
    this.metroCoaches.instanceMatrix.needsUpdate = true;
    this.metroStripes.instanceMatrix.needsUpdate = true;
  }

  public dispose() {
    for (const d of this.disposables) d.dispose();
  }
}
