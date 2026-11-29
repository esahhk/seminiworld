import type { SceneContext } from './sceneContext';
import type { SceneInitResult } from '../types/game';
import {
  addContactShadow,
  addInstancedMeshes,
  addLayeredSkyAndClouds,
  buildDoorAssembly,
  buildOfficeChair,
  buildPottedPlant,
  createBatcher,
  type InstanceTransform,
} from '../engine/propKit';

export function buildOfficeScene(ctx: SceneContext): SceneInitResult {
  const {
    T,
    scene,
    state,
    tex,
    sfx,
    V,
    track,
    addMesh,
    addBox,
    addCylinder,
    addSign,
    createMaterial,
    addInteract,
    addCollectible,
    addTimedRedirect,
    sceneIdxById,
    loadScene,
    showWhisper,
    openModal,
    updateModalText,
    closeModal,
    openBook,
    setBounds,
    setSurfaceFn,
  } = ctx;

  scene.background = new T.Color(0xc2d4e4);
  scene.fog = new T.Fog(0xc2d4e4, 24, 96);
  addLayeredSkyAndClouds(ctx, {
    radius: 145,
    topHex: 0x7ba7cf,
    midHex: 0xc3d9ea,
    botHex: 0xe8e2d5,
    cloudHex: 0xf6f9fc,
    cloudAltHex: 0xd8e4ef,
    cloudCount: 14,
    cloudAltitude: 36,
    cloudSpeed: 1.4,
    ridgeHex: 0x9ab0c4,
    ridgeOpacity: 0.3,
  });
  scene.add(new T.HemisphereLight(0xf2f7fc, 0x6f767e, 0.96));

  const flLight = new T.PointLight(0xeef6ff, 1.0, 24);
  flLight.position.set(0, 3.58, 0);
  scene.add(flLight);

  const deskLamp = new T.PointLight(0xffd296, 1.15, 7.5);
  deskLamp.position.set(-3.15, 1.52, -2.55);
  scene.add(deskLamp);

  const winSun = new T.DirectionalLight(0xfff5e4, 0.72);
  winSun.position.set(16, 10, 3);
  winSun.castShadow = true;
  scene.add(winSun);

  const batcher = createBatcher(ctx);
  const bump = tex.bumpNoise('off_b', 28);
  const carpetTex = tex.tiles('#525c66', '#4b555f', '#3f4852', 6, 'off_fl');
  carpetTex.repeat.set(3, 3);
  addBox(
    14,
    0.2,
    12,
    createMaterial({
      map: carpetTex,
      normalMap: tex.concreteNormal('off_carpet_n', 1.15),
      bumpMap: bump,
      bumpScale: 0.012,
      roughness: 0.92,
    }),
    0,
    -0.1,
    0,
    true,
    false,
    true,
  );
  addBox(14, 0.2, 12, createMaterial({ color: 0xe6e7e3, roughness: 0.88 }), 0, 4.1, 0, false);

  const ceilGridMat = createMaterial({ color: 0xc2c7cc, metalness: 0.48, roughness: 0.42 });
  for (let gx = -5.25; gx <= 5.25; gx += 1.75) {
    batcher.addBox(0.035, 0.02, 11.8, ceilGridMat, gx, 3.99, 0, { cast: false, recv: false });
  }
  for (let gz = -4.5; gz <= 4.5; gz += 1.5) {
    batcher.addBox(13.8, 0.02, 0.035, ceilGridMat, 0, 3.99, gz, { cast: false, recv: false });
  }

  const trofferFrameMat = createMaterial({ color: 0xc8ccd0, metalness: 0.45, roughness: 0.4 });
  const trofferGlowMat = createMaterial({
    color: 0xf7fbff,
    emissive: 0xdeeeff,
    emissiveIntensity: 0.95,
  });
  for (const tx of [-3.5, 3.5]) {
    for (const tz of [-3.2, 0, 3.2]) {
      batcher.addBox(1.5, 0.05, 0.72, trofferFrameMat, tx, 3.98, tz, { cast: false, recv: false });
      batcher.addBox(1.36, 0.03, 0.58, trofferGlowMat, tx, 3.96, tz, { cast: false, recv: false });
    }
  }

  const wallMat = createMaterial({
    color: 0xd8d6cf,
    normalMap: tex.concreteNormal('off_wn', 0.95),
    roughness: 0.88,
  });
  const dadoMat = createMaterial({
    map: tex.wood('#8e6e4c', '#694f34', 'off_dado'),
    normalMap: tex.woodNormal('off_dado_n', 1.4),
    roughness: 0.68,
  });
  const baseTrimMat = createMaterial({ color: 0x383e45, roughness: 0.6 });

  addBox(14, 4, 0.25, wallMat, 0, 2, -6, true);
  addBox(0.25, 4, 12, wallMat, -7, 2, 0, true);
  addBox(14, 4, 0.25, wallMat, 0, 2, 6, true);
  batcher.addBox(13.8, 0.14, 0.04, baseTrimMat, 0, 0.07, -5.86, { cast: false });
  batcher.addBox(13.8, 0.14, 0.04, baseTrimMat, 0, 0.07, 5.86, { cast: false });
  batcher.addBox(0.04, 0.14, 11.8, baseTrimMat, -6.86, 0.07, 0, { cast: false });
  batcher.addBox(13.8, 0.07, 0.06, dadoMat, 0, 1.05, -5.85, { cast: false });

  const acousticMat = createMaterial({ color: 0x9aa4ad, roughness: 0.95 });
  for (const ax of [-4.2, -1.6, 1.6, 4.2]) {
    batcher.addBox(1.9, 1.4, 0.045, acousticMat, ax, 2.25, -5.85, { cast: false });
    for (let sx = -0.84; sx <= 0.85; sx += 0.14) {
      batcher.addBox(0.032, 1.38, 0.035, dadoMat, ax + sx, 2.25, -5.82, { cast: false });
    }
  }

  addBox(0.3, 0.85, 12, wallMat, 7, 0.425, 0, true);
  addBox(0.3, 0.65, 12, wallMat, 7, 3.675, 0, true);
  addBox(0.3, 2.5, 2.2, wallMat, 7, 2.1, -4.9, true);
  addBox(0.3, 2.5, 2.2, wallMat, 7, 2.1, 4.9, true);
  addBox(0.46, 0.08, 7.8, createMaterial({ color: 0xc2bcb0, roughness: 0.42 }), 6.95, 0.88, 0, false);

  const curtainGlassMat = track(
    new T.MeshPhysicalMaterial({
      color: 0xa4cadb,
      transparent: true,
      opacity: 0.25,
      roughness: 0.06,
      clearcoat: 1.0,
      ior: 1.5,
    }),
  );
  addBox(0.04, 2.5, 7.6, curtainGlassMat, 7.06, 2.1, 0, true);
  const mullionMat = createMaterial({ color: 0x3d434a, metalness: 0.62, roughness: 0.34 });
  for (const mz of [-3.8, -1.26, 1.26, 3.8]) {
    batcher.addBox(0.11, 2.5, 0.075, mullionMat, 7.02, 2.1, mz);
  }
  batcher.addBox(0.1, 0.06, 7.68, mullionMat, 7.02, 2.52, 0);

  batcher.addBox(1.2, 0.34, 0.24, createMaterial({ color: 0xedece6, roughness: 0.4 }), -2.6, 3.55, -5.76, { cast: false });
  batcher.addBox(1.1, 0.04, 0.08, createMaterial({ color: 0x2c3035 }), -2.6, 3.41, -5.7, { cast: false });
  batcher.addBox(0.18, 0.06, 0.14, mullionMat, -2.6, 3.74, -5.76, { cast: false });

  addBox(48, 0.2, 72, createMaterial({ color: 0x7c8791, roughness: 0.95 }), 27, -14, 0, false, false, false);
  const skyTexA = tex.facadeWindows('#727f8a', '#f0d89e', 'off_sky_a');
  skyTexA.repeat.set(2, 4);
  const skyTexB = tex.facadeWindows('#65717d', '#dceeff', 'off_sky_b');
  skyTexB.repeat.set(2, 4);
  const skyNorm = tex.concreteNormal('off_skyn', 1.1);
  const skyMatA = createMaterial({ color: 0x8a97a2, map: skyTexA, normalMap: skyNorm, roughness: 0.56 });
  const skyMatB = createMaterial({ color: 0x7b8894, map: skyTexB, normalMap: skyNorm, roughness: 0.56 });
  const skyRoofMat = createMaterial({ color: 0x565e66, roughness: 0.72 });
  const beaconRedMat = createMaterial({ color: 0xe64538, emissive: 0xc92a1e, emissiveIntensity: 1.2 });
  const skySpecs: [number, number, number, number][] = [
    [24, -10, 26, 0],
    [26, 4, 30, 1],
    [33, -3, 34, 0],
    [23, 14, 22, 1],
    [36, 13, 28, 0],
  ];
  for (const [bx, bz, bh, mIdx] of skySpecs) {
    batcher.addBox(7.4, bh, 8.2, mIdx === 0 ? skyMatA : skyMatB, bx, -8 + bh / 2, bz, { cast: false, recv: false });
    batcher.addBox(7.8, 0.35, 8.6, skyRoofMat, bx, -8 + bh + 0.17, bz, { cast: false, recv: false });
    batcher.addBox(2.4, 1.1, 2.2, skyRoofMat, bx - 1.2, -8 + bh + 0.85, bz + 1.0, { cast: false, recv: false });
    batcher.add({
      geo: new T.CylinderGeometry(0.05, 0.1, 3.2, 8),
      mat: mullionMat,
      x: bx + 1.8,
      y: -8 + bh + 1.9,
      z: bz - 1.4,
      cast: false,
      recv: false,
    });
    batcher.add({
      geo: new T.SphereGeometry(0.14, 8, 6),
      mat: beaconRedMat,
      x: bx + 1.8,
      y: -8 + bh + 3.55,
      z: bz - 1.4,
      cast: false,
      recv: false,
    });
  }

  const blindPos: { x: number; y: number; z: number }[] = [];
  const blindHeaderMat = createMaterial({ color: 0xd0cec4 });
  for (const bz of [-2.53, 0, 2.53]) {
    batcher.addBox(0.07, 0.07, 2.46, blindHeaderMat, 6.82, 3.3, bz, { cast: false });
    for (let r = 0; r < 18; r++) {
      blindPos.push({ x: 6.82, y: 0.98 + r * 0.13, z: bz });
    }
  }
  const blindInst = addInstancedMeshes(
    ctx,
    new T.BoxGeometry(0.085, 0.012, 2.42),
    createMaterial({ color: 0xeceae0, roughness: 0.6 }),
    blindPos.map((b) => ({ x: b.x, y: b.y, z: b.z, rz: 1.32 })),
    false,
    false,
  );
  const _blindDummy = new T.Object3D();
  addCylinder(0.012, 0.012, 1.5, 6, createMaterial({ color: 0xe6e4dc }), 6.72, 2.35, 3.7, false, false);
  let blindOpen = false;

  addBox(1.5, 2.7, 0.14, createMaterial({ visible: false }), -4.2, 1.35, 5.84, true);
  buildDoorAssembly(ctx, -4.2, 0, 5.84, Math.PI, {
    w: 1.5,
    h: 2.7,
    doorHex: 0x6b7075,
    frameHex: 0x454a50,
    glassWindow: true,
    pushBar: true,
  });
  batcher.addBox(
    0.34,
    0.14,
    0.06,
    createMaterial({ color: 0x68d492, emissive: 0x268c4e, emissiveIntensity: 0.85 }),
    -4.2,
    2.84,
    5.76,
    { cast: false },
  );
  addSign(
    1.4,
    0.65,
    tex.sign('下楼 · 汉堡店', '#eae4d6', '#42372c', '一层商场中庭', false, 1.4 / 0.65),
    -4.2,
    3.18,
    5.82,
    Math.PI,
  );

  const lecWood = createMaterial({
    map: tex.wood('#7b5838', '#573b22'),
    normalMap: tex.woodNormal('off_lecn', 1.4),
    roughness: 0.66,
  });
  const brassMat = createMaterial({ color: 0xc9a864, metalness: 0.78, roughness: 0.25 });
  batcher.addBox(1.18, 0.08, 0.74, lecWood, 0, 0.04, -2.8);
  addBox(1.06, 1.1, 0.62, lecWood, 0, 0.59, -2.8, true);
  const lecTop = addBox(1.2, 0.06, 0.76, lecWood, 0, 1.16, -2.8, false);
  lecTop.rotation.x = 0.18;
  batcher.addBox(1.2, 0.04, 0.04, lecWood, 0, 1.12, -2.44, { cast: false });
  batcher.addBox(0.76, 0.36, 0.04, createMaterial({ color: 0x26292d, roughness: 0.85 }), 0, 0.85, -2.48, { cast: false });
  batcher.addBox(0.78, 0.03, 0.05, brassMat, 0, 1.03, -2.47, { cast: false });
  addContactShadow(ctx, 0, 0, -2.8, 1.55, 1.05, 0.42);
  const micMat = createMaterial({ color: 0x24282d, metalness: 0.74, roughness: 0.28 });
  batcher.add({ geo: new T.CylinderGeometry(0.055, 0.068, 0.028, 12), mat: micMat, x: 0.24, y: 1.18, z: -2.66 });
  batcher.add({ geo: new T.CylinderGeometry(0.012, 0.014, 0.22, 8), mat: micMat, x: 0.21, y: 1.28, z: -2.66, rz: 0.28 });
  batcher.add({ geo: new T.CylinderGeometry(0.01, 0.012, 0.22, 8), mat: micMat, x: 0.12, y: 1.44, z: -2.62, rx: 0.42, rz: 0.62 });
  addMesh(new T.SphereGeometry(0.038, 12, 10), createMaterial({ color: 0x3a3d42, metalness: 0.55 }), 0.04, 1.51, -2.56);
  addSign(
    0.45,
    0.34,
    tex.sign('发言稿：第三段', '#fbf8ef', '#2b2926', '放慢语速 · 别低头', true, 0.45 / 0.34),
    0,
    1.2,
    -2.8,
    0,
    -Math.PI / 2 + 0.18,
  );

  const deskWood = createMaterial({
    map: tex.wood('#9c7852', '#735535'),
    normalMap: tex.woodNormal('off_dn', 1.4),
    roughness: 0.58,
  });
  const deskSteel = createMaterial({ color: 0x262b31, metalness: 0.65, roughness: 0.34 });
  addBox(2.24, 0.06, 1.04, deskWood, -3.6, 0.73, -2.5, true);
  for (const [lx, lz] of [[-4.6, -2.92], [-2.6, -2.92], [-4.6, -2.08], [-2.6, -2.08]]) {
    batcher.addBox(0.06, 0.7, 0.06, deskSteel, lx, 0.35, lz);
  }
  batcher.addBox(1.4, 0.12, 0.1, deskSteel, -3.6, 0.62, -2.9, { cast: false });
  addBox(0.45, 0.66, 0.88, deskWood, -2.74, 0.35, -2.5, true);
  for (const dy of [0.22, 0.42, 0.58]) {
    batcher.addBox(0.14, 0.02, 0.02, brassMat, -2.74, dy, -2.04, { cast: false });
  }
  batcher.addBox(0.86, 0.01, 0.38, createMaterial({ color: 0x1e2227, roughness: 0.92 }), -3.86, 0.765, -2.32, { cast: false });
  addContactShadow(ctx, -3.6, 0, -2.5, 2.55, 1.35, 0.42);

  const screenMatA = createMaterial({ color: 0x263f54, emissive: 0x3b6c8f, emissiveIntensity: 0.52, roughness: 0.18 });
  const screenMatB = createMaterial({ color: 0x1e3345, emissive: 0x2f5a7a, emissiveIntensity: 0.44, roughness: 0.18 });
  batcher.addBox(0.28, 0.02, 0.18, deskSteel, -3.86, 0.77, -2.74, { cast: false });
  batcher.addBox(0.06, 0.22, 0.035, deskSteel, -3.86, 0.87, -2.76, { cast: false });
  batcher.addBox(0.62, 0.35, 0.03, createMaterial({ color: 0x1a1e22 }), -3.96, 1.03, -2.7, { cast: false });
  batcher.addBox(0.58, 0.31, 0.015, screenMatA, -3.96, 1.03, -2.68, { cast: false });
  batcher.addBox(0.46, 0.31, 0.028, createMaterial({ color: 0x1a1e22 }), -3.4, 1.01, -2.62, { ry: -0.34, cast: false });
  batcher.addBox(0.43, 0.28, 0.014, screenMatB, -3.41, 1.01, -2.6, { ry: -0.34, cast: false });
  batcher.addBox(0.38, 0.018, 0.13, deskSteel, -3.92, 0.77, -2.33, { cast: false });
  batcher.addBox(0.34, 0.008, 0.1, createMaterial({ color: 0x323840 }), -3.92, 0.782, -2.33, { cast: false });
  batcher.addBox(0.06, 0.022, 0.1, deskSteel, -3.62, 0.775, -2.34, { cast: false });

  batcher.add({ geo: new T.CylinderGeometry(0.09, 0.11, 0.025, 14), mat: brassMat, x: -3.14, y: 0.77, z: -2.78 });
  batcher.add({ geo: new T.CylinderGeometry(0.014, 0.014, 0.38, 8), mat: brassMat, x: -3.14, y: 0.96, z: -2.8 });
  const shadeMat = track(new T.MeshPhysicalMaterial({ color: 0x2c5c42, roughness: 0.18, clearcoat: 0.85 }));
  const lampShade = addCylinder(0.075, 0.135, 0.15, 14, shadeMat, -3.12, 1.17, -2.65);
  lampShade.rotation.x = 0.42;
  addMesh(
    new T.SphereGeometry(0.036, 8, 8),
    createMaterial({ color: 0xffe4ad, emissive: 0xffc66e, emissiveIntensity: 1.4 }),
    -3.12,
    1.12,
    -2.62,
    false,
    false,
  );

  addCylinder(0.05, 0.055, 0.12, 12, createMaterial({ color: 0xc96f4a, roughness: 0.35 }), -3.02, 0.82, -2.24);
  batcher.add({
    geo: new T.TorusGeometry(0.032, 0.008, 6, 12, Math.PI),
    mat: createMaterial({ color: 0xc96f4a, roughness: 0.35 }),
    x: -2.97,
    y: 0.82,
    z: -2.24,
    rz: -Math.PI / 2,
    cast: false,
  });
  addCylinder(0.044, 0.044, 0.01, 10, createMaterial({ color: 0x3d2415 }), -3.02, 0.88, -2.24);
  batcher.addBox(0.32, 0.05, 0.42, createMaterial({ color: 0xe8dcc2, roughness: 0.8 }), -2.88, 0.785, -2.2, { cast: false });
  batcher.addBox(0.28, 0.04, 0.36, createMaterial({ color: 0xc8d2d9 }), -4.34, 0.78, -2.56, { cast: false });
  batcher.addBox(0.26, 0.04, 0.34, createMaterial({ color: 0xd9c29c }), -4.34, 0.82, -2.54, { ry: 0.12, cast: false });
  buildOfficeChair(ctx, -3.6, 0, -1.65, 0.15, 0x262d35, true);

  addBox(0.95, 0.82, 0.75, createMaterial({ color: 0xd8d8d4, roughness: 0.48 }), 4.8, 0.41, -4.6, true);
  batcher.addBox(0.86, 0.24, 0.64, createMaterial({ color: 0xe4e6e8, roughness: 0.4 }), 4.8, 0.94, -4.6);
  batcher.addBox(0.88, 0.05, 0.66, createMaterial({ color: 0x3a4046 }), 4.8, 1.09, -4.6);
  batcher.addBox(0.22, 0.04, 0.14, createMaterial({ color: 0x2a2f34 }), 4.46, 0.98, -4.25, { cast: false });
  batcher.addBox(
    0.04,
    0.02,
    0.04,
    createMaterial({ color: 0x54d17a, emissive: 0x28994c, emissiveIntensity: 0.9 }),
    4.55,
    1.0,
    -4.22,
    { cast: false },
  );
  addContactShadow(ctx, 4.8, 0, -4.6, 1.25, 1.05, 0.4);

  addBox(0.55, 1.0, 0.55, createMaterial({ color: 0xe6e6e2, roughness: 0.38 }), -5.8, 0.5, -4.8, true);
  addCylinder(
    0.2,
    0.2,
    0.48,
    14,
    track(
      new T.MeshPhysicalMaterial({
        color: 0x78b8db,
        transparent: true,
        opacity: 0.62,
        roughness: 0.08,
        clearcoat: 1.0,
      }),
    ),
    -5.8,
    1.26,
    -4.8,
  );
  batcher.addBox(0.04, 0.08, 0.04, createMaterial({ color: 0x386bb0 }), -5.72, 0.94, -4.5, { cast: false });
  batcher.addBox(0.04, 0.08, 0.04, createMaterial({ color: 0xc94238 }), -5.88, 0.94, -4.5, { cast: false });
  addContactShadow(ctx, -5.8, 0, -4.8, 0.85, 0.85, 0.35);

  batcher.addBox(0.06, 1.32, 2.52, createMaterial({ color: 0x8c969e, metalness: 0.55 }), -6.86, 2.0, -1.5, { cast: false });
  batcher.addBox(0.12, 0.04, 2.4, createMaterial({ color: 0x8c969e, metalness: 0.55 }), -6.8, 1.34, -1.5, { cast: false });
  addSign(
    2.4,
    1.2,
    tex.sign('周四前借投影线', '#f4f6f8', '#2f4354', '白板便签（擦一半）', true, 2),
    -6.82,
    2.0,
    -1.5,
    Math.PI / 2,
  );

  for (let x = -2.5; x <= 2.5; x += 1.6) {
    buildOfficeChair(ctx, x, 0, 1.85, Math.PI, 0x35404b, true);
  }
  const cupItems: InstanceTransform[] = [
    { x: -5.8, y: 0.85, z: -4.45, color: 0xf4f4ee },
    { x: -5.8, y: 0.89, z: -4.45, color: 0xf4f4ee },
  ];
  addInstancedMeshes(ctx, new T.CylinderGeometry(0.032, 0.026, 0.08, 8), createMaterial({ roughness: 0.5 }), cupItems, false, false);

  buildPottedPlant(ctx, -6.1, 0, 4.9, 1.1, 0x8c563a);
  addContactShadow(ctx, -6.1, 0, 4.9, 0.8, 0.8, 0.35);
  buildPottedPlant(ctx, 6.0, 0, -5.0, 1.05, 0x6e7378);
  addContactShadow(ctx, 6.0, 0, -5.0, 0.78, 0.78, 0.35);

  batcher.flush();

  const scripts = [
    '「谢谢各位今天来捧场。前头那张旧PPT我昨晚刚改过一次，字体调大了点……」\n（纸页边角被手指搓毛了）',
    '「……新版本的动线和老版本其实差别不大，最容易卡壳的是交接那十来分钟，大家现场对照手头纸面就行。」\n（旁边拿铅笔画了颗五角星）',
    '「我讲完了，茶水间冰柜里剩了几盒葡萄乌龙，散场顺路拿走吧。」',
  ];
  addInteract(
    'off_lectern',
    V(0, 1.15, -2.8),
    '翻看讲台上的发言稿',
    '试音并念出下一段',
    () => {
      sfx.play('paper');
      const curTxt = scripts[state.officePage];
      openModal(
        '讲台手稿 · 第' + (state.officePage + 1) + '/3页',
        curTxt,
        [
          {
            label: '翻下一段',
            fn: () => {
              state.officePage = (state.officePage + 1) % scripts.length;
              sfx.play('paper');
              const nextTxt = scripts[state.officePage];
              updateModalText(
                '讲台手稿 · 第' + (state.officePage + 1) + '/3页',
                nextTxt,
                '讲台夹页手稿 · ' + nextTxt.replace(/\s+/g, '').length + ' 字',
                '第 ' + (state.officePage + 1) + ' / ' + scripts.length + ' 段',
              );
            },
          },
          { label: '合上稿子', fn: closeModal },
        ],
        {
          meta: '讲台夹页手稿 · ' + curTxt.replace(/\s+/g, '').length + ' 字',
          prog: '第 ' + (state.officePage + 1) + ' / ' + scripts.length + ' 段',
        },
      );
    },
  );
  addInteract(
    'off_book',
    V(-2.9, 0.85, -2.2),
    '翻阅桌角钉着的小册子',
    '《凌晨两点半的空白提示词》（长篇同人）',
    () => openBook('office'),
  );
  addInteract(
    'off_blinds',
    V(6.4, 1.6, 2.8),
    '转动百叶窗拉杆',
    '水平翻转窗叶透出窗外楼群',
    () => {
      blindOpen = !blindOpen;
      if (blindInst) {
        const rz = blindOpen ? 0.05 : 1.32;
        for (let i = 0; i < blindPos.length; i++) {
          const b = blindPos[i];
          _blindDummy.position.set(b.x, b.y, b.z);
          _blindDummy.rotation.set(0, 0, rz);
          _blindDummy.updateMatrix();
          blindInst.setMatrixAt(i, _blindDummy.matrix);
        }
        blindInst.instanceMatrix.needsUpdate = true;
      }
      flLight.intensity = blindOpen ? 1.28 : 1.0;
      winSun.intensity = blindOpen ? 1.15 : 0.72;
      sfx.play('switch');
      showWhisper(
        blindOpen
          ? '横叶齐刷刷转平，窗玻璃外头的阴天楼群和光一下涌进屋来。'
          : '叶片垂落挡住窗外，室内只剩顶灯和台灯的暖黄。',
      );
    },
  );
  addInteract('off_lamp', V(-3.2, 0.9, -2.5), '开关办公桌台灯', '冷暖光切换', () => {
    deskLamp.intensity = deskLamp.intensity > 0 ? 0 : 1.15;
    sfx.play('switch');
    showWhisper(
      deskLamp.intensity > 0
        ? '暖色台灯亮起，咖啡杯沿泛起一点微光。'
        : '台灯灭了，屋里只剩主机风扇轻响。',
    );
  });
  addInteract(
    'off_mall',
    V(-4.2, 1.3, 5.4),
    '推门下楼去汉堡店',
    '顺着楼梯回一层汉堡店',
    () => {
      const mi = sceneIdxById('mall');
      if (mi !== -1) {
        sfx.play('door');
        addTimedRedirect(() => {
          state.pendingSpawn = { pos: V(10.7, 5.0 + 1.65, -4.6), yaw: Math.PI };
          loadScene(mi);
          showWhisper('楼下就是汉堡店，油烟气顺着楼梯往上飘了一点。');
        }, 280);
      }
    },
  );
  addCollectible('office', -4.3, 0.9, -2.5, 0xe6dfc8);
  setBounds({ minX: -6.2, maxX: 6.2, minZ: -5.2, maxZ: 5.2 });
  setSurfaceFn(() => 'carpet');
  return {
    pos: V(0, 1.65, 4),
    yaw: 0,
    whisper: '楼下隔着楼板传来的煎肉声被关在南墙那扇安全门外，屋里只有打印纸味。',
  };
}
