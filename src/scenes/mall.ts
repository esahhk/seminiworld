import type { SceneContext } from './sceneContext';
import type { SceneInitResult } from '../types/game';
import {
  addContactShadow,
  addInstancedMeshes,
  buildDoorAssembly,
  buildPottedPlant,
  buildWoodChair,
  createBatcher,
  type InstanceTransform,
} from '../engine/propKit';

export function buildMallScene(ctx: SceneContext): SceneInitResult {
  const {
    T,
    scene,
    state,
    tex,
    sfx,
    V,
    track,
    addBox,
    addCylinder,
    addMesh,
    addSign,
    createMaterial,
    addInteract,
    addCollectible,
    addTimedRedirect,
    updaters,
    sceneIdxById,
    loadScene,
    showWhisper,
    openModal,
    setBounds,
    setHeightFn,
    setSurfaceFn,
  } = ctx;

  scene.background = new T.Color(0xe6dfd3);
  scene.fog = new T.Fog(0xe6dfd3, 22, 72);
  scene.add(new T.HemisphereLight(0xfffaf0, 0x998c7a, 0.96));

  const warmSpot = new T.PointLight(0xffcb85, 1.5, 22);
  warmSpot.position.set(0, 3.8, -5);
  scene.add(warmSpot);
  const counterBackLightL = new T.PointLight(0xffe1b0, 1.15, 14);
  counterBackLightL.position.set(-3.2, 3.8, -6.8);
  scene.add(counterBackLightL);
  const counterBackLightR = new T.PointLight(0xffe1b0, 1.15, 14);
  counterBackLightR.position.set(3.2, 3.8, -6.8);
  scene.add(counterBackLightR);
  const stairLight = new T.PointLight(0xdcebf7, 1.0, 14);
  stairLight.position.set(10.7, 6.2, -3.5);
  scene.add(stairLight);

  const batcher = createBatcher(ctx);
  const bump = tex.bumpNoise('mall_b', 24);
  const flTex = tex.tiles('#e0d9cc', '#d2cabd', '#b6ae9f', 4, 'mall_fl');
  flTex.repeat.set(8, 8);
  addBox(
    26,
    0.2,
    24,
    createMaterial({
      map: flTex,
      normalMap: tex.tileNormal(4, 'mall_fl_n', 1.4),
      bumpMap: bump,
      bumpScale: 0.008,
      roughness: 0.3,
      metalness: 0.06,
    }),
    0,
    -0.1,
    0,
    true,
    false,
    true,
  );
  addBox(26, 0.3, 24, createMaterial({ color: 0xf2eee6, roughness: 0.8 }), 0, 8.5, 0, false);

  const cofferMat = createMaterial({ color: 0xe3ddd0, roughness: 0.72 });
  const skylightMat = createMaterial({ color: 0xfff8ed, emissive: 0xffe8c2, emissiveIntensity: 0.72 });
  for (let cx = -10; cx <= 10; cx += 5) {
    batcher.addBox(0.32, 0.36, 22, cofferMat, cx, 8.22, 0, { cast: false, recv: false });
  }
  for (let cz = -9; cz <= 9; cz += 6) {
    batcher.addBox(24, 0.36, 0.32, cofferMat, 0, 8.22, cz, { cast: false, recv: false });
  }
  for (const sx of [-5, 0, 5]) {
    batcher.addBox(3.4, 0.06, 2.2, skylightMat, sx, 8.34, 3.0, { cast: false, recv: false });
  }

  const pendCordMat = createMaterial({ color: 0x26292e });
  const pendShadeMat = createMaterial({ color: 0xc95a3d, roughness: 0.38, metalness: 0.18 });
  const pendBulbMat = createMaterial({ color: 0xfff0cc, emissive: 0xffc66e, emissiveIntensity: 1.25 });
  const brassMat = createMaterial({ color: 0xd1ae66, metalness: 0.78, roughness: 0.24 });
  for (const px of [-7, -2.5, 2.5, 7]) {
    batcher.add({ geo: new T.CylinderGeometry(0.015, 0.015, 2.2, 6), mat: pendCordMat, x: px, y: 7.2, z: 2.5, cast: false, recv: false });
    batcher.add({ geo: new T.CylinderGeometry(0.055, 0.055, 0.1, 10), mat: brassMat, x: px, y: 6.18, z: 2.5, cast: false, recv: false });
    batcher.add({ geo: new T.CylinderGeometry(0.08, 0.25, 0.22, 14), mat: pendShadeMat, x: px, y: 6.04, z: 2.5, cast: false, recv: false });
    batcher.add({ geo: new T.SphereGeometry(0.072, 10, 8), mat: pendBulbMat, x: px, y: 5.94, z: 2.5, cast: false, recv: false });
  }

  const upperConc = createMaterial({
    map: tex.concrete('#9ea2a6', 0.14, 'mall_up'),
    normalMap: tex.concreteNormal('mall_up_n', 1.25),
    bumpMap: bump,
    bumpScale: 0.012,
    roughness: 0.84,
  });
  const glassRailMat = track(
    new T.MeshPhysicalMaterial({
      color: 0x9ac1cf,
      transparent: true,
      opacity: 0.42,
      roughness: 0.08,
      clearcoat: 1.0,
      ior: 1.5,
    }),
  );
  const railMetalMat = createMaterial({
    color: 0x5c636b,
    metalness: 0.7,
    roughness: 0.28,
  });

  addBox(21.7, 0.28, 8.5, upperConc, -2.05, 4.88, -7.75, false, true, true);
  addBox(21.7, 1.05, 0.1, glassRailMat, -2.05, 5.52, -3.55, true);
  batcher.addBox(21.7, 0.06, 0.12, railMetalMat, -2.05, 6.06, -3.55, { cast: false });
  batcher.addBox(21.7, 0.12, 0.16, railMetalMat, -2.05, 4.98, -3.55, { cast: false });
  for (let px = -12.0; px <= 8.5; px += 2.05) {
    batcher.addBox(0.06, 1.06, 0.06, railMetalMat, px, 5.52, -3.55, { cast: false });
  }

  addBox(3.8, 0.28, 4.0, upperConc, 10.7, 4.88, -3.85, false, true, true);
  addBox(0.1, 1.05, 1.75, glassRailMat, 8.85, 5.52, -2.72, true);
  batcher.addBox(0.12, 0.06, 1.75, railMetalMat, 8.85, 6.06, -2.72, { cast: false });
  addBox(1.9, 1.05, 0.1, glassRailMat, 9.8, 5.52, -1.85, true);
  batcher.addBox(1.9, 0.06, 0.12, railMetalMat, 9.8, 6.06, -1.85, { cast: false });

  addBox(3.6, 0.32, 2.4, upperConc, 10.8, 2.34, 4.05, false, true, true);
  addBox(3.6, 2.2, 0.45, createMaterial({ color: 0xbec2c6, roughness: 0.9 }), 10.8, 1.1, 5.05, true);
  addBox(3.6, 1.05, 0.14, glassRailMat, 10.8, 3.02, 5.2, true);
  batcher.addBox(3.6, 0.07, 0.16, railMetalMat, 10.8, 3.56, 5.2, { cast: false });

  addBox(0.22, 6.0, 11.2, createMaterial({ color: 0xd0cec8 }), 12.6, 3.0, -0.3, true);
  addBox(0.22, 4.9, 7.3, createMaterial({ color: 0xd0cec8 }), 9.0, 2.45, 1.75, true);
  addBox(0.22, 5.4, 5.1, createMaterial({ color: 0x868b91 }), 10.75, 2.7, 0.4, true);

  const stairTreadTransforms: InstanceTransform[] = [];
  for (let i = 0; i < 10; i++) {
    const lh = 0.25 + i * 0.25;
    stairTreadTransforms.push({ x: 9.92, y: lh / 2, z: -1.6 + i * 0.5, sx: 1.6, sy: lh, sz: 0.52 });
    stairTreadTransforms.push({ x: 11.68, y: 2.62 + i * 0.25 - 0.07, z: 2.65 - i * 0.5, sx: 1.65, sy: 0.38, sz: 0.56 });
  }
  addInstancedMeshes(ctx, new T.BoxGeometry(1, 1, 1), upperConc, stairTreadTransforms, true, true);

  batcher.addBox(0.06, 0.08, 5.2, railMetalMat, 10.64, 2.15, 0.65, { rx: -0.46, cast: false });
  batcher.addBox(0.06, 0.08, 5.2, railMetalMat, 10.88, 4.65, 0.4, { rx: 0.46, cast: false });
  batcher.addBox(0.16, 0.2, 5.3, upperConc, 9.12, 1.18, 0.65, { rx: -0.46, cast: false });
  batcher.addBox(0.16, 0.2, 5.3, upperConc, 12.48, 3.72, 0.4, { rx: 0.46, cast: false });

  const mallWallMat = createMaterial({
    color: 0xddd7cb,
    normalMap: tex.concreteNormal('mall_wn', 0.9),
    roughness: 0.84,
  });
  addBox(26.0, 8.6, 0.3, mallWallMat, 0, 4.3, -12.0, true);
  addBox(0.3, 8.6, 24.0, mallWallMat, -12.9, 4.3, 0, true);
  addBox(8.6, 4.88, 0.25, mallWallMat, -8.55, 2.44, -5.5, true);
  addBox(4.75, 4.88, 0.25, mallWallMat, 6.625, 2.44, -5.5, true);
  addBox(0.24, 3.6, 6.4, mallWallMat, 8.8, 6.7, -8.8, true);

  addBox(3.8, 3.2, 0.2, createMaterial({ color: 0xc2c5c9 }), 10.7, 6.4, -5.8, true);
  buildDoorAssembly(ctx, 10.7, 5.0, -5.68, 0, {
    w: 1.5,
    h: 2.42,
    doorHex: 0x6e757c,
    frameHex: 0x4b525a,
    glassWindow: true,
    pushBar: true,
  });
  addSign(
    1.8,
    0.72,
    tex.sign('写字楼 · 楼上', '#eef2f5', '#2c343d', '会议室 / 茶水间在里', false, 1.8 / 0.72),
    10.7,
    7.82,
    -5.64,
  );

  const crateMat = createMaterial({ map: tex.wood('#9c7248', '#73502f'), normalMap: tex.woodNormal('mall_cn', 1.5) });
  addBox(1.1, 0.85, 1.1, crateMat, 11.6, 0.425, 1.8, true);
  batcher.addBox(0.85, 0.65, 0.85, createMaterial({ map: tex.wood('#8a643d', '#5c4024') }), 11.6, 1.15, 1.8);
  addContactShadow(ctx, 11.6, 0, 1.8, 1.45, 1.45, 0.36);
  addCylinder(0.24, 0.2, 0.44, 12, createMaterial({ color: 0x4b7ea8, roughness: 0.36 }), 11.6, 0.22, -0.2);
  addContactShadow(ctx, 11.6, 0, -0.2, 0.65, 0.65, 0.3);

  addBox(8.5, 1.05, 1.2, createMaterial({ color: 0xc94f35, roughness: 0.52 }), 0, 0.52, -5.5, true);
  const slatMat = createMaterial({
    map: tex.wood('#8c5d3a', '#664023'),
    normalMap: tex.woodNormal('mall_sn', 1.4),
  });
  const slatTransforms: InstanceTransform[] = [];
  for (let fx = -3.8; fx <= 3.8; fx += 0.95) {
    slatTransforms.push({ x: fx, y: 0.52, z: -4.88 });
  }
  addInstancedMeshes(ctx, new T.BoxGeometry(0.82, 0.86, 0.05), slatMat, slatTransforms, false, false);
  batcher.addBox(8.7, 0.1, 1.36, createMaterial({ color: 0xf2ebe0, bumpMap: bump, bumpScale: 0.005, roughness: 0.26 }), 0, 1.08, -5.5, { cast: false });
  batcher.addBox(8.52, 0.08, 0.06, railMetalMat, 0, 0.04, -4.87, { cast: false });

  batcher.addBox(2.8, 0.48, 0.04, glassRailMat, -0.2, 1.38, -4.92, { cast: false });
  batcher.addBox(0.05, 0.5, 0.05, railMetalMat, -1.6, 1.38, -4.92, { cast: false });
  batcher.addBox(0.05, 0.5, 0.05, railMetalMat, 1.2, 1.38, -4.92, { cast: false });

  const shopWallTex = tex.tiles('#e2d9cb', '#d8cebe', '#bfb3a0', 4, 'mall_bw');
  shopWallTex.repeat.set(4, 2);
  addBox(
    8.5,
    4.2,
    0.3,
    createMaterial({ map: shopWallTex, normalMap: tex.tileNormal(4, 'mall_bwn', 1.2), roughness: 0.58 }),
    0,
    2.1,
    -8.2,
    true,
  );
  batcher.addBox(8.5, 1.05, 0.34, slatMat, 0, 0.525, -8.18, { cast: false });
  batcher.addBox(3.76, 1.14, 0.14, createMaterial({ color: 0x1c1714 }), 0.35, 3.52, -8.04, { cast: false });
  batcher.addBox(1.62, 0.82, 0.1, createMaterial({ color: 0x1c1714 }), -3.38, 3.48, -8.02, { cast: false });
  batcher.addBox(1.62, 0.82, 0.1, createMaterial({ color: 0x1c1714 }), 3.2, 3.48, -8.02, { cast: false });
  addSign(
    3.6,
    1.0,
    tex.sign(
      '炙烤牛肉汉堡站',
      '#29201c',
      '#f2c166',
      '双层芝士 ¥28 · 脆薯条 ¥12 · 黄金薯饼 ¥8',
      false,
      3.6 / 1.0,
    ),
    0.35,
    3.52,
    -7.95,
  );
  addSign(
    1.5,
    0.72,
    tex.sign('今日现烤热销', '#2b2420', '#ffe399', '双层牛肉 · 现炸薯饼', false, 1.5 / 0.72),
    -3.38,
    3.48,
    -7.95,
    0,
  );
  addSign(
    1.5,
    0.72,
    tex.sign('冰饮套餐组合', '#2b2420', '#9ee6ff', '加 ¥6 配冰美式或可乐', false, 1.5 / 0.72),
    3.2,
    3.48,
    -7.95,
    0,
  );

  const hoodSteel = createMaterial({ color: 0xb6bdc2, metalness: 0.76, roughness: 0.25 });
  batcher.addBox(2.0, 0.4, 0.98, hoodSteel, -2.1, 2.22, -7.25);
  batcher.addBox(0.54, 1.75, 0.52, hoodSteel, -2.1, 3.25, -7.75);
  addBox(2.0, 0.85, 0.96, createMaterial({ color: 0x8c9296, metalness: 0.65, roughness: 0.35 }), -2.1, 0.45, -7.25, true);
  addBox(0.95, 0.85, 0.9, hoodSteel, 0.1, 0.45, -7.2, true);
  batcher.addBox(0.75, 0.08, 0.7, createMaterial({ color: 0x3b4046 }), 0.1, 0.9, -7.2, { cast: false });
  batcher.addBox(0.58, 0.14, 0.5, createMaterial({ color: 0xd99e3b }), 0.1, 0.97, -7.2, { cast: false });
  batcher.addBox(0.06, 0.36, 0.04, hoodSteel, 0.1, 1.15, -7.45, { cast: false });
  addBox(1.1, 1.55, 0.8, createMaterial({ color: 0x4b5157, metalness: 0.55 }), 3.1, 0.78, -7.1, true);
  batcher.addBox(0.05, 0.6, 0.04, hoodSteel, 2.68, 0.95, -6.68, { cast: false });

  batcher.addBox(0.55, 0.08, 0.48, createMaterial({ color: 0xf2f0e8 }), -2.75, 1.16, -5.3, { cast: false });
  batcher.addBox(0.32, 0.03, 0.08, hoodSteel, -2.4, 1.15, -5.3, { cast: false });
  batcher.addBox(0.52, 0.9, 0.06, createMaterial({ color: 0xd9dde0 }), 2.9, 1.25, -5.4, { cast: false });

  batcher.addBox(0.34, 0.06, 0.38, createMaterial({ color: 0x262b30 }), -1.9, 1.16, -5.4, { cast: false });
  batcher.addBox(0.06, 0.24, 0.32, createMaterial({ color: 0x202428 }), -1.9, 1.32, -5.4, { cast: false });
  batcher.addBox(
    0.07,
    0.18,
    0.28,
    createMaterial({ color: 0x62b4e6, emissive: 0x2a668a, emissiveIntensity: 0.52 }),
    -1.89,
    1.33,
    -5.4,
    { cast: false },
  );

  batcher.addBox(0.46, 0.62, 0.44, hoodSteel, 2.35, 1.44, -5.5);
  batcher.addBox(0.48, 0.12, 0.46, createMaterial({ color: 0xc93b2b }), 2.35, 1.72, -5.5, { cast: false });
  batcher.addBox(0.42, 0.04, 0.14, railMetalMat, 2.35, 1.16, -5.24, { cast: false });
  for (const nz of [-0.12, 0, 0.12]) {
    batcher.add({ geo: new T.CylinderGeometry(0.018, 0.014, 0.1, 8), mat: railMetalMat, x: 2.35 + nz, y: 1.38, z: -5.24, cast: false, recv: false });
  }

  const patty = addCylinder(0.18, 0.18, 0.06, 14, createMaterial({ color: 0x5a2e1c, roughness: 0.85 }), -2.1, 0.92, -7.25);
  let sizzleOn = false;
  addCylinder(0.11, 0.14, 0.08, 12, createMaterial({ color: 0xe0c170, metalness: 0.82, roughness: 0.2 }), 1.8, 1.17, -5.2);
  batcher.addBox(0.66, 0.04, 0.4, createMaterial({ color: 0xb8482f }), 0.6, 1.15, -5.3, { cast: false });
  const bunMat = createMaterial({ color: 0xd99c52, roughness: 0.72 });
  batcher.add({ geo: new T.CylinderGeometry(0.13, 0.12, 0.045, 14), mat: bunMat, x: 0.46, y: 1.19, z: -5.3, cast: false });
  batcher.add({ geo: new T.CylinderGeometry(0.13, 0.13, 0.028, 14), mat: createMaterial({ color: 0x54301f, roughness: 0.85 }), x: 0.46, y: 1.225, z: -5.3, cast: false });
  batcher.addBox(0.24, 0.014, 0.24, createMaterial({ color: 0xf2bf49, roughness: 0.45 }), 0.46, 1.242, -5.3, { ry: 0.4, cast: false });
  batcher.add({ geo: new T.CylinderGeometry(0.135, 0.135, 0.018, 12), mat: createMaterial({ color: 0x62a84b, roughness: 0.8 }), x: 0.46, y: 1.255, z: -5.3, cast: false });
  batcher.add({ geo: new T.CylinderGeometry(0.138, 0.115, 0.05, 14), mat: bunMat, x: 0.46, y: 1.285, z: -5.3, cast: false });
  batcher.addBox(0.14, 0.14, 0.08, createMaterial({ color: 0xc93b2b }), 0.72, 1.23, -5.3, { cast: false });

  const fryMat = createMaterial({ color: 0xf0c246, roughness: 0.75 });
  const frontFryTransforms: InstanceTransform[] = [];
  for (let f = 0; f < 5; f++) {
    frontFryTransforms.push({ x: 0.67 + f * 0.024, y: 1.33, z: -5.3 + (f % 2) * 0.015, rz: (f - 2) * 0.08 });
  }
  addInstancedMeshes(ctx, new T.BoxGeometry(0.022, 0.14, 0.022), fryMat, frontFryTransforms, false, false);
  const hashMat = createMaterial({ color: 0xd99938, roughness: 0.88 });
  batcher.addBox(0.16, 0.04, 0.1, hashMat, 0.8, 1.19, -5.2, { cast: false });
  batcher.addBox(0.16, 0.04, 0.1, hashMat, 0.82, 1.23, -5.2, { ry: 0.2, cast: false });
  batcher.addBox(0.85, 0.12, 0.52, createMaterial({ color: 0xcfd4d8, metalness: 0.62 }), -0.65, 1.19, -5.35, { cast: false });
  const trayHashTransforms: InstanceTransform[] = [];
  for (let i = 0; i < 4; i++) {
    trayHashTransforms.push({ x: -0.88 + i * 0.16, y: 1.27, z: -5.28 });
  }
  addInstancedMeshes(ctx, new T.BoxGeometry(0.18, 0.045, 0.11), hashMat, trayHashTransforms, false, false);
  const eggTray = addBox(0.14, 0.16, 0.09, createMaterial({ color: 0xd13e2c }), -0.45, 1.33, -5.45, false);
  const eggFries: ReturnType<typeof addBox>[] = [];
  for (let f = 0; f < 6; f++) {
    eggFries.push(addBox(0.024, 0.16, 0.024, fryMat, -0.5 + f * 0.02, 1.44, -5.45, false));
  }
  const eggHash = addBox(
    0.24,
    0.06,
    0.15,
    createMaterial({ color: 0xe6ad3e, emissive: 0x5c3b08, emissiveIntensity: 0.25, roughness: 0.8 }),
    -0.68,
    1.28,
    -5.46,
    false,
  );

  const tblWood = createMaterial({
    map: tex.wood('#a67c52', '#7c5935'),
    normalMap: tex.woodNormal('mall_tn', 1.4),
    roughness: 0.56,
  });
  for (const x of [-7, 7]) {
    addBox(1.5, 0.08, 1.2, tblWood, x, 0.72, 2.5, true);
    batcher.add({ geo: new T.CylinderGeometry(0.08, 0.1, 0.7, 10), mat: railMetalMat, x, y: 0.35, z: 2.5 });
    batcher.add({ geo: new T.CylinderGeometry(0.32, 0.34, 0.04, 12), mat: railMetalMat, x, y: 0.02, z: 2.5 });
    addContactShadow(ctx, x, 0, 2.5, 1.85, 1.55, 0.38);
    buildWoodChair(ctx, x - 1.05, 0, 2.5, -Math.PI / 2, '#946a42', 0xbd563d);
    buildWoodChair(ctx, x + 1.05, 0, 2.5, Math.PI / 2, '#946a42', 0xbd563d);

    batcher.addBox(0.45, 0.03, 0.32, createMaterial({ color: 0xb8482f }), x, 0.77, 2.5, { cast: false });
    batcher.addBox(0.14, 0.13, 0.07, createMaterial({ color: 0xc93b2b }), x - 0.1, 0.84, 2.5, { cast: false });
    batcher.addBox(0.15, 0.04, 0.09, hashMat, x + 0.1, 0.81, 2.48, { cast: false });
    batcher.add({ geo: new T.CylinderGeometry(0.04, 0.03, 0.14, 10), mat: createMaterial({ color: 0xf4f0e8 }), x: x + 0.14, y: 0.84, z: 2.6, cast: false });
    batcher.addBox(0.1, 0.12, 0.08, hoodSteel, x - 0.52, 0.82, 2.1, { cast: false });
    batcher.add({ geo: new T.CylinderGeometry(0.025, 0.028, 0.09, 8), mat: brassMat, x: x - 0.52, y: 0.8, z: 2.26, cast: false });
  }
  addBox(0.65, 1.05, 0.65, createMaterial({ color: 0x7c7468 }), 5.2, 0.52, -3.8, true);
  batcher.addBox(0.55, 0.04, 0.55, createMaterial({ color: 0x9c8f7d }), 5.2, 1.06, -3.8, { cast: false });
  batcher.addBox(0.4, 0.2, 0.04, railMetalMat, 5.2, 0.78, -3.46, { cast: false });
  addContactShadow(ctx, 5.2, 0, -3.8, 0.95, 0.95, 0.35);
  buildPottedPlant(ctx, -8.2, 0, -3.0, 1.55, 0x857869);
  addContactShadow(ctx, -8.2, 0, -3.0, 1.05, 1.05, 0.36);
  buildPottedPlant(ctx, 8.2, 0, -3.0, 1.55, 0x857869);
  addContactShadow(ctx, 8.2, 0, -3.0, 1.05, 1.05, 0.36);

  batcher.flush();

  let orderCount = 83;
  let eggStep = 0;
  let eggSpin = 0;
  updaters.push((dt, t) => {
    if (sizzleOn) {
      patty.position.y = 0.92 + Math.abs(Math.sin(t * 18)) * 0.015;
    }
    if (eggSpin > 0) {
      eggSpin = Math.max(0, eggSpin - dt);
      eggHash.rotation.y += dt * 9;
      eggHash.position.y = 1.28 + Math.sin(eggSpin * 8) * 0.14;
      eggTray.position.y = 1.33 + Math.abs(Math.sin(eggSpin * 6)) * 0.1;
    } else {
      eggHash.position.y = 1.28;
      eggTray.position.y = 1.33;
    }
  });
  setHeightFn((x, z, standingY = 0) => {
    if (x >= -12.9 && x <= 8.8 && z >= -12.0 && z <= -3.55 && standingY >= 4.4) {
      return 5.0;
    }
    if (x >= 8.8 && x <= 12.6 && z >= -5.6 && z <= -1.85 && standingY >= 4.4) {
      return 5.0;
    }
    if (x >= 10.76 && x <= 12.6 && z >= -1.85 && z <= 2.95 && standingY >= 2.0) {
      const st = Math.floor((2.9 - z) / 0.5);
      const h = 2.75 + Math.min(9, Math.max(0, st)) * 0.25;
      if (h <= standingY + 0.55) {
        return h;
      }
    }
    if (x >= 9.0 && x <= 12.6 && z > 2.95 && z <= 5.2 && standingY >= 1.9) {
      return 2.5;
    }
    if (x >= 9.0 && x <= 10.74 && z >= -1.9 && z <= 2.95 && standingY < 2.7) {
      const st = Math.floor((z + 1.85) / 0.5);
      const h = 0.25 + Math.min(9, Math.max(0, st)) * 0.25;
      if (h <= standingY + 0.55) {
        return h;
      }
    }
    return 0;
  });
  addInteract('mall_bell', V(1.8, 1.2, -5.2), '按响取餐铃', '呼叫柜台出餐', () => {
    orderCount++;
    sizzleOn = true;
    sfx.play('bell');
    addTimedRedirect(() => sfx.play('sizzle'), 220);
    showWhisper(
      '「叮——」' + orderCount + '号顾客，现煎双层牛肉堡带脆薯饼正在装盘。',
    );
  });
  addInteract(
    'mall_fries',
    V(-0.6, 1.3, -5.35),
    '翻看保温槽与薯条薯饼',
    '底下贴着一张手写纸条',
    () => {
      eggStep++;
      eggSpin = 0.9;
      sfx.play('sizzle');
      if (eggStep === 1) {
        showWhisper(
          '捏了一根刚出锅的细盐薯条，底下露出一张折起来的油渍小纸条，上面写着「如果客人皱眉就立刻换回原版面包胚」。',
        );
      } else if (eggStep === 2) {
        showWhisper(
          '又夹起半块金黄薯饼！旁边的纸条写着：「试了把薯条直接塞进牛肉饼上面压紧，不撒碎就行。」',
        );
      } else {
        eggHash.scale.setScalar(1.3);
        eggFries.forEach((f) => f.scale.setScalar(1.2));
        sfx.play('collect');
        openModal(
          '保温盘底下的便签',
          '便签边缘被热气熏得发黄，字写得飞快：\n\n「实验七号：两块刚炸透的黄金薯饼当面包胚，中间夹一把粗薯条和两片融化切达芝士，刷一点稀释过的可乐糖浆。\n备注：后厨自己试吃可以，出餐给熟客前记得问清楚人家是不是赶时间。」',
        );
      }
    },
  );
  addInteract(
    'mall_chef_fridge',
    V(2.9, 1.25, -5.4),
    '看收银机背面的清单与排班',
    '贴在冷柜侧门上的手写纸',
    () => {
      sfx.play('paper');
      openModal(
        '冰柜门上的「本周不要做的事」',
        '清单划掉又重写过好几轮，底下压着对调过名字的排班表：\n\n「一、不要再拿可乐糖浆直接往高温煎板上浇，刷子会粘住。\n二、跟小周换了周六晚班，新到的炸篮今晚我留下来试两锅。\n三、当天剩下的边角料做员工餐，今天那锅叫『双倍边角脆拌饭』，谁晚走谁端走。\n四、最后一行用红水笔圈了三遍：不要再往酸黄瓜罐里加东西。」',
      );
    },
  );
  addInteract(
    'mall_chef_apron',
    V(-2.75, 1.2, -5.3),
    '看看挂在台角的围裙和钢铲',
    '口袋里露出一截废小票',
    () => {
      sfx.play('paper');
      openModal(
        '围裙口袋里的投诉记录',
        '半卷热敏纸背面拿圆珠笔写着几行字：\n\n「下午三点 42号桌客人说汉堡吃着不对。\n过去没先道歉，先问了一句：『你是觉得太咸、太干，还是吃起来有点无聊？』\n对方说嫌太干。回去重新烤了一只面包胚，多抹了半勺黄油和两片生菜，端过去那人没再说话，吃完把托盘端去了回收台。」',
      );
    },
  );
  addInteract(
    'mall_menu',
    V(-1.4, 1.2, -5.3),
    '拨动煎台开关',
    '看一眼铁板与灯箱',
    () => {
      sizzleOn = !sizzleOn;
      sfx.play('switch');
      showWhisper(
        sizzleOn
          ? '铁板滋滋作响，黄油面包和薯饼同时冒出焦香。'
          : '煎台暂时空着，台边那把宽钢铲还带着余温。',
      );
    },
  );
  addInteract(
    'mall_to_office',
    V(10.7, 6.2, -5.4),
    '推门进写字楼',
    '去二楼写字楼办公区',
    () => {
      const oi = sceneIdxById('office');
      if (oi !== -1) {
        sfx.play('door');
        addTimedRedirect(() => {
          state.pendingSpawn = { pos: V(-4.2, 1.65, 4.8), yaw: 0 };
          loadScene(oi);
          showWhisper('楼上那层还亮着灯，隔着门板能听见写字楼通风管的低响。');
        }, 280);
      }
    },
  );
  addCollectible('mall', 7.2, 0.85, 2.6, 0xe8c47a);
  setBounds({ minX: -12.1, maxX: 12.2, minZ: -11.4, maxZ: 10.5 });
  setSurfaceFn((_x, _z, standingY = 0) =>
    standingY >= 0.2 ? 'concrete' : 'stone',
  );
  return {
    pos: V(0, 1.65, 6.5),
    yaw: 0,
    whisper: '汉堡店头顶就是二楼写字楼，右边的混凝土楼梯能直接绕上去。',
  };
}
