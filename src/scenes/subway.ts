import type { SceneContext } from './sceneContext';
import type { SceneInitResult } from '../types/game';
import {
  addContactShadow,
  addInstancedMeshes,
  buildParkBench,
  createBatcher,
  mergePartsToGeometry,
  type GeoPartSpec,
  type InstanceTransform,
} from '../engine/propKit';

export function buildSubwayScene(ctx: SceneContext): SceneInitResult {
  const {
    T,
    scene,
    tex,
    sfx,
    V,
    track,
    addBox,
    addSign,
    addDoubleSign,
    createMaterial,
    addInteract,
    addCollectible,
    updaters,
    sceneIdxById,
    loadScene,
    showWhisper,
    openModal,
    setBounds,
    setHeightFn,
    setSurfaceFn,
  } = ctx;

  scene.background = new T.Color(0x0c1016);
  scene.fog = new T.Fog(0x0c1016, 18, 48);
  scene.add(new T.HemisphereLight(0xd2e1eb, 0x3c424a, 0.98));

  const batcher = createBatcher(ctx);
  const subStripMat = createMaterial({
    color: 0xf4f8fc,
    emissive: 0xdcebf5,
    emissiveIntensity: 1.15,
  });
  for (const pz of [-8, 0, 8]) {
    const l = new T.PointLight(0xeef6fa, 1.05, 22);
    l.position.set(0, 4.0, pz);
    scene.add(l);
    batcher.addBox(3.6, 0.08, 0.22, subStripMat, 0, 4.62, pz, { cast: false, recv: false });
  }
  const exitGlow = new T.PointLight(0xffe7b8, 1.2, 11);
  exitGlow.position.set(0, 2.8, -12.5);
  scene.add(exitGlow);

  const bump = tex.bumpNoise('sub_b', 18);
  addBox(
    9,
    0.4,
    32,
    createMaterial({
      map: tex.tiles('#b8bcbf', '#adb2b5', '#8c9194', 6, 'sub_p'),
      normalMap: tex.tileNormal(6, 'sub_p_n', 1.45),
      bumpMap: bump,
      bumpScale: 0.005,
      roughness: 0.38,
    }),
    0,
    0,
    0,
    true,
    false,
    true,
  );
  const tactileMat = createMaterial({
    color: 0xd9b334,
    normalMap: tex.corrugatedNormal('sub_tact_n', 2.2),
    roughness: 0.62,
  });
  batcher.addBox(0.24, 0.04, 32, tactileMat, -4.16, 0.21, 0, { cast: false });
  batcher.addBox(0.24, 0.04, 32, tactileMat, 4.16, 0.21, 0, { cast: false });

  const ballastMat = createMaterial({
    color: 0x52575c,
    normalMap: tex.rockNormal('sub_ballast_n', 1.8),
    roughness: 0.94,
  });
  addBox(8.5, 0.4, 36, ballastMat, -12.5, 0, 0, false);
  addBox(8.5, 0.4, 36, ballastMat, 12.5, 0, 0, false);

  const railMat = createMaterial({ color: 0x767f88, metalness: 0.8, roughness: 0.24 });
  const tieMat = createMaterial({ color: 0x3b3834, roughness: 0.9 });
  const tieItems: InstanceTransform[] = [];
  for (let z = -17; z <= 17; z += 1.15) {
    tieItems.push({ x: -11, y: 0.21, z });
    tieItems.push({ x: 11, y: 0.21, z });
    tieItems.push({ x: -15.5, y: 0.21, z });
    tieItems.push({ x: 15.5, y: 0.21, z });
  }
  addInstancedMeshes(ctx, new T.BoxGeometry(2.1, 0.08, 0.28), tieMat, tieItems, false, false);
  for (const rx of [-16.25, -14.75, -11.75, -10.25, 10.25, 11.75, 14.75, 16.25]) {
    batcher.addBox(0.08, 0.12, 36, railMat, rx, 0.26, 0, { cast: false, recv: false });
  }

  addBox(38, 0.3, 34, createMaterial({ color: 0x24292e }), 0, 4.8, 0, false);
  const baffleItems: InstanceTransform[] = [];
  for (let bz = -14; bz <= 14; bz += 1.4) {
    baffleItems.push({ x: 0, y: 4.55, z: bz });
  }
  addInstancedMeshes(
    ctx,
    new T.BoxGeometry(8.6, 0.22, 0.08),
    createMaterial({ color: 0x454c54, metalness: 0.45, roughness: 0.48 }),
    baffleItems,
    false,
    false,
  );

  const tunnelArchMat = createMaterial({
    color: 0x2c3238,
    normalMap: tex.concreteNormal('sub_arc_n', 1.6),
    roughness: 0.88,
  });
  const archItems: InstanceTransform[] = [];
  for (let az = -20; az <= 20; az += 3.2) {
    archItems.push({ x: -13.2, y: 0.2, z: az });
    archItems.push({ x: 13.2, y: 0.2, z: az });
  }
  addInstancedMeshes(ctx, new T.TorusGeometry(4.6, 0.28, 8, 18, Math.PI), tunnelArchMat, archItems, false, false);

  const conduitMat = createMaterial({ color: 0x4c545c, metalness: 0.55, roughness: 0.4 });
  batcher.addBox(0.14, 0.14, 38, conduitMat, -17.6, 2.2, 0, { cast: false, recv: false });
  batcher.addBox(0.14, 0.14, 38, conduitMat, -17.6, 2.6, 0, { cast: false, recv: false });
  batcher.addBox(0.14, 0.14, 38, conduitMat, 17.6, 2.2, 0, { cast: false, recv: false });
  batcher.addBox(0.14, 0.14, 38, conduitMat, 17.6, 2.6, 0, { cast: false, recv: false });

  const sigGreenMat = createMaterial({ color: 0x4be37b, emissive: 0x24b052, emissiveIntensity: 1.25 });
  const sigRedMat = createMaterial({ color: 0xe64538, emissive: 0xb82418, emissiveIntensity: 1.25 });
  for (const sx of [-7.5, 7.5]) {
    for (const sz of [-16.2, 16.2]) {
      batcher.addBox(0.24, 0.58, 0.24, conduitMat, sx, 2.8, sz, { cast: false, recv: false });
      batcher.add({
        geo: new T.SphereGeometry(0.065, 8, 6),
        mat: sz < 0 ? sigGreenMat : sigRedMat,
        x: sx,
        y: 2.94,
        z: sz + (sz < 0 ? 0.12 : -0.12),
        cast: false,
        recv: false,
      });
    }
  }

  const tunnelMat = createMaterial({ color: 0x07090c });
  addBox(42, 6, 12, tunnelMat, 0, 2.5, -26, false, false, false);
  addBox(42, 6, 12, tunnelMat, 0, 2.5, 26, false, false, false);

  const colTileMat = createMaterial({
    color: 0xd8ddd8,
    normalMap: tex.tileNormal(4, 'sub_col_n', 1.2),
    roughness: 0.42,
  });
  const colPlinthMat = createMaterial({ color: 0x454c54, metalness: 0.5, roughness: 0.45 });
  for (const pz of [-10, -2, 6]) {
    addBox(0.68, 4.8, 0.68, colTileMat, -2.2, 2.4, pz, true);
    batcher.addBox(0.76, 0.36, 0.76, colPlinthMat, -2.2, 0.38, pz, { cast: false });
    batcher.addBox(0.76, 0.22, 0.76, colPlinthMat, -2.2, 4.68, pz, { cast: false });
    addBox(0.68, 4.8, 0.68, colTileMat, 2.2, 2.4, pz, true);
    batcher.addBox(0.76, 0.36, 0.76, colPlinthMat, 2.2, 0.38, pz, { cast: false });
    batcher.addBox(0.76, 0.22, 0.76, colPlinthMat, 2.2, 4.68, pz, { cast: false });
    addContactShadow(ctx, -2.2, 0.2, pz, 1.05, 1.05, 0.34);
    addContactShadow(ctx, 2.2, 0.2, pz, 1.05, 1.05, 0.34);
  }

  batcher.addBox(0.42, 0.82, 0.32, colPlinthMat, -1.75, 0.61, 6.0);
  batcher.addBox(0.44, 0.06, 0.34, railMat, -1.75, 1.04, 6.0, { cast: false });
  addContactShadow(ctx, -1.75, 0.2, 6.0, 0.65, 0.55, 0.3);

  buildParkBench(ctx, 0, 0.2, 3.0, Math.PI / 2, true);
  buildParkBench(ctx, 0, 0.2, 10.5, -Math.PI / 2, true);

  for (const gx of [-1.2, 0.0, 1.2]) {
    addBox(0.18, 0.96, 1.35, createMaterial({ color: 0xc2c8ce, metalness: 0.72, roughness: 0.26 }), gx, 0.68, 12.2, true);
    batcher.addBox(0.1, 0.04, 0.24, sigGreenMat, gx, 1.18, 12.6, { cast: false });
    addContactShadow(ctx, gx, 0.2, 12.2, 0.4, 1.55, 0.32);
  }

  const hangerMat = createMaterial({ color: 0x7b848c, metalness: 0.65, roughness: 0.38 });
  batcher.addBox(0.06, 0.72, 0.06, hangerMat, -0.95, 4.44, -2.0, { cast: false });
  batcher.addBox(0.06, 0.72, 0.06, hangerMat, 0.95, 4.44, -2.0, { cast: false });
  addDoubleSign(
    2.7,
    0.96,
    tex.sign('换乘站 · 1 / 4 / 7 号线', '#1f3c5c', '#f0f2f4', '四线同层穿行', false, 2.7 / 0.96),
    0,
    3.65,
    -2.0,
    0,
    0x162b42,
  );
  addBox(3.4, 3.4, 1.4, createMaterial({ color: 0xdfd8c8 }), 0, 1.7, -14.2, true);
  batcher.addBox(
    1.9,
    2.8,
    0.2,
    createMaterial({ color: 0xebdcc2, emissive: 0x6b5839, emissiveIntensity: 0.55 }),
    0,
    1.4,
    -13.45,
    { cast: false },
  );
  batcher.addBox(0.16, 2.9, 0.26, hangerMat, -1.0, 1.45, -13.42, { cast: false });
  batcher.addBox(0.16, 2.9, 0.26, hangerMat, 1.0, 1.45, -13.42, { cast: false });
  addSign(
    2.2,
    0.9,
    tex.sign('B出口 ↑ 小画室', '#f4ebd8', '#3a2e22', '顺台阶上去就是画室窗边', false, 2.2 / 0.9),
    0,
    3.1,
    -13.35,
  );

  addBox(0.6, 1.3, 0.6, createMaterial({ color: 0x3f4852 }), 0, 0.65, -6, true);
  batcher.addBox(0.46, 0.1, 0.46, createMaterial({ color: 0x262a2e }), 0, 1.33, -6, { cast: false });
  batcher.addBox(0.06, 0.34, 0.06, createMaterial({ color: 0xc94238 }), 0, 1.48, -6, { cast: false });
  addContactShadow(ctx, 0, 0.2, -6, 0.95, 0.95, 0.36);

  batcher.flush();

  function makeTrain(color: number, x: number, zStart: number) {
    const g = new T.Group();
    const bodyMat = createMaterial({ color: 0xd8dce0, roughness: 0.28, metalness: 0.48 });
    const stripeMat = track(new T.MeshPhysicalMaterial({ color, roughness: 0.26, clearcoat: 0.85 }));
    const darkMat = createMaterial({ color: 0x1e2228, metalness: 0.58, roughness: 0.44 });
    const steelMat = createMaterial({ color: 0x8e969e, metalness: 0.82, roughness: 0.24 });
    const winMat = createMaterial({
      color: 0x2a3c4a,
      emissive: 0x6e8fa3,
      emissiveIntensity: 0.46,
    });
    const hlMat = createMaterial({ color: 0xfff5d6, emissive: 0xffdf99, emissiveIntensity: 1.55 });
    const tlMat = createMaterial({ color: 0xd93a2b, emissive: 0xa81f14, emissiveIntensity: 1.15 });

    const roofGeo = new T.CylinderGeometry(1.18, 1.3, 15.8, 14, 1, false, 0, Math.PI);
    const bodyParts: GeoPartSpec[] = [
      { geo: new T.BoxGeometry(2.6, 2.75, 16.0), y: 1.55 },
      { geo: roofGeo, y: 2.92, ry: Math.PI / 2, rz: Math.PI / 2 },
      { geo: new T.BoxGeometry(2.48, 2.45, 0.42), y: 1.5, z: -8.0 },
      { geo: new T.BoxGeometry(2.48, 2.45, 0.42), y: 1.5, z: 8.0 },
    ];
    const chassisParts: GeoPartSpec[] = [
      { geo: new T.BoxGeometry(2.4, 0.38, 15.6), y: 0.25 },
      { geo: new T.BoxGeometry(1.4, 0.24, 2.2), y: 3.08, z: -4.2 },
      { geo: new T.BoxGeometry(1.4, 0.24, 2.2), y: 3.08, z: 4.2 },
      { geo: new T.BoxGeometry(1.1, 0.14, 0.9), y: 3.22, z: 0 },
    ];
    const wheelParts: GeoPartSpec[] = [];
    for (const wz of [-6.0, -4.6, 4.6, 6.0]) {
      chassisParts.push({ geo: new T.BoxGeometry(2.05, 0.22, 0.9), y: 0.18, z: wz });
      for (const wx of [-0.95, 0.95]) {
        wheelParts.push({ geo: new T.CylinderGeometry(0.24, 0.24, 0.14, 12), x: wx, y: 0.18, z: wz, rz: Math.PI / 2 });
      }
    }
    const winParts: GeoPartSpec[] = [
      { geo: new T.BoxGeometry(2.63, 0.78, 13.8), y: 2.02 },
      { geo: new T.BoxGeometry(1.85, 0.95, 0.08), y: 2.0, z: -8.22 },
      { geo: new T.BoxGeometry(1.85, 0.95, 0.08), y: 2.0, z: 8.22 },
    ];
    const hlParts: GeoPartSpec[] = [
      { geo: new T.BoxGeometry(0.32, 0.16, 0.08), x: -0.75, y: 1.15, z: 8.22 },
      { geo: new T.BoxGeometry(0.32, 0.16, 0.08), x: 0.75, y: 1.15, z: 8.22 },
      { geo: new T.BoxGeometry(0.95, 0.16, 0.06), x: 0, y: 2.62, z: 8.22 },
    ];
    const tlParts: GeoPartSpec[] = [
      { geo: new T.BoxGeometry(0.32, 0.16, 0.08), x: -0.75, y: 1.15, z: -8.22 },
      { geo: new T.BoxGeometry(0.32, 0.16, 0.08), x: 0.75, y: 1.15, z: -8.22 },
    ];

    g.add(
      new T.Mesh(track(mergePartsToGeometry(bodyParts)), bodyMat),
      new T.Mesh(track(new T.BoxGeometry(2.65, 0.42, 16.04)), stripeMat),
      new T.Mesh(track(mergePartsToGeometry(chassisParts)), darkMat),
      new T.Mesh(track(mergePartsToGeometry(wheelParts)), steelMat),
      new T.Mesh(track(mergePartsToGeometry(winParts)), winMat),
      new T.Mesh(track(mergePartsToGeometry(hlParts)), hlMat),
      new T.Mesh(track(mergePartsToGeometry(tlParts)), tlMat),
    );
    (g.children[1] as typeof T.Mesh.prototype).position.y = 1.35;
    g.position.set(x, -0.35, zStart);
    scene.add(g);
    return g;
  }

  const trains = [
    { m: makeTrain(0xc94238, -11, -26), dir: 1, spd: 5.8 },
    { m: makeTrain(0x2f78b8, 11, 22), dir: -1, spd: 6.4 },
    { m: makeTrain(0x459457, -15.5, -10), dir: 1, spd: 7.9 },
    { m: makeTrain(0xd1902e, 15.5, 8), dir: -1, spd: 7.2 },
  ];
  let dispatchBoost = false;

  updaters.push((dt) => {
    const k = dispatchBoost ? 1.95 : 1.0;
    trains.forEach((tr) => {
      tr.m.position.z += tr.dir * tr.spd * k * dt;
      if (tr.dir > 0 && tr.m.position.z > 31) {
        tr.m.position.z = -31;
      }
      if (tr.dir < 0 && tr.m.position.z < -31) {
        tr.m.position.z = 31;
      }
      tr.m.visible = Math.abs(tr.m.position.z) < 29;
    });
  });

  addInteract('sub_panel', V(0, 1.1, -6), '扳动站台调度杆', '加快或放慢四条轨道发车间隔', () => {
    dispatchBoost = !dispatchBoost;
    sfx.play('train');
    showWhisper(
      dispatchBoost
        ? '四条股道上的地铁接连从黑隧道口钻出来！'
        : '恢复平峰间隔，列车缓缓滑进黑洞口。',
    );
  });
  addInteract('sub_map', V(0, 2.5, -2.0), '抬头看悬吊线路牌', '核对四条地铁方向', () => {
    sfx.play('paper');
    openModal(
      '多线同台换乘站',
      '左股道：红线与绿线（开往西城）\n右股道：蓝线与橙线（开往东站）\n\n北头台阶B出口连着上面一间小画室，透下来一点暖黄光。',
    );
  });
  addInteract('sub_studio', V(0, 1.5, -13.1), '顺着B出口台阶去小画室', '推门上楼到画室', () => {
    const si = sceneIdxById('studio');
    if (si !== -1) {
      sfx.play('door');
      loadScene(si);
      showWhisper('走出B出口通道，推门进了紧挨着地铁站的小画室。');
    }
  });

  addCollectible('subway', 2.8, 0.55, 6.2, 0x7ab4e0);
  setBounds({ minX: -3.5, maxX: 3.5, minZ: -13.2, maxZ: 14 });
  setSurfaceFn(() => 'stone');
  setHeightFn(() => 0.2);

  return {
    pos: V(0, 1.85, 9),
    yaw: 0,
    whisper: '四条轨道并排钻进黑隧道，站台尽头B出口写着通往小画室。',
  };
}
