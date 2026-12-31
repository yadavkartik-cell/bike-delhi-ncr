import * as THREE from "three";
import RAPIER from "@dimforge/rapier3d-compat";

export type VehicleType = "bicycle" | "erickshaw" | "scooter";

interface VehicleSpec {
  label: string;
  maxSpeed: number;
  accel: number;
  brake: number;
  wheelRadius: number;
  headOffset: number;
}

const VEHICLE_SPECS: Record<VehicleType, VehicleSpec> = {
  bicycle: { label: "City Cycle", maxSpeed: 14.5, accel: 8.6, brake: 15.0, wheelRadius: 0.34, headOffset: 1.56 },
  erickshaw: { label: "E-Rickshaw", maxSpeed: 11.8, accel: 6.4, brake: 12.5, wheelRadius: 0.24, headOffset: 1.62 },
  scooter: { label: "Delhi Scooter", maxSpeed: 22.0, accel: 13.5, brake: 18.0, wheelRadius: 0.22, headOffset: 1.52 },
};

export interface BikeControllerCallbacks {
  onBellOrHorn?: (vehicle: VehicleType) => void;
  onModeChange?: (mode: "AERIAL" | "DROPPING" | "RIDING") => void;
  onVehicleChange?: (vehicle: VehicleType) => void;
}

export class BikeController {
  public body: RAPIER.RigidBody;
  public visualGroup = new THREE.Group();
  public mode: "AERIAL" | "DROPPING" | "RIDING" = "AERIAL";
  public vehicleType: VehicleType = "bicycle";
  public distanceMeters = 0;

  private world: RAPIER.World;
  private callbacks: BikeControllerCallbacks;
  private speed = 0;
  private heading = -Math.PI / 2;
  private leanAngle = 0;
  private wheelSpin = 0;
  private pedalPhase = 0;
  private keys = new Set<string>();
  private dropT = 0;
  private dropStart = new THREE.Vector3();
  private dropTargetLook = new THREE.Vector3();
  private firstPerson = false;
  private orbitCenter = new THREE.Vector3(0, 0, 0);
  private orbitRadius = 390;
  private orbitHeight = 235;
  private aerialAngle = 0.6;
  private touchInput = { throttle: 0, brake: 0, steer: 0 };

  // Vehicle visual rigs
  private bikeRig = new THREE.Group();
  private erickshawRig = new THREE.Group();
  private scooterRig = new THREE.Group();
  private bikeWheels: THREE.Object3D[] = [];
  private scooterWheels: THREE.Object3D[] = [];
  private erickWheels: THREE.Object3D[] = [];
  private bikePedalCrank: THREE.Object3D | null = null;
  private riderLegs: THREE.Object3D[] = [];
  private riderTorso: THREE.Object3D | null = null;
  private headlight: THREE.SpotLight;
  private bikeHeadlampMat: THREE.MeshBasicMaterial;
  private tailLampMat: THREE.MeshBasicMaterial;
  private disposables: { dispose: () => void }[] = [];

  private onKeyDownBound: (e: KeyboardEvent) => void;
  private onKeyUpBound: (e: KeyboardEvent) => void;

