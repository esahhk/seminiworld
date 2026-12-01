import * as THREE from 'three/webgpu';
import type { SceneContext } from './sceneContext';
import type { SceneId, SceneInitResult } from '../types/game';
import {
  addInstancedMeshes,
  addLayeredSkyAndClouds,
  buildCamphorGrove,
  buildParkBench,
  buildPottedPlant,
  buildSedanCar,
  createBatcher,
  mergePartsToGeometry,
  type GeoPartSpec,
  type InstanceTransform,
} from '../engine/propKit';

export interface CityLandmarkAnchor {
  id: SceneId;
  x: number;
  z: number;
  yaw: number;
}

export const CITY_BOUNDS = {
  minX: -720,
  maxX: 720,
  minZ: -720,
  maxZ: 720,
};

export const CITY_AVENUES = [
  -640, -512, -384, -256, -128, 0, 128, 256, 384, 512, 640,
] as const;
export const CITY_CANAL_Z = 192;

export const CITY_LANDMARKS: CityLandmarkAnchor[] = [
  { id: 'backyard', x: 0, z: -448, yaw: 0 },
  { id: 'platform', x: -64, z: -192, yaw: 0 },
  { id: 'office', x: -64, z: -64, yaw: 0 },
  { id: 'mall', x: 64, z: -64, yaw: 0 },
  { id: 'hospital', x: 192, z: -192, yaw: 0 },
  { id: 'airport', x: 320, z: -192, yaw: 0 },
  { id: 'waterpark', x: 448, z: -64, yaw: Math.PI / 2 },
  { id: 'infirmary', x: -192, z: -192, yaw: 0 },
  { id: 'school_bbq', x: -192, z: -64, yaw: 0 },
  { id: 'convenience', x: -64, z: 64, yaw: Math.PI },
  { id: 'subway', x: 64, z: 64, yaw: Math.PI },
  { id: 'studio', x: 192, z: 64, yaw: Math.PI },
  { id: 'zigzag', x: -64, z: 448, yaw: Math.PI },
  { id: 'park_lot', x: -192, z: 64, yaw: -Math.PI / 2 },
  { id: 'garage', x: -320, z: 64, yaw: Math.PI },
  { id: 'cave', x: 448, z: 320, yaw: Math.PI / 2 },
  { id: 'hellstone', x: 576, z: 448, yaw: Math.PI },
];

export function cityGroundHeightAt(x: number, z: number): number {
  const dz = z - CITY_CANAL_Z;
  if (dz >= -14 && dz <= 14) {
    for (let i = 0; i < CITY_AVENUES.length; i++) {
      const av = CITY_AVENUES[i];
      const hw = av === 0 ? 8.2 : 7.0;
      if (Math.abs(x - av) <= hw) {
        const u = (dz + 14) / 28;
        return 0.04 + Math.sin(u * Math.PI) * 2.25;
      }
    }
  }
  return 0.02;
}

