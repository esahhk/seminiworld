import type { SceneContext } from './sceneContext';
import type { SceneInitResult } from '../types/game';
import {
  addContactShadow,
  addInstancedMeshes,
  buildDoorAssembly,
  createBatcher,
  mergePartsToGeometry,
  type GeoPartSpec,
  type InstanceTransform,
} from '../engine/propKit';

export function buildStudioScene(ctx: SceneContext): SceneInitResult {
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
    updaters,
    sceneIdxById,
    loadScene,
    showWhisper,
    openBook,
    setBounds,
    setSurfaceFn,
  } = ctx;

  scene.background = new T.Color(0x1f262e);
  scene.fog = new T.Fog(0x1f262e, 18, 52);
  scene.add(new T.HemisphereLight(0xfcfaf2, 0x857869, 1.02));
  const sky = new T.DirectionalLight(0xfffdf5, 0.96);
  sky.position.set(-4, 10, 4);
  sky.castShadow = true;
  scene.add(sky);
  const subLight = new T.PointLight(0xdcebf7, 1.05, 24);
  subLight.position.set(11, 2.5, 0);
  scene.add(subLight);
  const easelSpot = new T.SpotLight(0xfff1d2, 2.0, 9, 0.56, 0.5);
  easelSpot.position.set(0, 3.55, -0.6);
  easelSpot.target.position.set(0, 1.45, -1.66);
  scene.add(easelSpot);
  scene.add(easelSpot.target);

  const batcher = createBatcher(ctx);
  const bump = tex.bumpNoise('stu_b', 20);
  addBox(
    9,
    0.2,
    9,
    createMaterial({
      map: tex.wood('#9c7853', '#705134', 'stu_f'),
      normalMap: tex.woodNormal('stu_fn', 1.6),
      bumpMap: bump,
      bumpScale: 0.008,
      roughness: 0.66,
    }),
    0,
    -0.1,
    0,
    true,
    false,
    true,
  );
  batcher.addBox(2.4, 0.014, 2.2, createMaterial({ color: 0xd6cfc2, roughness: 0.95 }), 0, 0.007, -1.75, { cast: false });

  const wallMat = createMaterial({
    color: 0xebe5d8,
    normalMap: tex.concreteNormal('stu_wn', 0.75),
    bumpMap: bump,
    bumpScale: 0.005,
    roughness: 0.9,
  });
  const trimMat = createMaterial({ color: 0x6b5038, roughness: 0.68 });
  addBox(9, 3.8, 0.2, wallMat, 0, 1.9, -4.5, true);
  addBox(0.2, 3.8, 9, wallMat, -4.5, 1.9, 0, true);
  addBox(9, 3.8, 0.2, wallMat, 0, 1.9, 4.5, true);
  batcher.addBox(8.8, 0.14, 0.04, trimMat, 0, 0.07, -4.38, { cast: false });
  batcher.addBox(0.04, 0.14, 8.8, trimMat, -4.38, 0.07, 0, { cast: false });
  batcher.addBox(8.8, 0.14, 0.04, trimMat, 0, 0.07, 4.38, { cast: false });
  batcher.addBox(8.8, 0.08, 0.06, trimMat, 0, 3.7, -4.38, { cast: false });
  addBox(9, 0.2, 9, createMaterial({ color: 0xebe5d8 }), 0, 3.8, 0, false);

  const trackMetalMat = createMaterial({ color: 0x2b2e33, metalness: 0.65, roughness: 0.34 });
  const lampLensMat = createMaterial({ color: 0xfff5dc, emissive: 0xffd58f, emissiveIntensity: 1.3 });
  batcher.addBox(2.0, 0.05, 0.05, trackMetalMat, 0, 3.65, -0.6, { cast: false });
  for (const lx of [-0.65, 0, 0.65]) {
    batcher.add({ geo: new T.CylinderGeometry(0.06, 0.08, 0.16, 12), mat: trackMetalMat, x: lx, y: 3.55, z: -0.6, rx: 0.6, cast: false, recv: false });
    batcher.add({ geo: new T.CylinderGeometry(0.052, 0.052, 0.02, 10), mat: lampLensMat, x: lx, y: 3.51, z: -0.66, rx: 0.6, cast: false, recv: false });
  }

  addBox(0.2, 0.85, 7.1, wallMat, 4.5, 0.425, -0.95, true);
  addBox(0.2, 3.8, 0.5, wallMat, 4.5, 1.9, 4.25, true);
  addBox(0.2, 1.25, 1.4, wallMat, 4.5, 3.175, 3.3, true);
  addBox(0.2, 0.7, 7.1, wallMat, 4.5, 3.45, -0.95, true);
  addBox(0.2, 2.4, 1.5, wallMat, 4.5, 2.0, -3.75, true);
  addBox(0.2, 2.4, 0.3, wallMat, 4.5, 2.0, 2.45, true);

  const curtainGlassMat = track(
    new T.MeshPhysicalMaterial({
      color: 0x9fc6d8,
      transparent: true,
      opacity: 0.24,
      roughness: 0.06,
      clearcoat: 1.0,
      ior: 1.5,
    }),
  );
  addBox(0.06, 2.4, 5.3, curtainGlassMat, 4.5, 2.0, -0.35, true);
  const mullionMat = createMaterial({ color: 0x565f68, metalness: 0.58, roughness: 0.36 });
  for (const wz of [-2.2, -0.35, 1.5]) {
    batcher.addBox(0.12, 2.4, 0.06, mullionMat, 4.46, 2.0, wz);
  }
  addBox(0.08, 2.5, 1.32, createMaterial({ visible: false }), 4.5, 1.25, 3.3, true);
  buildDoorAssembly(ctx, 4.5, 0, 3.3, Math.PI / 2, {
    w: 1.32,
    h: 2.5,
    doorHex: 0x6f8d9c,
    frameHex: 0x5c646c,
    glassWindow: true,
  });
  addSign(
    1.4,
    0.65,
    tex.sign('下楼 → 地铁站', '#1f3c5c', '#f0f2f4', '1/4/7号线站台', false, 1.4 / 0.65),
    4.34,
    3.05,
    3.3,
    -Math.PI / 2,
  );

  addBox(
    15,
    0.3,
    44,
    createMaterial({
      map: tex.tiles('#b8bcbf', '#adb2b5', '#8c9194', 6, 'sub_p'),
      normalMap: tex.tileNormal(6, 'stu_sub_pn', 1.4),
      roughness: 0.4,
    }),
    12.5,
    -1.6,
    0,
    false,
    false,
    true,
  );
  batcher.addBox(0.2, 0.04, 44, createMaterial({ color: 0xd9b334 }), 8.2, -1.42, 0, { cast: false });
  batcher.addBox(0.2, 0.04, 44, createMaterial({ color: 0xd9b334 }), 16.8, -1.42, 0, { cast: false });
  addBox(20, 0.4, 44, createMaterial({ color: 0x262b30 }), 13.5, 3.6, 0, false);
  for (const pz of [-10, -2, 6]) {
    batcher.addBox(0.65, 5.0, 0.65, createMaterial({ color: 0xd8ddd8 }), 11.2, 1.0, pz, { cast: false });
  }
  const viewArchItems: InstanceTransform[] = [];
  for (let az = -18; az <= 18; az += 4) {
    viewArchItems.push({ x: 13.5, y: -1.4, z: az });
  }
  addInstancedMeshes(ctx, new T.TorusGeometry(6.8, 0.25, 8, 16, Math.PI), createMaterial({ color: 0x2d333a, roughness: 0.85 }), viewArchItems, false, false);

  function makeViewTrain(col: number, tx: number) {
    const g = new T.Group();
    const bodyMat = createMaterial({ color: 0xd8dce0, roughness: 0.3, metalness: 0.42 });
    const stripeMat = track(new T.MeshPhysicalMaterial({ color: col, clearcoat: 0.8, roughness: 0.3 }));
    const darkMat = createMaterial({ color: 0x22262b, metalness: 0.55, roughness: 0.45 });
    const winMat = createMaterial({ color: 0x2c3f4f, emissive: 0x7ba4bd, emissiveIntensity: 0.44 });
    const hlMat = createMaterial({ color: 0xfff5d6, emissive: 0xffd98a, emissiveIntensity: 1.3 });

    const bodyParts: GeoPartSpec[] = [
      { geo: new T.BoxGeometry(2.4, 2.6, 15), y: 1.3 },
      { geo: new T.BoxGeometry(1.4, 0.22, 2.0), y: 2.7, z: -4 },
      { geo: new T.BoxGeometry(1.4, 0.22, 2.0), y: 2.7, z: 4 },
    ];
    const bMesh = new T.Mesh(track(mergePartsToGeometry(bodyParts)), bodyMat);
    const sMesh = new T.Mesh(track(new T.BoxGeometry(2.45, 0.4, 15.02)), stripeMat);
    sMesh.position.y = 1.25;
    const wMesh = new T.Mesh(track(new T.BoxGeometry(2.44, 0.7, 13)), winMat);
    wMesh.position.y = 1.85;
    const cMesh = new T.Mesh(track(new T.BoxGeometry(2.2, 0.3, 14.6)), darkMat);
    cMesh.position.y = 0.15;
    const hlMesh = new T.Mesh(track(new T.BoxGeometry(1.6, 0.16, 0.1)), hlMat);
    hlMesh.position.set(0, 1.0, 7.52);
    g.add(bMesh, sMesh, wMesh, cMesh, hlMesh);
    g.position.set(tx, -1.6, 0);
    scene.add(g);
    return g;
  }

  const vt1 = makeViewTrain(0xc94238, 6.6);
  const vt2 = makeViewTrain(0x2f78b8, 18.4);
  updaters.push((_dt, t) => {
    vt1.position.z = ((t * 6.5) % 56) - 28;
    vt2.position.z = 28 - ((t * 5.8 + 14) % 56);
  });

  const easelWood = createMaterial({
    map: tex.wood('#785233', '#52351e'),
    normalMap: tex.woodNormal('stu_ewn', 1.4),
    roughness: 0.7,
  });
  batcher.addBox(0.07, 1.82, 0.07, easelWood, -0.34, 0.9, -1.78, { rx: -0.1, rz: -0.14 });
  batcher.addBox(0.07, 1.82, 0.07, easelWood, 0.34, 0.9, -1.78, { rx: -0.1, rz: 0.14 });
  batcher.addBox(0.07, 1.78, 0.07, easelWood, 0, 0.85, -2.18, { rx: 0.25 });
  batcher.addBox(1.16, 0.06, 0.14, easelWood, 0, 0.79, -1.65);
  addBox(0.09, 1.75, 0.09, easelWood, 0, 1.15, -1.76, true);
  addContactShadow(ctx, 0, 0, -1.85, 1.25, 1.15, 0.38);

  const paintCanvas = document.createElement('canvas');
  paintCanvas.width = 256;
  paintCanvas.height = 256;
  const pg = paintCanvas.getContext('2d');
  if (pg) {
    pg.fillStyle = '#f5f0e4';
    pg.fillRect(0, 0, 256, 256);
    pg.fillStyle = '#c9c2b2';
    pg.fillRect(20, 160, 216, 76);
    pg.fillStyle = '#5d7e91';
    pg.beginPath();
    pg.arc(110, 120, 48, 0, Math.PI * 2);
    pg.fill();
  }
  const paintTex = track(new T.CanvasTexture(paintCanvas));
  paintTex.colorSpace = T.SRGBColorSpace;
  if (state.studioImg && pg) {
    const img = new Image();
    img.onload = () => {
      pg.drawImage(img, 0, 0);
      paintTex.needsUpdate = true;
    };
    img.src = state.studioImg;
  }

  addMesh(
    new T.BoxGeometry(1.1, 1.3, 0.06),
    createMaterial({ map: paintTex, roughness: 0.78 }),
    0,
    1.46,
    -1.66,
  ).rotation.x = -0.12;
  batcher.addBox(1.14, 1.34, 0.04, easelWood, 0, 1.46, -1.69, { rx: -0.12, cast: false });

  const tblWood = createMaterial({
    map: tex.wood('#876342', '#614328'),
    normalMap: tex.woodNormal('stu_tn', 1.4),
  });
  addBox(1.86, 0.06, 0.9, tblWood, -2.8, 0.72, -2.5, true);
  for (const [lx, lz] of [[-3.62, -2.88], [-1.98, -2.88], [-3.62, -2.12], [-1.98, -2.12]]) {
    batcher.addBox(0.06, 0.7, 0.06, tblWood, lx, 0.35, lz);
  }
  addContactShadow(ctx, -2.8, 0, -2.5, 2.05, 1.15, 0.38);

  const paletteCols = ['#c94c38', '#386b9c', '#e0ae3a', '#4d804c', '#2d2a28'];
  let colIdx = 0;
  paletteCols.forEach((c, i) => {
    batcher.add({
      geo: new T.CylinderGeometry(0.028, 0.028, 0.16, 8),
      mat: createMaterial({ color: c, roughness: 0.45 }),
      x: -3.3 + i * 0.18,
      y: 0.79,
      z: -2.4,
      rz: Math.PI / 2,
      cast: false,
    });
  });
  batcher.add({ geo: new T.CylinderGeometry(0.21, 0.21, 0.018, 16), mat: easelWood, x: -3.45, y: 0.76, z: -2.72, cast: false });
  addCylinder(0.08, 0.08, 0.18, 12, createMaterial({ color: 0xdde6ea, transparent: true, opacity: 0.65 }), -2.2, 0.84, -2.6);
  for (const [bx, rz] of [[-2.23, 0.25], [-2.18, -0.22]]) {
    batcher.add({ geo: new T.CylinderGeometry(0.008, 0.006, 0.26, 6), mat: tblWood, x: bx, y: 0.9, z: -2.6, rz, cast: false });
  }
  batcher.addBox(0.36, 0.05, 0.48, createMaterial({ color: 0xf4efe2, roughness: 0.9 }), -2.2, 0.77, -2.18, { cast: false });

  addBox(0.9, 1.1, 0.08, createMaterial({ color: 0xd8ccb8 }), 3.8, 0.55, -3.6, true);
  batcher.addBox(0.82, 1.02, 0.05, easelWood, 3.8, 0.55, -3.57, { cast: false });
  addBox(1.1, 1.3, 0.08, createMaterial({ color: 0xc9d3d6 }), 3.6, 0.65, -3.4, true);
  addContactShadow(ctx, 3.7, 0, -3.5, 1.3, 0.7, 0.35);

  batcher.addBox(0.04, 1.48, 1.18, easelWood, -4.38, 1.85, -1.2, { cast: false });
  addSign(
    1.1,
    1.4,
    tex.sign('城市写生草图', '#d4d0c5', '#36454f', '炭笔 · 站台光线', false, 1.1 / 1.4),
    -4.35,
    1.85,
    -1.2,
    Math.PI / 2,
  );

  batcher.add({ geo: new T.CylinderGeometry(0.22, 0.22, 0.06, 14), mat: createMaterial({ color: 0x453024, roughness: 0.5 }), x: 0.9, y: 0.46, z: -0.6 });
  for (let l = 0; l < 3; l++) {
    const a = (l * Math.PI * 2) / 3;
    batcher.add({
      geo: new T.CylinderGeometry(0.022, 0.02, 0.45, 8),
      mat: easelWood,
      x: 0.9 + Math.cos(a) * 0.14,
      y: 0.225,
      z: -0.6 + Math.sin(a) * 0.14,
    });
  }
  addContactShadow(ctx, 0.9, 0, -0.6, 0.65, 0.65, 0.32);

  batcher.flush();

  addInteract('stu_easel', V(0, 1.4, -1.6), '往画架画布上添一笔颜料', '叠加色块与笔触', () => {
    if (pg) {
      pg.fillStyle = paletteCols[colIdx];
      pg.globalAlpha = 0.78;
      pg.beginPath();
      pg.ellipse(
        40 + Math.random() * 176,
        40 + Math.random() * 176,
        14 + Math.random() * 28,
        8 + Math.random() * 18,
        Math.random() * 3,
        0,
        Math.PI * 2,
      );
      pg.fill();
      pg.globalAlpha = 1;
      paintTex.needsUpdate = true;
      state.studioImg = paintCanvas.toDataURL();
    }
    sfx.play('paint');
    showWhisper(
      '刮刀抹上去一笔厚实的' +
        ['朱红', '群青', '藤黄', '橄榄绿', '煤黑'][colIdx] +
        '，窗外刚好一列地铁滑过去。',
    );
  });
  addInteract(
    'stu_paper',
    V(-2.2, 0.85, -2.18),
    '翻看桌上自印小论文',
    '《南方梅雨季廉价丙烯的起皮动力学》（长文六节）',
    () => openBook('studio'),
  );
  addInteract('stu_table', V(-3.0, 0.9, -2.5), '换一种桌面颜料管颜色', '切换下一管颜料', () => {
    colIdx = (colIdx + 1) % paletteCols.length;
    sfx.play('switch');
    showWhisper('挑出了一管' + ['朱红', '群青', '藤黄', '橄榄绿', '煤黑'][colIdx] + '颜料。');
  });
  addInteract('stu_subway', V(4.1, 1.4, 3.3), '推门下楼去地铁站', '回到多线地铁站台', () => {
    const mi = sceneIdxById('subway');
    if (mi !== -1) {
      sfx.play('door');
      loadScene(mi);
      showWhisper('顺着画室旁边的楼梯走下了地铁站台。');
    }
  });

  addCollectible('studio', -2.3, 0.85, -2.4, 0x3f6fa3);
  setBounds({ minX: -3.8, maxX: 3.9, minZ: -3.8, maxZ: 3.8 });
  setSurfaceFn(() => 'wood');

  return {
    pos: V(0, 1.65, 2.8),
    yaw: 0,
    whisper: '画室东边一整面玻璃外就是地铁站台，时不时有彩色列车从窗底下穿过。',
  };
}
