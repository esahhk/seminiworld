import * as THREE from 'three/webgpu';
import type { SceneContext } from './sceneContext';
import type { AudioZone, SceneInitResult } from '../types/game';
import {
  addContactShadow,
  addInstancedMeshes,
  createBatcher,
  type InstanceTransform,
} from '../engine/propKit';

export function buildCaveScene(ctx: SceneContext): SceneInitResult {
  const {
    T,
    scene,
    player,
    state,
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
    activeIntervals,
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
    awardAchievement,
  } = ctx;

  setAudioZone('cave');
  let activeZone: AudioZone = 'cave';
  let reachedCommercial = false;

  scene.background = new T.Color(0x16212b);
  scene.fog = new T.FogExp2(0x192530, 0.0115);
  scene.add(new T.HemisphereLight(0x8eb8cf, 0x3a434a, 1.05));
  scene.add(new T.AmbientLight(0x526776, 0.52));

  const lantern = new T.PointLight(0xffc078, 2.35, 19);
  lantern.position.set(-1.35, 1.65, 2.5);
  scene.add(lantern);

  const poolGlow = new T.PointLight(0x57cce0, 1.75, 17);
  poolGlow.position.set(1.1, 1.35, -3.5);
  scene.add(poolGlow);

  const tunnelEarlyLight = new T.PointLight(0xffc988, 1.75, 34);
  tunnelEarlyLight.position.set(0, 3.4, 22);
  scene.add(tunnelEarlyLight);

  const tunnelMidLight = new T.PointLight(0xffb86b, 2.2, 42);
  tunnelMidLight.position.set(0, 3.6, 48);
  scene.add(tunnelMidLight);

  const tunnelLateLight = new T.PointLight(0xffd296, 1.85, 34);
  tunnelLateLight.position.set(0, 3.3, 74);
  scene.add(tunnelLateLight);

  const junctionLight = new T.PointLight(0xffe1ad, 2.4, 48);
  junctionLight.position.set(0, 8.2, 106);
  scene.add(junctionLight);

  const streetEastLight = new T.PointLight(0xffd092, 2.1, 46);
  streetEastLight.position.set(42, 8.2, 107);
  scene.add(streetEastLight);

  const mallAtriumLight = new T.PointLight(0xf6f8fc, 2.6, 54);
  mallAtriumLight.position.set(-93, 12.2, 107);
  scene.add(mallAtriumLight);

  const batcher = createBatcher(ctx);
  const bump = tex.bumpNoise('cave_b', 34);
  const rockNorm = tex.rockNormal('cave_rn', 2.4);
  rockNorm.repeat.set(3, 3);
  const rockTex = tex.concrete('#515d68', 0.24, 'cave_limestone_v2');
  rockTex.repeat.set(3, 3);
  const rockMat = createMaterial({
    map: rockTex,
    normalMap: rockNorm,
    bumpMap: bump,
    bumpScale: 0.025,
    roughness: 0.88,
    metalness: 0.06,
    side: T.DoubleSide,
  });
  const wetRockMat = createMaterial({
    map: tex.concrete('#43515d', 0.2, 'cave_wet_v2'),
    normalMap: rockNorm,
    bumpMap: bump,
    bumpScale: 0.018,
    roughness: 0.34,
    metalness: 0.16,
  });
  const shelfRockMat = createMaterial({
    color: 0x5c6973,
    normalMap: rockNorm,
    bumpMap: bump,
    bumpScale: 0.02,
    roughness: 0.82,
  });
  const floorTex = tex.concrete('#4d575f', 0.22, 'cave_fl_v2');
  floorTex.repeat.set(2, 30);
  const floorMat = createMaterial({
    map: floorTex,
    normalMap: rockNorm,
    bumpMap: bump,
    bumpScale: 0.015,
    roughness: 0.56,
    metalness: 0.1,
  });

  addBox(7.8, 0.4, 112.0, floorMat, 0, -0.2, 43.0, false, false, true);
  addBox(2.5, 6.2, 1.2, rockMat, -2.55, 3.0, -11.4, true, false, true);
  addBox(2.5, 6.2, 1.2, rockMat, 2.55, 3.0, -11.4, true, false, true);
  addBox(2.9, 3.1, 1.2, rockMat, 0, 4.6, -11.4, true, false, true);

  function buildORockTube(
    lenZ: number,
    zCenter: number,
    rSouth: number,
    rNorth: number,
    radialSegs: number,
    heightSegs: number,
    amp: number,
  ) {
    const geo = new T.CylinderGeometry(rSouth, rNorth, lenZ, radialSegs, heightSegs, true);
    geo.rotateX(Math.PI / 2);
    const pos = geo.attributes.position;
    const uvAttr = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      const z = pos.getZ(i);
      y *= 0.94;
      const worldZ = z + zCenter;
      const ang = Math.atan2(y, x);
      const wave =
        Math.sin(worldZ * 0.37 + ang * 3) * amp * 0.55 +
        Math.cos(worldZ * 0.71 - ang * 5) * amp * 0.3 +
        Math.sin(worldZ * 1.3 + ang * 2) * amp * 0.15;
      const rScale = 1 + wave;
      x *= rScale;
      y = y * rScale + 2.02;
      if (y < -0.22) {
        y = -0.22;
      }
      pos.setXYZ(i, x, y, z);
      if (uvAttr) {
        uvAttr.setXY(i, uvAttr.getX(i) * 2.5, worldZ * 0.14);
      }
    }
    if (uvAttr) {
      uvAttr.needsUpdate = true;
    }
    geo.computeVertexNormals();
    addMesh(geo, rockMat, 0, 0, zCenter, false, true);
  }

  buildORockTube(98.0, 37.3, 3.25, 3.25, 28, 56, 0.12);
  buildORockTube(12.6, 92.2, 2.18, 3.25, 24, 14, 0.1);

  const archItems: InstanceTransform[] = [];
  const stalactiteItems: InstanceTransform[] = [];
  const stalagmiteItems: InstanceTransform[] = [];
  const guideBoxItems: InstanceTransform[] = [];
  const guideBulbItems: InstanceTransform[] = [];

  for (let i = 0; i < 24; i++) {
    const rz = -9.2 + i * 4.05;
    if (rz <= 85) {
      archItems.push({
        x: 0,
        y: 2.05,
        z: rz,
        ry: Math.sin(i * 1.9) * 0.04,
        sx: 1.0,
        sy: 0.95,
        sz: 1.15,
      });
      for (const side of [-1, 1] as const) {
        const scaleY = 0.55 + ((i * 7 + (side > 0 ? 3 : 0)) % 5) * 0.16;
        stalactiteItems.push({
          x: side * (1.32 + (i % 2) * 0.38),
          y: 4.86,
          z: rz + 0.4 * side,
          rx: Math.PI,
          sx: 0.72,
          sy: scaleY,
          sz: 0.72,
        });
      }
      if (i % 3 === 1 && rz > 2) {
        stalagmiteItems.push({ x: -2.42, y: 0.0, z: rz, sx: 0.82, sy: 0.92, sz: 0.82 });
      }
      if (i % 4 === 2 && rz > 4) {
        stalagmiteItems.push({ x: 2.42, y: 0.0, z: rz, sx: 0.85, sy: 1.1, sz: 0.85 });
      }
    }
    if (rz > -8 && rz < 95 && i % 2 === 0) {
      const gx = rz > 84 ? -1.48 : -2.28;
      guideBoxItems.push({ x: gx, y: 0.22, z: rz });
      guideBulbItems.push({ x: gx, y: 0.38, z: rz });
    }
  }

  for (let tZ = 87.5; tZ <= 97.5; tZ += 2.5) {
    const u = (tZ - 86) / 12;
    const sc = 0.96 - u * 0.3;
    archItems.push({ x: 0, y: 2.02, z: tZ, sx: sc, sy: sc * 0.92, sz: 0.95 });
  }

  addInstancedMeshes(ctx, new T.TorusGeometry(2.88, 0.22, 8, 22, Math.PI * 1.22), wetRockMat, archItems, false, false);

  const stalProfile = [
    new T.Vector2(0.0, 0.0),
    new T.Vector2(0.24, 0.0),
    new T.Vector2(0.18, 0.35),
    new T.Vector2(0.11, 0.85),
    new T.Vector2(0.05, 1.35),
    new T.Vector2(0.0, 1.55),
  ];
  const stalGeo = new T.LatheGeometry(stalProfile, 10);
  addInstancedMeshes(ctx, stalGeo, shelfRockMat, stalactiteItems, false, false);
  addInstancedMeshes(ctx, stalGeo, wetRockMat, stalagmiteItems, false, false);

  const plankMat = createMaterial({
    map: tex.wood('#6b5038', '#473322', 'cave_walk_v2'),
    normalMap: tex.woodNormal('cave_wn', 1.6),
    roughness: 0.9,
  });
  const plankItems: InstanceTransform[] = [];
  for (let pz = -7.8; pz <= 84.5; pz += 0.72) {
    plankItems.push({ x: -0.75, y: 0.025, z: pz, ry: Math.sin(pz) * 0.03 });
  }
  addInstancedMeshes(ctx, new T.BoxGeometry(1.38, 0.04, 0.52), plankMat, plankItems, false, true);
  batcher.addBox(0.09, 0.05, 92.6, plankMat, -1.25, 0.015, 38.4, { cast: false });
  batcher.addBox(0.09, 0.05, 92.6, plankMat, -0.25, 0.015, 38.4, { cast: false });

  const crystalMat = track(
    new T.MeshPhysicalMaterial({
      color: 0x7bdcf0,
      emissive: 0x2f8fa3,
      emissiveIntensity: 0.68,
      roughness: 0.14,
      metalness: 0.15,
      clearcoat: 1.0,
    }),
  );
  const crystalItems: InstanceTransform[] = [
    { x: 2.1, y: 0.35, z: -5.8, rx: 0.2, ry: 0.6, rz: 0.15, sx: 0.85, sy: 1.45, sz: 0.85 },
    { x: 2.28, y: 0.26, z: -5.45, rx: 0.1, ry: 1.4, rz: -0.1, sx: 0.56, sy: 0.95, sz: 0.56 },
    { x: 1.88, y: 0.24, z: -6.05, rx: -0.15, ry: 2.1, rz: 0.2, sx: 0.5, sy: 0.88, sz: 0.5 },
    { x: -2.15, y: 0.32, z: -4.4, rx: 0.25, ry: 0.9, rz: 0.12, sx: 0.65, sy: 1.15, sz: 0.65 },
    { x: 2.05, y: 0.36, z: 32.0, rx: 0.18, ry: 0.8, rz: -0.14, sx: 0.9, sy: 1.5, sz: 0.9 },
    { x: -2.02, y: 0.32, z: 62.4, rx: -0.18, ry: 1.7, rz: 0.16, sx: 0.8, sy: 1.35, sz: 0.8 },
  ];
  addInstancedMeshes(ctx, new T.OctahedronGeometry(0.26, 0), crystalMat, crystalItems, false, false);

  const guideGlowMat = createMaterial({
    color: 0xffe0a8,
    emissive: 0xffa84c,
    emissiveIntensity: 1.05,
  });
  addInstancedMeshes(
    ctx,
    new T.BoxGeometry(0.18, 0.26, 0.18),
    createMaterial({ color: 0x3b352d }),
    guideBoxItems,
    false,
    false,
  );
  addInstancedMeshes(
    ctx,
    new T.SphereGeometry(0.068, 8, 8),
    guideGlowMat,
    guideBulbItems,
    false,
    false,
  );

  addBox(1.85, 0.14, 9.2, wetRockMat, 1.65, 0.05, -3.0, false, false, true);
  const riverWaterTex = tex.waterSurface();
  const poolSurface = addMesh(
    new T.PlaneGeometry(1.55, 8.6),
    track(
      new T.MeshPhysicalMaterial({
        color: 0x2e8fa3,
        map: riverWaterTex,
        emissive: 0x1a5f70,
        emissiveIntensity: 0.58,
        roughness: 0.08,
        clearcoat: 1.0,
      }),
    ),
    1.65,
    0.135,
    -3.0,
    false,
    false,
  );
  poolSurface.rotation.x = -Math.PI / 2;

  addBox(0.68, 0.36, 0.68, shelfRockMat, -1.65, 0.18, 2.5, true, false, true);
  addContactShadow(ctx, -1.65, 0, 2.5, 0.95, 0.95, 0.38);
  const lanternFrameMat = createMaterial({ color: 0x2a3036, metalness: 0.68, roughness: 0.3 });
  const lanternProfile = [
    new T.Vector2(0.0, 0.0),
    new T.Vector2(0.16, 0.0),
    new T.Vector2(0.15, 0.04),
    new T.Vector2(0.12, 0.07),
    new T.Vector2(0.0, 0.07),
  ];
  batcher.add({ geo: new T.LatheGeometry(lanternProfile, 12), mat: lanternFrameMat, x: -1.65, y: 0.36, z: 2.5, cast: false });
  addCylinder(
    0.11,
    0.13,
    0.26,
    12,
    createMaterial({ color: 0xe3a84f, emissive: 0xff9230, emissiveIntensity: 0.98 }),
    -1.65,
    0.55,
    2.5,
    false,
    false,
  );
  batcher.add({ geo: new T.CylinderGeometry(0.16, 0.12, 0.07, 12), mat: lanternFrameMat, x: -1.65, y: 0.71, z: 2.5, cast: false });
  batcher.add({ geo: new T.TorusGeometry(0.14, 0.01, 6, 14, Math.PI), mat: lanternFrameMat, x: -1.65, y: 0.72, z: 2.5, cast: false });

  const brassMat = createMaterial({ color: 0xc29e58, metalness: 0.78, roughness: 0.24 });
  const stoneFrameMat = createMaterial({ color: 0x6f797e, normalMap: rockNorm, roughness: 0.85 });
  const elevDoorZ = -11.1;
  batcher.addBox(0.22, 3.2, 0.22, brassMat, -1.35, 1.6, elevDoorZ, { cast: false });
  batcher.addBox(0.22, 3.2, 0.22, brassMat, 1.35, 1.6, elevDoorZ, { cast: false });
  batcher.addBox(2.92, 0.24, 0.24, brassMat, 0, 3.1, elevDoorZ, { cast: false });
  batcher.addBox(2.6, 0.16, 0.12, brassMat, 0, 3.3, elevDoorZ, { cast: false });
  addBox(0.16, 3.2, 2.5, stoneFrameMat, -1.35, 1.6, elevDoorZ - 1.25, true, false, true);
  addBox(0.16, 3.2, 2.5, stoneFrameMat, 1.35, 1.6, elevDoorZ - 1.25, true, false, true);
  addBox(2.8, 3.2, 0.16, stoneFrameMat, 0, 1.6, elevDoorZ - 2.45, true, false, true);

  batcher.addBox(0.2, 0.36, 0.08, brassMat, 1.68, 1.25, elevDoorZ + 0.08, { cast: false });
  batcher.addBox(1.06, 0.5, 0.05, stoneFrameMat, 2.02, 1.9, elevDoorZ + 0.06, { cast: false });
  addSign(
    1.0,
    0.44,
    tex.sign('B4 · 电梯间', '#c8a45b', '#221a0f', '1F 后院 / B2 车库', false, 1.0 / 0.44),
    2.02,
    1.9,
    elevDoorZ + 0.1,
  );

  const marbleFloorTex = tex.tiles('#d8dcd8', '#cfd5d2', '#a5aeab', 2, 'cave_mfl');
  const elevCabin = new T.Group();
  const cFloor = mkMesh(
    new T.BoxGeometry(2.4, 0.12, 2.3),
    createMaterial({ map: marbleFloorTex, normalMap: tex.tileNormal(2, 'cave_mfln', 1.2), roughness: 0.22 }),
    0,
    0.06,
    0,
    false,
    true,
  );
  const cCeil = mkMesh(
    new T.BoxGeometry(2.4, 0.14, 2.3),
    createMaterial({ color: 0xd8dfd8, roughness: 0.7 }),
    0,
    2.92,
    0,
    false,
    false,
  );
  const cWallMat = createMaterial({ color: 0xc2cbc6, roughness: 0.65 });
  const cBack = mkMesh(new T.BoxGeometry(2.4, 2.9, 0.14), cWallMat, 0, 1.48, -1.15, false, false);
  const cLeft = mkMesh(new T.BoxGeometry(0.14, 2.9, 2.3), cWallMat, -1.18, 1.48, 0, false, false);
  const cRight = mkMesh(new T.BoxGeometry(0.14, 2.9, 2.3), cWallMat, 1.18, 1.48, 0, false, false);
  const cRail = mkMesh(new T.CylinderGeometry(0.025, 0.025, 1.8, 8), brassMat, 0, 0.96, -1.04, false, false);
  cRail.rotation.z = Math.PI / 2;
  const cDoor = mkMesh(
    new T.BoxGeometry(2.15, 2.72, 0.1),
    track(
      new T.MeshPhysicalMaterial({
        color: 0xdce6e4,
        transparent: true,
        opacity: 0.64,
        roughness: 0.24,
        clearcoat: 1.0,
      }),
    ),
    0,
    1.42,
    1.15,
    false,
    false,
  );
  const cBulb = mkMesh(
    new T.SphereGeometry(0.1, 10, 10),
    createMaterial({ color: 0xffdfb0, emissive: 0xffc670, emissiveIntensity: 0.78 }),
    0,
    2.78,
    0,
    false,
    false,
  );
  const elevLight = new T.PointLight(0xffdfb0, 0.98, 8);
  elevLight.position.set(0, 2.65, 0);
  elevCabin.add(cFloor, cCeil, cBack, cLeft, cRight, cRail, cDoor, cBulb, elevLight);
  elevCabin.position.set(0, 0, elevDoorZ - 1.2);
  scene.add(elevCabin);

  const streetPavTex = tex.pavement('#82878c', '#74797e', 'cave_st_pav');
  streetPavTex.repeat.set(38, 5);
  const streetPavMat = createMaterial({
    map: streetPavTex,
    normalMap: tex.concreteNormal('cave_st_pn', 1.4),
    roughness: 0.78,
  });
  addBox(148.0, 0.3, 19.6, streetPavMat, 0, -0.15, 107.0, false, false, true);

  const streetStripTex = tex.tiles('#9da2a6', '#91969a', '#64686d', 4, 'cave_st_strip');
  streetStripTex.repeat.set(28, 2);
  addBox(146.0, 0.04, 7.6, createMaterial({ map: streetStripTex, roughness: 0.62 }), 0, 0.015, 107.0, false, false, true);

  const cavernVaultMat = createMaterial({
    map: tex.concrete('#2f3740', 0.2, 'cave_vault'),
    normalMap: rockNorm,
    roughness: 0.84,
  });
  addBox(152.0, 0.9, 25.0, cavernVaultMat, 0, 11.4, 107.0, false, false, false);
  const vaultRibMat = createMaterial({ color: 0x262d34, metalness: 0.56, roughness: 0.4 });
  const vaultBeamItems: InstanceTransform[] = [];
  const stringBulbItems: InstanceTransform[] = [];
  for (let vx = -72; vx <= 72; vx += 8) {
    vaultBeamItems.push({ x: vx, y: 10.6, z: 107.0 });
    stringBulbItems.push({ x: vx + 2, y: 8.6, z: 103.5 });
    stringBulbItems.push({ x: vx - 2, y: 8.6, z: 110.5 });
  }
  addInstancedMeshes(ctx, new T.BoxGeometry(0.65, 0.85, 22.0), vaultRibMat, vaultBeamItems, false, false);
  addInstancedMeshes(
    ctx,
    new T.SphereGeometry(0.14, 8, 8),
    createMaterial({ color: 0xffe8b8, emissive: 0xffc96e, emissiveIntensity: 1.25 }),
    stringBulbItems,
    false,
    false,
  );

  addBox(3.4, 1.2, 0.6, stoneFrameMat, -3.5, 3.2, 97.9, false, false, true);
  addBox(3.4, 1.2, 0.6, stoneFrameMat, 3.5, 3.2, 97.9, false, false, true);
  addBox(6.8, 2.2, 0.7, stoneFrameMat, 0, 5.2, 97.9, false, false, true);
  addSign(
    3.6,
    0.72,
    tex.sign('地下溶洞出口 · T字商业街', '#263038', '#f5e2b5', '← 眼镜店 · 大型商场  |  牙科诊所 · 商店街 →', false, 3.6 / 0.72),
    0,
    4.65,
    98.3,
    0,
  );

  const warmDisplayMat = createMaterial({
    color: 0xfff0cc,
    emissive: 0xf0ba66,
    emissiveIntensity: 0.72,
    roughness: 0.22,
  });
  const glassFrontMat = track(
    new T.MeshPhysicalMaterial({
      color: 0xbfe2ef,
      transparent: true,
      opacity: 0.36,
      roughness: 0.08,
      clearcoat: 1.0,
    }),
  );
  const steelTrimMat = createMaterial({ color: 0x2b3138, metalness: 0.68, roughness: 0.32 });

  interface ShopSpec {
    x: number;
    z: number;
    side: 'N' | 'S';
    name: string;
    sub: string;
    wallHex: number;
    awningHex: number;
    signBg: string;
    signFg: string;
    width: number;
    height: number;
  }

  const shops: ShopSpec[] = [
    { x: -14.0, z: 95.8, side: 'N', name: '明晰眼镜店 · OPTICAL', sub: '验光配镜 · 隐形眼镜护理', wallHex: 0xdce6ed, awningHex: 0x265c8a, signBg: '#1b3e5e', signFg: '#f4f8fc', width: 11.4, height: 6.4 },
    { x: -28.0, z: 95.8, side: 'N', name: '山洞杂货铺', sub: '日用百货 · 热饮零食', wallHex: 0xdfd3bf, awningHex: 0x8a5832, signBg: '#52341d', signFg: '#f7ead4', width: 11.4, height: 5.8 },
    { x: -42.0, z: 95.8, side: 'N', name: '巷口烧鸟居酒屋', sub: '炭烤串烧 · 深夜食堂', wallHex: 0x4b433d, awningHex: 0x992e28, signBg: '#261d1a', signFg: '#ffdca8', width: 11.4, height: 6.2 },
    { x: -56.5, z: 95.8, side: 'N', name: '旧书与手冲咖啡', sub: '二手书 · 手摇磨豆', wallHex: 0xc9beae, awningHex: 0x2f5e46, signBg: '#244535', signFg: '#f0eadb', width: 13.0, height: 6.6 },
    { x: 14.0, z: 95.8, side: 'N', name: '星光甜品工坊', sub: '舒芙蕾 · 现烤可颂', wallHex: 0xf0e1dc, awningHex: 0xb8526e, signBg: '#7a2c44', signFg: '#fff2f5', width: 11.4, height: 6.0 },
    { x: 28.5, z: 95.8, side: 'N', name: '地下街机游艺厅', sub: '音游 · 格斗摇杆 · 抓娃娃', wallHex: 0x32394a, awningHex: 0x4c4899, signBg: '#1d2238', signFg: '#a8e4ff', width: 12.2, height: 6.8 },
    { x: 43.5, z: 95.8, side: 'N', name: '手打博多拉面', sub: '豚骨浓汤 · 加面免费', wallHex: 0xd4c3ab, awningHex: 0x8f3a26, signBg: '#3b1f19', signFg: '#fae4bc', width: 12.0, height: 6.0 },
    { x: 59.0, z: 95.8, side: 'N', name: '地下鲜花铺 · FLORA', sub: '绣球切花 · 干燥花束', wallHex: 0xd8dfd5, awningHex: 0x457355, signBg: '#30543d', signFg: '#eef7ed', width: 13.0, height: 6.2 },
    { x: 12.0, z: 118.2, side: 'S', name: '微笑牙科诊所 · DENTAL', sub: '口腔检查 · 洁牙与正畸', wallHex: 0xe6f0ef, awningHex: 0x2f8782, signBg: '#1f5e5b', signFg: '#f2fcfb', width: 12.0, height: 6.5 },
    { x: -12.0, z: 118.2, side: 'S', name: '深夜关东煮小铺', sub: '萝卜鸡蛋魔芋丝', wallHex: 0xcdbca4, awningHex: 0x9c552b, signBg: '#4d2b16', signFg: '#ffebd1', width: 12.0, height: 5.9 },
    { x: -29.0, z: 118.2, side: 'S', name: '黑胶唱片行 · VINYL', sub: '二手LP · 试听座', wallHex: 0x484d56, awningHex: 0x3b4963, signBg: '#1c222e', signFg: '#e8d39e', width: 13.0, height: 6.4 },
    { x: -46.0, z: 118.2, side: 'S', name: '轻食茶室 · 清茗', sub: '焙茶拿铁 · 抹茶卷', wallHex: 0xd4dbd0, awningHex: 0x58784d, signBg: '#354d2d', signFg: '#f5f8f0', width: 13.0, height: 6.1 },
    { x: -62.0, z: 118.2, side: 'S', name: '24H 便利洗烘', sub: '自助烘干 · 休息长椅', wallHex: 0xd8e0e6, awningHex: 0x4c6f94, signBg: '#27405c', signFg: '#eef5fc', width: 12.0, height: 5.8 },
    { x: 29.0, z: 118.2, side: 'S', name: '复古文具与手账', sub: '钢笔墨水 · 便签贴纸', wallHex: 0xe3dac9, awningHex: 0x7d4c3b, signBg: '#4a291e', signFg: '#fbf1e4', width: 13.0, height: 6.2 },
    { x: 46.0, z: 118.2, side: 'S', name: '现炒茶餐厅', sub: '滑蛋饭 · 冻柠茶', wallHex: 0xd9cdb8, awningHex: 0x2d6b66, signBg: '#1c4744', signFg: '#ffe4a8', width: 13.0, height: 6.3 },
    { x: 62.5, z: 118.2, side: 'S', name: '东巷烘焙面包房', sub: '海盐卷 · 核桃欧包', wallHex: 0xe6d6be, awningHex: 0x8f5d32, signBg: '#523217', signFg: '#fff2de', width: 12.0, height: 6.0 },
  ];

  for (const sh of shops) {
    const dir = sh.side === 'N' ? 1 : -1;
    const faceZ = sh.z + dir * 1.95;
    const wallMat = createMaterial({
      color: sh.wallHex,
      normalMap: tex.concreteNormal('sh_w_' + sh.name, 1.1),
      roughness: 0.72,
    });
    const awnMat = createMaterial({ color: sh.awningHex, roughness: 0.65 });
    batcher.addBox(sh.width, sh.height, 3.8, wallMat, sh.x, sh.height / 2, sh.z, { cast: false });
    batcher.addBox(sh.width + 0.3, 0.32, 4.1, steelTrimMat, sh.x, sh.height + 0.16, sh.z, { cast: false });
    batcher.addBox(sh.width * 0.74, 2.35, 0.18, warmDisplayMat, sh.x - sh.width * 0.1, 1.45, faceZ - dir * 0.08, { cast: false });
    batcher.addBox(sh.width * 0.76, 2.45, 0.08, glassFrontMat, sh.x - sh.width * 0.1, 1.45, faceZ + dir * 0.04, { cast: false });
    batcher.addBox(1.4, 2.4, 0.12, steelTrimMat, sh.x + sh.width * 0.36, 1.25, faceZ + dir * 0.02, { cast: false });
    batcher.addBox(sh.width * 0.94, 0.24, 1.35, awnMat, sh.x, 3.35, faceZ + dir * 0.65, {
      rx: dir * 0.26,
      cast: false,
    });
    const sw = Math.min(sh.width * 0.78, 7.6);
    const shh = 1.05;
    addSign(
      sw,
      shh,
      tex.sign(sh.name, sh.signBg, sh.signFg, sh.sub, false, sw / shh),
      sh.x,
      4.38,
      faceZ + dir * 0.14,
      sh.side === 'N' ? 0 : Math.PI,
    );
  }

  for (let gx = -17.2; gx <= -11.4; gx += 1.45) {
    batcher.addBox(1.05, 0.06, 0.35, steelTrimMat, gx, 1.15, 97.6, { cast: false });
    batcher.add({ geo: new T.TorusGeometry(0.11, 0.018, 6, 12), mat: brassMat, x: gx - 0.14, y: 1.28, z: 97.62, cast: false });
    batcher.add({ geo: new T.TorusGeometry(0.11, 0.018, 6, 12), mat: brassMat, x: gx + 0.14, y: 1.28, z: 97.62, cast: false });
  }
  addSign(
    0.45,
    1.45,
    tex.heightChart(),
    -18.1,
    1.55,
    97.68,
    0,
  );

  const medCrossMat = createMaterial({ color: 0x3ec4b6, emissive: 0x22998e, emissiveIntensity: 0.9 });
  batcher.addBox(0.32, 1.05, 0.14, medCrossMat, 12.0, 5.45, 116.1, { cast: false });
  batcher.addBox(1.05, 0.32, 0.14, medCrossMat, 12.0, 5.45, 116.1, { cast: false });
  batcher.addBox(2.2, 0.95, 0.72, createMaterial({ color: 0xffffff, roughness: 0.35 }), 12.0, 0.48, 116.5, { cast: false });

  batcher.addBox(1.4, 8.2, 20.0, cavernVaultMat, 73.6, 4.1, 107.0, { cast: false });
  addSign(
    5.6,
    1.4,
    tex.sign('商店街东段 · 维护施工围挡', '#2b323b', '#f5d27a', '前方巷道整修 · 请折返前往大商场', false, 5.6 / 1.4),
    72.75,
    3.2,
    107.0,
    -Math.PI / 2,
  );

  const stPoleItems: InstanceTransform[] = [];
  const stBulbItems: InstanceTransform[] = [];
  for (let lx = -66; lx <= 66; lx += 22) {
    if (Math.abs(lx) < 8) {
      continue;
    }
    stPoleItems.push({ x: lx, y: 2.3, z: 100.8 });
    stBulbItems.push({ x: lx, y: 4.72, z: 100.8 });
    stPoleItems.push({ x: lx + 11, y: 2.3, z: 113.2 });
    stBulbItems.push({ x: lx + 11, y: 4.72, z: 113.2 });
  }
  addInstancedMeshes(ctx, new T.CylinderGeometry(0.08, 0.12, 4.6, 8), steelTrimMat, stPoleItems, false, false);
  addInstancedMeshes(
    ctx,
    new T.SphereGeometry(0.24, 10, 10),
    createMaterial({ color: 0xfff0c4, emissive: 0xffc66e, emissiveIntensity: 1.25 }),
    stBulbItems,
    false,
    false,
  );

  const mallFloorTex = tex.tiles('#eceae2', '#dfdcd2', '#bab5a9', 4, 'cave_mall_fl');
  mallFloorTex.repeat.set(10, 6);
  const mallFloorMat = createMaterial({
    map: mallFloorTex,
    normalMap: tex.tileNormal(4, 'cave_mall_fn', 1.1),
    roughness: 0.22,
    metalness: 0.08,
  });
  const mallWallMat = createMaterial({
    map: tex.concrete('#e3dfd5', 0.1, 'cave_mall_w'),
    normalMap: tex.concreteNormal('cave_mall_wn', 1.0),
    roughness: 0.68,
  });
  const mallGoldMat = createMaterial({ color: 0xd4ad5a, metalness: 0.72, roughness: 0.26 });

  addBox(44.0, 0.34, 24.4, mallFloorMat, -95.0, -0.17, 107.0, false, false, true);
  addBox(44.0, 0.6, 24.4, createMaterial({ color: 0xf0eee8, roughness: 0.55 }), -95.0, 14.3, 107.0, false, false, false);
  batcher.addBox(1.2, 14.4, 24.6, mallWallMat, -115.6, 7.2, 107.0, { cast: false });
  batcher.addBox(44.0, 14.4, 1.2, mallWallMat, -95.0, 7.2, 94.8, { cast: false });
  batcher.addBox(44.0, 14.4, 1.2, mallWallMat, -95.0, 7.2, 119.2, { cast: false });

  batcher.addBox(0.9, 14.4, 7.6, mallWallMat, -74.2, 7.2, 98.4, { cast: false });
  batcher.addBox(0.9, 14.4, 7.6, mallWallMat, -74.2, 7.2, 115.6, { cast: false });
  batcher.addBox(1.1, 8.8, 10.6, glassFrontMat, -74.2, 9.8, 107.0, { cast: false });
  batcher.addBox(1.2, 0.6, 24.4, mallGoldMat, -73.8, 5.2, 107.0, { cast: false });
  batcher.addBox(2.4, 0.28, 11.4, steelTrimMat, -72.8, 4.75, 107.0, { cast: false });
  addSign(
    8.6,
    1.65,
    tex.sign('地下城购物中心 · GRAND MALL', '#1a2330', '#f6dfb0', '1F-3F 百货精品 · 中庭喷泉 · 手扶梯直达', false, 8.6 / 1.65),
    -72.6,
    6.45,
    107.0,
    Math.PI / 2,
  );

  for (const fy of [4.8, 9.4]) {
    batcher.addBox(39.0, 0.32, 4.8, mallFloorMat, -95.0, fy, 97.6, { cast: false });
    batcher.addBox(39.0, 0.32, 4.8, mallFloorMat, -95.0, fy, 116.4, { cast: false });
    batcher.addBox(6.4, 0.32, 14.0, mallFloorMat, -111.5, fy, 107.0, { cast: false });
    batcher.addBox(32.5, 1.05, 0.08, glassFrontMat, -92.0, fy + 0.65, 100.0, { cast: false });
    batcher.addBox(32.5, 0.08, 0.14, mallGoldMat, -92.0, fy + 1.18, 100.0, { cast: false });
    batcher.addBox(32.5, 1.05, 0.08, glassFrontMat, -92.0, fy + 0.65, 114.0, { cast: false });
    batcher.addBox(32.5, 0.08, 0.14, mallGoldMat, -92.0, fy + 1.18, 114.0, { cast: false });
    batcher.addBox(0.08, 1.05, 14.0, glassFrontMat, -108.3, fy + 0.65, 107.0, { cast: false });
    batcher.addBox(0.14, 0.08, 14.0, mallGoldMat, -108.3, fy + 1.18, 107.0, { cast: false });
  }

  for (const cx of [-78, -90, -102, -109]) {
    batcher.add({ geo: new T.CylinderGeometry(0.45, 0.52, 14.0, 12), mat: mallWallMat, x: cx, y: 7.0, z: 100.2, cast: false });
    batcher.add({ geo: new T.CylinderGeometry(0.45, 0.52, 14.0, 12), mat: mallWallMat, x: cx, y: 7.0, z: 113.8, cast: false });
  }

  for (const rx of [-84, -96, -106]) {
    batcher.add({
      geo: new T.TorusGeometry(3.2, 0.14, 8, 28),
      mat: createMaterial({ color: 0xfff5dc, emissive: 0xffe4ad, emissiveIntensity: 1.15 }),
      x: rx,
      y: 13.7,
      z: 107.0,
      rx: Math.PI / 2,
      cast: false,
    });
  }

  for (const ez of [103.6, 110.4]) {
    batcher.addBox(8.6, 0.52, 1.35, steelTrimMat, -98.2, 2.55, ez, { rz: -0.52, cast: false });
    batcher.addBox(8.6, 0.92, 0.08, glassFrontMat, -98.2, 3.15, ez - 0.62, { rz: -0.52, cast: false });
    batcher.addBox(8.6, 0.92, 0.08, glassFrontMat, -98.2, 3.15, ez + 0.62, { rz: -0.52, cast: false });
  }

  addCylinder(3.2, 3.5, 0.55, 24, createMaterial({ color: 0xe6e2d6, roughness: 0.35 }), -88.0, 0.28, 107.0, true, true);
  addCylinder(2.6, 2.6, 0.1, 24, createMaterial({ color: 0x4baed0, roughness: 0.1 }), -88.0, 0.52, 107.0, false, false);
  addCylinder(0.65, 0.9, 1.8, 16, mallGoldMat, -88.0, 1.2, 107.0, false, false);
  colliders.push({ minX: -91.5, maxX: -84.5, minZ: 103.5, maxZ: 110.5, minY: 0, maxY: 2.5, active: true });

  batcher.addBox(1.1, 1.25, 2.2, steelTrimMat, -80.2, 0.62, 107.0, { cast: false });
  addSign(
    1.7,
    1.1,
    tex.sign('商场导览 · DIRECTORY', '#1d2836', '#f2e4bc', '1F 轻食/数码  2F 服饰  3F 书店', false, 1.7 / 1.1),
    -79.55,
    1.85,
    107.0,
    Math.PI / 2,
  );
  colliders.push({ minX: -80.9, maxX: -79.5, minZ: 105.7, maxZ: 108.3, minY: 0, maxY: 2.4, active: true });

  const mallBoutiques: { x: number; z: number; ry: number; title: string; bg: string; fg: string }[] = [
    { x: -84.0, z: 95.6, ry: 0, title: 'NORD 时尚服饰', bg: '#20262e', fg: '#f4f0e4' },
    { x: -97.0, z: 95.6, ry: 0, title: 'DIGI 数码体验馆', bg: '#152942', fg: '#b8e2ff' },
    { x: -84.0, z: 118.4, ry: Math.PI, title: '方所·地下书屋', bg: '#3b2d22', fg: '#f7ead6' },
    { x: -97.0, z: 118.4, ry: Math.PI, title: 'CLOUD 甜点轻食', bg: '#572f3d', fg: '#ffeaf0' },
    { x: -114.6, z: 107.0, ry: Math.PI / 2, title: 'MALL 中心百货主力店', bg: '#24303c', fg: '#f5e2b5' },
  ];
  for (const bq of mallBoutiques) {
    const dirZ = bq.ry === 0 ? 0.25 : bq.ry === Math.PI ? -0.25 : 0;
    const dirX = bq.ry === Math.PI / 2 ? 0.25 : 0;
    const bw = dirX !== 0 ? 0.4 : 9.2;
    const bd = dirX !== 0 ? 11.4 : 0.4;
    batcher.addBox(bw, 3.2, bd, warmDisplayMat, bq.x, 1.7, bq.z, { cast: false });
    addSign(
      4.4,
      0.95,
      tex.sign(bq.title, bq.bg, bq.fg, 'OPEN 10:00 - 23:00', false, 4.4 / 0.95),
      bq.x + dirX * 1.4,
      3.75,
      bq.z + dirZ * 1.4,
      bq.ry,
    );
  }

  batcher.flush();

  colliders.push(
    { minX: -125, maxX: -2.42, minZ: -13.5, maxZ: 86.2, minY: 0, maxY: 8, active: true },
    { minX: 2.42, maxX: 82, minZ: -13.5, maxZ: 86.2, minY: 0, maxY: 8, active: true },
    { minX: -125, maxX: -1.68, minZ: 86.0, maxZ: 98.1, minY: 0, maxY: 8, active: true },
    { minX: 1.68, maxX: 82, minZ: 86.0, maxZ: 98.1, minY: 0, maxY: 8, active: true },
    { minX: -74.6, maxX: 78, minZ: 116.1, maxZ: 122, minY: 0, maxY: 8, active: true },
    { minX: 72.6, maxX: 78, minZ: 96, maxZ: 118, minY: 0, maxY: 8, active: true },
    { minX: -74.8, maxX: -73.6, minZ: 95, maxZ: 102.6, minY: 0, maxY: 14, active: true },
    { minX: -74.8, maxX: -73.6, minZ: 111.4, maxZ: 119, minY: 0, maxY: 14, active: true },
    { minX: -116, maxX: -73.8, minZ: 94.2, maxZ: 95.8, minY: 0, maxY: 14, active: true },
    { minX: -116, maxX: -73.8, minZ: 118.2, maxZ: 120, minY: 0, maxY: 14, active: true },
    { minX: -116.5, maxX: -114.6, minZ: 94.5, maxZ: 119.5, minY: 0, maxY: 14, active: true },
  );

  const doorColBottom = {
    minX: -1.15,
    maxX: 1.15,
    minZ: elevDoorZ - 0.08,
    maxZ: elevDoorZ + 0.08,
    minY: 0,
    maxY: 2.85,
    active: true,
  };
  colliders.push(doorColBottom);

  const spawnedInElev = !!state.pendingSpawn && state.pendingSpawn.pos.z < elevDoorZ - 0.1;
  let lanternHigh = true;
  let elevOpen = spawnedInElev;
  let elevPending = false;
  let wasOutsideCabin = !spawnedInElev;
  let autoClosedInCabin = false;
  let elevModalOpen = false;

  const isInCabin = () => Math.abs(player.pos.x) < 1.12 && player.pos.z < elevDoorZ - 0.35;

  if (spawnedInElev) {
    cDoor.position.x = 2.1;
    doorColBottom.active = false;
  }

  function rideToFloor(target: 'backyard' | 'garage') {
    if (elevPending || !isInCabin()) {
      return;
    }
    elevPending = true;
    elevModalOpen = false;
    closeModal();
    elevOpen = false;
    sfx.play('click');
    showWhisper(
      target === 'backyard'
        ? '磨砂玻璃门轻咔合上，小电梯稳稳升向清晨后院……'
        : '磨砂玻璃门轻咔合上，小电梯稳稳升往 B2 地下车库……',
    );
    addTimedRedirect(() => {
      elevPending = false;
      const idx = sceneIdxById(target);
      if (idx !== -1) {
        if (target === 'backyard') {
          state.pendingSpawn = { pos: V(0, 1.75, -7.8), yaw: Math.PI };
          loadScene(idx);
          showWhisper('磨砂玻璃门轻咔滑开，清晨柔和光线下紫色绣球正沿着小路盛开。');
        } else {
          state.pendingSpawn = { pos: V(8.4, 1.75, 12.8), yaw: 0 };
          loadScene(idx);
          showWhisper('门轻咔滑开，外面就是亮堂的 B2 地下车库。');
        }
      }
    }, 680);
  }

  function openFloorChoices() {
    if (elevPending || !isInCabin()) {
      return;
    }
    elevModalOpen = true;
    sfx.play('click');
    openModal(
      'B4 · 电梯楼层选择',
      '黄铜面板亮着去往另外两层的按键，也可以直接打开电梯门走回溶洞：',
      [
        { label: '前往 1F · 博物馆清晨后院', fn: () => rideToFloor('backyard') },
        { label: '前往 B2 · 地下车库', fn: () => rideToFloor('garage') },
        {
          label: elevOpen ? '关闭电梯门' : '打开电梯门',
          fn: () => {
            elevOpen = !elevOpen;
            if (elevOpen) {
              autoClosedInCabin = true;
            }
            elevModalOpen = false;
            sfx.play('click');
            closeModal();
            showWhisper(elevOpen ? '磨砂玻璃门轻咔滑开。' : '玻璃门轻轻合拢。');
          },
        },
      ],
      { meta: '洞窟北侧小电梯' },
    );
  }

  updaters.push((dt, t) => {
    lantern.intensity = (lanternHigh ? 2.35 : 0.65) + Math.sin(t * 7) * 0.1;
    riverWaterTex.offset.y = (t * 0.04) % 1;
    const insideCabin = isInCabin();
    if (!insideCabin && elevModalOpen) {
      elevModalOpen = false;
      closeModal();
    }
    if (!insideCabin && player.pos.z > elevDoorZ + 0.35) {
      wasOutsideCabin = true;
      autoClosedInCabin = false;
    } else if (insideCabin && wasOutsideCabin && elevOpen && !autoClosedInCabin && !elevPending) {
      elevOpen = false;
      autoClosedInCabin = true;
      sfx.play('click');
      showWhisper('走进轿厢后，磨砂玻璃门轻轻自动合上。按 [E] 选择楼层或开门。');
    }
    cDoor.position.x += ((elevOpen ? 2.1 : 0) - cDoor.position.x) * Math.min(1, dt * 4.5);
    doorColBottom.active = cDoor.position.x <= 1.1;

    const nextZone: AudioZone =
      player.pos.x < -74.0 ? 'cave_mall' : player.pos.z >= 95.0 ? 'cave_street' : 'cave';
    if (nextZone !== activeZone) {
      activeZone = nextZone;
      setAudioZone(nextZone);
    }
    if (!reachedCommercial && player.pos.z >= 97.5) {
      reachedCommercial = true;
      awardAchievement('cave_explorer');
      showWhisper('穿过渐窄的岩洞出口，前方豁然接通地下商业街，左手尽头是一座大型商场。');
    }
  });

  addInteract('cave_lantern', V(-1.65, 0.65, 2.5), '拧动露营煤油灯旋钮', '调亮或压暗洞内火光', () => {
    lanternHigh = !lanternHigh;
    sfx.play('switch');
    showWhisper(
      lanternHigh
        ? '暖黄灯光照亮O形圆弧岩壁和远处的长隧道，顺着南边一直走就能通向商业街。'
        : '灯光压暗，右侧地下暗河泛出幽幽的蓝绿微光。',
    );
  });

  addInteract('cave_pool', V(1.4, 0.4, -3.0), '朝地下暗河投一颗小石子', '听回声在狭长洞壁荡开', () => {
    const stone = mkMesh(
      new T.SphereGeometry(0.04, 6, 6),
      createMaterial({ color: 0x9aa3ab }),
      player.pos.x,
      1.5,
      player.pos.z,
      false,
      false,
    );
    scene.add(stone);
    const sx = player.pos.x;
    const sz = player.pos.z;
    const t0 = performance.now();
    const iv = window.setInterval(() => {
      const p = Math.min(1, (performance.now() - t0) / 600);
      stone.position.set(
        sx + (1.6 - sx) * p,
        1.5 + (0.2 - 1.5) * p + Math.sin(p * Math.PI) * 0.9,
        sz + (-3.0 - sz) * p,
      );
      if (p >= 1) {
        clearInterval(iv);
        const idx = activeIntervals.indexOf(iv);
        if (idx !== -1) {
          activeIntervals.splice(idx, 1);
        }
        scene.remove(stone);
        stone.geometry.dispose();
        (stone.material as InstanceType<typeof T.Material>).dispose();
        sfx.play('splash');
        showWhisper('咚——水声沿着圆弧岩壁一路往南面长隧道深处荡了很久才散掉。');
      }
    }, 16);
    activeIntervals.push(iv);
  });

  addInteract(
    'cave_elev_btn',
    V(1.68, 1.25, elevDoorZ + 0.35),
    '按小电梯门外按钮',
    '打开磨砂玻璃门',
    () => {
      if (elevPending) {
        return;
      }
      if (!elevOpen) {
        elevOpen = true;
        sfx.play('click');
        showWhisper('磨砂玻璃门轻咔滑开，走进去门会自动合上。');
      } else {
        showWhisper('电梯门已经开着，直接走进去即可。');
      }
    },
    { radius: 0.85 },
  );
  addInteract(
    'cave_elev_in',
    V(0, 1.55, elevDoorZ - 0.7),
    '按下电梯楼层按键',
    '选择前往 1F 清晨后院、B2 地下车库或开门',
    openFloorChoices,
    { radius: 1.4, canInteract: isInCabin },
  );

  addInteract('cave_optician', V(-14.0, 1.4, 98.2), '看看「明晰眼镜店」橱窗', '成排镜架与测视力灯箱', () => {
    sfx.play('click');
    showWhisper('橱窗里摆着一排金属和玳瑁镜框，里头亮着白底黑字的视力表灯箱，洗镜布的酒精味隐约飘出来。');
  });

  addInteract('cave_dentist', V(12.0, 1.4, 115.6), '站在「微笑牙科诊所」门前', '磨砂玻璃后的安静候诊区', () => {
    sfx.play('click');
    showWhisper('薄荷绿十字灯牌静静亮着，玻璃门后能看见洁白前台与几排带扶手的浅蓝候诊椅。');
  });

  addInteract('cave_mall_dir', V(-79.2, 1.5, 107.0), '查看「地下城购物中心」导览牌', '三层中庭与各楼层品牌分布', () => {
    sfx.play('click');
    showWhisper('1F 轻食数码与喷泉中庭，2F-3F 挑空连廊环绕着时尚服饰、地下书屋与甜点铺，手扶梯在正前方缓缓运转。');
  });

  addCollectible('cave', 1.85, 0.95, -5.8, 0xe6be9c);
  setBounds({ minX: -114.2, maxX: 72.4, minZ: -13.1, maxZ: 117.8 });
  setHeightFn((x, z) => (Math.abs(x) < 1.25 && z < elevDoorZ && z > elevDoorZ - 2.4 ? 0.12 : 0));
  setSurfaceFn((x, z) => {
    if (Math.abs(x) < 1.25 && z < elevDoorZ) {
      return 'marble';
    }
    if (x < -74.0 || z >= 97.5) {
      return 'concrete';
    }
    if (x >= 0.8 && x <= 2.4 && z <= 1.5 && z >= -7.5) {
      return 'water';
    }
    return 'stone';
  });

  return {
    pos: V(-0.2, 1.65, 11.8),
    yaw: 0,
    whisper: '这是一条圆弧断面的O形石灰岩洞窟。北端嵌着黄铜小电梯，往南穿过狭长收窄隧道可直通地下商业街与大型商场。',
  };
}