export function buildMiniatureCityScene(ctx: SceneContext): SceneInitResult {
  const {
    T,
    scene,
    tex,
    sfx,
    V,
    track,
    addBox,
    addCylinder,
    addMesh,
    addDoubleSign,
    createMaterial,
    addInteract,
    addTimedRedirect,
    registerKnockableLamp,
    setAudioZone,
    colliders,
    roadCenters,
    updaters,
    sceneIdxById,
    loadScene,
    setBounds,
    setHeightFn,
    setSurfaceFn,
  } = ctx;

  setAudioZone('city');
  scene.background = new T.Color(0xc2d8ea);
  scene.fog = new T.Fog(0xc2d8ea, 195, 580);
  addLayeredSkyAndClouds(ctx, {
    radius: 650,
    topHex: 0x5c96cc,
    midHex: 0xbdd8ec,
    botHex: 0xe6ded0,
    cloudHex: 0xf7f9fc,
    cloudAltHex: 0xdae5f0,
    cloudCount: 22,
    cloudAltitude: 145,
    cloudSpeed: 2.8,
    ridgeHex: 0x90a8bc,
    ridgeOpacity: 0.34,
  });
  scene.add(new T.HemisphereLight(0xf4f9ff, 0x55665e, 1.02));
  const sun = new T.DirectionalLight(0xfff2db, 1.48);
  sun.position.set(110, 140, 84);
  sun.castShadow = true;
  scene.add(sun);

  const batcher = createBatcher(ctx);
  const grassTex = tex.grass('#587d44', '#426332');
  grassTex.repeat.set(160, 160);
  addBox(
    1900,
    0.4,
    1900,
    createMaterial({ map: grassTex, roughness: 0.94 }),
    0,
    -0.25,
    0,
    false,
    false,
    true,
  );

  const pavTex = tex.pavement('#c2c4be', '#b0b3ad', 'city_pav_v3');
  pavTex.repeat.set(320, 320);
  addBox(
    1444,
    0.16,
    1444,
    createMaterial({
      map: pavTex,
      normalMap: tex.concreteNormal('city_pn', 1.4),
      roughness: 0.86,
    }),
    0,
    -0.06,
    0,
    false,
    false,
    true,
  );

  const roadNS = tex.asphaltRoad('city_ns_v3', true);
  roadNS.repeat.set(1, 96);
  const roadEW = tex.asphaltRoad('city_ew_v3', true);
  roadEW.repeat.set(1, 96);
  const plainAsp = tex.concrete('#35393f', 0.16, 'city_inter_v3');
  plainAsp.repeat.set(4, 4);
  const cwTex = tex.crosswalk('city_cw_v3');
  const aspNorm = tex.asphaltNormal('city_an', 1.6);

  const roadNSMat = createMaterial({ map: roadNS, normalMap: aspNorm, roughness: 0.8 });
  const roadEWMat = createMaterial({ map: roadEW, normalMap: aspNorm, roughness: 0.8 });
  const interMat = createMaterial({ map: plainAsp, normalMap: aspNorm, roughness: 0.82 });
  const cwMat = createMaterial({ map: cwTex, roughness: 0.78 });

  for (const rx of CITY_AVENUES) {
    const w = rx === 0 ? 16.0 : 13.6;
    const len = rx === 0 ? 1360 : 1400;
    addBox(w, 0.04, len, roadNSMat, rx, 0.01, 0, false, false, true);
    for (let z = -608; z <= 608; z += 64) {
      if ((rx === 0 && Math.abs(z) < 26) || Math.abs(z - CITY_CANAL_Z) < 20) {
        continue;
      }
      roadCenters.push({ x: rx, z, yaw: 0 });
    }
  }
  for (const rz of CITY_AVENUES) {
    const d = rz === 0 ? 16.0 : 13.6;
    const strip = addBox(d, 0.045, 1400, roadEWMat, 0, 0.014, rz, false, false, true);
    strip.rotation.y = Math.PI / 2;
    for (let x = -608; x <= 608; x += 64) {
      if (Math.abs(x) < 26 && Math.abs(rz) < 26) {
        continue;
      }
      roadCenters.push({ x, z: rz, yaw: Math.PI / 2 });
    }
  }

  const cwTransforms: InstanceTransform[] = [];
  for (const rx of CITY_AVENUES) {
    for (const rz of CITY_AVENUES) {
      const sz = rx === 0 || rz === 0 ? 16.4 : 14.0;
      batcher.addBox(sz, 0.05, sz, interMat, rx, 0.018, rz, { cast: false });
      if (rx !== 0 || rz !== 0) {
        cwTransforms.push({ x: rx, y: 0.028, z: rz - sz * 0.63, sx: sz * 0.86, sz: 3.1 });
        cwTransforms.push({ x: rx, y: 0.028, z: rz + sz * 0.63, sx: sz * 0.86, sz: 3.1 });
        cwTransforms.push({ x: rx - sz * 0.63, y: 0.028, z: rz, ry: Math.PI / 2, sx: sz * 0.86, sz: 3.1 });
        cwTransforms.push({ x: rx + sz * 0.63, y: 0.028, z: rz, ry: Math.PI / 2, sx: sz * 0.86, sz: 3.1 });
      }
    }
  }
  addInstancedMeshes(ctx, new T.BoxGeometry(1, 0.02, 1), cwMat, cwTransforms, false, false);

  const concMat = createMaterial({
    map: tex.concrete('#90959a', 0.14, 'lm_c'),
    normalMap: tex.concreteNormal('lm_cn', 1.8),
    roughness: 0.84,
  });
  const darkMetal = createMaterial({ color: 0x313840, metalness: 0.68, roughness: 0.34 });
  const creamPlasterMat = createMaterial({ color: 0xe6dfd0, roughness: 0.78 });
  const timberMat = createMaterial({
    map: tex.wood('#6b482e', '#452c1a', 'city_timb'),
    normalMap: tex.woodNormal('city_timbn', 1.6),
    roughness: 0.72,
  });
  const roofSlateMat = createMaterial({ color: 0x36404a, roughness: 0.66 });
  const roofClayMat = createMaterial({ color: 0x7c4636, roughness: 0.72 });
  const canopyWineMat = createMaterial({ color: 0x99362e, roughness: 0.65 });
  const canopyForestMat = createMaterial({ color: 0x265941, roughness: 0.65 });
  const brassGoldMat = createMaterial({ color: 0xd4ad5a, metalness: 0.78, roughness: 0.24 });
  const glassBlue = track(
    new T.MeshPhysicalMaterial({
      color: 0x7cb8d4,
      transparent: true,
      opacity: 0.44,
      roughness: 0.06,
      clearcoat: 1.0,
      ior: 1.5,
    }),
  );
  const warmShopGlass = createMaterial({
    color: 0xffdf99,
    emissive: 0xe8a846,
    emissiveIntensity: 0.72,
    roughness: 0.18,
  });

  const waterTex = tex.waterSurface();
  waterTex.repeat.set(72, 2);
  addBox(
    1440,
    0.18,
    18,
    createMaterial({ map: waterTex, roughness: 0.12, metalness: 0.28 }),
    0,
    -0.06,
    CITY_CANAL_Z,
    false,
    false,
    true,
  );
  batcher.addBox(1440, 0.56, 0.9, concMat, 0, 0.28, CITY_CANAL_Z - 9.4, { cast: false });
  batcher.addBox(1440, 0.56, 0.9, concMat, 0, 0.28, CITY_CANAL_Z + 9.4, { cast: false });

  const barges: { grp: THREE.Group; baseX: number; phase: number }[] = [];
  const bargeHullMat = createMaterial({ color: 0x38434d, metalness: 0.45, roughness: 0.55 });
  const bargeCargoMat = createMaterial({ color: 0xc96b3b, roughness: 0.65 });
  const bargeHullGeo = track(
    mergePartsToGeometry([
      { geo: new T.BoxGeometry(11.6, 1.1, 3.8), y: 0.25 },
      { geo: new T.BoxGeometry(12.2, 0.22, 4.05), y: 0.85 },
      { geo: new T.BoxGeometry(1.4, 0.9, 1.4), x: -5.4, y: 0.55 },
    ]),
  );
  const bargeCabinGeo = track(
    mergePartsToGeometry([
      { geo: new T.BoxGeometry(2.4, 1.45, 2.8), y: 1.4 },
      { geo: new T.BoxGeometry(2.7, 0.16, 3.1), y: 2.18 },
      { geo: new T.CylinderGeometry(0.14, 0.18, 0.9, 8), x: -0.6, y: 2.65 },
    ]),
  );
  const bargeCargoGeo = track(
    mergePartsToGeometry([
      { geo: new T.BoxGeometry(3.0, 1.15, 2.95), x: -1.6, y: 1.2 },
      { geo: new T.BoxGeometry(3.0, 1.15, 2.95), x: 1.65, y: 1.2 },
      { geo: new T.BoxGeometry(2.6, 0.72, 2.4), x: 0.0, y: 2.1 },
    ]),
  );
  for (const [bx, ph] of [
    [-448, 0.4],
    [-192, 1.2],
    [64, 2.3],
    [320, 3.1],
    [576, 4.4],
  ] as [number, number][]) {
    const bg = new T.Group();
    const hull = new T.Mesh(bargeHullGeo, bargeHullMat);
    const cabin = new T.Mesh(bargeCabinGeo, creamPlasterMat);
    cabin.position.set(-4.0, 0, 0);
    const cabinWin = new T.Mesh(track(new T.BoxGeometry(2.48, 0.46, 2.2)), warmShopGlass);
    cabinWin.position.set(-4.0, 1.56, 0);
    const cargo = new T.Mesh(bargeCargoGeo, bargeCargoMat);
    cargo.position.set(1.3, 0, 0);
    bg.add(hull, cabin, cabinWin, cargo);
    bg.position.set(bx, 0, CITY_CANAL_Z);
    scene.add(bg);
    barges.push({ grp: bg, baseX: bx, phase: ph });
  }

  for (let i = 0; i < CITY_AVENUES.length; i++) {
    const x0 = i === 0 ? -720 : CITY_AVENUES[i - 1] + (CITY_AVENUES[i - 1] === 0 ? 8.2 : 7.0);
    const x1 = CITY_AVENUES[i] - (CITY_AVENUES[i] === 0 ? 8.2 : 7.0);
    if (x1 > x0 + 1) {
      colliders.push({
        minX: x0,
        maxX: x1,
        minZ: CITY_CANAL_Z - 9.6,
        maxZ: CITY_CANAL_Z + 9.6,
        minY: 0,
        maxY: 2.2,
        active: true,
      });
    }
  }
  const lastAvRight = CITY_AVENUES[CITY_AVENUES.length - 1] + 7.0;
  if (720 > lastAvRight) {
    colliders.push({
      minX: lastAvRight,
      maxX: 720,
      minZ: CITY_CANAL_Z - 9.6,
      maxZ: CITY_CANAL_Z + 9.6,
      minY: 0,
      maxY: 2.2,
      active: true,
    });
  }

  const bridgeDeckParts: GeoPartSpec[] = [];
  const bridgeSteelParts: GeoPartSpec[] = [];
  for (const ax of CITY_AVENUES) {
    const bw = ax === 0 ? 16.4 : 14.0;
    const segs = 10;
    for (let s = 0; s < segs; s++) {
      const u0 = s / segs;
      const u1 = (s + 1) / segs;
      const um = (u0 + u1) * 0.5;
      const z0 = CITY_CANAL_Z - 14 + u0 * 28;
      const z1 = CITY_CANAL_Z - 14 + u1 * 28;
      const y0 = Math.sin(u0 * Math.PI) * 2.25;
      const y1 = Math.sin(u1 * Math.PI) * 2.25;
      const zm = (z0 + z1) * 0.5;
      const ym = Math.sin(um * Math.PI) * 2.25;
      const tilt = Math.atan2(y1 - y0, z1 - z0);
      const segLen = Math.hypot(z1 - z0, y1 - y0) + 0.25;
      bridgeDeckParts.push({
        geo: new T.BoxGeometry(bw, 0.36, segLen),
        x: ax,
        y: ym - 0.14,
        z: zm,
        rx: -tilt,
      });
      for (const side of [-bw * 0.5 + 0.25, bw * 0.5 - 0.25]) {
        bridgeSteelParts.push({
          geo: new T.BoxGeometry(0.32, 0.95, segLen),
          x: ax + side,
          y: ym + 0.45,
          z: zm,
          rx: -tilt,
        });
      }
    }
    for (const side of [-bw * 0.5 + 0.22, bw * 0.5 - 0.22]) {
      bridgeSteelParts.push({
        geo: new T.CylinderGeometry(0.24, 0.32, 7.6, 10),
        x: ax + side,
        y: 3.8,
        z: CITY_CANAL_Z,
      });
      bridgeSteelParts.push({
        geo: new T.BoxGeometry(0.14, 0.14, 24),
        x: ax + side,
        y: 4.5,
        z: CITY_CANAL_Z,
      });
      bridgeSteelParts.push({
        geo: new T.CylinderGeometry(0.55, 0.65, 2.4, 10),
        x: ax + side,
        y: 0.4,
        z: CITY_CANAL_Z - 6.0,
      });
      bridgeSteelParts.push({
        geo: new T.CylinderGeometry(0.55, 0.65, 2.4, 10),
        x: ax + side,
        y: 0.4,
        z: CITY_CANAL_Z + 6.0,
      });
    }
    for (const side of [-bw * 0.5 - 0.2, bw * 0.5 + 0.2]) {
      colliders.push({
        minX: ax + side - 0.25,
        maxX: ax + side + 0.25,
        minZ: CITY_CANAL_Z - 14,
        maxZ: CITY_CANAL_Z + 14,
        minY: 0,
        maxY: 4.5,
        active: true,
      });
    }
  }
  const bridgeDeckMesh = new T.Mesh(track(mergePartsToGeometry(bridgeDeckParts)), interMat);
  bridgeDeckMesh.receiveShadow = true;
  bridgeDeckMesh.castShadow = true;
  const bridgeSteelMesh = new T.Mesh(track(mergePartsToGeometry(bridgeSteelParts)), darkMetal);
  bridgeSteelMesh.castShadow = true;
  scene.add(bridgeDeckMesh, bridgeSteelMesh);

  addCylinder(19.5, 19.5, 0.055, 48, interMat, 0, 0.02, 0, false, true);
  addCylinder(7.6, 8.0, 0.26, 36, concMat, 0, 0.13, 0, true, true);
  addCylinder(6.8, 6.8, 0.29, 36, createMaterial({ map: grassTex, roughness: 0.92 }), 0, 0.15, 0, false, true);
  addCylinder(2.55, 2.85, 0.6, 24, concMat, 0, 0.4, 0, true);
  addCylinder(0.95, 1.32, 7.4, 18, creamPlasterMat, 0, 4.0, 0, true);
  const spireRing = addMesh(
    new T.TorusGeometry(1.55, 0.095, 10, 32),
    brassGoldMat,
    0,
    5.4,
    0,
  );
  const clockCrown = addMesh(
    new T.OctahedronGeometry(0.92, 0),
    createMaterial({ color: 0xffe4a8, emissive: 0xe6b55a, emissiveIntensity: 0.72, metalness: 0.45 }),
    0,
    8.55,
    0,
  );
  batcher.addBox(0.12, 2.55, 0.12, darkMetal, -2.0, 1.275, 4.2, { cast: false });
  batcher.addBox(0.12, 2.55, 0.12, darkMetal, 2.0, 1.275, 4.2, { cast: false });
  addDoubleSign(
    4.6,
    1.28,
    tex.sign(
      '中央城市广场 · 主干道',
      '#1a222b',
      '#f5dfb0',
      'G 召唤车辆 · V 换车 · Shift 氮气加速 · E 进地标',
      false,
      4.6 / 1.28,
    ),
    0,
    2.65,
    4.2,
    0,
    0x3b424a,
  );
  colliders.push({ minX: -2.6, maxX: 2.6, minZ: -2.6, maxZ: 2.6, minY: 0, maxY: 9.2, active: true });
  colliders.push({ minX: -2.14, maxX: -1.86, minZ: 4.06, maxZ: 4.34, minY: 0, maxY: 2.7, active: true });
  colliders.push({ minX: 1.86, maxX: 2.14, minZ: 4.06, maxZ: 4.34, minY: 0, maxY: 2.7, active: true });

  const blockCoords = [-576, -448, -320, -192, -64, 64, 192, 320, 448, 576];
  const curbCenters: InstanceTransform[] = [];
  for (const bx of blockCoords) {
    for (const bz of blockCoords) {
      if (Math.abs(bz - CITY_CANAL_Z) < 28) {
        continue;
      }
      curbCenters.push({ x: bx, y: 0.06, z: bz });
    }
  }
  addInstancedMeshes(
    ctx,
    new T.BoxGeometry(106, 0.12, 106),
    createMaterial({ color: 0x999fa4, roughness: 0.84 }),
    curbCenters,
    false,
    true,
  );

  for (const ax of [-384, -256, -128, 0, 128, 256, 384]) {
    const offset = ax === 0 ? 8.6 : 7.4;
    for (let z = -576; z <= 576; z += 64) {
      if (Math.abs(z - CITY_CANAL_Z) < 28 || (ax === 0 && Math.abs(z) < 28)) {
        continue;
      }
      if (CITY_AVENUES.some((av) => Math.abs(z - av) < 22)) {
        continue;
      }
      registerKnockableLamp(ax - offset, 0, z, 0);
      registerKnockableLamp(ax + offset, 0, z, Math.PI);
    }
  }

  const signalCorners: { x: number; z: number }[] = [];
  for (const sx of [-384, -256, -128, 0, 128, 256, 384]) {
    for (const sz of [-384, -256, -128, 0, 128, 256, 384]) {
      if (sx === 0 && sz === 0) {
        continue;
      }
      const off = sx === 0 || sz === 0 ? 8.8 : 7.6;
      signalCorners.push({ x: sx - off, z: sz - off });
      signalCorners.push({ x: sx + off, z: sz + off });
    }
  }
  const sigGreenMat = createMaterial({ color: 0x3bd96f, emissive: 0x26b554, emissiveIntensity: 1.0 });
  const sigRedMat = createMaterial({ color: 0xe8483c, emissive: 0xc92c22, emissiveIntensity: 0.9 });
  const sigHousingGeo = track(
    mergePartsToGeometry([
      { geo: new T.CylinderGeometry(0.08, 0.12, 5.2, 8), y: 2.6 },
      { geo: new T.BoxGeometry(0.28, 0.78, 0.28), y: 4.9 },
    ]),
  );
  addInstancedMeshes(
    ctx,
    sigHousingGeo,
    darkMetal,
    signalCorners.map((c) => ({ x: c.x, y: 0, z: c.z })),
    false,
    false,
  );
  addInstancedMeshes(
    ctx,
    new T.SphereGeometry(0.08, 8, 6),
    sigGreenMat,
    signalCorners.map((c) => ({ x: c.x, y: 4.72, z: c.z })),
    false,
    false,
  );
  addInstancedMeshes(
    ctx,
    new T.SphereGeometry(0.08, 8, 6),
    sigRedMat,
    signalCorners.map((c) => ({ x: c.x, y: 5.08, z: c.z })),
    false,
    false,
  );

  const treeSpots: [number, number, number, number][] = [];
  for (const bx of blockCoords) {
    for (const bz of blockCoords) {
      if (Math.abs(bz - CITY_CANAL_Z) < 30) {
        continue;
      }
      if ((Math.abs(bx) + Math.abs(bz)) % 256 === 0) {
        treeSpots.push([bx - 42, 0.12, bz - 42, 1.02]);
        treeSpots.push([bx + 42, 0.12, bz + 42, 0.96]);
      }
    }
  }
  for (const d of [-104, -76, -48, 48, 76, 104]) {
    treeSpots.push([-10.4, 0.12, d, 1.05]);
    treeSpots.push([10.4, 0.12, d, 1.05]);
    treeSpots.push([d, 0.12, -10.4, 1.05]);
    treeSpots.push([d, 0.12, 10.4, 1.05]);
  }
  for (let x = -608; x <= 608; x += 64) {
    if (CITY_AVENUES.some((av) => Math.abs(x - av) < 16)) {
      continue;
    }
    treeSpots.push([x, 0.12, CITY_CANAL_Z - 14, 0.98]);
    treeSpots.push([x, 0.12, CITY_CANAL_Z + 14, 0.98]);
  }
  for (let edge = -700; edge <= 700; edge += 70) {
    treeSpots.push([-734, 0.0, edge, 1.25]);
    treeSpots.push([734, 0.0, edge, 1.25]);
    treeSpots.push([edge, 0.0, -734, 1.25]);
    treeSpots.push([edge, 0.0, 734, 1.25]);
  }
  buildCamphorGrove(
    ctx,
    treeSpots.map(([x, y, z, scale]) => ({ x, y, z, scale, solid: Math.abs(x) < 720 && Math.abs(z) < 720 })),
    false,
  );

  const winMatA = createMaterial({
    map: (() => {
      const t = tex.facadeWindows('#556878', '#e3f1ff', 'city_wa');
      t.repeat.set(3, 5);
      return t;
    })(),
    normalMap: tex.concreteNormal('win_an', 1.2),
    roughness: 0.42,
    metalness: 0.28,
  });
  const winMatB = createMaterial({
    map: (() => {
      const t = tex.facadeWindows('#465666', '#ffebc2', 'city_wb');
      t.repeat.set(2, 4);
      return t;
    })(),
    normalMap: tex.concreteNormal('win_bn', 1.2),
    roughness: 0.38,
    metalness: 0.32,
  });
  const brickRedMat = createMaterial({
    map: (() => {
      const t = tex.brickFacade('#8c4c3e', '#cfc4b2', 'city_br1');
      t.repeat.set(4, 4);
      return t;
    })(),
    normalMap: tex.brickNormal('br_n1', 2.2),
    roughness: 0.82,
  });
  const brickTanMat = createMaterial({
    map: (() => {
      const t = tex.brickFacade('#a67f58', '#ddd2be', 'city_br2');
      t.repeat.set(4, 4);
      return t;
    })(),
    normalMap: tex.brickNormal('br_n2', 2.0),
    roughness: 0.82,
  });
  const warehouseCorrugatedMat = createMaterial({
    map: (() => {
      const t = tex.corrugated('#cfd6dc', 'city_wh_c');
      t.repeat.set(4, 2);
      return t;
    })(),
    normalMap: tex.corrugatedNormal('city_wh_n', 1.8),
    roughness: 0.48,
    metalness: 0.38,
  });

  const towerBodyGeo = track(
    mergePartsToGeometry([
      { geo: new T.BoxGeometry(15.6, 4.8, 15.6), y: 2.4 },
      { geo: new T.BoxGeometry(13.6, 20.0, 13.6), y: 14.8 },
      { geo: new T.BoxGeometry(10.0, 7.6, 10.0), y: 28.6 },
      { geo: new T.BoxGeometry(6.2, 2.6, 6.2), y: 33.7 },
    ]),
  );
  const towerTrimGeo = track(
    mergePartsToGeometry([
      { geo: new T.BoxGeometry(16.2, 0.42, 16.2), y: 4.9 },
      { geo: new T.BoxGeometry(14.0, 0.28, 14.0), y: 12.2 },
      { geo: new T.BoxGeometry(14.0, 0.28, 14.0), y: 18.6 },
      { geo: new T.BoxGeometry(14.3, 0.4, 14.3), y: 24.8 },
      { geo: new T.BoxGeometry(10.6, 0.36, 10.6), y: 32.5 },
      { geo: new T.BoxGeometry(6.8, 0.3, 6.8), y: 35.1 },
      { geo: new T.CylinderGeometry(0.11, 0.24, 6.4, 8), y: 38.2 },
      { geo: new T.BoxGeometry(2.4, 1.2, 2.0), x: 2.6, y: 33.2, z: -2.2 },
      { geo: new T.BoxGeometry(1.8, 0.9, 1.8), x: -2.4, y: 33.0, z: 2.2 },
      { geo: new T.BoxGeometry(0.45, 20.0, 0.45), x: -6.85, y: 14.8, z: -6.85 },
      { geo: new T.BoxGeometry(0.45, 20.0, 0.45), x: 6.85, y: 14.8, z: -6.85 },
      { geo: new T.BoxGeometry(0.45, 20.0, 0.45), x: -6.85, y: 14.8, z: 6.85 },
      { geo: new T.BoxGeometry(0.45, 20.0, 0.45), x: 6.85, y: 14.8, z: 6.85 },
    ]),
  );

  const aptBodyGeo = track(
    mergePartsToGeometry([
      { geo: new T.BoxGeometry(15.2, 2.8, 11.8), y: 1.4 },
      { geo: new T.BoxGeometry(14.8, 11.8, 11.4), y: 8.7 },
      { geo: new T.BoxGeometry(15.5, 0.46, 12.1), y: 14.8 },
      { geo: new T.BoxGeometry(3.4, 1.8, 2.8), x: 3.4, y: 15.8, z: 1.6 },
    ]),
  );
  const aptBalconyParts: GeoPartSpec[] = [
    { geo: new T.CylinderGeometry(1.15, 1.15, 1.9, 12), x: -3.4, y: 15.8, z: -2.0 },
    { geo: new T.BoxGeometry(15.6, 0.34, 12.2), y: 2.9 },
    { geo: new T.BoxGeometry(3.4, 0.24, 1.6), y: 2.5, z: 6.4 },
    { geo: new T.BoxGeometry(0.4, 14.6, 0.4), x: -7.45, y: 7.3, z: 5.75 },
    { geo: new T.BoxGeometry(0.4, 14.6, 0.4), x: 7.45, y: 7.3, z: 5.75 },
  ];
  for (let f = 0; f < 3; f++) {
    const fy = 4.6 + f * 3.4;
    for (const bx of [-3.8, 3.8]) {
      aptBalconyParts.push({ geo: new T.BoxGeometry(3.8, 0.16, 1.3), x: bx, y: fy, z: 6.1 });
      aptBalconyParts.push({ geo: new T.BoxGeometry(3.8, 0.88, 0.1), x: bx, y: fy + 0.5, z: 6.7 });
      aptBalconyParts.push({ geo: new T.BoxGeometry(0.1, 0.88, 1.25), x: bx - 1.85, y: fy + 0.5, z: 6.1 });
      aptBalconyParts.push({ geo: new T.BoxGeometry(0.1, 0.88, 1.25), x: bx + 1.85, y: fy + 0.5, z: 6.1 });
    }
  }
  const aptTrimGeo = track(mergePartsToGeometry(aptBalconyParts));

  const cafeBodyGeo = track(
    mergePartsToGeometry([
      { geo: new T.BoxGeometry(12.4, 4.4, 10.4), y: 2.2 },
      { geo: new T.BoxGeometry(11.6, 5.0, 9.6), y: 6.9 },
      { geo: new T.BoxGeometry(0.42, 9.2, 0.42), x: -6.1, y: 4.6, z: 5.1 },
      { geo: new T.BoxGeometry(0.42, 9.2, 0.42), x: 6.1, y: 4.6, z: 5.1 },
      { geo: new T.BoxGeometry(0.42, 9.2, 0.42), x: 0, y: 4.6, z: 5.1 },
    ]),
  );
  const cafeRoofGeo = track(
    mergePartsToGeometry([
      { geo: new T.BoxGeometry(12.8, 0.44, 10.8), y: 9.6 },
      { geo: new T.BoxGeometry(10.6, 0.22, 2.5), y: 3.75, z: 6.0, rx: 0.28 },
      { geo: new T.BoxGeometry(0.14, 0.14, 2.2), x: -4.8, y: 3.3, z: 5.8, rx: -0.45 },
      { geo: new T.BoxGeometry(0.14, 0.14, 2.2), x: 4.8, y: 3.3, z: 5.8, rx: -0.45 },
      { geo: new T.BoxGeometry(8.8, 0.82, 0.28), y: 4.75, z: 5.28 },
    ]),
  );
  const cafeGlassGeo = track(
    mergePartsToGeometry([
      { geo: new T.BoxGeometry(9.2, 2.5, 0.16), y: 1.65, z: 5.22 },
      { geo: new T.BoxGeometry(1.7, 2.0, 0.14), x: -3.2, y: 6.7, z: 4.86 },
      { geo: new T.BoxGeometry(1.7, 2.0, 0.14), x: 0, y: 6.7, z: 4.86 },
      { geo: new T.BoxGeometry(1.7, 2.0, 0.14), x: 3.2, y: 6.7, z: 4.86 },
    ]),
  );

  const warehouseBodyGeo = track(
    mergePartsToGeometry([
      { geo: new T.BoxGeometry(22.0, 7.6, 15.0), y: 3.8 },
      { geo: new T.BoxGeometry(22.9, 0.56, 15.9), y: 7.86 },
      { geo: new T.BoxGeometry(16.0, 1.2, 8.2), y: 8.6 },
      { geo: new T.CylinderGeometry(0.55, 0.65, 1.4, 10), x: -5.5, y: 9.5, z: -2.5 },
      { geo: new T.CylinderGeometry(0.55, 0.65, 1.4, 10), x: 5.5, y: 9.5, z: -2.5 },
      { geo: new T.BoxGeometry(4.2, 4.2, 0.4), x: -5.4, y: 2.1, z: 7.55 },
      { geo: new T.BoxGeometry(4.2, 4.2, 0.4), x: 5.4, y: 2.1, z: 7.55 },
    ]),
  );

  const towerList: InstanceTransform[] = [];
  const aptList: InstanceTransform[] = [];
  const cafeList: InstanceTransform[] = [];
  const warehouseList: InstanceTransform[] = [];
  const parkSpots: [number, number][] = [];

  const subwaySpots: [number, number][] = [
    [64, 64],
    [168, 58],
    [236, -172],
    [-240, -56],
    [34, 356],
  ];

  for (const bx of blockCoords) {
    for (const bz of blockCoords) {
      if (Math.abs(bz - CITY_CANAL_Z) < 30) {
        continue;
      }
      const isLandmarkBlock =
        CITY_LANDMARKS.some(
          (lm) => Math.abs(lm.x - bx) < 42 && Math.abs(lm.z - bz) < 42,
        ) ||
        subwaySpots.some(([sx, sz]) => Math.abs(sx - bx) < 48 && Math.abs(sz - bz) < 48);
      if (isLandmarkBlock) {
        const cornerOffsets: [number, number, number][] = [
          [-30, -30, 0],
          [30, -30, Math.PI / 2],
          [-30, 30, Math.PI],
          [30, 30, -Math.PI / 2],
        ];
        for (let ci = 0; ci < cornerOffsets.length; ci++) {
          const [ox, oz, cRy] = cornerOffsets[ci];
          const fx = bx + ox;
          const fz = bz + oz;
          if (Math.abs(fx) >= 688 || Math.abs(fz) >= 688) {
            continue;
          }
          const nearLandmark = CITY_LANDMARKS.some(
            (lm) => Math.hypot(fx - lm.x, fz - lm.z) < 28,
          );
          const nearSubway = subwaySpots.some(
            ([sx, sz]) => Math.hypot(fx - sx, fz - sz) < 26,
          );
          if (nearLandmark || nearSubway) {
            continue;
          }
          if ((ci + Math.abs(bx + bz) / 64) % 3 === 0 && Math.abs(bx) <= 320 && Math.abs(bz) <= 320) {
            aptList.push({ x: fx, y: 0.12, z: fz, ry: cRy });
            const sw = Math.abs(Math.sin(cRy)) > 0.7;
            colliders.push({
              minX: fx - (sw ? 6.0 : 7.6),
              maxX: fx + (sw ? 6.0 : 7.6),
              minZ: fz - (sw ? 7.6 : 6.0),
              maxZ: fz + (sw ? 7.6 : 6.0),
              minY: 0,
              maxY: 15.2,
              active: true,
            });
          } else {
            cafeList.push({ x: fx, y: 0.12, z: fz, ry: cRy });
            colliders.push({ minX: fx - 6.3, maxX: fx + 6.3, minZ: fz - 5.4, maxZ: fz + 5.4, minY: 0, maxY: 9.8, active: true });
          }
        }
        continue;
      }

      const seed = Math.abs(bx * 7 + bz * 13);
      if (seed % 6 === 0) {
        parkSpots.push([bx, bz]);
      } else if (bz > 240 && Math.abs(bx) > 256 && seed % 3 === 1) {
        warehouseList.push({ x: bx - 14, y: 0.12, z: bz, ry: (seed % 2) * Math.PI });
        colliders.push({ minX: bx - 25.5, maxX: bx - 2.5, minZ: bz - 7.8, maxZ: bz + 7.8, minY: 0, maxY: 8.5, active: true });
      } else {
        const tx = bx - 22;
        const tz = bz - 22;
        const hScale = 0.86 + (seed % 6) * 0.18;
        towerList.push({ x: tx, y: 0.12, z: tz, sy: hScale });
        colliders.push({ minX: tx - 8.0, maxX: tx + 8.0, minZ: tz - 8.0, maxZ: tz + 8.0, minY: 0, maxY: 35 * hScale, active: true });
      }

      const ax = bx + 24;
      const az = bz - 20;
      const aRy = ((seed % 4) * Math.PI) / 2;
      aptList.push({ x: ax, y: 0.12, z: az, ry: aRy });
      const swapped = Math.abs(Math.sin(aRy)) > 0.7;
      colliders.push({
        minX: ax - (swapped ? 6.0 : 7.6),
        maxX: ax + (swapped ? 6.0 : 7.6),
        minZ: az - (swapped ? 7.6 : 6.0),
        maxZ: az + (swapped ? 7.6 : 6.0),
        minY: 0,
        maxY: 15.2,
        active: true,
      });

      const cx = bx - 22;
      const cz = bz + 26;
      cafeList.push({ x: cx, y: 0.12, z: cz, ry: Math.PI });
      colliders.push({ minX: cx - 6.3, maxX: cx + 6.3, minZ: cz - 5.4, maxZ: cz + 5.4, minY: 0, maxY: 9.8, active: true });

      const dx = bx + 24;
      const dz = bz + 26;
      cafeList.push({ x: dx, y: 0.12, z: dz, ry: 0 });
      colliders.push({ minX: dx - 6.3, maxX: dx + 6.3, minZ: dz - 5.4, maxZ: dz + 5.4, minY: 0, maxY: 9.8, active: true });
    }
  }

  addInstancedMeshes(ctx, towerBodyGeo, winMatA, towerList, true, true);
  addInstancedMeshes(ctx, towerTrimGeo, darkMetal, towerList, false, true);
  addInstancedMeshes(ctx, aptBodyGeo, brickRedMat, aptList, true, true);
  addInstancedMeshes(ctx, aptTrimGeo, creamPlasterMat, aptList, false, true);
  addInstancedMeshes(ctx, cafeBodyGeo, brickTanMat, cafeList, true, true);
  addInstancedMeshes(ctx, cafeRoofGeo, canopyWineMat, cafeList, false, true);
  addInstancedMeshes(ctx, cafeGlassGeo, warmShopGlass, cafeList, false, false);
  addInstancedMeshes(ctx, warehouseBodyGeo, warehouseCorrugatedMat, warehouseList, false, true);

  const farSkyGeo = track(
    mergePartsToGeometry([
      { geo: new T.BoxGeometry(30, 14, 30), y: 7 },
      { geo: new T.BoxGeometry(24, 38, 24), y: 33 },
      { geo: new T.BoxGeometry(16, 14, 16), y: 59 },
      { geo: new T.CylinderGeometry(0.3, 0.6, 10, 6), y: 71 },
    ]),
  );
  const farSkyMat = createMaterial({ color: 0x8ea0b2, roughness: 0.72, metalness: 0.18 });
  const farSkyTransforms: InstanceTransform[] = [];
  for (let side = 0; side < 4; side++) {
    for (let p = -640; p <= 640; p += 160) {
      const fx = side === 0 ? -790 : side === 1 ? 790 : p;
      const fz = side === 2 ? -790 : side === 3 ? 790 : p;
      const h = 0.7 + ((Math.abs(p) / 160 + side) % 4) * 0.28;
      farSkyTransforms.push({ x: fx, y: 0, z: fz, ry: side * 0.4, sy: h });
    }
  }
  addInstancedMeshes(ctx, farSkyGeo, farSkyMat, farSkyTransforms, false, false);

  const hillGeo = track(new T.ConeGeometry(95, 34, 8));
  const hillMat = createMaterial({ color: 0x628056, roughness: 0.94 });
  const hillTransforms: InstanceTransform[] = [];
  for (let a = 0; a < 16; a++) {
    const ang = (a / 16) * Math.PI * 2;
    const hr = 815 + (a % 3) * 35;
    hillTransforms.push({
      x: Math.cos(ang) * hr,
      y: 14,
      z: Math.sin(ang) * hr,
      ry: ang,
      sx: 0.92 + (a % 3) * 0.16,
      sy: 0.85 + (a % 4) * 0.14,
      sz: 0.92 + (a % 3) * 0.16,
    });
  }
  addInstancedMeshes(ctx, hillGeo, hillMat, hillTransforms, false, false);

  const soundWallMat = createMaterial({ color: 0x6d7982, roughness: 0.72 });
  batcher.addBox(1500, 3.2, 1.4, soundWallMat, 0, 1.6, -736, { cast: false });
  batcher.addBox(1500, 3.2, 1.4, soundWallMat, 0, 1.6, 736, { cast: false });
  batcher.addBox(1.4, 3.2, 1500, soundWallMat, -736, 1.6, 0, { cast: false });
  batcher.addBox(1.4, 3.2, 1500, soundWallMat, 736, 1.6, 0, { cast: false });

  const parkRingList: InstanceTransform[] = [];
  const parkWaterList: InstanceTransform[] = [];
  for (const [px, pz] of parkSpots) {
    parkRingList.push({ x: px, y: 0.36, z: pz });
    parkWaterList.push({ x: px, y: 0.68, z: pz });
    colliders.push({ minX: px - 4.2, maxX: px + 4.2, minZ: pz - 4.2, maxZ: pz + 4.2, minY: 0, maxY: 2.0, active: true });
    buildParkBench(ctx, px - 6.8, 0.12, pz + 6.8, Math.PI / 4, true);
    buildParkBench(ctx, px + 6.8, 0.12, pz - 6.8, -Math.PI * 0.75, true);
  }
  addInstancedMeshes(ctx, new T.CylinderGeometry(3.8, 4.2, 0.6, 20), creamPlasterMat, parkRingList, true, true);
  addInstancedMeshes(
    ctx,
    new T.CylinderGeometry(3.2, 3.2, 0.12, 20),
    createMaterial({ color: 0x4caed1, roughness: 0.1 }),
    parkWaterList,
    false,
    false,
  );

  buildSedanCar(ctx, -123.5, 0.03, -44, 0, 0x3b5978, true);
  buildSedanCar(ctx, 123.5, 0.03, 44, Math.PI, 0xb84c38, true);
  buildSedanCar(ctx, 44, 0.03, -5.0, Math.PI / 2, 0xd4c8b4, true);
  buildSedanCar(ctx, -44, 0.03, 5.0, -Math.PI / 2, 0x4b6e58, true);
  buildSedanCar(ctx, -251.5, 0.03, 88, 0, 0xc7923e, true);
  buildSedanCar(ctx, 251.5, 0.03, -88, Math.PI, 0x5c6978, true);
  buildSedanCar(ctx, -5.0, 0.03, -195, 0, 0x7b4c63, true);
  buildSedanCar(ctx, 5.0, 0.03, 96, Math.PI / 2, 0x2c637d, true);

  const portalRings: THREE.Mesh[] = [];
  const portalPadTransforms: InstanceTransform[] = [];
  const totemPostTransforms: InstanceTransform[] = [];

  function registerLandmark(
    id: SceneId,
    title: string,
    sub: string,
    beaconColor: number,
    interactX: number,
    interactZ: number,
    signY = 3.5,
    signRy = 0,
    interactId = 'city_enter_' + id,
  ) {
    portalPadTransforms.push({ x: interactX, y: 0.17, z: interactZ });
    const ring = addMesh(
      new T.TorusGeometry(1.15, 0.09, 10, 28),
      createMaterial({
        color: beaconColor,
        emissive: beaconColor,
        emissiveIntensity: 0.78,
        roughness: 0.2,
      }),
      interactX,
      1.45,
      interactZ,
      false,
      false,
    );
    portalRings.push(ring);
    const dx = Math.cos(signRy) * 1.55;
    const dz = -Math.sin(signRy) * 1.55;
    totemPostTransforms.push({ x: interactX - dx, y: (signY + 0.52) / 2, z: interactZ - dz, sy: signY + 0.52 });
    totemPostTransforms.push({ x: interactX + dx, y: (signY + 0.52) / 2, z: interactZ + dz, sy: signY + 0.52 });
    addDoubleSign(
      3.1,
      1.08,
      tex.sign(title, '#1a222b', '#f5e4b8', sub, false, 3.1 / 1.08),
      interactX,
      signY,
      interactZ,
      signRy,
      0x3b424a,
    );
    addInteract(
      interactId,
      V(interactX, 1.45, interactZ),
      `进入「${title}」`,
      sub,
      () => {
        const idx = sceneIdxById(id);
        if (idx !== -1) {
          sfx.play('door');
          addTimedRedirect(() => {
            loadScene(idx);
          }, 180);
        }
      },
      { radius: 4.0, mesh: ring },
    );
  }

  function buildSubwayEntranceStructure(
    sx: number,
    sz: number,
    stationTitle: string,
    lineSub: string,
    interactId: string,
    ry = 0,
  ) {
    const dirZ = ry === Math.PI ? -1 : 1;
    batcher.addBox(12.2, 0.55, 13.0, concMat, sx, 0.35, sz, { cast: false });
    batcher.addBox(11.6, 3.9, 12.0, glassBlue, sx, 2.55, sz, { cast: false });
    batcher.addBox(12.6, 0.44, 12.8, createMaterial({ color: 0x1f3c5c }), sx, 4.65, sz, { cast: false });
    batcher.addBox(0.28, 3.8, 0.28, darkMetal, sx - 5.6, 2.5, sz - dirZ * 5.8, { cast: false });
    batcher.addBox(0.28, 3.8, 0.28, darkMetal, sx + 5.6, 2.5, sz - dirZ * 5.8, { cast: false });
    batcher.addBox(6.8, 0.26, 0.26, createMaterial({ color: 0x2d6aa6 }), sx, 3.6, sz - dirZ * 6.05, { cast: false });
    for (let st = 0; st < 5; st++) {
      batcher.addBox(5.6, 0.22, 0.9, darkMetal, sx, 0.45 - st * 0.14, sz - dirZ * (4.6 - st * 0.95), { cast: false });
    }
    colliders.push({ minX: sx - 6.1, maxX: sx + 6.1, minZ: sz - 6.3, maxZ: sz + 6.3, minY: 0, maxY: 4.8, active: true });
    registerLandmark('subway', stationTitle, lineSub, 0x7ab4e0, sx, sz - dirZ * 10.5, 3.5, ry === Math.PI ? 0 : ry, interactId);
  }

  addBox(13.6, 11.4, 13.6, concMat, -64, 5.8, -192, true);
  batcher.addBox(14.4, 0.46, 14.4, darkMetal, -64, 11.7, -192, { cast: false });
  batcher.addBox(13.8, 0.34, 13.8, darkMetal, -64, 6.2, -192, { cast: false });
  batcher.addBox(2.2, 2.2, 2.2, concMat, -62, 12.6, -190, { cast: false });
  const miniFan = addMesh(
    new T.TorusGeometry(0.95, 0.16, 10, 22),
    createMaterial({ color: 0xd4dade, metalness: 0.55 }),
    -66.6,
    13.0,
    -192,
  );
  batcher.add({ geo: new T.CylinderGeometry(0.08, 0.08, 2.8, 10), mat: darkMetal, x: -61.2, y: 13.2, z: -194.2, cast: false });
  batcher.add({ geo: new T.ConeGeometry(0.28, 1.1, 10), mat: createMaterial({ color: 0xd96236 }), x: -60.6, y: 14.4, z: -194.2, rz: -Math.PI / 2, cast: false });
  registerLandmark('platform', '高处平台', '天台观测塔 · 214m', 0xc8d8e6, -64, -172, 3.5, 0);

  addBox(13.8, 22.0, 13.8, winMatB, -64, 11.1, -64, true);
  batcher.addBox(14.5, 0.48, 14.5, darkMetal, -64, 22.3, -64, { cast: false });
  batcher.addBox(14.1, 0.3, 14.1, darkMetal, -64, 11.4, -64, { cast: false });
  batcher.addBox(5.8, 0.26, 2.6, darkMetal, -64, 3.8, -56.2, { cast: false });
  batcher.addBox(4.8, 3.4, 0.18, glassBlue, -64, 1.8, -56.9, { cast: false });
  batcher.add({ geo: new T.CylinderGeometry(0.1, 0.2, 4.6, 10), mat: darkMetal, x: -64, y: 24.4, z: -64, cast: false });
  registerLandmark('office', '写字楼念词', '幕墙办公楼 · 相邻大商场', 0x9ec9eb, -64, -44, 3.5, 0);

  addBox(15.6, 8.2, 14.2, creamPlasterMat, 64, 4.2, -64, true);
  batcher.addBox(16.2, 0.78, 3.4, canopyWineMat, 64, 5.9, -56.4, { cast: false });
  batcher.addBox(0.32, 5.6, 0.32, darkMetal, 57.6, 2.8, -56.8, { cast: false });
  batcher.addBox(0.32, 5.6, 0.32, darkMetal, 70.4, 2.8, -56.8, { cast: false });
  batcher.addBox(9.6, 3.2, 0.22, warmShopGlass, 64, 1.8, -56.85, { cast: false });
  batcher.add({ geo: new T.CylinderGeometry(2.3, 2.3, 0.7, 20), mat: createMaterial({ color: 0xd99b4e }), x: 64, y: 8.7, z: -64, cast: false });
  batcher.add({ geo: new T.CylinderGeometry(2.4, 2.4, 0.36, 20), mat: createMaterial({ color: 0x6b321e }), x: 64, y: 9.25, z: -64, cast: false });
  batcher.add({ geo: new T.CylinderGeometry(2.34, 2.34, 0.48, 20), mat: createMaterial({ color: 0xe6ad5c }), x: 64, y: 9.65, z: -64, cast: false });
  registerLandmark('mall', '大商场汉堡店', '炙烤牛肉汉堡站 · 连写字楼', 0xf2b554, 64, -44, 3.5, 0);

  const hospMat = createMaterial({ color: 0xe8efed, roughness: 0.55 });
  addBox(15.6, 9.2, 13.4, hospMat, 192, 4.7, -192, true);
  batcher.addBox(16.0, 0.38, 13.8, concMat, 192, 9.4, -192, { cast: false });
  batcher.add({ geo: new T.CylinderGeometry(3.6, 3.6, 0.08, 20), mat: darkMetal, x: 192, y: 9.64, z: -192, cast: false });
  batcher.addBox(5.2, 0.24, 2.4, darkMetal, 192, 3.9, -184.4, { cast: false });
  batcher.addBox(0.28, 3.7, 0.28, darkMetal, 189.8, 1.9, -183.4, { cast: false });
  batcher.addBox(0.28, 3.7, 0.28, darkMetal, 194.2, 1.9, -183.4, { cast: false });
  batcher.addBox(2.8, 3.6, 0.36, createMaterial({ color: 0x697d85, metalness: 0.48 }), 192, 1.9, -185.1, { cast: false });
  batcher.addBox(0.5, 1.85, 0.18, createMaterial({ color: 0xc93b32 }), 192, 5.8, -185.2, { cast: false });
  batcher.addBox(1.85, 0.5, 0.18, createMaterial({ color: 0xc93b32 }), 192, 5.8, -185.2, { cast: false });
  registerLandmark('hospital', '医院厚门走廊', '隔离屏蔽门区 · 邻航站楼', 0x77c4d9, 192, -172, 3.5, 0);

  addBox(20.0, 5.8, 13.0, createMaterial({ color: 0xe3e9ee }), 320, 3.0, -192, true);
  batcher.addBox(6.4, 5.0, 6.4, glassBlue, 312, 8.2, -192, { cast: false });
  batcher.addBox(6.8, 0.36, 6.8, darkMetal, 312, 10.8, -192, { cast: false });
  batcher.add({ geo: new T.CylinderGeometry(0.14, 0.22, 2.2, 8), mat: darkMetal, x: 312, y: 12.0, z: -192, cast: false });
  const jetBodyMat = track(new T.MeshPhysicalMaterial({ color: 0xf4f6f8, roughness: 0.22, clearcoat: 0.85 }));
  const jetWingMat = createMaterial({ color: 0x245682, roughness: 0.32, metalness: 0.28 });
  batcher.add({ geo: new T.CylinderGeometry(0.68, 0.68, 8.6, 18), mat: jetBodyMat, x: 322, y: 7.9, z: -185, rx: Math.PI / 2, cast: false });
  batcher.add({ geo: new T.ConeGeometry(0.68, 1.65, 18), mat: jetBodyMat, x: 322, y: 7.9, z: -180.0, rx: Math.PI / 2, cast: false });
  batcher.addBox(10.2, 0.2, 2.3, jetWingMat, 322, 7.8, -185, { cast: false });
  batcher.add({ geo: new T.CylinderGeometry(0.32, 0.32, 1.4, 12), mat: darkMetal, x: 319.4, y: 7.42, z: -184.4, rx: Math.PI / 2, cast: false });
  batcher.add({ geo: new T.CylinderGeometry(0.32, 0.32, 1.4, 12), mat: darkMetal, x: 324.6, y: 7.42, z: -184.4, rx: Math.PI / 2, cast: false });
  batcher.addBox(0.2, 2.0, 1.6, jetWingMat, 322, 9.0, -188.6, { cast: false });
  registerLandmark('airport', '机场登机玻璃门', '03号登机口 · 毗邻医院', 0x99d1f0, 320, -172, 3.5, 0);

  addCylinder(7.6, 8.2, 2.6, 28, createMaterial({ color: 0xeaf6f8 }), 448, 1.4, -64, true);
  addMesh(new T.SphereGeometry(7.2, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), glassBlue, 448, 2.6, -64, false);
  const slideRing = addMesh(
    new T.TorusGeometry(4.0, 0.42, 10, 28),
    createMaterial({ color: 0xf0829d }),
    448,
    4.1,
    -64,
  );
  slideRing.rotation.x = 0.65;
  registerLandmark('waterpark', '商场水上乐园', '二层戏水圆筒', 0xf287a4, 428, -64, 3.5, Math.PI / 2);

  addBox(13.8, 6.8, 12.2, createMaterial({ color: 0xdbe8df }), -192, 3.5, -192, true);
  batcher.add({ geo: new T.ConeGeometry(9.0, 3.3, 4), mat: createMaterial({ color: 0x5c8c72 }), x: -192, y: 8.5, z: -192, ry: Math.PI / 4, cast: false });
  registerLandmark('infirmary', '小学医务室', 'F字形绿墙走廊 · 连校园', 0x96d4b2, -192, -172, 3.5, 0);

  addBox(14.0, 6.8, 11.2, createMaterial({ color: 0xebe3d3 }), -192, 3.5, -64, true);
  addBox(3.0, 1.3, 1.2, darkMetal, -185, 0.75, -56.8, true);
  batcher.addBox(2.5, 0.18, 0.85, createMaterial({ color: 0xd9481c, emissive: 0xb82e0c, emissiveIntensity: 0.9 }), -185, 1.46, -56.8, { cast: false });
  registerLandmark('school_bbq', '小学门外烧烤', '教室与炭火烤摊 · 邻医务室', 0xf0a66e, -192, -44, 3.5, 0);

  addBox(12.6, 6.2, 11.6, createMaterial({ color: 0xf2eee3 }), -64, 3.2, 64, true);
  batcher.addBox(13.0, 1.3, 12.0, canopyForestMat, -64, 6.5, 64, { cast: false });
  batcher.addBox(13.0, 0.34, 12.0, createMaterial({ color: 0xd97a38 }), -64, 5.7, 64, { cast: false });
  batcher.addBox(8.6, 0.18, 3.4, timberMat, -64, 0.2, 55.2, { cast: false });
  const coneMat = createMaterial({ color: 0xeb6123, roughness: 0.45 });
  const barMat = createMaterial({ color: 0xe64d24, roughness: 0.5 });
  const warnBulbMat = createMaterial({ color: 0xffb830, emissive: 0xff9212, emissiveIntensity: 1.35 });
  for (const cx of [-74.5, -70.0, -58.0, -53.5]) {
    batcher.add({ geo: new T.ConeGeometry(0.32, 0.86, 10), mat: coneMat, x: cx, y: 0.55, z: 51.8, cast: false });
    batcher.addBox(0.75, 0.12, 0.75, darkMetal, cx, 0.16, 51.8, { cast: false });
  }
  for (const bx of [-73.5, -54.5]) {
    batcher.addBox(2.2, 1.05, 0.48, barMat, bx, 0.62, 56.2, { cast: false });
    batcher.addBox(2.2, 0.25, 0.52, createMaterial({ map: tex.hazard('city_cw_haz') }), bx, 0.88, 56.2, { cast: false });
    batcher.add({ geo: new T.SphereGeometry(0.11, 8, 8), mat: warnBulbMat, x: bx, y: 1.25, z: 56.2, cast: false });
  }
  addDoubleSign(
    2.6,
    0.84,
    tex.sign('前方管道施工 · 慢行绕道', '#d97a1f', '#1c1914', '铺设临时木道 · 注意安全', false, 2.6 / 0.84),
    -73.0,
    1.85,
    53.5,
    0,
    0x3b3830,
  );
  registerLandmark('convenience', '便利店与修路木道', '24H热关东煮 · 门前修路', 0xe8c47a, -64, 44, 3.5, 0);

  buildSubwayEntranceStructure(64, 64, '多线地铁站', '1/4/7号线换乘总站', 'city_enter_subway', Math.PI);
  buildSubwayEntranceStructure(168, 58, '地铁·画室东口', '1号线 · 直通小画室旁', 'city_enter_subway_studio', Math.PI);
  buildSubwayEntranceStructure(236, -172, '地铁·航站医疗口', '4号线 · 机场医院联络口', 'city_enter_subway_north', 0);
  buildSubwayEntranceStructure(-240, -56, '地铁·学园西路口', '7号线 · 小学停车场通道', 'city_enter_subway_west', 0);
  buildSubwayEntranceStructure(34, 356, '地铁·运河南岸口', '4号线 · 南城文化花田', 'city_enter_subway_south', 0);

  addBox(11.6, 6.0, 11.6, createMaterial({ color: 0xebe4d5 }), 192, 3.1, 64, true);
  batcher.add({ geo: new T.ConeGeometry(8.4, 3.9, 4), mat: roofClayMat, x: 192, y: 8.1, z: 64, ry: Math.PI / 4, cast: false });
  batcher.addBox(2.0, 2.4, 0.22, createMaterial({ color: 0xf2e5b8 }), 192, 2.5, 58.1, { cast: false });
  batcher.addBox(8.6, 0.22, 2.4, timberMat, 192, 3.4, 57.2, { cast: false });
  batcher.addBox(0.2, 3.3, 0.2, timberMat, 188.2, 1.7, 56.2, { cast: false });
  batcher.addBox(0.2, 3.3, 0.2, timberMat, 195.8, 1.7, 56.2, { cast: false });
  registerLandmark('studio', '小画室', '地铁东口旁画架工坊', 0x5d8ec7, 192, 44, 3.5, 0);

  addBox(13.2, 8.2, 13.2, createMaterial({ map: tex.concrete('#484c52', 0.2, 'lm_zig') }), -64, 4.2, 448, true);
  batcher.addBox(8.4, 0.7, 8.4, createMaterial({ color: 0x89949e, roughness: 0.45 }), -64, 8.6, 448, { cast: false });
  batcher.addBox(6.8, 0.34, 6.8, createMaterial({ color: 0xf2cf5b, emissive: 0xe6b53c, emissiveIntensity: 0.65 }), -64, 9.0, 448, { cast: false });
  for (let s = 0; s < 6; s++) {
    batcher.addBox(2.8, 0.5, 1.0, darkMetal, -59.0, 0.55 + s * 0.72, 451 - s * 1.15, { cast: false });
  }
  registerLandmark('zigzag', '之字形台阶花田', '光柱与一米花田', 0xf2e394, -64, 428, 3.5, 0);

  batcher.addBox(14.0, 0.36, 14.0, concMat, -192, 0.22, 64, { cast: false });
  buildPottedPlant(ctx, -187, 0.22, 59, 2.1, 0x5c7d42);
  buildSedanCar(ctx, -191, 0.22, 68, Math.PI / 2, 0xc8ced1, true);
  registerLandmark('park_lot', '小区林荫停车场', '香樟树荫 · 毗邻车库', 0x8cc775, -172, 64, 3.5, Math.PI / 2);

  addBox(13.6, 4.6, 12.8, createMaterial({ color: 0x5a6066 }), -320, 2.4, 64, true);
  batcher.addBox(14.2, 0.38, 13.4, darkMetal, -320, 4.8, 64, { cast: false });
  batcher.addBox(8.8, 3.0, 0.28, createMaterial({ color: 0x16191e }), -320, 1.6, 57.5, { cast: false });
  batcher.addBox(8.2, 0.28, 0.24, createMaterial({ map: tex.hazard('lm_gar_h') }), -320, 2.1, 54.8, { cast: false });
  batcher.add({ geo: new T.CylinderGeometry(0.14, 0.16, 1.1, 8), mat: coneMat, x: -324.4, y: 0.55, z: 54.8, cast: false });
  batcher.add({ geo: new T.CylinderGeometry(0.14, 0.16, 1.1, 8), mat: coneMat, x: -315.6, y: 0.55, z: 54.8, cast: false });
  registerLandmark('garage', '地下车库', 'B2 电梯与坡道 · 邻停车场', 0xc7b588, -320, 44, 3.5, 0);

  const rockLMMat = createMaterial({
    map: tex.concrete('#5e574e', 0.22, 'lm_cv'),
    normalMap: tex.rockNormal('lm_cvn', 2.6),
    roughness: 0.92,
  });
  const caveInnerMat = createMaterial({ color: 0x11151a, roughness: 0.96 });
  batcher.addBox(12.6, 2.2, 12.6, rockLMMat, 448, 1.2, 320, { cast: false });
  batcher.addBox(4.0, 6.4, 11.4, rockLMMat, 444.2, 3.8, 315.8, { cast: false });
  batcher.addBox(4.0, 6.4, 11.4, rockLMMat, 444.2, 3.8, 324.2, { cast: false });
  batcher.addBox(10.6, 2.6, 12.4, rockLMMat, 449.2, 7.6, 320, { cast: false });
  batcher.addBox(4.4, 4.8, 5.8, caveInnerMat, 447.0, 3.2, 320, { cast: false });
  const crysMat = createMaterial({ color: 0x7bdcf0, emissive: 0x2f8fa3, emissiveIntensity: 0.85 });
  batcher.add({ geo: new T.OctahedronGeometry(0.9, 0), mat: crysMat, x: 442.4, y: 1.5, z: 317.0, cast: false });
  batcher.add({ geo: new T.OctahedronGeometry(0.62, 0), mat: crysMat, x: 442.0, y: 1.1, z: 322.8, cast: false });
  colliders.push({ minX: 442.0, maxX: 454.2, minZ: 313.8, maxZ: 326.2, minY: 0, maxY: 8.8, active: true });
  registerLandmark('cave', '幽深洞穴', '石灰岩溶洞 · 通地下街', 0xe6be9c, 428, 320, 3.5, Math.PI / 2);

  addBox(13.8, 2.0, 13.8, createMaterial({ map: tex.lava(), emissive: 0x6e1a07, emissiveIntensity: 0.45 }), 576, 1.05, 448, true);
  const obsidianMat = createMaterial({ color: 0x3b2c2a, normalMap: tex.rockNormal('lm_helln', 2.4), roughness: 0.75 });
  batcher.add({ geo: new T.CylinderGeometry(0.76, 1.6, 7.6, 6), mat: obsidianMat, x: 576, y: 4.7, z: 448 });
  batcher.add({ geo: new T.CylinderGeometry(0.48, 1.05, 4.9, 6), mat: obsidianMat, x: 573, y: 3.3, z: 450.6, cast: false });
  batcher.add({ geo: new T.CylinderGeometry(0.45, 1.0, 4.5, 6), mat: obsidianMat, x: 579, y: 3.1, z: 445.6, cast: false });
  batcher.add({
    geo: new T.OctahedronGeometry(1.2, 0),
    mat: createMaterial({ color: 0xff6b3d, emissive: 0xff4500, emissiveIntensity: 1.1 }),
    x: 576,
    y: 9.0,
    z: 448,
    cast: false,
  });
  registerLandmark('hellstone', '地狱石平台', '玄武岩与岩浆裂隙', 0xff6b3d, 576, 428, 3.5, 0);

  addBox(20.0, 9.0, 13.2, createMaterial({ color: 0xcfd6d3, roughness: 0.62 }), 0, 4.6, -448, true);
  batcher.addBox(5.2, 5.8, 0.28, glassBlue, 0, 3.1, -441.2, { cast: false });
  batcher.addBox(21.0, 0.7, 4.8, createMaterial({ color: 0xaab4b0 }), 0, 9.3, -439.8, { cast: false });
  batcher.addBox(7.8, 0.38, 3.0, createMaterial({ color: 0xbac2bf }), 0, 0.3, -440.2, { cast: false });
  batcher.add({ geo: new T.ConeGeometry(3.4, 3.0, 4), mat: roofSlateMat, x: 0, y: 11.1, z: -448, ry: Math.PI / 4, cast: false });
  buildPottedPlant(ctx, -6.8, 0.16, -439.2, 2.0, 0x868f8a);
  buildPottedPlant(ctx, 6.8, 0.16, -439.2, 2.0, 0x868f8a);
  registerLandmark('backyard', '博物馆清晨后院', '清晨微光紫绣球庭院', 0xf2f7f2, 0, -428, 3.7, 0);

  addInstancedMeshes(
    ctx,
    new T.CylinderGeometry(1.55, 1.65, 0.12, 22),
    darkMetal,
    portalPadTransforms,
    false,
    true,
  );
  addInstancedMeshes(
    ctx,
    new T.BoxGeometry(0.1, 1.0, 0.1),
    darkMetal,
    totemPostTransforms,
    false,
    false,
  );

  buildParkBench(ctx, -11.5, 0.12, 12.6, Math.PI / 4, true);
  buildParkBench(ctx, 11.5, 0.12, 12.6, -Math.PI / 4, true);

  batcher.flush();

  updaters.push((dt, t) => {
    spireRing.rotation.y += dt * 0.6;
    clockCrown.rotation.y += dt * 1.1;
    clockCrown.position.y = 8.55 + Math.sin(t * 2.1) * 0.18;
    miniFan.rotation.z += dt * 3.5;
    waterTex.offset.x = (t * 0.018) % 1;
    for (let i = 0; i < barges.length; i++) {
      const b = barges[i];
      b.grp.position.x = b.baseX + Math.sin(t * 0.18 + b.phase) * 11.5;
      b.grp.position.y = Math.sin(t * 1.6 + b.phase) * 0.04;
    }
    for (let i = 0; i < portalRings.length; i++) {
      portalRings[i].rotation.y = t * 1.2 + i * 0.35;
    }
  });

  setBounds(CITY_BOUNDS);
  setHeightFn((x, z) => cityGroundHeightAt(x, z));
  setSurfaceFn((x, z) => {
    for (const av of CITY_AVENUES) {
      const half = av === 0 ? 8.0 : 6.8;
      if (Math.abs(x - av) < half || Math.abs(z - av) < half) {
        return 'concrete';
      }
    }
    return 'stone';
  });

  return {
    pos: V(0, 1.65, 24.5),
    yaw: 0,
    whisper: '欢迎来到城市街道！可选卡车/跑车/越野三种载具，按 [V] 换车、[G] 召唤、按住 [Shift] 氮气全速飞驰，走进地标光环按 [E] 进入现场。',
  };
}
