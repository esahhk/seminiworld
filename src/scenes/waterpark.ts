import * as THREE from 'three/webgpu';
import type { SceneContext } from './sceneContext';
import type { SceneInitResult } from '../types/game';
import { addContactShadow, addInstancedMeshes, createBatcher } from '../engine/propKit';
import type { InstanceTransform } from '../engine/propKit';

export function buildWaterparkScene(ctx: SceneContext): SceneInitResult {
  const {
    T,
    scene,
    player,
    tex,
    sfx,
    V,
    track,
    mkMesh,
    addMesh,
    addBox,
    addCylinder,
    addSign,
    addDoubleSign,
    createMaterial,
    addInteract,
    addCollectible,
    addTimedRedirect,
    colliders,
    updaters,
    showWhisper,
    setBounds,
    setHeightFn,
    setSurfaceFn,
  } = ctx;

  scene.background = new T.Color(0xc2e6ec);
  scene.fog = new T.Fog(0xc2e6ec, 24, 74);
  scene.add(new T.HemisphereLight(0xf0feff, 0x629aa4, 1.08));
  const poolLight = new T.PointLight(0x66e3f2, 1.2, 22);
  poolLight.position.set(0, 3.5, -4);
  scene.add(poolLight);
  const upperLight = new T.PointLight(0xfff4e0, 1.0, 24);
  upperLight.position.set(2, 9.4, 6);
  scene.add(upperLight);
  const sun = new T.DirectionalLight(0xfff9ec, 0.9);
  sun.position.set(10, 18, -8);
  sun.castShadow = true;
  scene.add(sun);

  const floorTex = tex.tiles('#d8ecee', '#c6e2e6', '#9ac3c9', 6, 'wp_f');
  floorTex.repeat.set(4, 4);
  const floorNrm = tex.tileNormal(6, 'wp_fn', 1.3);
  floorNrm.repeat.set(4, 4);
  const tileMat = createMaterial({
    map: floorTex,
    normalMap: floorNrm,
    roughness: 0.22,
    metalness: 0.06,
  });
  addBox(26, 0.2, 24, tileMat, 0, -0.1, 0, true, false, true);
  addBox(26, 0.3, 24, createMaterial({ color: 0xe6f2f4 }), 0, 11.5, 0, false);

  const batcher = createBatcher(ctx);
  const archMat = createMaterial({ color: 0xc2dde2, metalness: 0.35, roughness: 0.42 });
  const skylightMat = createMaterial({ color: 0xf4fdff, emissive: 0xd4f6fc, emissiveIntensity: 0.68 });
  for (const ax of [-8, 0, 8]) {
    batcher.addBox(0.34, 0.48, 23.6, archMat, ax, 11.15, 0, { cast: false });
  }
  for (const az of [-6, 0, 6]) {
    batcher.addBox(24, 0.3, 0.28, archMat, 0, 11.2, az, { cast: false });
  }
  for (const sx of [-4, 4]) {
    batcher.addBox(2.4, 0.08, 18, skylightMat, sx, 11.32, 0, { cast: false, recv: false });
  }

  const rimMat = createMaterial({
    color: 0xeaf5f7,
    normalMap: tex.tileNormal(4, 'wp_rn', 1.0),
    roughness: 0.26,
  });
  batcher.addBox(12.2, 0.56, 0.3, rimMat, 0, 0.28, -9.85);
  batcher.addBox(12.2, 0.56, 0.3, rimMat, 0, 0.28, -1.15);
  batcher.addBox(0.3, 0.56, 8.9, rimMat, -6.05, 0.28, -5.5);
  batcher.addBox(0.3, 0.56, 8.9, rimMat, 6.05, 0.28, -5.5);
  addBox(
    12,
    0.24,
    8.6,
    createMaterial({
      map: tex.tiles('#3c8ea6', '#337f96', '#286b80', 8, 'pool_mos'),
      roughness: 0.35,
    }),
    0,
    0.0,
    -5.5,
    false,
  );
  for (const lz of [-7.5, -5.5, -3.5]) {
    batcher.addBox(10.8, 0.02, 0.14, createMaterial({ color: 0x1e4e5e }), 0, 0.13, lz, { cast: false });
  }

  const waterTex = tex.waterSurface();
  waterTex.repeat.set(3, 2);
  const waterMesh = addMesh(
    new T.PlaneGeometry(11.8, 8.4),
    createMaterial({
      color: 0x52dcf2,
      map: waterTex,
      transparent: true,
      opacity: 0.7,
      roughness: 0.08,
      metalness: 0.22,
    }),
    0,
    0.46,
    -5.5,
    false,
    false,
  );
  waterMesh.rotation.x = -Math.PI / 2;

  const hoopStandMat = createMaterial({ color: 0xc8d8de, metalness: 0.72, roughness: 0.24 });
  batcher.add({ geo: new T.CylinderGeometry(0.055, 0.065, 1.02, 10), mat: hoopStandMat, x: 0, y: 0.51, z: -5.5, cast: false });
  batcher.add({ geo: new T.CylinderGeometry(0.24, 0.28, 0.12, 12), mat: hoopStandMat, x: 0, y: 0.14, z: -5.5, cast: false });
  addMesh(new T.TorusGeometry(0.65, 0.08, 12, 24), createMaterial({ color: 0xf0924b, roughness: 0.28 }), 0, 1.65, -5.5);

  for (const lx of [-5.2, 5.2]) {
    batcher.addBox(0.05, 0.92, 0.05, hoopStandMat, lx, 0.46, -1.25, { cast: false });
    batcher.addBox(0.05, 0.92, 0.05, hoopStandMat, lx, 0.46, -1.55, { cast: false });
    batcher.addBox(0.05, 0.05, 0.34, hoopStandMat, lx, 0.92, -1.4, { cast: false });
  }

  const dolphin = new T.Group();
  dolphin.position.set(-2, 0.3, -5.5);
  const dolMat = track(
    new T.MeshPhysicalMaterial({
      color: 0x577b96,
      roughness: 0.16,
      metalness: 0.12,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
    }),
  );
  const dolBelly = createMaterial({ color: 0xd8eaf2, roughness: 0.22 });
  const dolProfile = [
    new THREE.Vector2(0.0, -0.95),
    new THREE.Vector2(0.08, -0.78),
    new THREE.Vector2(0.22, -0.45),
    new THREE.Vector2(0.33, -0.05),
    new THREE.Vector2(0.31, 0.35),
    new THREE.Vector2(0.22, 0.62),
    new THREE.Vector2(0.11, 0.78),
    new THREE.Vector2(0.04, 0.98),
    new THREE.Vector2(0.0, 1.02),
  ];
  const dBodyGeo = track(new T.LatheGeometry(dolProfile, 16));
  dBodyGeo.rotateX(Math.PI / 2);
  const dBody = mkMesh(dBodyGeo, dolMat, 0, 0, 0);
  const dFin = mkMesh(new T.BoxGeometry(0.05, 0.34, 0.26), dolMat, 0, 0.3, -0.08);
  dFin.rotation.x = -0.38;
  const dPecL = mkMesh(new T.BoxGeometry(0.36, 0.04, 0.18), dolMat, -0.32, -0.1, 0.22);
  dPecL.rotation.set(0.15, 0.28, 0.35);
  const dPecR = mkMesh(new T.BoxGeometry(0.36, 0.04, 0.18), dolMat, 0.32, -0.1, 0.22);
  dPecR.rotation.set(0.15, -0.28, -0.35);
  const dTail = mkMesh(new T.BoxGeometry(0.68, 0.05, 0.26), dolMat, 0, 0.02, -0.92);
  dTail.rotation.x = 0.18;
  const dUnderside = mkMesh(new T.SphereGeometry(0.24, 12, 10), dolBelly, 0, -0.11, 0.08);
  dUnderside.scale.set(0.76, 0.52, 1.55);
  dolphin.add(dBody, dFin, dPecL, dPecR, dTail, dUnderside);
  scene.add(dolphin);

  function addParasolAndChair(cx: number, yBase: number, cz: number, colHex: number) {
    const colMat = createMaterial({ color: colHex, roughness: 0.55 });
    const whiteMat = createMaterial({ color: 0xf7f5f0, roughness: 0.72 });
    batcher.add({ geo: new T.CylinderGeometry(0.16, 0.22, 0.07, 12), mat: hoopStandMat, x: cx, y: yBase + 0.035, z: cz });
    batcher.add({ geo: new T.CylinderGeometry(0.04, 0.04, 2.25, 8), mat: whiteMat, x: cx, y: yBase + 1.15, z: cz });
    batcher.add({ geo: new T.CylinderGeometry(0.12, 1.08, 0.44, 14), mat: colMat, x: cx, y: yBase + 2.38, z: cz });
    batcher.add({ geo: new T.SphereGeometry(0.07, 8, 8), mat: whiteMat, x: cx, y: yBase + 2.62, z: cz });
    batcher.addBox(0.62, 0.12, 1.45, whiteMat, cx + 0.75, yBase + 0.28, cz);
    batcher.addBox(0.62, 0.1, 0.52, colMat, cx + 0.75, yBase + 0.44, cz - 0.55, { rx: 0.55 });
    for (const [lx, lz] of [[-0.25, -0.58], [0.25, -0.58], [-0.25, 0.58], [0.25, 0.58]]) {
      batcher.addBox(0.05, 0.22, 0.05, hoopStandMat, cx + 0.75 + lx, yBase + 0.11, cz + lz);
    }
    addContactShadow(ctx, cx + 0.55, yBase, cz, 2.1, 1.85, 0.32);
  }

  for (const [cx, cz, col] of [
    [-4.5, 0.6, 0xf07f99],
    [4.5, 0.6, 0xf2c95c],
    [8.6, 0.4, 0x9b7be0],
  ]) {
    addParasolAndChair(cx, 0, cz, col);
  }

  batcher.add({ geo: new T.CylinderGeometry(0.03, 0.03, 1.85, 6), mat: hoopStandMat, x: -6.55, y: 0.92, z: -5.8, cast: false });
  batcher.add({ geo: new T.CylinderGeometry(0.03, 0.03, 1.85, 6), mat: hoopStandMat, x: -6.55, y: 0.92, z: -5.0, cast: false });
  batcher.addBox(0.55, 0.08, 0.9, createMaterial({ color: 0xffffff }), -6.55, 1.75, -5.4, { cast: false });
  addMesh(new T.TorusGeometry(0.28, 0.06, 8, 16), createMaterial({ color: 0xe34b3b }), -6.52, 1.15, -4.95, false, false).rotation.y = Math.PI / 2;

  addBox(
    2.2,
    0.3,
    2.2,
    createMaterial({ color: 0x4bb2c9, emissive: 0x1b6678, emissiveIntensity: 0.58 }),
    -7.5,
    0.15,
    -1.5,
    false,
  );
  const portalRing = addMesh(
    new T.TorusGeometry(1.1, 0.12, 12, 28),
    createMaterial({ color: 0x7ee8f5, emissive: 0x2da3b8, emissiveIntensity: 0.68 }),
    -7.5,
    1.5,
    -1.5,
  );

  addBox(4.0, 1.9, 4.0, createMaterial({ color: 0xe8dfe6 }), 7.5, 0.95, -2.5, true, true, true);
  addContactShadow(ctx, 7.5, 0, -2.5, 4.7, 4.7, 0.38);
  addBox(
    2.2,
    0.25,
    2.2,
    createMaterial({ color: 0xf285a2, emissive: 0x78233c, emissiveIntensity: 0.55 }),
    7.5,
    2.0,
    -2.5,
    false,
  );
  batcher.addBox(1.8, 0.72, 0.52, createMaterial({ color: 0xf7b2c6, roughness: 0.45 }), 7.6, 2.26, -0.95, { cast: false });
  batcher.add({ geo: new T.CylinderGeometry(0.5, 0.5, 0.35, 14), mat: createMaterial({ color: 0xf7b2c6 }), x: 8.7, y: 2.075, z: -1.4 });
  batcher.add({ geo: new T.CylinderGeometry(0.05, 0.05, 1.4, 8), mat: createMaterial({ color: 0xffffff }), x: 9.0, y: 2.6, z: -3.6 });
  batcher.add({ geo: new T.CylinderGeometry(0.45, 0.45, 0.12, 16), mat: createMaterial({ color: 0xf26b8c }), x: 9.0, y: 3.3, z: -3.6, rx: Math.PI / 2 });

  const cylX = -8.0;
  const cylZ = 5.5;
  const meshTex = tex.mesh();
  meshTex.repeat.set(8, 5);
  const meshMat = createMaterial({
    map: meshTex,
    transparent: true,
    alphaTest: 0.12,
    side: T.DoubleSide,
    roughness: 0.4,
  });
  addMesh(
    new T.CylinderGeometry(2.05, 2.05, 6.4, 24, 1, true, Math.PI * 0.72, Math.PI * 1.56),
    meshMat,
    cylX,
    3.2,
    cylZ,
    false,
    false,
  );
  for (const pAng of [Math.PI * 0.28, Math.PI * 0.72]) {
    batcher.add({
      geo: new T.CylinderGeometry(0.06, 0.06, 6.4, 8),
      mat: createMaterial({ color: 0xc2d8e0, metalness: 0.55 }),
      x: cylX + Math.sin(pAng) * 2.05,
      y: 3.2,
      z: cylZ + Math.cos(pAng) * 2.05,
      cast: false,
    });
  }
  const ringItems: InstanceTransform[] = [];
  for (let r = 0; r < 5; r++) {
    ringItems.push({ x: cylX, y: 1.1 + r * 1.25, z: cylZ, rx: Math.PI / 2 });
  }
  addInstancedMeshes(ctx, new T.TorusGeometry(2.08, 0.05, 8, 24), createMaterial({ color: 0xd9f2f7 }), ringItems, false, false);

  interface CylPlate {
    m: ReturnType<typeof addMesh>;
    phase: number;
    y: number;
  }
  const cylPlates: CylPlate[] = [];
  const plateGeo = track(new T.CylinderGeometry(1.62, 1.62, 0.16, 20));
  const plateCols = [0x6fd8e6, 0xf29cb4, 0xf2d16b, 0x9b8ee8, 0x7be0b4, 0xf2a76b];
  for (let i = 0; i < 6; i++) {
    const pm = addMesh(
      plateGeo,
      createMaterial({ color: plateCols[i], roughness: 0.26 }),
      cylX,
      i * 1.2,
      cylZ,
      true,
      true,
    );
    cylPlates.push({ m: pm, phase: i * 1.2, y: i * 1.2 });
  }
  let ridingPlate: CylPlate | null = null;

  addBox(17.4, 0.25, 9.2, tileMat, 2.8, 5.28, 6.2, false, true, true);
  addBox(5.6, 0.25, 3.1, tileMat, -8.7, 5.28, 9.25, false, true, true);
  addBox(0.9, 0.18, 2.8, tileMat, -6.3, 5.31, 5.5, false, true, true);
  const railGlassMat = track(
    new T.MeshPhysicalMaterial({
      color: 0x90d0de,
      transparent: true,
      opacity: 0.34,
      roughness: 0.08,
      clearcoat: 1.0,
    }),
  );
  addBox(4.3, 1.0, 0.12, railGlassMat, -3.75, 5.9, 1.65, false, false, false);
  addBox(8.3, 1.0, 0.12, railGlassMat, 7.35, 5.9, 1.65, false, false, false);
  for (const rx of [-5.85, -3.75, -1.65, 3.25, 6.0, 8.7, 11.4]) {
    batcher.add({ geo: new T.CylinderGeometry(0.035, 0.035, 1.04, 8), mat: hoopStandMat, x: rx, y: 5.9, z: 1.65, cast: false });
  }
  colliders.push({
    minX: -5.9,
    maxX: -1.6,
    minZ: 1.55,
    maxZ: 1.75,
    minY: 5.4,
    maxY: 6.5,
    active: true,
  });
  colliders.push({
    minX: 3.2,
    maxX: 11.5,
    minZ: 1.55,
    maxZ: 1.75,
    minY: 5.4,
    maxY: 6.5,
    active: true,
  });
  addSign(
    2.8,
    0.68,
    tex.sign('↓ 可由此直接跳回一层', '#f2a74b', '#1e1b18', '下方无遮挡水垫区', false, 2.8 / 0.68),
    0.8,
    5.43,
    1.9,
    0,
    -Math.PI / 2,
  );
  addBox(9.2, 0.2, 5.4, createMaterial({ color: 0x3b8ca3 }), 3.2, 5.25, 6.2, false);
  batcher.addBox(9.4, 0.52, 0.26, rimMat, 3.2, 5.56, 3.5, { cast: false });
  batcher.addBox(9.4, 0.52, 0.26, rimMat, 3.2, 5.56, 8.9, { cast: false });
  batcher.addBox(0.26, 0.52, 5.66, rimMat, -1.45, 5.56, 6.2, { cast: false });
  batcher.addBox(0.26, 0.52, 5.66, rimMat, 7.85, 5.56, 6.2, { cast: false });
  const upperWater = addMesh(
    new T.PlaneGeometry(9.0, 5.2),
    createMaterial({
      color: 0x52dcf2,
      map: waterTex,
      transparent: true,
      opacity: 0.72,
      roughness: 0.08,
    }),
    3.2,
    5.74,
    6.2,
    false,
    false,
  );
  upperWater.rotation.x = -Math.PI / 2;
  addMesh(new T.TorusGeometry(0.55, 0.16, 12, 22), createMaterial({ color: 0xf27d9b }), 2.0, 5.76, 5.6, false, false).rotation.x = Math.PI / 2;
  addMesh(new T.TorusGeometry(0.5, 0.15, 12, 22), createMaterial({ color: 0xf2cf5c }), 4.6, 5.76, 6.8, false, false).rotation.x = Math.PI / 2;

  for (const [cx, cz, col] of [
    [-4.2, 8.8, 0xf287a4],
    [9.8, 8.5, 0x89dbad],
    [-2.5, 3.2, 0xb18ce8],
  ]) {
    addParasolAndChair(cx, 5.4, cz, col);
  }
  batcher.add({ geo: new T.CylinderGeometry(0.035, 0.035, 1.25, 8), mat: rimMat, x: -4.55, y: 6.02, z: 1.72 });
  batcher.add({ geo: new T.CylinderGeometry(0.035, 0.035, 1.25, 8), mat: rimMat, x: -2.45, y: 6.02, z: 1.72 });
  addDoubleSign(
    2.4,
    0.9,
    tex.sign('二层水上乐园', '#eefafd', '#216170', '直上圆筒可升至本层', false, 2.4 / 0.9),
    -3.5,
    6.6,
    1.72,
    0,
    0x2b5e6b,
  );
  batcher.flush();

  let jumping = 0;
  updaters.push((dt, t) => {
    portalRing.rotation.y += dt * 1.5;
    waterMesh.position.y = 0.46 + Math.sin(t * 2.5) * 0.025;
    upperWater.position.y = 5.74 + Math.sin(t * 2.1 + 1.0) * 0.02;
    waterTex.offset.x = (t * 0.035) % 1;
    waterTex.offset.y = (t * 0.022) % 1;
    for (const p of cylPlates) {
      const raw = (p.phase + t * 1.05) % 7.2;
      p.y = raw - 0.3;
      p.m.position.y = p.y - 0.08;
      p.m.visible = p.y >= 0.0 && p.y <= 5.8;
    }
    if (jumping > 0) {
      jumping -= dt;
      const p = 1 - jumping / 1.4;
      dolphin.position.x = -2 + p * 4;
      dolphin.position.y = 0.25 + Math.sin(p * Math.PI) * 2.1;
      dolphin.rotation.x = -Math.cos(p * Math.PI) * 0.8;
    } else {
      dolphin.position.y = 0.25 + Math.sin(t * 2) * 0.08;
      dolphin.position.x = Math.sin(t * 0.6) * 1.5;
    }
  });

  const onCandy = (x: number, z: number) => x >= 5.5 && x <= 9.5 && z >= -4.5 && z <= -0.5;
  const inPool = (x: number, z: number) => Math.abs(x) <= 6.0 && z >= -9.8 && z <= -1.2;
  const onUpper = (x: number, z: number) =>
    (x >= -5.9 && x <= 11.5 && z >= 1.6 && z <= 10.8) ||
    (x >= -11.5 && x <= -5.9 && z >= 7.7 && z <= 10.8) ||
    (x >= -6.75 && x <= -5.85 && z >= 4.0 && z <= 7.0);
  const inUpperPool = (x: number, z: number) => x >= -1.4 && x <= 7.8 && z >= 3.5 && z <= 8.9;

  setHeightFn((x, z, standingY = 0) => {
    let best = 0;
    if (onUpper(x, z) && standingY >= 4.7) {
      ridingPlate = null;
      best = inUpperPool(x, z) ? 5.35 : 5.4;
    }
    if (Math.hypot(x - cylX, z - cylZ) <= 1.85) {
      if (
        ridingPlate &&
        ridingPlate.m.visible &&
        ridingPlate.y <= 5.65 &&
        Math.abs(ridingPlate.y - standingY) < 1.35
      ) {
        best = Math.max(best, ridingPlate.y);
      } else {
        ridingPlate = null;
        for (const p of cylPlates) {
          if (
            p.m.visible &&
            p.y <= 5.65 &&
            p.y >= standingY - 0.85 &&
            p.y <= standingY + 0.85 &&
            p.y > best
          ) {
            best = p.y;
            ridingPlate = p;
          }
        }
      }
    } else {
      ridingPlate = null;
    }
    if (best > 0) {
      return best;
    }
    if (onCandy(x, z) && standingY >= 1.3) {
      return 1.9;
    }
    if (inPool(x, z)) {
      return 0.12;
    }
    return 0;
  });
  setSurfaceFn((x, z, standingY = 0) => {
    if (onUpper(x, z) && standingY >= 4.7) {
      return inUpperPool(x, z) ? 'water' : 'stone';
    }
    if (onCandy(x, z)) {
      return 'stone';
    }
    return inPool(x, z) ? 'water' : 'stone';
  });

  addInteract('wp_tp', V(-7.5, 1.0, -1.5), '踏入水幕传送装置', '传送至糖果观演高台', () => {
    if (player.pos.y > 2.5) {
      return;
    }
    player.pos.set(7.5, 3.55, -2.5);
    player.vel.set(0, 0, 0);
    sfx.play('splash');
    showWhisper('凉丝丝的水汽掠过耳朵，人已经站上糖果高台！');
  });
  addInteract('wp_tp2', V(7.5, 2.5, -2.5), '从糖果高台传回地面', '返回表演池边', () => {
    if (player.pos.y < 2.5 || player.pos.y > 5.0) {
      return;
    }
    player.pos.set(-7.5, 1.65, 0.9);
    player.vel.set(0, 0, 0);
    sfx.play('splash');
    showWhisper('哗啦一下滑回池边地面，旁边网格圆筒里的升降板正一块块往上走。');
  });
  addInteract('wp_cyl', V(cylX + 2.1, 1.2, cylZ), '走进圆长筒升降台', '踏上移动升板前往二层', () => {
    const vis = cylPlates.filter((p) => p.m.visible && p.y >= 0.1 && p.y <= 5.1);
    const poolList = vis.length ? vis : cylPlates.filter((p) => p.m.visible);
    const lowP = poolList.length
      ? poolList.reduce((a, b) => (Math.abs(b.y - 0.8) < Math.abs(a.y - 0.8) ? b : a))
      : cylPlates[0];
    if (!lowP.m.visible || lowP.y < 0.05 || lowP.y > 5.4) {
      showWhisper('升板刚走过去，稍微等一秒下一块就上来了。');
      return;
    }
    ridingPlate = lowP;
    player.pos.set(cylX, lowP.y + 1.65, cylZ);
    player.vel.set(0, 0, 0);
    player.onGround = true;
    sfx.play('splash');
    showWhisper('站稳在升板上，网格外面的风景慢慢往下沉，马上到二楼。');
  });
  addInteract('wp_show', V(0, 0.8, -0.6), '敲响表演池边铃', '触发跃圈水花', () => {
    jumping = 1.4;
    sfx.play('bell');
    addTimedRedirect(() => sfx.play('splash'), 520);
    showWhisper('水面哗地炸开白花，灰蓝海豚稳稳穿过了橙色浮圈。');
  });
  addInteract('wp_upper_bell', V(-2.2, 6.0, 2.2), '摇响二楼戏水池摇铃', '前方缺口可直接跳回一层', () => {
    sfx.play('chime');
    showWhisper('站在二层糖果看台边往下望，中间那块没装栏杆的缺口可以直接跳回一层。');
  });

  addCollectible('waterpark', 9.6, 5.75, 5.5, 0xf28aa8);
  setBounds({ minX: -11.4, maxX: 11.4, minZ: -9.2, maxZ: 10.4 });

  return {
    pos: V(0, 1.65, 3.6),
    yaw: 0,
    whisper: '网格圆筒里头有自动往上升的圆板，走进缺口站上去就能升到二层水上乐园。',
  };
}
