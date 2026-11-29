import type { SceneContext } from './sceneContext';
import type { SceneInitResult } from '../types/game';
import {
  addContactShadow,
  addInstancedMeshes,
  addLayeredSkyAndClouds,
  buildCamphorGrove,
  buildParkBench,
  buildSedanCar,
  createBatcher,
} from '../engine/propKit';

export function buildParkLotScene(ctx: SceneContext): SceneInitResult {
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
    addBox,
    addCylinder,
    addSign,
    createMaterial,
    addInteract,
    addCollectible,
    colliders,
    updaters,
    sceneIdxById,
    loadScene,
    showWhisper,
    setBounds,
    setHeightFn,
    getHeight,
    setSurfaceFn,
    setSitTimer,
  } = ctx;

  scene.background = new T.Color(0xc5dec9);
  scene.fog = new T.Fog(0xc5dec9, 26, 82);
  addLayeredSkyAndClouds(ctx, {
    radius: 165,
    topHex: 0x5c8eb8,
    midHex: 0xb6d4c8,
    botHex: 0xdce6d6,
    cloudHex: 0xf4f9f5,
    cloudAltHex: 0xd4e4db,
    cloudCount: 16,
    cloudAltitude: 42,
    cloudSpeed: 1.6,
    ridgeHex: 0x88a496,
    ridgeOpacity: 0.32,
  });
  scene.add(new T.HemisphereLight(0xf2faec, 0x49613f, 0.98));
  const sun = new T.DirectionalLight(0xfff4d4, 1.24);
  sun.position.set(16, 24, 10);
  sun.castShadow = true;
  scene.add(sun);
  const rampGlow = new T.PointLight(0xffcf7a, 0.75, 11);
  rampGlow.position.set(0, 2.35, -10.8);
  scene.add(rampGlow);

  const grassTex = tex.grass('#4c733a', '#37592a');
  grassTex.repeat.set(8, 8);
  addBox(
    40,
    0.2,
    40,
    createMaterial({
      map: grassTex,
      roughness: 0.94,
    }),
    0,
    -0.1,
    0,
    true,
    false,
    true,
  );
  const aspTex = tex.concrete('#666b68', 0.2, 'lot_asp');
  aspTex.repeat.set(3, 4);
  const aspNrm = tex.asphaltNormal('lot_an', 1.6);
  aspNrm.repeat.set(3, 4);
  addBox(
    14,
    0.08,
    20,
    createMaterial({
      map: aspTex,
      normalMap: aspNrm,
      roughness: 0.86,
    }),
    0,
    0.02,
    0,
    false,
    false,
    true,
  );

  const batcher = createBatcher(ctx);
  const curbMat = createMaterial({
    color: 0xa2a7a1,
    normalMap: tex.concreteNormal('pk_curb', 1.2),
    roughness: 0.82,
  });
  batcher.addBox(0.24, 0.16, 20.2, curbMat, -7.1, 0.08, 0);
  batcher.addBox(0.24, 0.16, 20.2, curbMat, 7.1, 0.08, 0);
  batcher.addBox(14.4, 0.16, 0.24, curbMat, 0, 0.08, 10.1);

  const fenceStone = createMaterial({ color: 0x858a84, normalMap: tex.brickNormal('pk_fn', 1.8), roughness: 0.86 });
  const ironMat = createMaterial({ color: 0x262d32, metalness: 0.72, roughness: 0.36 });
  for (let fp = -14; fp <= 14; fp += 4.6) {
    batcher.addBox(0.42, 1.35, 0.42, fenceStone, -14.5, 0.675, fp);
    batcher.addBox(0.42, 1.35, 0.42, fenceStone, 14.5, 0.675, fp);
  }
  batcher.addBox(0.18, 0.42, 29, fenceStone, -14.5, 0.21, 0);
  batcher.addBox(0.18, 0.42, 29, fenceStone, 14.5, 0.21, 0);
  batcher.addBox(0.06, 0.06, 29, ironMat, -14.5, 1.22, 0);
  batcher.addBox(0.06, 0.06, 29, ironMat, 14.5, 1.22, 0);

  const lineMat = createMaterial({ color: 0xe3e6de, roughness: 0.8 });
  const wheelStopMat = createMaterial({ map: tex.hazard('pk_stop'), roughness: 0.7 });
  for (let z = -6; z <= 6; z += 3) {
    batcher.addBox(3.6, 0.03, 0.08, lineMat, -5, 0.075, z, { cast: false });
    batcher.addBox(3.6, 0.03, 0.08, lineMat, 5, 0.075, z, { cast: false });
  }
  for (const sx of [-6.4, 6.4]) {
    for (const sz of [-4.5, -1.5, 1.5, 4.5]) {
      batcher.addBox(0.18, 0.12, 1.55, wheelStopMat, sx, 0.1, sz);
    }
  }

  const treeCoords: [number, number][] = [
    [-9, -8],
    [-10, 0],
    [-9, 8],
    [9, -7],
    [10, 2],
    [8, 9],
    [-5, -11],
    [5, -11],
    [-12, -4],
    [12, -3],
    [-12, 5],
    [12, 6],
  ];
  const grove = buildCamphorGrove(
    ctx,
    treeCoords.map(([x, z], i) => ({ x, y: 0, z, scale: 0.95 + (i % 3) * 0.1, solid: true })),
    true,
  );

  const bushItems: { x: number; y: number; z: number; sx: number; sy: number; sz: number; color: number }[] = [];
  const stemItems: { x: number; y: number; z: number; sx: number; sy: number; sz: number }[] = [];
  const bloomItems: { x: number; y: number; z: number; sx: number; sy: number; sz: number; color: number }[] = [];
  const bloomColors = [0xf0ca4d, 0xe66f7a, 0xf4f0de, 0xc27ed9, 0xf08c4f];
  const bushColors = [0x3b6931, 0x4d803e, 0x5c8e47];

  for (let i = 0; i < 74; i++) {
    const side = i % 3;
    let fx: number;
    let fz: number;
    if (side === 0) {
      fx = -7.7 - Math.random() * 6.5;
      fz = -11 + Math.random() * 22;
    } else if (side === 1) {
      fx = 7.7 + Math.random() * 6.5;
      fz = -11 + Math.random() * 22;
    } else {
      fx = (Math.random() > 0.5 ? 1 : -1) * (3.2 + Math.random() * 9.5);
      fz = -10.6 - Math.random() * 3.8;
    }
    if (i % 2 === 0) {
      bushItems.push({ x: fx, y: 0.42, z: fz, sx: 1, sy: 0.82, sz: 1, color: bushColors[i % 3] });
    }
    const hScale = 0.85 + Math.random() * 1.2;
    stemItems.push({ x: fx, y: 0.7 * hScale, z: fz, sx: 1, sy: hScale, sz: 1 });
    const bs = 0.9 + Math.random() * 0.7;
    bloomItems.push({
      x: fx,
      y: 1.42 * hScale,
      z: fz,
      sx: bs,
      sy: bs * 0.72,
      sz: bs,
      color: bloomColors[i % 5],
    });
  }
  addInstancedMeshes(ctx, new T.IcosahedronGeometry(0.72, 1), createMaterial({ color: 0xffffff, roughness: 0.92 }), bushItems, false, true);
  addInstancedMeshes(ctx, new T.CylinderGeometry(0.03, 0.04, 1.4, 6), createMaterial({ color: 0x3f6e33, roughness: 0.9 }), stemItems, false, false);
  addInstancedMeshes(ctx, new T.IcosahedronGeometry(0.24, 1), createMaterial({ color: 0xffffff, roughness: 0.58 }), bloomItems, false, false);

  const tireGeo = track(new T.TorusGeometry(0.275, 0.035, 8, 18));
  const rimGeo = track(new T.TorusGeometry(0.24, 0.012, 6, 18));
  const spokeGeo = track(new T.CylinderGeometry(0.006, 0.006, 0.48, 4));
  const unitTubeGeo = track(new T.CylinderGeometry(1, 1, 1, 6));
  const hubGeo = track(new T.CylinderGeometry(0.025, 0.025, 0.08, 8));
  const crankGeo = track(new T.CylinderGeometry(0.065, 0.065, 0.02, 12));
  const handleGeo = track(new T.CylinderGeometry(0.015, 0.015, 0.48, 8));
  const gripGeo = track(new T.CylinderGeometry(0.02, 0.02, 0.11, 8));
  const tireMat = createMaterial({ color: 0x22252a, roughness: 0.85 });
  const chromeMat = createMaterial({ color: 0xc2c9cf, metalness: 0.78, roughness: 0.22 });
  const dustyTrimMat = createMaterial({ color: 0x8e9396, metalness: 0.35, roughness: 0.7 });
  const gripMat = createMaterial({ color: 0x242629, roughness: 0.9 });
  const seatBagMat = createMaterial({ color: 0xd9e0e6, roughness: 0.5 });
  const seatLeatherMat = createMaterial({ color: 0x2a2623, roughness: 0.75 });
  const basketMat = createMaterial({ color: 0x3b424a, metalness: 0.55, roughness: 0.42 });
  const bottleMat = createMaterial({ color: 0x9cd1e6, transparent: true, opacity: 0.78 });
  const rackMat = createMaterial({ color: 0x2e3339, metalness: 0.55 });
  const crateMat = createMaterial({ color: 0x3d5c85, roughness: 0.65 });
  const lockMat = createMaterial({ color: 0xb34332, roughness: 0.65 });

  interface BikeOpts {
    bagSeat?: boolean;
    basket?: boolean;
    rack?: boolean;
    lock?: boolean;
    lean?: number;
    kickstand?: boolean;
    dusty?: boolean;
    crate?: boolean;
  }

  const _upAxis = new T.Vector3(0, 1, 0);
  const _dirVec = new T.Vector3();

  function addTube(
    parent: InstanceType<typeof T.Group>,
    p1: [number, number, number],
    p2: [number, number, number],
    radius: number,
    mat: ReturnType<typeof createMaterial>,
    castShadow = true,
  ) {
    const dx = p2[0] - p1[0];
    const dy = p2[1] - p1[1];
    const dz = p2[2] - p1[2];
    const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (len < 0.001) {
      return;
    }
    const mesh = new T.Mesh(unitTubeGeo, mat);
    mesh.position.set((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2, (p1[2] + p2[2]) / 2);
    mesh.scale.set(radius, len, radius);
    _dirVec.set(dx / len, dy / len, dz / len);
    mesh.quaternion.setFromUnitVectors(_upAxis, _dirVec);
    mesh.castShadow = castShadow;
    parent.add(mesh);
    return mesh;
  }

  function addWheel(
    parent: InstanceType<typeof T.Group>,
    wx: number,
    wy: number,
    mat: ReturnType<typeof createMaterial>,
  ) {
    const tire = mkMesh(tireGeo, tireMat, wx, wy, 0, true, false);
    const rim = mkMesh(rimGeo, mat, wx, wy, 0, false, false);
    parent.add(tire, rim);
    for (let s = 0; s < 3; s++) {
      const sp = mkMesh(spokeGeo, mat, wx, wy, 0, false, false);
      sp.rotation.z = (s * Math.PI) / 3;
      parent.add(sp);
    }
    const hub = mkMesh(hubGeo, mat, wx, wy, 0, false, false);
    hub.rotation.x = Math.PI / 2;
    parent.add(hub);
  }

  function addBike(bx: number, bz: number, ry: number, frameCol: number, opts: BikeOpts = {}) {
    const g = new T.Group();
    const pivot = new T.Group();
    const fMat = createMaterial({
      color: frameCol,
      roughness: opts.dusty ? 0.78 : 0.28,
      metalness: opts.dusty ? 0.2 : 0.6,
    });
    const trimMat = opts.dusty ? dustyTrimMat : chromeMat;

    const wheelY = 0.31;
    const rx = -0.49;
    const fx = 0.49;
    addWheel(pivot, rx, wheelY, trimMat);
    addWheel(pivot, fx, wheelY, trimMat);

    const bb: [number, number, number] = [-0.07, 0.29, 0];
    const sc: [number, number, number] = [-0.21, 0.71, 0];
    const hb: [number, number, number] = [0.33, 0.61, 0];
    const ht: [number, number, number] = [0.29, 0.76, 0];
    const stemTop: [number, number, number] = [0.26, 0.91, 0];
    const saddlePos: [number, number, number] = [-0.23, 0.82, 0];

    addTube(pivot, [rx, wheelY, -0.032], [bb[0], bb[1], -0.025], 0.015, fMat);
    addTube(pivot, [rx, wheelY, 0.032], [bb[0], bb[1], 0.025], 0.015, fMat);
    addTube(pivot, [rx, wheelY, -0.032], [sc[0], sc[1], -0.02], 0.014, fMat);
    addTube(pivot, [rx, wheelY, 0.032], [sc[0], sc[1], 0.02], 0.014, fMat);
    addTube(pivot, bb, sc, 0.02, fMat);
    addTube(pivot, bb, hb, 0.022, fMat);
    addTube(pivot, sc, ht, 0.02, fMat);
    addTube(pivot, hb, ht, 0.024, fMat);
    addTube(pivot, ht, stemTop, 0.017, trimMat);
    addTube(pivot, sc, saddlePos, 0.015, trimMat);
    addTube(pivot, [hb[0], hb[1], -0.038], [fx, wheelY, -0.038], 0.015, fMat);
    addTube(pivot, [hb[0], hb[1], 0.038], [fx, wheelY, 0.038], 0.015, fMat);

    const crank = mkMesh(crankGeo, trimMat, bb[0], bb[1], 0.04, false, false);
    crank.rotation.x = Math.PI / 2;
    pivot.add(crank);

    const seat = mkMesh(
      new T.BoxGeometry(0.22, 0.055, 0.13),
      opts.bagSeat ? seatBagMat : seatLeatherMat,
      saddlePos[0] - 0.01,
      saddlePos[1] + 0.025,
      0,
      false,
      false,
    );
    const handle = mkMesh(handleGeo, trimMat, stemTop[0] - 0.01, stemTop[1] + 0.01, 0, false, false);
    handle.rotation.x = Math.PI / 2;
    const gripL = mkMesh(gripGeo, gripMat, stemTop[0] - 0.01, stemTop[1] + 0.01, -0.2, false, false);
    gripL.rotation.x = Math.PI / 2;
    const gripR = mkMesh(gripGeo, gripMat, stemTop[0] - 0.01, stemTop[1] + 0.01, 0.2, false, false);
    gripR.rotation.x = Math.PI / 2;
    pivot.add(seat, handle, gripL, gripR);

    if (opts.basket) {
      addTube(pivot, [hb[0], hb[1], 0], [0.49, 0.72, 0], 0.012, trimMat, false);
      const bsk = mkMesh(new T.BoxGeometry(0.25, 0.2, 0.3), basketMat, 0.46, 0.8, 0, true, false);
      const btl = mkMesh(new T.CylinderGeometry(0.032, 0.032, 0.16, 8), bottleMat, 0.46, 0.92, -0.05, false, false);
      pivot.add(bsk, btl);
    }
    if (opts.rack) {
      const rk = mkMesh(new T.BoxGeometry(0.36, 0.035, 0.18), rackMat, -0.46, 0.66, 0, false, false);
      addTube(pivot, [rx, wheelY, -0.05], [-0.56, 0.65, -0.06], 0.01, trimMat, false);
      addTube(pivot, [rx, wheelY, 0.05], [-0.56, 0.65, 0.06], 0.01, trimMat, false);
      pivot.add(rk);
    }
    if (opts.crate) {
      const box = mkMesh(new T.BoxGeometry(0.3, 0.16, 0.24), crateMat, -0.46, 0.75, 0, true, false);
      pivot.add(box);
    }
    if (opts.lock) {
      const lk = mkMesh(new T.TorusGeometry(0.14, 0.02, 6, 14), lockMat, -0.54, 0.38, 0.1, false, false);
      lk.rotation.y = 0.4;
      pivot.add(lk);
    }
    if (opts.kickstand) {
      const leanAngle = opts.lean ?? 0.08;
      const footZ = Math.tan(leanAngle) * 0.3 + 0.16;
      addTube(pivot, [-0.14, 0.27, 0.04], [-0.18, 0.015, footZ], 0.012, trimMat, true);
      pivot.rotation.x = leanAngle;
    } else if (opts.lean) {
      pivot.rotation.x = opts.lean;
    }

    const groundY = Math.abs(bx) <= 7 && Math.abs(bz) <= 10 ? 0.06 : 0;
    g.add(pivot);
    g.position.set(bx, groundY, bz);
    g.rotation.y = ry;
    scene.add(g);
    addContactShadow(ctx, bx, groundY, bz, 1.35, 0.65, 0.34);
    colliders.push({
      minX: bx - 0.62,
      maxX: bx + 0.62,
      minZ: bz - 0.48,
      maxZ: bz + 0.48,
      minY: groundY,
      maxY: groundY + 1.2,
      active: true,
    });
    return g;
  }

  addBike(-6.1, 1.8, 0.35, 0x2d698f, { basket: true, kickstand: true, lean: 0.07 });
  addBike(5.6, 2.2, -0.45, 0xc95438, { rack: true, crate: true, kickstand: true, lean: 0.07 });
  addBike(5.75, -1.6, -0.18, 0x3b8064, { basket: true, kickstand: true, lean: 0.06 });

  batcher.addBox(0.42, 0.06, 2.4, chromeMat, 6.2, 0.09, -6.45);
  for (const rz of [-7.25, -6.45, -5.65]) {
    batcher.add({ geo: new T.TorusGeometry(0.22, 0.022, 8, 16, Math.PI), mat: chromeMat, x: 6.2, y: 0.12, z: rz });
  }
  addBike(-8.45, 7.6, 1.05, 0xc98b32, { lock: true, dusty: true, bagSeat: true, lean: -0.22 });
  addBike(6.3, -7.25, 2.85, 0x5c7560, { dusty: true, bagSeat: true, rack: true, lean: 0.2 });
  addBike(6.25, -6.45, 2.95, 0x706c75, { dusty: true, lock: true, lean: 0.16 });
  addBike(6.18, -5.65, 2.7, 0x875c4a, { dusty: true, bagSeat: true, lean: 0.25 });

  buildSedanCar(ctx, -4.6, 0.06, -4.5, Math.PI / 2, 0xd4dadd, true);
  buildParkBench(ctx, 4.5, 0.06, 6.5, 0, true);
  batcher.add({ geo: new T.CylinderGeometry(0.22, 0.24, 0.07, 12), mat: createMaterial({ color: 0xd69656, roughness: 0.55 }), x: 6.2, y: 0.09, z: 5.8 });
  batcher.add({ geo: new T.CylinderGeometry(0.16, 0.18, 0.04, 10), mat: createMaterial({ color: 0x705136 }), x: 6.2, y: 0.12, z: 5.8 });
  addContactShadow(ctx, 6.2, 0.06, 5.8, 0.6, 0.6, 0.3);

  const haz = tex.hazard();
  const rampConc = createMaterial({ color: 0x5c6166, normalMap: tex.concreteNormal('pk_rn', 1.3), roughness: 0.88 });
  addBox(0.35, 3.0, 6.2, rampConc, -2.55, 1.3, -13.1, true);
  addBox(0.35, 3.0, 6.2, rampConc, 2.55, 1.3, -13.1, true);
  addBox(5.45, 0.35, 6.2, rampConc, 0, 2.95, -13.1, false).rotation.x = -0.22;
  batcher.addBox(4.8, 0.14, 0.14, createMaterial({ map: haz }), 0, 2.28, -9.98);
  batcher.addBox(0.85, 0.08, 0.14, createMaterial({ color: 0xfff0cc, emissive: 0xffd275, emissiveIntensity: 0.9 }), 0, 2.45, -10.55);
  addBox(
    4.75,
    0.2,
    6.4,
    createMaterial({ map: tex.concrete('#4c5055', 0.2, 'pk_ramp'), normalMap: tex.concreteNormal('pk_rfn', 1.5) }),
    0,
    -0.75,
    -13.1,
    false,
    true,
    true,
  ).rotation.x = 0.26;
  for (let r = 0; r < 8; r++) {
    batcher.addBox(4.2, 0.04, 0.14, createMaterial({ color: 0xd9ba43 }), 0, 0.02 - r * 0.17, -10.3 - r * 0.65, { cast: false });
  }
  addBox(0.22, 0.45, 6.0, createMaterial({ map: haz }), -2.25, -0.45, -13.1, false).rotation.x = 0.26;
  addBox(0.22, 0.45, 6.0, createMaterial({ map: haz }), 2.25, -0.45, -13.1, false).rotation.x = 0.26;
  addBox(4.75, 2.8, 0.25, createMaterial({ color: 0x15181c }), 0, 0.15, -16.2, false);
  addCylinder(0.32, 0.32, 0.08, 16, createMaterial({ color: 0xd66f28, metalness: 0.72, roughness: 0.14 }), 2.2, 2.1, -10.1).rotation.y = -0.4;
  addSign(
    3.6,
    0.72,
    tex.sign('地下车库入口  B1 / B2', '#d4ad33', '#1a1a18', '限高 2.2m · 顺坡下去直达地下车库', false, 3.6 / 0.72),
    0,
    2.78,
    -9.98,
  );
  batcher.flush();

  const leafState: { x: number; y: number; z: number; rx: number; s: number; p: number }[] = [];
  for (let i = 0; i < 20; i++) {
    leafState.push({
      x: (Math.random() - 0.5) * 16,
      y: 1 + Math.random() * 4,
      z: (Math.random() - 0.5) * 16,
      rx: Math.random() * Math.PI,
      s: 0.35 + Math.random() * 0.4,
      p: Math.random() * 6,
    });
  }
  const leafInst = addInstancedMeshes(
    ctx,
    new T.PlaneGeometry(0.14, 0.09),
    createMaterial({ color: 0x84ad58, side: T.DoubleSide }),
    leafState.map((l) => ({ x: l.x, y: l.y, z: l.z, rx: l.rx })),
    false,
    false,
  );
  const leafDummy = new T.Object3D();

  let windShake = 0;
  let enteredGarage = false;
  updaters.push((dt, t) => {
    windShake = Math.max(0, windShake - dt * 0.6);
    grove.swayCrowns(t, windShake);
    if (leafInst) {
      for (let i = 0; i < leafState.length; i++) {
        const l = leafState[i];
        l.y -= dt * l.s;
        l.x += Math.sin(t * 2 + l.p) * dt * 0.4;
        l.rx += dt * 1.8;
        if (l.y < 0.1) {
          l.y = 4.8;
        }
        leafDummy.position.set(l.x, l.y, l.z);
        leafDummy.rotation.set(l.rx, l.p, 0);
        leafDummy.updateMatrix();
        leafInst.setMatrixAt(i, leafDummy.matrix);
      }
      leafInst.instanceMatrix.needsUpdate = true;
    }
    if (!enteredGarage && Math.abs(player.pos.x) < 2.2 && player.pos.z <= -14.6) {
      enteredGarage = true;
      const gi = sceneIdxById('garage');
      if (gi !== -1) {
        state.pendingSpawn = { pos: V(0, 1.8, -10.2), yaw: Math.PI };
        sfx.play('door');
        loadScene(gi);
        showWhisper('顺着斜坡走进了地下车库。');
      }
    }
  });

  const onLot = (x: number, z: number) => Math.abs(x) <= 7 && Math.abs(z) <= 10;
  setHeightFn((x, z) => {
    if (Math.abs(x) < 2.35 && z < -10.0) {
      return Math.max(-1.4, (z + 10.0) * 0.265);
    }
    return onLot(x, z) ? 0.06 : 0;
  });
  setSurfaceFn((x, z) =>
    onLot(x, z) || (Math.abs(x) < 2.35 && z < -10.0) ? 'concrete' : 'grass',
  );

  addInteract('park_bike_lock', V(-8.45, 0.8, 7.6), '看一眼锁在树上的旧单车', '车轮上挂着一把红漆链条锁', () => {
    sfx.play('chime');
    showWhisper('后轮拿红锁死死锁在香樟树干上，车座套着褪色防雨袋，看着好久没动过了。');
  });
  addInteract('park_bike_basket', V(-6.1, 0.8, 1.8), '看看刚停稳的通勤单车', '车脚撑支得稳稳的，主人在附近住，天天骑着出门', () => {
    sfx.play('paper');
    showWhisper('车铃和链条擦得发亮，车筐里放着半瓶水、一张刚买菜的小票和几片新落的香樟叶。');
  });
  addInteract('park_bike_pile', V(6.2, 0.8, -6.45), '看看铁架边堆着的几辆闲置单车', '斜靠成一排，车座蒙了防雨袋和灰', () => {
    sfx.play('chime');
    showWhisper('几辆老式单车挤在生锈的铁架边互相倚着，旁边的蓝车倒是天天在骑。');
  });
  addInteract('park_bench', V(4.5, 0.6, 6.5), '坐在树荫木椅上听风', '让树冠再晃一会儿', () => {
    windShake = 1;
    sfx.play('grass');
    const gy = getHeight(player.pos.x, player.pos.z, player.pos.y - player.height);
    player.height = 0.85;
    player.pos.y = gy + 0.85;
    player.vel.y = 0;
    player.onGround = true;
    setSitTimer(() => {
      player.height = 1.65;
      player.pos.y = Math.max(player.pos.y, getHeight(player.pos.x, player.pos.z, player.pos.y - 1.65) + 1.65);
    }, 2000);
    showWhisper('树冠筛下碎碎的光斑，四周高高低低的大花全在风里晃。');
  });
  addInteract('park_cat', V(6.2, 0.25, 5.8), '看看灌木丛边的小猫食盆', '放了一小把干猫粮', () => {
    sfx.play('cat');
    showWhisper('花丛里窜出半条橘色尾巴，咪了一声，蹲回去继续吃。');
  });
  addInteract('park_car', V(-4.6, 0.8, -4.5), '看看停在树下的白车', '挡风玻璃落了一层香樟花', () => {
    sfx.play('chime');
    showWhisper('车顶落满了细碎的绿叶和花瓣，车主大概几天没开了。');
  });

  addCollectible('park_lot', -6.2, 0.25, 4.2, 0x8cc775);
  setBounds({ minX: -11, maxX: 11, minZ: -15.4, maxZ: 10.5 });

  return {
    pos: V(0, 1.71, 8.5),
    yaw: 0,
    whisper: '高高低低的大花把停车场四周铺得满满当当，树边靠着几辆久没骑的单车。',
  };
}
