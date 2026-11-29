import type { SceneContext } from './sceneContext';
import type { SceneInitResult } from '../types/game';
import {
  addContactShadow,
  addInstancedMeshes,
  addLayeredSkyAndClouds,
  buildCamphorGrove,
  createBatcher,
} from '../engine/propKit';

export function buildBackyardScene(ctx: SceneContext): SceneInitResult {
  const {
    T,
    scene,
    player,
    state,
    tex,
    sfx,
    V,
    mkMesh,
    addMesh,
    addBox,
    addSign,
    addDoubleSign,
    createMaterial,
    addInteract,
    addCollectible,
    addTimedRedirect,
    colliders,
    updaters,
    sceneIdxById,
    loadScene,
    showWhisper,
    openModal,
    closeModal,
    setBounds,
    setHeightFn,
    setSurfaceFn,
    setAudioZone,
  } = ctx;

  setAudioZone('backyard');
  scene.background = new T.Color(0xa9bcc7);
  scene.fog = new T.FogExp2(0xafc2cc, 0.0075);
  addLayeredSkyAndClouds(ctx, {
    radius: 175,
    topHex: 0x4b7091,
    midHex: 0x99b6c7,
    botHex: 0xc2d2da,
    cloudHex: 0xdfe8ee,
    cloudAltHex: 0xc3d2de,
    cloudCount: 14,
    cloudAltitude: 42,
    cloudSpeed: 1.4,
    ridgeHex: 0x7b93a3,
    ridgeOpacity: 0.36,
  });
  scene.add(new T.HemisphereLight(0xd9e8f2, 0x4c5e52, 0.58));
  const dawnSun = new T.DirectionalLight(0xeef6fc, 0.68);
  dawnSun.position.set(-10, 18, 9);
  dawnSun.castShadow = true;
  scene.add(dawnSun);
  const softFill = new T.PointLight(0xd8e8f2, 0.4, 22);
  softFill.position.set(0, 4.2, -1.5);
  scene.add(softFill);

  const grassTex = tex.grass('#486842', '#375232');
  grassTex.repeat.set(8, 8);
  addBox(48, 0.2, 48, createMaterial({ map: grassTex, roughness: 0.95 }), 0, -0.25, 0, true, false, true);

  const pondWaterTex = tex.waterSurface();
  pondWaterTex.repeat.set(3, 2);
  addMesh(
    new T.PlaneGeometry(20, 12),
    createMaterial({
      color: 0x437280,
      map: pondWaterTex,
      roughness: 0.08,
      metalness: 0.26,
    }),
    0,
    -0.12,
    9.5,
    false,
    false,
  ).rotation.x = -Math.PI / 2;

  const batcher = createBatcher(ctx);
  const lilyMat = createMaterial({ color: 0x477341, roughness: 0.58 });
  const lotusBudMat = createMaterial({ color: 0xdfaebe, roughness: 0.46 });
  const pondRimMat = createMaterial({
    color: 0x7e8782,
    normalMap: tex.concreteNormal('by_rim', 1.2),
    roughness: 0.82,
  });
  const boulderMat = createMaterial({
    color: 0x6c736e,
    normalMap: tex.rockNormal('by_boulder', 2.4),
    roughness: 0.88,
  });
  batcher.addBox(20.4, 0.18, 0.45, pondRimMat, 0, -0.08, 3.55, { cast: false });
  for (const bx of [-7.5, -4.8, -2.6, 2.8, 5.6, 8.2]) {
    batcher.add({
      geo: new T.DodecahedronGeometry(0.42, 1),
      mat: boulderMat,
      x: bx,
      y: -0.02,
      z: 3.6 + (bx % 2) * 0.25,
      sx: 1.4,
      sy: 0.65,
      sz: 1.0,
    });
  }
  for (const [lx, lz, ls, bud] of [
    [-2.4, 6.4, 0.34, true],
    [2.1, 7.2, 0.28, false],
    [-1.2, 8.8, 0.38, true],
    [3.4, 6.2, 0.3, false],
    [-4.2, 7.6, 0.32, true],
    [4.6, 8.4, 0.35, false],
  ] as [number, number, number, boolean][]) {
    batcher.add({ geo: new T.CylinderGeometry(ls, ls, 0.02, 16), mat: lilyMat, x: lx, y: -0.1, z: lz, cast: false });
    if (bud) {
      batcher.add({ geo: new T.ConeGeometry(0.08, 0.18, 8), mat: lotusBudMat, x: lx, y: -0.02, z: lz, cast: false });
      batcher.add({ geo: new T.ConeGeometry(0.055, 0.15, 6), mat: lotusBudMat, x: lx + 0.03, y: -0.01, z: lz, rz: -0.25, cast: false });
    }
  }

  const koiGeo = new T.ConeGeometry(0.075, 0.36, 6);
  koiGeo.rotateX(Math.PI / 2);
  const koiSpecs = [
    { cx: -1.6, cz: 6.2, r: 1.5, sp: 0.7, col: 0xd95f32 },
    { cx: 1.8, cz: 7.4, r: 1.8, sp: -0.6, col: 0xe6e3d8 },
    { cx: 0.4, cz: 5.5, r: 1.2, sp: 0.85, col: 0xdf8435 },
  ];
  const koiInst = addInstancedMeshes(
    ctx,
    koiGeo,
    createMaterial({ color: 0xffffff, roughness: 0.28 }),
    koiSpecs.map((k) => ({ x: k.cx, y: -0.14, z: k.cz, color: k.col })),
    false,
    false,
  );
  const koiDummy = new T.Object3D();

  const facadeMat = createMaterial({
    map: tex.concrete('#b8bfbc', 0.14, 'by_wall'),
    normalMap: tex.concreteNormal('by_fn', 1.4),
    roughness: 0.84,
  });
  const trimStone = createMaterial({
    color: 0xa3aba8,
    normalMap: tex.concreteNormal('by_tn', 1.1),
    roughness: 0.74,
  });
  addBox(9.2, 5.2, 0.4, facadeMat, -5.95, 2.5, -7.25, true);
  addBox(9.2, 5.2, 0.4, facadeMat, 5.95, 2.5, -7.25, true);
  addBox(3.0, 2.2, 0.4, facadeMat, 0, 4.0, -7.25, true);
  batcher.addBox(22, 0.35, 3.6, createMaterial({ color: 0x9aa29f, roughness: 0.8 }), 0, 5.25, -8.8, { cast: false });
  batcher.addBox(22.4, 0.24, 0.55, trimStone, 0, 5.45, -7.05, { cast: false });
  for (const px of [-7.8, -4.5, -2.0, 2.0, 4.5, 7.8]) {
    batcher.addBox(0.38, 5.0, 0.16, trimStone, px, 2.5, -7.02);
    batcher.addBox(0.48, 0.24, 0.22, trimStone, px, 4.95, -7.02);
    batcher.addBox(0.48, 0.26, 0.22, trimStone, px, 0.13, -7.02);
  }
  const winGlass = ctx.track(
    new T.MeshPhysicalMaterial({
      color: 0x8cb2c2,
      transparent: true,
      opacity: 0.44,
      roughness: 0.08,
      clearcoat: 1.0,
    }),
  );
  for (const wx of [-6.1, 6.1]) {
    batcher.addBox(1.8, 2.8, 0.12, trimStone, wx, 2.2, -7.02);
    batcher.addBox(0.06, 2.6, 0.14, trimStone, wx, 2.2, -6.98);
    batcher.addBox(1.6, 0.06, 0.14, trimStone, wx, 2.2, -6.98);
    addBox(1.55, 2.55, 0.08, winGlass, wx, 2.2, -7.0, false, false, false);
  }

  const marbleTex = tex.tiles('#c9ceca', '#bec5c2', '#949c99', 2, 'by_marble');
  marbleTex.repeat.set(1, 6);
  const marbleNrm = tex.tileNormal(2, 'by_mn', 1.2);
  marbleNrm.repeat.set(1, 6);
  addBox(
    1.8,
    0.16,
    9.2,
    createMaterial({ map: marbleTex, normalMap: marbleNrm, roughness: 0.24, metalness: 0.14 }),
    0,
    -0.02,
    -2.5,
    false,
    true,
    true,
  );

  const curbMat = createMaterial({ color: 0x7a827d, normalMap: tex.concreteNormal('by_cn', 1.2), roughness: 0.8 });
  addBox(1.45, 0.46, 9.2, curbMat, -1.62, 0.21, -2.5, true);
  addBox(1.45, 0.46, 9.2, curbMat, 1.62, 0.21, -2.5, true);
  addBox(4.7, 0.46, 0.55, curbMat, 0, 0.21, 2.15, true);

  const brassMat = createMaterial({ color: 0xb08e4c, metalness: 0.82, roughness: 0.24 });
  const bollardMat = createMaterial({ color: 0x3b4244, metalness: 0.6, roughness: 0.36 });
  const bollardGlowMat = createMaterial({ color: 0xe8f2e4, emissive: 0xc2d6bc, emissiveIntensity: 0.72 });
  for (let pz = -6.5; pz <= 2.0; pz += 1.7) {
    batcher.add({ geo: new T.CylinderGeometry(0.025, 0.028, 0.76, 8), mat: brassMat, x: -0.88, y: 0.44, z: pz });
    batcher.add({ geo: new T.SphereGeometry(0.04, 8, 8), mat: brassMat, x: -0.88, y: 0.84, z: pz });
    batcher.add({ geo: new T.CylinderGeometry(0.025, 0.028, 0.76, 8), mat: brassMat, x: 0.88, y: 0.44, z: pz });
    batcher.add({ geo: new T.SphereGeometry(0.04, 8, 8), mat: brassMat, x: 0.88, y: 0.84, z: pz });
  }
  batcher.addBox(0.05, 0.05, 9.0, brassMat, -0.88, 0.82, -2.5);
  batcher.addBox(0.05, 0.05, 9.0, brassMat, 0.88, 0.82, -2.5);
  addBox(1.82, 0.05, 0.05, brassMat, 0, 0.82, 2.0, true);

  for (const lz of [-5.8, -2.5, 0.8]) {
    for (const lx of [-1.1, 1.1]) {
      batcher.add({ geo: new T.CylinderGeometry(0.06, 0.075, 0.22, 10), mat: bollardMat, x: lx, y: 0.55, z: lz, cast: false });
      batcher.add({ geo: new T.CylinderGeometry(0.065, 0.065, 0.06, 10), mat: bollardGlowMat, x: lx, y: 0.67, z: lz, cast: false });
      batcher.add({ geo: new T.CylinderGeometry(0.08, 0.02, 0.05, 10), mat: bollardMat, x: lx, y: 0.72, z: lz, cast: false });
      addContactShadow(ctx, lx, 0.44, lz, 0.35, 0.35, 0.3);
    }
  }

  const bushItems: { x: number; y: number; z: number; sx: number; sy: number; sz: number; color: number }[] = [];
  const flItems: { x: number; y: number; z: number; sx: number; sy: number; sz: number; color: number }[] = [];
  const dewItems: { x: number; y: number; z: number }[] = [];
  const purplePalette = [0x6b3fa0, 0x8354be, 0x552f88, 0x9c72d4, 0x7648b0];
  for (let i = 0; i < 44; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const fx = side * (1.18 + ((i * 37) % 100) / 96);
    const fz = -6.7 + (i / 44) * 8.4;
    const sc = 0.86 + (i % 3) * 0.2;
    bushItems.push({
      x: fx,
      y: 0.55,
      z: fz,
      sx: sc * 1.05,
      sy: sc * 0.88,
      sz: sc * 1.05,
      color: i % 3 === 0 ? 0x355932 : 0x41663b,
    });
    const baseHue = purplePalette[i % purplePalette.length];
    const altHue = i % 7 === 0 ? 0xb59ae3 : purplePalette[(i + 2) % purplePalette.length];
    const midHue = purplePalette[(i + 1) % purplePalette.length];
    const headX = fx - side * 0.1;
    const headY = 0.78 + (i % 3) * 0.05;
    flItems.push({ x: headX, y: headY + 0.04, z: fz, sx: 0.84, sy: 0.72, sz: 0.84, color: baseHue });
    flItems.push({ x: headX - side * 0.09, y: headY - 0.04, z: fz + 0.09, sx: 0.68, sy: 0.64, sz: 0.68, color: altHue });
    flItems.push({ x: headX + side * 0.08, y: headY - 0.04, z: fz - 0.09, sx: 0.65, sy: 0.62, sz: 0.65, color: midHue });
    flItems.push({ x: headX - side * 0.06, y: headY - 0.05, z: fz - 0.08, sx: 0.6, sy: 0.58, sz: 0.6, color: purplePalette[(i + 3) % purplePalette.length] });
    flItems.push({ x: headX + side * 0.07, y: headY + 0.02, z: fz + 0.07, sx: 0.58, sy: 0.56, sz: 0.58, color: purplePalette[(i + 4) % purplePalette.length] });
    if (i % 2 === 0) {
      dewItems.push({ x: headX, y: headY + 0.14, z: fz });
    }
  }
  addInstancedMeshes(ctx, new T.IcosahedronGeometry(0.32, 1), createMaterial({ color: 0xffffff, roughness: 0.62 }), bushItems, false, true);
  addInstancedMeshes(ctx, new T.IcosahedronGeometry(0.115, 2), createMaterial({ color: 0xffffff, roughness: 0.48 }), flItems, false, false);
  addInstancedMeshes(ctx, new T.SphereGeometry(0.025, 6, 6), createMaterial({ color: 0xeef6ff, roughness: 0.12, metalness: 0.2 }), dewItems, false, false);

  buildCamphorGrove(
    ctx,
    [[-7.5, -2.5], [7.5, -2.0], [-9.5, 4.5], [9.2, 5.2], [-6.5, 14.5], [6.8, 15.0]].map(([x, z]) => ({
      x,
      y: -0.15,
      z,
      scale: 0.9,
      solid: false,
    })),
    true,
  );

  const sunCone = addMesh(
    new T.CylinderGeometry(1.1, 2.3, 6.6, 16, 1, true),
    createMaterial({ color: 0xdce9f2, transparent: true, opacity: 0.045, side: T.DoubleSide, depthWrite: false }),
    -0.4,
    2.8,
    -2.2,
    false,
    false,
  );
  sunCone.rotation.z = -0.24;

  batcher.add({ geo: new T.CylinderGeometry(0.035, 0.035, 1.35, 8), mat: brassMat, x: -0.72, y: 0.67, z: 1.78 });
  batcher.add({ geo: new T.CylinderGeometry(0.035, 0.035, 1.35, 8), mat: brassMat, x: 0.72, y: 0.67, z: 1.78 });
  addDoubleSign(
    1.8,
    0.72,
    tex.sign('博物馆后院 · 清晨小路', '#e7efe9', '#1e3026', '露水未干 · 轻步慢行', false, 1.8 / 0.72),
    0,
    1.28,
    1.78,
    Math.PI,
    0x3b4840,
  );

  batcher.addBox(0.22, 3.1, 0.22, brassMat, -1.35, 1.55, -7.1);
  batcher.addBox(0.22, 3.1, 0.22, brassMat, 1.35, 1.55, -7.1);
  batcher.addBox(2.92, 0.24, 0.24, brassMat, 0, 3.0, -7.1);
  addBox(0.16, 3.1, 2.5, facadeMat, -1.35, 1.55, -8.35, true);
  addBox(0.16, 3.1, 2.5, facadeMat, 1.35, 1.55, -8.35, true);
  addBox(2.8, 3.1, 0.16, facadeMat, 0, 1.55, -9.55, true);

  batcher.addBox(0.22, 0.38, 0.08, brassMat, 1.65, 1.25, -7.02);
  batcher.add({ geo: new T.CylinderGeometry(0.03, 0.03, 0.03, 8), mat: createMaterial({ color: 0xffe4a0, emissive: 0xffc65c, emissiveIntensity: 0.9 }), x: 1.65, y: 1.3, z: -6.97 });
  batcher.addBox(0.98, 0.48, 0.04, brassMat, 2.08, 1.88, -7.02);
  addSign(
    0.92,
    0.44,
    tex.sign('1F · 后院', '#c9a661', '#211a10', 'B2 车库 / B4 溶洞', false, 0.92 / 0.44),
    2.08,
    1.88,
    -6.98,
  );
  batcher.flush();

  const elevCabin = new T.Group();
  const cFloor = mkMesh(new T.BoxGeometry(2.4, 0.12, 2.3), createMaterial({ map: marbleTex, roughness: 0.28 }), 0, 0.06, 0, false, true);
  const cCeil = mkMesh(new T.BoxGeometry(2.4, 0.14, 2.3), createMaterial({ color: 0xcbd2cb, roughness: 0.7 }), 0, 2.92, 0, false, false);
  const cBack = mkMesh(new T.BoxGeometry(2.4, 2.9, 0.14), createMaterial({ color: 0xb6c0bb, roughness: 0.65 }), 0, 1.48, -1.15, false, false);
  const cLeft = mkMesh(new T.BoxGeometry(0.14, 2.9, 2.3), createMaterial({ color: 0xb6c0bb, roughness: 0.65 }), -1.18, 1.48, 0, false, false);
  const cRight = mkMesh(new T.BoxGeometry(0.14, 2.9, 2.3), createMaterial({ color: 0xb6c0bb, roughness: 0.65 }), 1.18, 1.48, 0, false, false);
  const cRail = mkMesh(new T.CylinderGeometry(0.025, 0.025, 2.1, 8), brassMat, 0, 0.92, -1.02, false, false);
  cRail.rotation.z = Math.PI / 2;
  const cPanel = mkMesh(new T.BoxGeometry(0.05, 0.42, 0.22), brassMat, 1.09, 1.25, 0.72, false, false);
  const cDoor = mkMesh(
    new T.BoxGeometry(2.15, 2.72, 0.1),
    createMaterial({ color: 0xd0dcda, transparent: true, opacity: 0.62, roughness: 0.35 }),
    2.1,
    1.42,
    1.15,
    false,
    false,
  );
  const cBulb = mkMesh(
    new T.SphereGeometry(0.09, 10, 10),
    createMaterial({ color: 0xffdfb0, emissive: 0xffc670, emissiveIntensity: 0.55 }),
    0,
    2.78,
    0,
    false,
    false,
  );
  const elevLight = new T.PointLight(0xffdfb0, 0.55, 6);
  elevLight.position.set(0, 2.65, 0);
  elevCabin.add(cFloor, cCeil, cBack, cLeft, cRight, cRail, cPanel, cDoor, cBulb, elevLight);
  elevCabin.position.set(0, -0.02, -8.3);
  scene.add(elevCabin);

  const doorCol = { minX: -1.15, maxX: 1.15, minZ: -7.18, maxZ: -7.02, minY: 0, maxY: 2.85, active: false };
  colliders.push(doorCol);

  let elevOpen = true;
  let elevPending = false;
  let wasOutsideCabin = false;
  let elevModalOpen = false;

  const isInCabin = () => Math.abs(player.pos.x) < 1.12 && player.pos.z < -7.35;

  function rideElevatorTo(target: 'garage' | 'cave') {
    if (elevPending || !isInCabin()) {
      return;
    }
    elevPending = true;
    elevModalOpen = false;
    closeModal();
    elevOpen = false;
    sfx.play('click');
    showWhisper(
      target === 'garage'
        ? '磨砂玻璃门轻咔合上，小电梯稳稳往下沉向 B2 地下车库……'
        : '磨砂玻璃门轻咔合上，小电梯缓缓降回湿冷的 B4 幽深洞穴……',
    );
    addTimedRedirect(() => {
      elevPending = false;
      const idx = sceneIdxById(target);
      if (idx !== -1) {
        if (target === 'garage') {
          state.pendingSpawn = { pos: V(8.4, 1.75, 12.8), yaw: 0 };
          loadScene(idx);
          showWhisper('门轻咔滑开，门外是亮堂的 B2 地下车库。');
        } else {
          state.pendingSpawn = { pos: V(0, 1.77, -12.1), yaw: Math.PI };
          loadScene(idx);
          showWhisper('电梯停稳，又回到了 B4 幽深洞穴的北端。');
        }
      }
    }, 680);
  }

  function openFloorSelector() {
    if (elevPending || !isInCabin()) {
      return;
    }
    elevModalOpen = true;
    sfx.play('click');
    openModal(
      '1F · 电梯楼层选择',
      '黄铜面板上亮着另外两层按键。请选择要前往的楼层，或开关电梯门：',
      [
        { label: '前往 B2 · 地下车库', fn: () => rideElevatorTo('garage') },
        { label: '前往 B4 · 幽深洞穴', fn: () => rideElevatorTo('cave') },
        {
          label: elevOpen ? '关闭电梯门' : '打开电梯门',
          fn: () => {
            elevOpen = !elevOpen;
            wasOutsideCabin = false;
            elevModalOpen = false;
            sfx.play('click');
            closeModal();
          },
        },
      ],
      { meta: '博物馆后院小电梯 · 清晨微光中' },
    );
  }

  updaters.push((dt, t) => {
    pondWaterTex.offset.x = (t * 0.015) % 1;
    if (koiInst) {
      for (let i = 0; i < koiSpecs.length; i++) {
        const k = koiSpecs[i];
        const a = t * k.sp + i * 2.1;
        const kx = k.cx + Math.cos(a) * k.r;
        const kz = k.cz + Math.sin(a) * k.r * 0.7;
        koiDummy.position.set(kx, -0.145, kz);
        koiDummy.rotation.set(0, -a + (k.sp > 0 ? 0 : Math.PI), 0);
        koiDummy.updateMatrix();
        koiInst.setMatrixAt(i, koiDummy.matrix);
      }
      koiInst.instanceMatrix.needsUpdate = true;
    }
    const inCabin = isInCabin();
    if (!inCabin && elevModalOpen) {
      elevModalOpen = false;
      closeModal();
    }
    if (!inCabin && player.pos.z > -6.8) {
      wasOutsideCabin = true;
    }
    if (inCabin && wasOutsideCabin && elevOpen && !elevPending) {
      elevOpen = false;
      wasOutsideCabin = false;
      sfx.play('click');
      showWhisper('走进轿厢后，磨砂玻璃门自动合拢；按 [E] 选择楼层或重新开门。');
    }
    cDoor.position.x += ((elevOpen ? 2.1 : 0) - cDoor.position.x) * Math.min(1, dt * 4.2);
    doorCol.active = cDoor.position.x <= 1.1;
  });

  addInteract(
    'by_elev_btn',
    V(1.65, 1.25, -6.75),
    '按后院小电梯门外按钮',
    '打开磨砂玻璃门进入轿厢',
    () => {
      if (elevPending) {
        return;
      }
      elevOpen = !elevOpen;
      sfx.play('click');
      showWhisper(elevOpen ? '磨砂玻璃门轻咔滑开，走进去后门会自动关上。' : '玻璃门轻轻合拢。');
    },
    { radius: 0.9, getLabel: () => (elevOpen ? '关闭后院小电梯门' : '打开后院小电梯门') },
  );
  addInteract('by_elev_in', V(0, 1.45, -7.55), '按下轿厢楼层按键', '选择前往 B2 车库、B4 洞穴或开关门', openFloorSelector, {
    radius: 1.4,
    canInteract: isInCabin,
  });
  addInteract('by_flowers', V(-0.9, 0.7, -3.0), '俯身看看沾着露水的紫绣球与蕨叶', '摸一把清晨石沿', () => {
    sfx.play('grass');
    showWhisper('一簇簇紫盈盈的绣球花沾着早露，指尖轻碰便滑下几滴清凉水珠。');
  });

  addCollectible('backyard', 0, 0.72, 1.1, 0xf2f7f2);
  setBounds({ minX: -2.2, maxX: 2.2, minZ: -9.1, maxZ: 2.0 });
  setHeightFn((x, z) => (Math.abs(x) < 1.25 && z < -7.0 ? 0.1 : 0.06));
  setSurfaceFn(() => 'marble');

  return {
    pos: V(0, 1.75, -7.8),
    yaw: Math.PI,
    whisper: '磨砂玻璃门轻咔滑开，柔和的清晨灰蓝微光里，步道两侧开满了紫色绣球花。',
  };
}