  constructor(
    world: RAPIER.World,
    scene: THREE.Scene,
    callbacks: BikeControllerCallbacks = {}
  ) {
    this.world = world;
    this.callbacks = callbacks;

    const bodyDesc = RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(0, 0.9, 128);
    this.body = world.createRigidBody(bodyDesc);
    world.createCollider(RAPIER.ColliderDesc.capsule(0.55, 0.34), this.body);

    this.bikeHeadlampMat = new THREE.MeshBasicMaterial({ color: 0xfff3c4 });
    this.tailLampMat = new THREE.MeshBasicMaterial({ color: 0xe62c2c });
    this.disposables.push(this.bikeHeadlampMat, this.tailLampMat);

    this.buildBicycleRig();
    this.buildERickshawRig();
    this.buildScooterRig();

    this.visualGroup.add(this.bikeRig, this.erickshawRig, this.scooterRig);
    this.erickshawRig.visible = false;
    this.scooterRig.visible = false;

    // Real dynamic headlight for Dusk/Night riding
    this.headlight = new THREE.SpotLight(0xffe9be, 0, 38, Math.PI / 5, 0.5, 1.3);
    this.headlight.position.set(0, 1.1, -0.75);
    this.headlight.target.position.set(0, 0.2, -16);
    this.visualGroup.add(this.headlight, this.headlight.target);

    scene.add(this.visualGroup);

    this.onKeyDownBound = (e: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
        e.preventDefault();
      }
      this.keys.add(e.code);
      if (e.code === "KeyC" && !e.repeat) {
        this.firstPerson = !this.firstPerson;
      } else if (e.code === "KeyV" && !e.repeat) {
        this.cycleVehicle();
      } else if ((e.code === "KeyB" || e.code === "KeyH") && !e.repeat) {
        this.callbacks.onBellOrHorn?.(this.vehicleType);
      } else if (e.code === "KeyM" && !e.repeat && this.mode === "RIDING") {
        this.returnToAerial();
      }
    };
    this.onKeyUpBound = (e: KeyboardEvent) => {
      this.keys.delete(e.code);
    };
    window.addEventListener("keydown", this.onKeyDownBound, { passive: false });
    window.addEventListener("keyup", this.onKeyUpBound);
  }

  private createSpokedWheel(radius: number, tireWidth: number): THREE.Group {
    const g = new THREE.Group();
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x1b1d21, roughness: 0.88 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xd0d6de, roughness: 0.28, metalness: 0.85 });
    const tire = new THREE.Mesh(new THREE.TorusGeometry(radius, tireWidth, 8, 22), tireMat);
    tire.rotation.y = Math.PI / 2;
    tire.castShadow = true;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(radius - tireWidth * 0.65, tireWidth * 0.35, 6, 20), rimMat);
    rim.rotation.y = Math.PI / 2;
    g.add(tire, rim);
    // 6 clean cross spokes so wheel rotation reads crisply
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, radius * 1.9, 4), rimMat);
      sp.rotation.x = (i * Math.PI) / 6;
      g.add(sp);
    }
    this.disposables.push(tireMat, rimMat);
    return g;
  }

  private buildBicycleRig() {
    const frameMat = new THREE.MeshStandardMaterial({ color: 0xc23e27, roughness: 0.28, metalness: 0.62 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd6dce2, roughness: 0.22, metalness: 0.88 });
    const leatherMat = new THREE.MeshStandardMaterial({ color: 0x4b2f1c, roughness: 0.72 });
    const jerseyMat = new THREE.MeshStandardMaterial({ color: 0x1e5c8a, roughness: 0.78 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xc88d68, roughness: 0.65 });
    const helmetMat = new THREE.MeshStandardMaterial({ color: 0xf4f1e8, roughness: 0.35 });
    this.disposables.push(frameMat, chromeMat, leatherMat, jerseyMat, skinMat, helmetMat);

    // Front & Rear Spoked Wheels
    const fw = this.createSpokedWheel(0.34, 0.036);
    fw.position.set(0, 0.34, -0.54);
    const rw = this.createSpokedWheel(0.34, 0.036);
    rw.position.set(0, 0.34, 0.54);
    this.bikeWheels.push(fw, rw);
    this.bikeRig.add(fw, rw);

    // Diamond Steel Frame Tubes
    const addTube = (p0: THREE.Vector3, p1: THREE.Vector3, r: number, mat: THREE.Material) => {
      const dir = new THREE.Vector3().subVectors(p1, p0);
      const len = dir.length();
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), mat);
      mesh.position.copy(p0).addScaledVector(dir, 0.5);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      mesh.castShadow = true;
      this.bikeRig.add(mesh);
    };
    const bb = new THREE.Vector3(0, 0.33, 0.08);
    const seatTop = new THREE.Vector3(0, 0.88, 0.24);
    const headTop = new THREE.Vector3(0, 0.9, -0.36);
    const rearHub = new THREE.Vector3(0, 0.34, 0.54);
    const frontHub = new THREE.Vector3(0, 0.34, -0.54);
    addTube(bb, seatTop, 0.024, frameMat);
    addTube(bb, headTop, 0.026, frameMat);
    addTube(seatTop, headTop, 0.023, frameMat);
    addTube(bb, rearHub, 0.017, frameMat);
    addTube(seatTop, rearHub, 0.016, frameMat);
    addTube(headTop, frontHub, 0.02, chromeMat);

    // Handlebar, grips, bell, front wire basket & headlamp
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.22, 6), chromeMat);
    stem.position.set(0, 0.99, -0.39);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.62, 8), chromeMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 1.08, -0.41);
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), new THREE.MeshStandardMaterial({ color: 0xe6b445, roughness: 0.2, metalness: 0.9 }));
    bell.position.set(0.18, 1.11, -0.41);
    const headlamp = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), this.bikeHeadlampMat);
    headlamp.position.set(0, 0.89, -0.49);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.04), this.tailLampMat);
    tail.position.set(0, 0.72, 0.55);
    const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.28), leatherMat);
    saddle.position.set(0, 0.94, 0.25);

    // Pedal crank
    const crank = new THREE.Group();
    crank.position.copy(bb);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.03), chromeMat);
    crank.add(arm);
    this.bikePedalCrank = crank;

    // Articulated Cyclist Rider (athletic rounded silhouette!)
    const torso = new THREE.Group();
    torso.position.set(0, 1.0, 0.22);
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.28, 6, 12), jerseyMat);
    body.scale.set(1.12, 1.0, 0.72);
    body.position.set(0, 0.24, -0.08);
    body.rotation.x = 0.52;
    body.castShadow = true;
    const packMat = new THREE.MeshStandardMaterial({ color: 0xc85232, roughness: 0.78 });
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.3, 0.1), packMat);
    pack.position.set(0, 0.28, 0.06);
    pack.rotation.x = 0.52;
    pack.castShadow = true;
    this.disposables.push(packMat);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), skinMat);
    head.position.set(0, 0.56, -0.22);
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), helmetMat);
    helmet.position.set(0, 0.58, -0.22);
    helmet.castShadow = true;
    // Arms reaching handlebars
    for (const sx of [-0.18, 0.18]) {
      const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.03, 0.48, 8), jerseyMat);
      armR.position.set(sx * 1.12, 0.27, -0.35);
      armR.rotation.x = Math.PI / 2 - 0.32;
      torso.add(armR);
    }
    torso.add(body, pack, head, helmet);
    this.riderTorso = torso;

    // Pedaling legs
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x262c34, roughness: 0.88 });
    this.disposables.push(pantsMat);
    for (const sx of [-0.11, 0.11]) {
      const leg = new THREE.Group();
      leg.position.set(sx, 0.92, 0.2);
      const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.04, 0.56, 6), pantsMat);
      limb.position.y = -0.26;
      limb.castShadow = true;
      leg.add(limb);
      this.riderLegs.push(leg);
      this.bikeRig.add(leg);
    }

    this.bikeRig.add(stem, bar, bell, headlamp, tail, saddle, crank, torso);
  }

  private buildERickshawRig() {
    const greenMat = new THREE.MeshStandardMaterial({ color: 0x167a36, roughness: 0.4, metalness: 0.25 });
    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xf2bf24, roughness: 0.42, metalness: 0.15 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1f2428, roughness: 0.7 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x99cfe8, roughness: 0.08, metalness: 0.5, transparent: true, opacity: 0.65 });
    this.disposables.push(greenMat, yellowMat, darkMat, glassMat);

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.55, 2.25), greenMat);
    chassis.position.set(0, 0.52, 0.05);
    chassis.castShadow = true;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.12, 2.15), yellowMat);
    roof.position.set(0, 1.82, 0.12);
    roof.castShadow = true;
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.62, 0.06), glassMat);
    windshield.position.set(0, 1.28, -0.78);
    windshield.rotation.x = 0.18;
    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.2, 0.9), darkMat);
    bench.position.set(0, 0.88, 0.52);
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.06), this.bikeHeadlampMat);
    hl.position.set(0, 0.72, -1.08);
    for (const sx of [-0.54, 0.54]) {
      for (const sz of [-0.68, 1.02]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.12, 6), darkMat);
        post.position.set(sx, 1.25, sz);
        this.erickshawRig.add(post);
      }
    }
    const fw = this.createSpokedWheel(0.24, 0.06);
    fw.position.set(0, 0.24, -0.92);
    const rl = this.createSpokedWheel(0.24, 0.06);
    rl.position.set(-0.56, 0.24, 0.76);
    const rr = this.createSpokedWheel(0.24, 0.06);
    rr.position.set(0.56, 0.24, 0.76);
    this.erickWheels.push(fw, rl, rr);
    this.erickshawRig.add(chassis, roof, windshield, bench, hl, fw, rl, rr);
  }

  private buildScooterRig() {
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x26798f, roughness: 0.26, metalness: 0.55 });
    const seatMat = new THREE.MeshStandardMaterial({ color: 0x2a2420, roughness: 0.8 });
    const helmetMat = new THREE.MeshStandardMaterial({ color: 0xe6842c, roughness: 0.3 });
    this.disposables.push(bodyMat, seatMat, helmetMat);

    const floor = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.14, 1.25), bodyMat);
    floor.position.set(0, 0.36, 0.05);
    const frontApron = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.76, 0.36), bodyMat);
    frontApron.position.set(0, 0.68, -0.45);
    frontApron.rotation.x = 0.2;
    frontApron.castShadow = true;
    const rearBody = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.44, 0.82), bodyMat);
    rearBody.position.set(0, 0.56, 0.42);
    rearBody.castShadow = true;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.72), seatMat);
    seat.position.set(0, 0.82, 0.34);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), this.bikeHeadlampMat);
    hl.position.set(0, 1.04, -0.58);
    const rider = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.5, 0.24), seatMat);
    rider.position.set(0, 1.15, 0.24);
    rider.castShadow = true;
    const rHelmet = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), helmetMat);
    rHelmet.position.set(0, 1.54, 0.2);

    const fw = this.createSpokedWheel(0.22, 0.055);
    fw.position.set(0, 0.22, -0.58);
    const rw = this.createSpokedWheel(0.22, 0.055);
    rw.position.set(0, 0.22, 0.58);
    this.scooterWheels.push(fw, rw);
    this.scooterRig.add(floor, frontApron, rearBody, seat, hl, rider, rHelmet, fw, rw);
  }

  public setVehicle(v: VehicleType) {
    this.vehicleType = v;
    this.bikeRig.visible = v === "bicycle";
    this.erickshawRig.visible = v === "erickshaw";
    this.scooterRig.visible = v === "scooter";
    this.callbacks.onVehicleChange?.(v);
  }

  public cycleVehicle() {
    const order: VehicleType[] = ["bicycle", "erickshaw", "scooter"];
    const next = order[(order.indexOf(this.vehicleType) + 1) % order.length];
    this.setVehicle(next);
  }

  public toggleCameraView() {
    this.firstPerson = !this.firstPerson;
  }

  public setTouchInput(throttle: number, brake: number, steer: number) {
    this.touchInput = { throttle, brake, steer };
  }

  public setNightFactor(factor: number) {
    this.headlight.intensity = factor * 24;
  }

  public setAerialFocus(x: number, z: number, radius = 380, height = 225) {
    this.orbitCenter.set(x, 0, z);
    this.orbitRadius = radius;
    this.orbitHeight = height;
  }

  public returnToAerial() {
    this.mode = "AERIAL";
    const p = this.visualGroup.position;
    this.orbitCenter.set(p.x, 0, p.z);
    this.orbitRadius = 360;
    this.orbitHeight = 220;
    this.speed = 0;
    this.callbacks.onModeChange?.("AERIAL");
  }

  public dropAt(
    targetX: number,
    targetZ: number,
    currentCamPos: THREE.Vector3,
    heading?: number,
    instant = false
  ) {
    if (heading !== undefined) this.heading = heading;
    this.body.setTranslation({ x: targetX, y: 0.9, z: targetZ }, true);
    this.body.setNextKinematicTranslation({ x: targetX, y: 0.9, z: targetZ });
    this.visualGroup.position.set(targetX, 0, targetZ);
    this.visualGroup.rotation.set(0, this.heading, 0, "YXZ");
    this.speed = 0;
    this.leanAngle = 0;
    this.dropStart.copy(currentCamPos);
    this.dropTargetLook.set(targetX, 1.25, targetZ);
    if (instant) {
      this.dropT = 1;
      this.mode = "RIDING";
      this.callbacks.onModeChange?.("RIDING");
    } else {
      this.dropT = 0;
      this.mode = "DROPPING";
      this.callbacks.onModeChange?.("DROPPING");
    }
  }

  public getSpeed(): number {
    return this.speed;
  }

  public getSpeedKmh(): number {
    return Math.abs(this.speed) * 3.6;
  }

  public getHeading(): number {
    return this.heading;
  }

  public isFirstPerson(): boolean {
    return this.firstPerson;
  }

  public update(dt: number, camera: THREE.PerspectiveCamera) {
    const pos = this.body.translation();

    if (this.mode === "AERIAL") {
      this.aerialAngle += dt * 0.08;
      const cx = this.orbitCenter.x + Math.cos(this.aerialAngle) * this.orbitRadius;
      const cz = this.orbitCenter.z + Math.sin(this.aerialAngle) * this.orbitRadius;
      camera.position.lerp(new THREE.Vector3(cx, this.orbitHeight, cz), 1 - Math.exp(-3 * dt));
      camera.lookAt(this.orbitCenter.x, 12, this.orbitCenter.z);
      return;
    }

    if (this.mode === "DROPPING") {
      // 1.1s cubic ease-out camera swoop straight onto street level
      this.dropT = Math.min(1, this.dropT + dt / 1.1);
      const ease = 1 - Math.pow(1 - this.dropT, 3);
      const targetCam = new THREE.Vector3(
        pos.x + Math.sin(this.heading) * 5.6,
        2.9,
        pos.z + Math.cos(this.heading) * 5.6
      );
      camera.position.lerpVectors(this.dropStart, targetCam, ease);
      const lookTarget = new THREE.Vector3(
        pos.x - Math.sin(this.heading) * 5,
        1.25,
        pos.z - Math.cos(this.heading) * 5
      );
      camera.lookAt(lookTarget);
      if (this.dropT >= 1) {
        this.mode = "RIDING";
        this.callbacks.onModeChange?.("RIDING");
      }
      return;
    }

    const spec = VEHICLE_SPECS[this.vehicleType];
    const boost = this.keys.has("ShiftLeft") || this.keys.has("ShiftRight") ? 1.28 : 1.0;

    // 1. Longitudinal Arcade-Sim Dynamics (Algorithm 2.5)
    const throttleKey = this.keys.has("KeyW") || this.keys.has("ArrowUp") ? 1 : 0;
    const pedal = Math.max(throttleKey, this.touchInput.throttle) * spec.accel * boost;
    const brakeKey = this.keys.has("Space") || this.keys.has("KeyS") || this.keys.has("ArrowDown") ? 1 : 0;
    const brake = Math.max(brakeKey, this.touchInput.brake) * spec.brake;
    const drag = 0.018 * this.speed * Math.abs(this.speed) + 0.45 * Math.sign(this.speed);

    if (this.keys.has("KeyS") || this.keys.has("ArrowDown")) {
      if (this.speed > 0.35) {
        this.speed = Math.max(0, this.speed - (brake + drag) * dt);
      } else {
        this.speed = THREE.MathUtils.clamp(this.speed - 3.6 * dt, -3.5, spec.maxSpeed * boost);
      }
    } else {
      this.speed = THREE.MathUtils.clamp(
        this.speed + (pedal - brake - drag) * dt,
        0,
        spec.maxSpeed * boost
      );
    }

    // 2. Speed-Damped Steering & Centripetal Lean (±32°)
    const steerKey =
      (this.keys.has("KeyA") || this.keys.has("ArrowLeft") ? 1 : 0) -
      (this.keys.has("KeyD") || this.keys.has("ArrowRight") ? 1 : 0);
    const steerInput = steerKey !== 0 ? steerKey : this.touchInput.steer;
    const effSteer = (steerInput * 0.54) / (1 + 0.055 * this.speed * this.speed);
    // Allow responsive turn-in even at low crawl speeds
    const moveFactor = this.speed === 0 ? 0 : Math.sign(this.speed) * Math.max(Math.abs(this.speed), 1.4);
    const yawRate = (moveFactor / 1.05) * Math.tan(effSteer);
    this.heading += yawRate * dt;

    const leanMult = this.vehicleType === "erickshaw" ? 0.25 : 1.0;
    const targetLean = THREE.MathUtils.clamp(
      -Math.atan2(this.speed * yawRate, 9.81) * leanMult,
      -0.55,
      0.55
    );
    this.leanAngle = THREE.MathUtils.lerp(
      this.leanAngle,
      targetLean,
      1 - Math.exp(-10 * dt)
    );

    // 3. Kinematic Move with Building Raycast Safety Check (exclude bike's own body!)
    const dirX = -Math.sin(this.heading);
    const dirZ = -Math.cos(this.heading);
    const stepDist = this.speed * dt;
    const rayLen = Math.max(1.25, Math.abs(stepDist) + 0.9);
    const moveDirSign = stepDist >= 0 ? 1 : -1;

    const ray = new RAPIER.Ray(
      { x: pos.x, y: 0.9, z: pos.z },
      { x: dirX * moveDirSign, y: 0, z: dirZ * moveDirSign }
    );
    const hit =
      Math.abs(stepDist) > 0.0005
        ? this.world.castRay(
            ray,
            rayLen,
            true,
            undefined,
            undefined,
            undefined,
            this.body
          )
        : null;
    if (!hit) {
      const nx = pos.x + dirX * stepDist;
      const nz = pos.z + dirZ * stepDist;
      this.body.setNextKinematicTranslation({ x: nx, y: 0.9, z: nz });
      this.visualGroup.position.set(nx, 0, nz);
      this.distanceMeters += Math.abs(stepDist);
    } else {
      // Gentle tangential slide so rider never snags hard on corners
      this.speed *= 0.2;
    }

    this.visualGroup.rotation.set(0, this.heading, this.leanAngle, "YXZ");

    // 4. Wheel spin & Cyclist pedaling animation
    this.wheelSpin += (this.speed / spec.wheelRadius) * dt;
    if (this.vehicleType === "bicycle") {
      this.bikeWheels.forEach((w) => (w.rotation.x = -this.wheelSpin));
      if (throttleKey && this.speed > 0.2) {
        this.pedalPhase += dt * (2.5 + this.speed * 0.65);
      }
      if (this.bikePedalCrank) this.bikePedalCrank.rotation.x = this.pedalPhase;
      this.riderLegs.forEach((leg, idx) => {
        leg.rotation.x = Math.sin(this.pedalPhase + idx * Math.PI) * 0.42;
      });
      if (this.riderTorso) {
        this.riderTorso.rotation.z = this.leanAngle * 0.25;
      }
    } else if (this.vehicleType === "erickshaw") {
      this.erickWheels.forEach((w) => (w.rotation.x = -this.wheelSpin));
    } else {
      this.scooterWheels.forEach((w) => (w.rotation.x = -this.wheelSpin));
    }

    // 5. Spring-Damper Chase / Handlebar Camera + Dynamic Speed FOV
    const desiredFov = 58 + (Math.abs(this.speed) / 22.0) * 16;
    if (Math.abs(camera.fov - desiredFov) > 0.05) {
      camera.fov = THREE.MathUtils.lerp(camera.fov, desiredFov, Math.min(1, 5 * dt));
      camera.updateProjectionMatrix();
    }

    const p = this.visualGroup.position;
    if (this.firstPerson) {
      camera.position.set(p.x, p.y + spec.headOffset, p.z);
      camera.lookAt(
        p.x + dirX * 22,
        p.y + spec.headOffset - 0.16,
        p.z + dirZ * 22
      );
    } else {
      const chaseDist = this.vehicleType === "erickshaw" ? 6.4 : 5.2;
      const chaseHeight = this.vehicleType === "erickshaw" ? 2.9 : 2.45;
      const back = new THREE.Vector3(
        Math.sin(this.heading) * chaseDist,
        chaseHeight,
        Math.cos(this.heading) * chaseDist
      );
      const desiredPos = p.clone().add(back);
      if (camera.position.distanceTo(desiredPos) > 35) {
        camera.position.copy(desiredPos);
      } else {
        camera.position.lerp(desiredPos, 1 - Math.exp(-8.5 * dt));
      }
      camera.lookAt(p.x + dirX * 5.5, p.y + 1.32, p.z + dirZ * 5.5);
    }
  }

  public dispose() {
    window.removeEventListener("keydown", this.onKeyDownBound);
    window.removeEventListener("keyup", this.onKeyUpBound);
    for (const d of this.disposables) d.dispose();
  }
}
