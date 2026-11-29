import type { SceneContext } from './sceneContext';
import type { SceneInitResult } from '../types/game';
import {
  addContactShadow,
  addInstancedMeshes,
  createBatcher,
  type InstanceTransform,
} from '../engine/propKit';

export function buildHellstoneScene(ctx: SceneContext): SceneInitResult {
  const {
    T,
    scene,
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
    updaters,
    showWhisper,
    openModal,
    setBounds,
    setHeightFn,
    setSurfaceFn,
  } = ctx;

  scene.background = new T.Color(0x22100c);
  scene.fog = new T.FogExp2(0x28120e, 0.025);
  scene.add(new T.AmbientLight(0x6e2f23, 1.05));
  scene.add(new T.HemisphereLight(0x8c4c3a, 0x361610, 0.74));
  const lavaLight = new T.PointLight(0xff5a24, 2.35, 34);
  lavaLight.position.set(0, 3.4, 0);
  scene.add(lavaLight);
  const fireLight = new T.PointLight(0xff7729, 2.35, 16);
  fireLight.position.set(0, 2.4, -4.5);
  scene.add(fireLight);
  const crateGlow = new T.PointLight(0xffb478, 1.1, 8);
  crateGlow.position.set(8.2, 0.95, 2.6);
  scene.add(crateGlow);
  const springGlow = new T.PointLight(0x94c2b8, 0.95, 14);
  springGlow.position.set(8.2, 1.6, -5.8);
  scene.add(springGlow);

  const batcher = createBatcher(ctx);
  const rockNorm = tex.rockNormal('hell_rn', 2.8);
  const lavaTex = tex.lava();
  lavaTex.repeat.set(5, 5);
  addBox(
    14,
    1.2,
    14,
    createMaterial({
      map: lavaTex,
      normalMap: rockNorm,
      bumpMap: tex.bumpNoise('hell_b', 28),
      bumpScale: 0.022,
      roughness: 0.86,
      emissive: 0x6e1a07,
      emissiveIntensity: 0.45,
    }),
    0,
    -0.6,
    0,
    true,
    false,
    true,
  );
  const calderaMat = createMaterial({
    color: 0x6a1b08,
    emissive: 0xc93b12,
    emissiveIntensity: 0.65,
    roughness: 0.9,
  });
  addMesh(new T.PlaneGeometry(92, 92), calderaMat, 0, -1.8, 0, false, false).rotation.x = -Math.PI / 2;

  const rimMat = createMaterial({ color: 0x3a2624, normalMap: rockNorm, roughness: 0.9 });
  for (const [rx, rz, rw, rd] of [
    [0, -7.05, 14.3, 0.35],
    [0, 7.05, 14.3, 0.35],
    [-7.05, 0, 0.35, 14.3],
    [7.05, 0, 0.35, 14.3],
  ]) {
    batcher.addBox(rw, 0.24, rd, rimMat, rx, -0.04, rz, { cast: false });
  }

  const lowShelfMat = createMaterial({
    map: tex.concrete('#463230', 0.25, 'hell_low'),
    normalMap: rockNorm,
    bumpMap: tex.bumpNoise('hell_lb', 22),
    bumpScale: 0.016,
    roughness: 0.88,
  });
  addBox(5.5, 1.0, 16, lowShelfMat, -9.5, -0.85, 0, true, false, true);
  addBox(5.5, 1.0, 16, lowShelfMat, 9.5, -0.85, 0, true, false, true);
  addBox(16, 1.0, 5.5, lowShelfMat, 0, -0.85, -9.5, true, false, true);
  addBox(16, 1.0, 5.5, lowShelfMat, 0, -0.85, 9.5, true, false, true);

  const highShelfMat = createMaterial({ color: 0x3b2825, normalMap: rockNorm, roughness: 0.9 });
  addBox(5.6, 0.45, 5.6, highShelfMat, -8.5, 0.225, 6.2, false, true, true);
  addBox(2.0, 0.22, 1.8, highShelfMat, -6.2, -0.1, 6.2, false, true, true);

  const outerSpires: InstanceTransform[] = [];
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const rad = 16.5 + (i % 3) * 2.5;
    const h = 4.5 + (i % 5) * 1.8;
    outerSpires.push({ x: Math.cos(a) * rad, y: h * 0.4 - 1.5, z: Math.sin(a) * rad, ry: a, sx: 1.4, sy: h, sz: 1.4 });
  }
  addInstancedMeshes(ctx, new T.CylinderGeometry(0.45, 1.1, 1.0, 6), rimMat, outerSpires, false, false);

  const crackMats = [
    createMaterial({ color: 0xff5e24, emissive: 0xff4212, emissiveIntensity: 0.95 }),
    createMaterial({ color: 0xff5e24, emissive: 0xff4212, emissiveIntensity: 0.95 }),
  ];
  const crackDefs: [number, number, number, number][] = [
    [-2.2, 1.6, 4.8, 0.4],
    [2.4, -1.2, 5.2, -0.6],
    [-8.8, -3.5, 3.6, 1.1],
    [8.6, 0.4, 4.1, -0.3],
  ];
  crackDefs.forEach(([cx, cz, len, ang], idx) => {
    const cr = addBox(len, 0.04, 0.14, crackMats[idx % 2], cx, 0.01, cz, false, false, false);
    cr.rotation.y = ang;
  });
  batcher.addBox(1.8, 0.03, 1.3, createMaterial({ color: 0xc9b458, roughness: 0.95 }), 3.8, 0.015, -2.5, { cast: false });
  batcher.addBox(1.5, 0.03, 1.2, createMaterial({ color: 0xd4cfc4, roughness: 0.95 }), -3.2, 0.015, 3.6, { cast: false });

  const obsMat = createMaterial({
    map: tex.concrete('#5c494b', 0.24, 'hell_obs'),
    normalMap: rockNorm,
    bumpMap: tex.bumpNoise('obs_b', 20),
    bumpScale: 0.02,
    roughness: 0.74,
    metalness: 0.1,
  });
  function addBasaltPillar(px: number, pz: number, w: number, h: number, ry = 0) {
    batcher.add({ geo: new T.CylinderGeometry(w * 0.56, w * 0.66, h, 6), mat: obsMat, x: px, y: h / 2, z: pz, ry });
    batcher.add({ geo: new T.CylinderGeometry(w * 0.44, w * 0.56, h * 0.18, 6), mat: obsMat, x: px, y: h + h * 0.08, z: pz, ry: ry + 0.3 });
    batcher.addBox(w * 0.32, h * 0.42, w * 0.32, obsMat, px + w * 0.36, h * 0.21, pz + w * 0.28, { cast: false });
    addContactShadow(ctx, px, 0, pz, w * 1.4, w * 1.4, 0.4);
  }
  addBasaltPillar(-4.5, -4.5, 2.0, 4.4, 0.2);
  addBasaltPillar(4.8, -4.2, 1.7, 3.5, -0.4);
  addBasaltPillar(-5.2, 3.5, 1.15, 2.1, 0.5);
  addBasaltPillar(5.2, 3.2, 0.95, 1.45, -0.2);
  addBasaltPillar(-10.4, -7.2, 1.5, 2.7, 0.3);
  addBasaltPillar(10.2, 7.6, 1.4, 2.3, 0.6);
  ctx.colliders.push(
    { minX: -5.6, maxX: -3.4, minZ: -5.6, maxZ: -3.4, minY: 0, maxY: 4.6, active: true },
    { minX: 3.9, maxX: 5.7, minZ: -5.1, maxZ: -3.3, minY: 0, maxY: 3.7, active: true },
    { minX: -5.8, maxX: -4.6, minZ: 2.9, maxZ: 4.1, minY: 0, maxY: 2.3, active: true },
    { minX: 4.7, maxX: 5.7, minZ: 2.7, maxZ: 3.7, minY: 0, maxY: 1.6, active: true },
    { minX: -11.2, maxX: -9.6, minZ: -8.0, maxZ: -6.4, minY: 0, maxY: 2.8, active: true },
    { minX: 9.5, maxX: 10.9, minZ: 6.9, maxZ: 8.3, minY: 0, maxY: 2.4, active: true },
  );

  addBox(2.8, 0.45, 2.4, obsMat, 0, 0.22, -4.5, false, true, true);
  addBox(1.55, 0.65, 1.55, obsMat, 0, 0.75, -4.5, true);

  const springRimProfile = [
    new T.Vector2(1.2, 0.0),
    new T.Vector2(1.88, 0.0),
    new T.Vector2(1.76, 0.14),
    new T.Vector2(1.55, 0.24),
    new T.Vector2(1.24, 0.28),
    new T.Vector2(1.18, 0.05),
  ];
  batcher.add({
    geo: new T.LatheGeometry(springRimProfile, 22),
    mat: createMaterial({ color: 0x6b533e, normalMap: rockNorm, roughness: 0.88 }),
    x: 8.2,
    y: -0.36,
    z: -5.8,
    cast: false,
  });
  const springWater = addCylinder(
    1.22,
    1.22,
    0.06,
    18,
    track(
      new T.MeshPhysicalMaterial({
        color: 0x3b7275,
        emissive: 0x2a544f,
        emissiveIntensity: 0.36,
        roughness: 0.08,
        clearcoat: 1.0,
      }),
    ),
    8.2,
    -0.16,
    -5.8,
    false,
    false,
  );
  const steams: { x: number; y: number; z: number; p: number; bx: number; bz: number; by: number }[] = [];
  const steamGeo = track(new T.IcosahedronGeometry(0.3, 1));
  const steamMat = createMaterial({
    color: 0xe6e0da,
    emissive: 0x6b5a52,
    emissiveIntensity: 0.25,
    transparent: true,
    opacity: 0.28,
    roughness: 1,
  });
  for (let i = 0; i < 12; i++) {
    const isVent = i >= 7;
    const bx = isVent ? -8.2 : 8.2;
    const bz = isVent ? 1.2 : -5.8;
    const by = isVent ? -0.2 : -0.15;
    steams.push({
      x: bx,
      y: by,
      z: bz,
      p: Math.random(),
      bx,
      bz,
      by,
    });
  }
  const steamInst = addInstancedMeshes(ctx, steamGeo, steamMat, steams, false, false);
  if (steamInst) {
    steamInst.frustumCulled = false;
  }
  const _steamDummy = new T.Object3D();

  const rustMat = createMaterial({ color: 0x85684d, normalMap: rockNorm, metalness: 0.45, roughness: 0.58 });
  const ironMat = createMaterial({ color: 0x2d2a28, metalness: 0.68, roughness: 0.38 });
  const brassMat = createMaterial({ color: 0xd1b36b, metalness: 0.78, roughness: 0.24 });
  addBox(1.0, 0.58, 0.7, rustMat, 8.6, -0.06, 2.6, true);
  addContactShadow(ctx, 8.6, -0.35, 2.6, 1.35, 0.95, 0.38);
  for (const cx of [-0.47, 0.47]) {
    for (const cz of [-0.32, 0.32]) {
      batcher.addBox(0.08, 0.6, 0.08, ironMat, 8.6 + cx, -0.06, 2.6 + cz, { cast: false });
    }
  }
  batcher.addBox(1.02, 0.1, 0.72, createMaterial({ color: 0xd9cfb8, roughness: 0.78 }), 8.6, 0.28, 2.86, { rx: -0.75, cast: false });
  batcher.addBox(0.16, 0.12, 0.06, brassMat, 8.6, 0.16, 2.24, { cast: false });
  const vialMat = track(
    new T.MeshPhysicalMaterial({
      color: 0xa6d8e0,
      emissive: 0x45737d,
      emissiveIntensity: 0.48,
      transparent: true,
      opacity: 0.82,
      roughness: 0.08,
      clearcoat: 1.0,
    }),
  );
  const corkMat = createMaterial({ color: 0x9c7248, roughness: 0.85 });
  for (const vx of [8.42, 8.6, 8.76]) {
    batcher.add({ geo: new T.CylinderGeometry(0.04, 0.04, 0.22, 8), mat: vialMat, x: vx, y: 0.3, z: 2.55, cast: false });
    batcher.add({ geo: new T.CylinderGeometry(0.036, 0.036, 0.04, 8), mat: corkMat, x: vx, y: 0.42, z: 2.55, cast: false });
  }

  batcher.add({ geo: new T.CylinderGeometry(0.028, 0.025, 1.5, 6), mat: ironMat, x: -7.8, y: 0.05, z: -5.6, rx: 1.2, ry: 0.4, rz: 0.8, cast: false });
  batcher.add({ geo: new T.CylinderGeometry(0.028, 0.025, 1.4, 6), mat: ironMat, x: -8.1, y: 0.05, z: -5.9, rx: 1.4, ry: -0.5, rz: 0.5, cast: false });
  batcher.add({ geo: new T.CylinderGeometry(0.028, 0.025, 1.45, 6), mat: ironMat, x: -7.95, y: 0.04, z: -5.75, rx: 1.5, ry: 0.1, rz: -0.6, cast: false });
  batcher.add({ geo: new T.CylinderGeometry(0.11, 0.11, 0.06, 12), mat: brassMat, x: -7.92, y: 0.22, z: -5.72, rx: 0.8, cast: false });
  batcher.add({ geo: new T.CylinderGeometry(0.05, 0.055, 0.28, 10), mat: brassMat, x: -7.92, y: 0.26, z: -5.62, rx: 1.25, cast: false });

  batcher.addBox(0.46, 0.04, 0.62, createMaterial({ color: 0xc2b69e, roughness: 0.9 }), -8.4, 0.55, 6.2, { rx: 0.65, cast: false });
  batcher.addBox(0.24, 0.05, 0.08, ironMat, -8.4, 0.72, 6.02, { cast: false });

  batcher.add({ geo: new T.CylinderGeometry(0.82, 0.5, 0.62, 12), mat: ironMat, x: 0, y: 1.4, z: -4.5, cast: false });
  batcher.add({ geo: new T.TorusGeometry(0.78, 0.045, 8, 20), mat: ironMat, x: 0, y: 1.72, z: -4.5, rx: Math.PI / 2, cast: false });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    batcher.addBox(0.1, 0.45, 0.08, ironMat, Math.cos(a) * 0.72, 1.56, -4.5 + Math.sin(a) * 0.72, { ry: -a, cast: false });
  }
  const emberCore = addMesh(
    new T.IcosahedronGeometry(0.36, 1),
    createMaterial({ color: 0xff7022, emissive: 0xff4400, emissiveIntensity: 1.5 }),
    0,
    1.85,
    -4.5,
    false,
    false,
  );

  const eGeo = new T.SphereGeometry(0.045, 6, 4);
  const eMat = createMaterial({ color: 0xff8b3d, emissive: 0xff5500, emissiveIntensity: 1.0 });
  const embers: { x: number; y: number; z: number; s: number }[] = [];
  for (let i = 0; i < 28; i++) {
    embers.push({
      x: (Math.random() - 0.5) * 18,
      y: Math.random() * 6,
      z: (Math.random() - 0.5) * 18,
      s: 0.4 + Math.random() * 0.9,
    });
  }
  const emberInst = addInstancedMeshes(ctx, eGeo, eMat, embers, false, false);
  if (emberInst) {
    emberInst.frustumCulled = false;
  }
  const _dummy = new T.Object3D();

  batcher.flush();

  let lit = true;
  updaters.push((dt, t) => {
    fireLight.intensity = lit ? 2.15 + Math.sin(t * 9) * 0.35 : 0.18;
    calderaMat.emissiveIntensity = 0.55 + Math.sin(t * 1.6) * 0.14;
    emberCore.visible = lit;
    emberCore.rotation.y += dt * 1.1;
    crackMats.forEach((cm, idx) => {
      cm.emissiveIntensity = 0.65 + Math.sin(t * 1.8 + idx) * 0.35;
    });
    springWater.position.y = -0.16 + Math.sin(t * 3.5) * 0.015;
    if (emberInst) {
      for (let i = 0; i < embers.length; i++) {
        const e = embers[i];
        e.y += dt * e.s * (lit ? 1.2 : 0.35);
        if (e.y > 6.5) {
          e.y = 0.2;
        }
        _dummy.position.set(e.x, e.y, e.z);
        _dummy.updateMatrix();
        emberInst.setMatrixAt(i, _dummy.matrix);
      }
      emberInst.instanceMatrix.needsUpdate = true;
    }
    if (steamInst) {
      for (let i = 0; i < steams.length; i++) {
        const s = steams[i];
        s.p += dt * 0.28;
        if (s.p > 1) {
          s.p = 0;
        }
        const sc = 0.45 + s.p * 1.1;
        _steamDummy.position.set(
          s.bx + Math.sin(s.p * 6) * 0.18,
          s.by + s.p * 1.9,
          s.bz + Math.cos(s.p * 5) * 0.18,
        );
        _steamDummy.scale.set(sc, sc * 0.7, sc);
        _steamDummy.updateMatrix();
        steamInst.setMatrixAt(i, _steamDummy.matrix);
      }
      steamInst.instanceMatrix.needsUpdate = true;
    }
  });

  setHeightFn((x, z, standingY = 0) => {
    if (x >= -11.5 && x <= -5.7 && z >= 3.4 && z <= 9.0 && standingY >= 0.1) {
      return 0.45;
    }
    if (x >= -7.2 && x <= -5.2 && z >= 5.3 && z <= 7.1) {
      return 0.01;
    }
    if (Math.abs(x) <= 7.0 && Math.abs(z) <= 7.0) {
      return 0;
    }
    return -0.35;
  });

  addInteract('hell_brazier', V(0, 1.5, -4.5), '拨动地火石盆', '控制余烬明暗', () => {
    lit = !lit;
    sfx.play(lit ? 'sizzle' : 'switch');
    showWhisper(
      lit ? '暗红火星轰地窜起，烤得岩面发烫。' : '火焰缩回石隙里，只剩裂纹泛着暗光。',
    );
  });
  const steleTex = tex.sign('热岩碎裂带', '#241818', '#e88258', '下层岩浆温度高', true, 1.4 / 0.8);
  const steleSign = addSign(1.4, 0.8, steleTex, -4.5, 2.2, -3.55);
  const steleMat = steleSign.material as InstanceType<typeof T.MeshStandardMaterial>;
  steleMat.emissive.setHex(0xffffff);
  steleMat.emissiveMap = steleTex;
  steleMat.emissiveIntensity = 0.45;
  addInteract('hell_stele', V(-4.5, 1.8, -3.5), '触摸黑曜石碑', '表面刻着焦痕字迹', () => {
    sfx.play('door');
    openModal(
      '石碑刻痕',
      '石面被熏得发黑，能辨认出几行字：\n\n「玄武岩台面 04\n夜间地面偶有微震放气，响声闷，不必惊慌。」',
    );
  });
  addInteract('hell_crate', V(8.6, 0.2, 2.6), '翻开半埋的锈蚀采样箱', '里面还剩几支玻璃管', () => {
    sfx.play('door');
    openModal(
      '锈蚀铁皮采样箱',
      '合页已经锈死一半，勉强掰开一条缝：\n\n里面垫着受潮的硬泡沫，放着三支贴着褪色白标签的玻璃样管，字迹只剩「东侧泉眼 78℃」。',
    );
  });
  addInteract('hell_board', V(-8.4, 0.75, 6.2), '查看翻倒的记录板', '边角被热风烤卷了', () => {
    sfx.play('paper');
    openModal(
      '值班地热记录板',
      '夹子锈住了三页泛黄的方格纸：\n\n「11月4日：西侧裂隙放气变短，鞋底踩久了发软。\n三脚架被夜风吹倒在北坡，明早带扳手来收，结果好像没人回来拿。」',
    );
  });
  addInteract('hell_spring', V(8.2, 0.1, -5.8), '在泉眼边伸手试探热气', '水面正冒着细小水泡', () => {
    sfx.play('sizzle');
    showWhisper('一股带着硫磺味的湿热白气扑在手背上，泉眼边凝了一圈淡黄色薄壳。');
  });
  addCollectible('hellstone', 4.6, 0.3, 4.2, 0xff6b3d);
  setBounds({ minX: -11.2, maxX: 11.2, minZ: -11.2, maxZ: 11.2 });
  setSurfaceFn(() => 'stone');
  return {
    pos: V(0, 1.65, 4.6),
    yaw: 0,
    whisper: '整片焦黑岩台比看着宽阔，远处裂隙正一缕缕往外冒着淡白热气。',
  };
}
