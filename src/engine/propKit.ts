import * as THREE from 'three/webgpu';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { SceneContext } from '../scenes/sceneContext';

export interface InstanceTransform {
  x: number;
  y: number;
  z: number;
  rx?: number;
  ry?: number;
  rz?: number;
  sx?: number;
  sy?: number;
  sz?: number;
  color?: number;
}

export interface GeoPartSpec {
  geo: THREE.BufferGeometry;
  x?: number;
  y?: number;
  z?: number;
  rx?: number;
  ry?: number;
  rz?: number;
  sx?: number;
  sy?: number;
  sz?: number;
}

export interface BatchPartSpec {
  geo: THREE.BufferGeometry;
  mat: THREE.Material;
  x?: number;
  y?: number;
  z?: number;
  rx?: number;
  ry?: number;
  rz?: number;
  sx?: number;
  sy?: number;
  sz?: number;
  cast?: boolean;
  recv?: boolean;
}

export interface StaticMeshBatcher {
  add: (spec: BatchPartSpec) => void;
  addBox: (
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    opts?: {
      rx?: number;
      ry?: number;
      rz?: number;
      cast?: boolean;
      recv?: boolean;
    },
  ) => void;
  flush: () => THREE.Mesh[];
}

const _mObj = new THREE.Object3D();

export function mergePartsToGeometry(parts: readonly GeoPartSpec[]): THREE.BufferGeometry {
  if (parts.length === 0) {
    return new THREE.BoxGeometry(0.01, 0.01, 0.01);
  }
  const normalized: THREE.BufferGeometry[] = [];
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    const cloned = p.geo.index ? p.geo.toNonIndexed() : p.geo.clone();
    p.geo.dispose();
    if (!cloned.getAttribute('normal')) {
      cloned.computeVertexNormals();
    }
    if (!cloned.getAttribute('uv')) {
      const count = cloned.getAttribute('position').count;
      cloned.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
    }
    for (const key of Object.keys(cloned.attributes)) {
      if (key !== 'position' && key !== 'normal' && key !== 'uv') {
        cloned.deleteAttribute(key);
      }
    }
    _mObj.position.set(p.x ?? 0, p.y ?? 0, p.z ?? 0);
    _mObj.rotation.set(p.rx ?? 0, p.ry ?? 0, p.rz ?? 0);
    _mObj.scale.set(p.sx ?? 1, p.sy ?? 1, p.sz ?? 1);
    _mObj.updateMatrix();
    cloned.applyMatrix4(_mObj.matrix);
    normalized.push(cloned);
  }
  const merged = mergeGeometries(normalized, false);
  for (let i = 0; i < normalized.length; i++) {
    normalized[i].dispose();
  }
  return merged ?? new THREE.BoxGeometry(0.01, 0.01, 0.01);
}

export function createBatcher(ctx: SceneContext): StaticMeshBatcher {
  const buckets = new Map<
    string,
    { mat: THREE.Material; cast: boolean; recv: boolean; parts: GeoPartSpec[] }
  >();
  let matSeq = 0;
  const matIds = new WeakMap<THREE.Material, number>();

  function getMatId(mat: THREE.Material): number {
    let id = matIds.get(mat);
    if (id === undefined) {
      id = ++matSeq;
      matIds.set(mat, id);
    }
    return id;
  }

  function add(spec: BatchPartSpec): void {
    const cast = spec.cast ?? true;
    const recv = spec.recv ?? true;
    const key = `${getMatId(spec.mat)}_${cast ? 1 : 0}_${recv ? 1 : 0}`;
    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = { mat: spec.mat, cast, recv, parts: [] };
      buckets.set(key, bucket);
    }
    bucket.parts.push({
      geo: spec.geo,
      x: spec.x,
      y: spec.y,
      z: spec.z,
      rx: spec.rx,
      ry: spec.ry,
      rz: spec.rz,
      sx: spec.sx,
      sy: spec.sy,
      sz: spec.sz,
    });
  }

  function addBox(
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    opts?: {
      rx?: number;
      ry?: number;
      rz?: number;
      cast?: boolean;
      recv?: boolean;
    },
  ): void {
    add({
      geo: new THREE.BoxGeometry(w, h, d),
      mat,
      x,
      y,
      z,
      rx: opts?.rx,
      ry: opts?.ry,
      rz: opts?.rz,
      cast: opts?.cast,
      recv: opts?.recv,
    });
  }

  function flush(): THREE.Mesh[] {
    const meshes: THREE.Mesh[] = [];
    buckets.forEach((b) => {
      if (b.parts.length === 0) {
        return;
      }
      const geo = mergePartsToGeometry(b.parts);
      const mesh = ctx.addMesh(geo, b.mat, 0, 0, 0, b.cast, b.recv);
      meshes.push(mesh);
    });
    buckets.clear();
    return meshes;
  }

  return { add, addBox, flush };
}

export function addSkyDome(
  ctx: SceneContext,
  topHex: number,
  midHex: number,
  botHex: number,
  radius = 155,
): THREE.Mesh {
  const geo = new THREE.SphereGeometry(radius, 32, 18);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cTop = new THREE.Color(topHex);
  const cMid = new THREE.Color(midHex);
  const cBot = new THREE.Color(botHex);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const ny = pos.getY(i) / radius;
    if (ny >= 0) {
      const t = Math.pow(Math.min(1, ny), 0.72);
      tmp.lerpColors(cMid, cTop, t);
    } else {
      const t = Math.min(1, -ny * 1.45);
      tmp.lerpColors(cMid, cBot, t);
    }
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = ctx.track(
    new THREE.MeshBasicMaterial({
      vertexColors: true,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    }),
  );
  const dome = ctx.addMesh(geo, mat, 0, 0, 0, false, false);
  dome.renderOrder = -10;
  return dome;
}

interface PropAssetCache {
  shadowGeo: THREE.PlaneGeometry;
  shadowMats: Map<number, THREE.MeshBasicMaterial>;
  benchIronGeo?: THREE.BufferGeometry;
  benchWoodGeo?: THREE.BufferGeometry;
  benchIronMat?: THREE.MeshStandardMaterial;
  benchWoodMat?: THREE.MeshStandardMaterial;
  sedan?: {
    darkMat: THREE.MeshStandardMaterial;
    alloyMat: THREE.MeshStandardMaterial;
    caliperMat: THREE.MeshStandardMaterial;
    glassMat: THREE.MeshPhysicalMaterial;
    tailMat: THREE.MeshStandardMaterial;
    paintGeo: THREE.BufferGeometry;
    glassGeo: THREE.BufferGeometry;
    trimGeo: THREE.BufferGeometry;
    rimGeo: THREE.BufferGeometry;
    caliperGeo: THREE.BufferGeometry;
    hlGeo: THREE.BufferGeometry;
    tlGeo: THREE.BufferGeometry;
  };
}

const propCacheMap = new WeakMap<SceneContext, PropAssetCache>();

function getPropCache(ctx: SceneContext): PropAssetCache {
  let c = propCacheMap.get(ctx);
  if (!c) {
    const shadowGeo = ctx.track(new THREE.PlaneGeometry(1, 1));
    shadowGeo.rotateX(-Math.PI / 2);
    c = {
      shadowGeo,
      shadowMats: new Map<number, THREE.MeshBasicMaterial>(),
    };
    propCacheMap.set(ctx, c);
  }
  return c;
}

function getShadowMat(ctx: SceneContext, opacity: number): THREE.MeshBasicMaterial {
  const cache = getPropCache(ctx);
  const key = Math.round(opacity * 100);
  let mat = cache.shadowMats.get(key);
  if (!mat) {
    mat = ctx.track(
      new THREE.MeshBasicMaterial({
        map: ctx.tex.radialShadow(),
        color: 0xffffff,
        transparent: true,
        opacity: key / 100,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      }),
    );
    cache.shadowMats.set(key, mat);
  }
  return mat;
}

export function addContactShadow(
  ctx: SceneContext,
  x: number,
  y: number,
  z: number,
  w: number,
  d = w,
  opacity = 0.42,
): THREE.Mesh {
  const cache = getPropCache(ctx);
  const mat = getShadowMat(ctx, opacity);
  const plane = ctx.addMesh(cache.shadowGeo, mat, x, y + 0.008, z, false, false);
  plane.scale.set(w, 1, d);
  return plane;
}

export function buildDoorAssembly(
  ctx: SceneContext,
  x: number,
  y: number,
  z: number,
  ry = 0,
  opts?: {
    w?: number;
    h?: number;
    doorHex?: number;
    frameHex?: number;
    glassWindow?: boolean;
    pushBar?: boolean;
  },
): THREE.Group {
  const { T, scene, track, createMaterial } = ctx;
  const w = opts?.w ?? 1.12;
  const h = opts?.h ?? 2.26;
  const g = new T.Group();
  g.position.set(x, y, z);
  g.rotation.y = ry;

  const frameMat = createMaterial({
    color: opts?.frameHex ?? 0x2c333b,
    metalness: 0.58,
    roughness: 0.34,
  });
  const doorMat = createMaterial({
    color: opts?.doorHex ?? 0xc8d2cf,
    roughness: 0.48,
    metalness: 0.14,
  });
  const steelMat = createMaterial({
    color: 0xd0d8de,
    metalness: 0.85,
    roughness: 0.22,
  });

  const frameMesh = new T.Mesh(
    track(
      mergePartsToGeometry([
        { geo: new T.BoxGeometry(0.08, h + 0.06, 0.16), x: -w / 2 - 0.04, y: (h + 0.06) / 2 },
        { geo: new T.BoxGeometry(0.08, h + 0.06, 0.16), x: w / 2 + 0.04, y: (h + 0.06) / 2 },
        { geo: new T.BoxGeometry(w + 0.16, 0.09, 0.17), y: h + 0.045 },
        { geo: new T.BoxGeometry(w + 0.04, 0.025, 0.14), y: 0.012 },
      ]),
    ),
    frameMat,
  );
  frameMesh.castShadow = true;
  frameMesh.receiveShadow = true;

  const leafMesh = new T.Mesh(
    track(
      mergePartsToGeometry([
        { geo: new T.BoxGeometry(w - 0.02, h - 0.02, 0.065), y: h / 2 },
        { geo: new T.BoxGeometry(w - 0.04, 0.18, 0.074), y: 0.09 },
      ]),
    ),
    doorMat,
  );
  leafMesh.castShadow = true;
  leafMesh.receiveShadow = true;

  const hwParts: GeoPartSpec[] = [
    { geo: new T.CylinderGeometry(0.012, 0.012, 0.09, 8), x: -w / 2 + 0.01, y: 0.42, z: 0.038 },
    { geo: new T.CylinderGeometry(0.012, 0.012, 0.09, 8), x: -w / 2 + 0.01, y: 1.15, z: 0.038 },
    { geo: new T.CylinderGeometry(0.012, 0.012, 0.09, 8), x: -w / 2 + 0.01, y: 1.88, z: 0.038 },
    { geo: new T.BoxGeometry(0.04, 0.16, 0.08), x: w / 2 - 0.12, y: 1.04 },
    { geo: new T.BoxGeometry(0.11, 0.022, 0.022), x: w / 2 - 0.16, y: 1.04, z: 0.068 },
    { geo: new T.BoxGeometry(0.11, 0.022, 0.022), x: w / 2 - 0.16, y: 1.04, z: -0.068 },
  ];
  if (opts?.pushBar) {
    hwParts.push({
      geo: new T.CylinderGeometry(0.018, 0.018, w * 0.72, 10),
      y: 1.02,
      z: 0.075,
      rz: Math.PI / 2,
    });
  }
  const hwMesh = new T.Mesh(track(mergePartsToGeometry(hwParts)), steelMat);
  g.add(frameMesh, leafMesh, hwMesh);

  if (opts?.glassWindow !== false) {
    const winMat = track(
      new T.MeshPhysicalMaterial({
        color: 0x9fc2d0,
        transparent: true,
        opacity: 0.54,
        roughness: 0.08,
        clearcoat: 1.0,
        ior: 1.5,
      }),
    );
    const glass = new T.Mesh(track(new T.BoxGeometry(0.24, 0.78, 0.076)), winMat);
    glass.position.set(w * 0.18, h * 0.66, 0);
    const bezel = new T.Mesh(track(new T.BoxGeometry(0.28, 0.82, 0.07)), frameMat);
    bezel.position.set(w * 0.18, h * 0.66, 0);
    g.add(bezel, glass);
  }

  scene.add(g);
  return g;
}

export function addInstancedMeshes(
  ctx: SceneContext,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  items: readonly InstanceTransform[],
  cast = true,
  recv = true,
): THREE.InstancedMesh | null {
  if (items.length === 0) {
    return null;
  }
  ctx.track(geo);
  ctx.track(mat);
  const inst = new THREE.InstancedMesh(geo, mat, items.length);
  inst.castShadow = cast;
  inst.receiveShadow = recv;
  const dummy = new THREE.Object3D();
  const c = new THREE.Color();
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    dummy.position.set(it.x, it.y, it.z);
    dummy.rotation.set(it.rx ?? 0, it.ry ?? 0, it.rz ?? 0);
    dummy.scale.set(it.sx ?? 1, it.sy ?? 1, it.sz ?? 1);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
    if (it.color !== undefined) {
      c.setHex(it.color);
      inst.setColorAt(i, c);
    }
  }
  inst.instanceMatrix.needsUpdate = true;
  if (inst.instanceColor) {
    inst.instanceColor.needsUpdate = true;
  }
  inst.computeBoundingSphere();
  ctx.scene.add(inst);
  return inst;
}

export function buildOfficeChair(
  ctx: SceneContext,
  x: number,
  y: number,
  z: number,
  ry = 0,
  fabricHex = 0x2f3740,
  solid = false,
): THREE.Group {
  const { T, scene, track, createMaterial, colliders } = ctx;
  const g = new T.Group();
  g.position.set(x, y, z);
  g.rotation.y = ry;
  const steelMat = createMaterial({ color: 0x22262c, metalness: 0.72, roughness: 0.28 });
  const chromeMat = createMaterial({ color: 0xbac2ca, metalness: 0.88, roughness: 0.18 });
  const fabMat = createMaterial({ color: fabricHex, roughness: 0.84 });

  const steelParts: GeoPartSpec[] = [
    { geo: new T.CylinderGeometry(0.036, 0.04, 0.18, 12), y: 0.14 },
    { geo: new T.BoxGeometry(0.24, 0.045, 0.24), y: 0.405 },
    { geo: new T.BoxGeometry(0.065, 0.34, 0.036), y: 0.56, z: 0.225 },
  ];
  for (let i = 0; i < 5; i++) {
    const ang = (i * Math.PI * 2) / 5;
    steelParts.push({
      geo: new T.BoxGeometry(0.04, 0.032, 0.29),
      x: Math.sin(ang) * 0.145,
      y: 0.062,
      z: Math.cos(ang) * 0.145,
      ry: ang,
    });
    steelParts.push({
      geo: new T.CylinderGeometry(0.028, 0.028, 0.028, 10),
      x: Math.sin(ang) * 0.265,
      y: 0.028,
      z: Math.cos(ang) * 0.265,
      rz: Math.PI / 2,
    });
  }
  for (const sx of [-0.25, 0.25]) {
    steelParts.push({ geo: new T.BoxGeometry(0.035, 0.18, 0.045), x: sx, y: 0.54, z: 0.01 });
    steelParts.push({ geo: new T.BoxGeometry(0.062, 0.034, 0.29), x: sx, y: 0.635, z: 0.02 });
  }

  const chromeParts: GeoPartSpec[] = [
    { geo: new T.CylinderGeometry(0.024, 0.024, 0.26, 12), y: 0.28 },
    { geo: new T.BoxGeometry(0.03, 0.015, 0.16), x: 0.14, y: 0.39, rz: 0.22 },
  ];

  const fabParts: GeoPartSpec[] = [
    { geo: new T.BoxGeometry(0.46, 0.072, 0.44), y: 0.465 },
    { geo: new T.CylinderGeometry(0.04, 0.04, 0.45, 10), y: 0.465, z: -0.21, rz: Math.PI / 2 },
    { geo: new T.BoxGeometry(0.44, 0.5, 0.055), y: 0.76, z: 0.2, rx: -0.09 },
    { geo: new T.BoxGeometry(0.055, 0.48, 0.07), x: -0.21, y: 0.76, z: 0.18, rx: -0.09 },
    { geo: new T.BoxGeometry(0.055, 0.48, 0.07), x: 0.21, y: 0.76, z: 0.18, rx: -0.09 },
    { geo: new T.BoxGeometry(0.28, 0.135, 0.06), y: 1.08, z: 0.225, rx: 0.08 },
  ];

  const steelMesh = new T.Mesh(track(mergePartsToGeometry(steelParts)), steelMat);
  steelMesh.castShadow = true;
  steelMesh.receiveShadow = true;
  const chromeMesh = new T.Mesh(track(mergePartsToGeometry(chromeParts)), chromeMat);
  const fabMesh = new T.Mesh(track(mergePartsToGeometry(fabParts)), fabMat);
  fabMesh.castShadow = true;
  fabMesh.receiveShadow = true;
  g.add(steelMesh, chromeMesh, fabMesh);
  scene.add(g);
  addContactShadow(ctx, x, y, z, 0.68, 0.68, 0.32);

  if (solid) {
    colliders.push({
      minX: x - 0.32,
      maxX: x + 0.32,
      minZ: z - 0.32,
      maxZ: z + 0.32,
      minY: y,
      maxY: y + 1.15,
      active: true,
    });
  }
  return g;
}

export function buildWoodChair(
  ctx: SceneContext,
  x: number,
  y: number,
  z: number,
  ry = 0,
  woodColor = '#8f653e',
  cushionHex?: number,
): THREE.Group {
  const { T, scene, tex, track, createMaterial } = ctx;
  const g = new T.Group();
  g.position.set(x, y, z);
  g.rotation.y = ry;
  const wMat = createMaterial({
    map: tex.wood(woodColor, '#5e4024'),
    normalMap: tex.woodNormal(),
    roughness: 0.68,
  });
  const cMat = cushionHex !== undefined ? createMaterial({ color: cushionHex, roughness: 0.88 }) : wMat;

  const woodParts: GeoPartSpec[] = [
    { geo: new T.BoxGeometry(0.42, 0.04, 0.42), y: 0.44 },
    { geo: new T.BoxGeometry(0.038, 0.045, 0.36), x: -0.18, y: 0.16 },
    { geo: new T.BoxGeometry(0.038, 0.045, 0.36), x: 0.18, y: 0.16 },
    { geo: new T.BoxGeometry(0.36, 0.032, 0.032), y: 0.18, z: -0.18 },
    { geo: new T.BoxGeometry(0.036, 0.5, 0.036), x: -0.18, y: 0.69, z: -0.195, rx: -0.06 },
    { geo: new T.BoxGeometry(0.036, 0.5, 0.036), x: 0.18, y: 0.69, z: -0.195, rx: -0.06 },
  ];
  for (const [lx, lz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) {
    woodParts.push({ geo: new T.CylinderGeometry(0.021, 0.015, 0.44, 10), x: lx, y: 0.22, z: lz });
  }
  const wMesh = new T.Mesh(track(mergePartsToGeometry(woodParts)), wMat);
  wMesh.castShadow = true;
  wMesh.receiveShadow = true;
  g.add(wMesh);

  const cushParts: GeoPartSpec[] = [
    { geo: new T.BoxGeometry(0.4, 0.08, 0.03), y: 0.88, z: -0.205, rx: -0.06 },
    { geo: new T.BoxGeometry(0.38, 0.06, 0.025), y: 0.72, z: -0.195, rx: -0.06 },
  ];
  if (cushionHex !== undefined) {
    cushParts.push({ geo: new T.BoxGeometry(0.38, 0.048, 0.38), y: 0.482 });
  }
  const cMesh = new T.Mesh(track(mergePartsToGeometry(cushParts)), cMat);
  cMesh.castShadow = true;
  cMesh.receiveShadow = true;
  g.add(cMesh);

  scene.add(g);
  addContactShadow(ctx, x, y, z, 0.58, 0.58, 0.3);
  return g;
}

export function buildParkBench(
  ctx: SceneContext,
  x: number,
  y: number,
  z: number,
  ry = 0,
  solid = true,
): THREE.Group {
  const { T, scene, tex, track, createMaterial, colliders } = ctx;
  const cache = getPropCache(ctx);
  if (!cache.benchIronGeo || !cache.benchWoodGeo || !cache.benchIronMat || !cache.benchWoodMat) {
    cache.benchWoodMat = createMaterial({
      map: tex.wood('#9b6f44', '#6b4929'),
      normalMap: tex.woodNormal(),
      roughness: 0.72,
    });
    cache.benchIronMat = createMaterial({ color: 0x22272c, metalness: 0.72, roughness: 0.36 });

    const ironParts: GeoPartSpec[] = [];
    for (const lx of [-0.68, 0, 0.68]) {
      ironParts.push({ geo: new T.BoxGeometry(0.065, 0.44, 0.46), x: lx, y: 0.22 });
      ironParts.push({ geo: new T.BoxGeometry(0.065, 0.48, 0.065), x: lx, y: 0.65, z: -0.2, rx: -0.18 });
      if (lx !== 0) {
        ironParts.push({ geo: new T.BoxGeometry(0.065, 0.042, 0.46), x: lx, y: 0.58, z: 0.02 });
        ironParts.push({ geo: new T.CylinderGeometry(0.032, 0.032, 0.065, 10), x: lx, y: 0.58, z: 0.25, rz: Math.PI / 2 });
      }
    }
    ironParts.push({ geo: new T.BoxGeometry(1.4, 0.035, 0.035), y: 0.16, z: 0.08 });
    const woodParts: GeoPartSpec[] = [];
    for (const sz of [-0.15, -0.04, 0.07, 0.18]) {
      woodParts.push({ geo: new T.BoxGeometry(1.66, 0.038, 0.092), y: 0.442, z: sz });
    }
    for (const by of [0.58, 0.7, 0.82]) {
      woodParts.push({ geo: new T.BoxGeometry(1.66, 0.09, 0.038), y: by, z: -0.215, rx: -0.18 });
    }
    cache.benchIronGeo = track(mergePartsToGeometry(ironParts));
    cache.benchWoodGeo = track(mergePartsToGeometry(woodParts));
  }

  const g = new T.Group();
  g.position.set(x, y, z);
  g.rotation.y = ry;
  const iMesh = new T.Mesh(cache.benchIronGeo, cache.benchIronMat);
  iMesh.castShadow = true;
  iMesh.receiveShadow = true;
  const wMesh = new T.Mesh(cache.benchWoodGeo, cache.benchWoodMat);
  wMesh.castShadow = true;
  wMesh.receiveShadow = true;
  g.add(iMesh, wMesh);
  scene.add(g);
  addContactShadow(ctx, x, y, z, 1.85, 0.78, 0.36);

  if (solid) {
    const rot = Math.abs(Math.sin(ry)) > 0.7;
    const hw = rot ? 0.34 : 0.85;
    const hd = rot ? 0.85 : 0.34;
    colliders.push({
      minX: x - hw,
      maxX: x + hw,
      minZ: z - hd,
      maxZ: z + hd,
      minY: y,
      maxY: y + 0.9,
      active: true,
    });
  }
  return g;
}

export function buildPottedPlant(
  ctx: SceneContext,
  x: number,
  y: number,
  z: number,
  scale = 1,
  potHex = 0x9b5a3c,
): THREE.Group {
  const { T, scene, track, createMaterial } = ctx;
  const g = new T.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(scale);
  const potMat = createMaterial({ color: potHex, roughness: 0.62, metalness: 0.06 });
  const soilMat = createMaterial({ color: 0x3b2c20, roughness: 1 });
  const stemMat = createMaterial({ color: 0x4f6138, roughness: 0.86 });
  const leafMat = createMaterial({ color: 0x4b7e42, roughness: 0.76 });

  const profile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.24, 0.0),
    new THREE.Vector2(0.25, 0.04),
    new THREE.Vector2(0.18, 0.045),
    new THREE.Vector2(0.22, 0.24),
    new THREE.Vector2(0.25, 0.33),
    new THREE.Vector2(0.265, 0.355),
    new THREE.Vector2(0.22, 0.355),
  ];
  const potMesh = new T.Mesh(track(new T.LatheGeometry(profile, 20)), potMat);
  potMesh.castShadow = true;
  potMesh.receiveShadow = true;

  const soil = new T.Mesh(track(new T.CylinderGeometry(0.22, 0.22, 0.03, 14)), soilMat);
  soil.position.y = 0.325;

  const stemParts: GeoPartSpec[] = [];
  const leafParts: GeoPartSpec[] = [
    { geo: new T.IcosahedronGeometry(0.18, 1), y: 0.68, sx: 1.1, sy: 1.35, sz: 1.1 },
  ];
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI * 2) / 6;
    stemParts.push({
      geo: new T.CylinderGeometry(0.012, 0.018, 0.32, 6),
      x: Math.cos(a) * 0.08,
      y: 0.44,
      z: Math.sin(a) * 0.08,
      rx: Math.sin(a) * 0.42,
      rz: -Math.cos(a) * 0.42,
    });
    leafParts.push({
      geo: new T.IcosahedronGeometry(0.17, 1),
      x: Math.cos(a) * 0.16,
      y: 0.52 + (i % 2) * 0.11,
      z: Math.sin(a) * 0.16,
      sx: 0.96,
      sy: 1.28,
      sz: 0.96,
    });
  }
  const stemMesh = new T.Mesh(track(mergePartsToGeometry(stemParts)), stemMat);
  const leafMesh = new T.Mesh(track(mergePartsToGeometry(leafParts)), leafMat);
  leafMesh.castShadow = true;

  g.add(potMesh, soil, stemMesh, leafMesh);
  scene.add(g);
  return g;
}

export interface CamphorGroveSpec {
  x: number;
  y: number;
  z: number;
  scale?: number;
  solid?: boolean;
  ry?: number;
}

export interface CamphorGroveResult {
  trunkInst: THREE.InstancedMesh | null;
  boughInst: THREE.InstancedMesh | null;
  crownInst: THREE.InstancedMesh | null;
  swayCrowns: (t: number, windBoost?: number) => void;
}

export function buildCamphorGrove(
  ctx: SceneContext,
  specs: readonly CamphorGroveSpec[],
  cast = true,
): CamphorGroveResult {
  if (specs.length === 0) {
    return {
      trunkInst: null,
      boughInst: null,
      crownInst: null,
      swayCrowns: () => {},
    };
  }
  const { T, scene, tex, track, createMaterial, colliders } = ctx;
  const barkMat = createMaterial({
    map: tex.wood('#5e4835', '#3d2e20', 'bark'),
    normalMap: tex.woodNormal('bark_n', 2.4),
    roughness: 0.92,
  });
  const leafMat = createMaterial({ color: 0xffffff, roughness: 0.84 });

  const trunkParts: GeoPartSpec[] = [
    { geo: new T.CylinderGeometry(0.18, 0.36, 2.8, 10), y: 1.4 },
    { geo: new T.CylinderGeometry(0.28, 0.48, 0.45, 10), y: 0.22 },
    { geo: new T.CylinderGeometry(0.08, 0.15, 1.4, 8), x: -0.4, y: 2.9, z: 0.25, rx: 0.4, rz: 0.5 },
    { geo: new T.CylinderGeometry(0.08, 0.15, 1.4, 8), x: 0.45, y: 3.0, z: -0.2, rx: -0.35, rz: -0.5 },
    { geo: new T.CylinderGeometry(0.08, 0.15, 1.4, 8), x: 0.1, y: 3.1, z: 0.42, rx: 0.5, rz: -0.15 },
    { geo: new T.CylinderGeometry(0.07, 0.13, 1.25, 8), x: -0.15, y: 3.05, z: -0.42, rx: -0.46, rz: 0.22 },
    { geo: new T.CylinderGeometry(0.04, 0.08, 0.95, 6), x: -0.78, y: 3.48, z: 0.42, rx: 0.35, rz: 0.65 },
    { geo: new T.CylinderGeometry(0.04, 0.08, 0.95, 6), x: 0.82, y: 3.55, z: -0.36, rx: -0.3, rz: -0.68 },
  ];
  for (let r = 0; r < 4; r++) {
    const a = (r * Math.PI) / 2 + 0.3;
    trunkParts.push({
      geo: new T.BoxGeometry(0.14, 0.35, 0.42),
      x: Math.sin(a) * 0.34,
      y: 0.16,
      z: Math.cos(a) * 0.34,
      ry: a,
      rx: -0.32,
    });
  }
  const trunkGeo = track(mergePartsToGeometry(trunkParts));
  const crownGeo = track(new T.IcosahedronGeometry(1.42, 2));

  const trunkInst = new T.InstancedMesh(trunkGeo, barkMat, specs.length);
  const crownInst = new T.InstancedMesh(crownGeo, leafMat, specs.length * 6);
  const shadowCache = getPropCache(ctx);
  const shadowInst = new T.InstancedMesh(
    shadowCache.shadowGeo,
    getShadowMat(ctx, 0.34),
    specs.length,
  );
  trunkInst.castShadow = cast;
  trunkInst.receiveShadow = true;
  crownInst.castShadow = cast;
  crownInst.receiveShadow = true;

  const crownDefs: [number, number, number, number, number][] = [
    [0, 4.45, 0, 1.18, 0x45753d],
    [-1.08, 3.68, 0.55, 0.88, 0x568846],
    [1.1, 3.72, -0.45, 0.9, 0x487a3f],
    [0.2, 3.88, 1.04, 0.84, 0x5c8f4b],
    [-0.25, 3.78, -0.98, 0.82, 0x3f6d38],
    [0.52, 4.78, 0.28, 0.72, 0x629651],
  ];

  const rootObj = new T.Object3D();
  const partObj = new T.Object3D();
  const matWorld = new T.Matrix4();
  const tintColor = new T.Color();
  const crownMeta: {
    baseX: number;
    baseY: number;
    baseZ: number;
    sc: number;
    treeRy: number;
    lx: number;
    ly: number;
    lz: number;
    fs: number;
    phase: number;
  }[] = [];

  let cIdx = 0;

  for (let i = 0; i < specs.length; i++) {
    const sp = specs[i];
    const sc = sp.scale ?? 1;
    const ry = sp.ry ?? ((i * 2.17) % (Math.PI * 2));
    rootObj.position.set(sp.x, sp.y, sp.z);
    rootObj.rotation.set(0, ry, 0);
    rootObj.scale.setScalar(sc);
    rootObj.updateMatrix();
    trunkInst.setMatrixAt(i, rootObj.matrix);

    partObj.position.set(sp.x, sp.y + 0.01, sp.z);
    partObj.rotation.set(0, 0, 0);
    partObj.scale.set(4.2 * sc, 1, 4.2 * sc);
    partObj.updateMatrix();
    shadowInst.setMatrixAt(i, partObj.matrix);

    for (let l = 0; l < crownDefs.length; l++) {
      const [fx, fy, fz, fs, hex] = crownDefs[l];
      partObj.position.set(fx, fy, fz);
      partObj.rotation.set(0, l * 0.7, 0);
      partObj.scale.set(fs * 1.12, fs * 0.82, fs * 1.12);
      partObj.updateMatrix();
      matWorld.multiplyMatrices(rootObj.matrix, partObj.matrix);
      crownInst.setMatrixAt(cIdx, matWorld);
      tintColor.setHex(hex);
      crownInst.setColorAt(cIdx, tintColor);
      crownMeta.push({
        baseX: sp.x,
        baseY: sp.y,
        baseZ: sp.z,
        sc,
        treeRy: ry,
        lx: fx,
        ly: fy,
        lz: fz,
        fs,
        phase: i * 1.1 + l * 0.25,
      });
      cIdx++;
    }

    if (sp.solid) {
      colliders.push({
        minX: sp.x - 0.38 * sc,
        maxX: sp.x + 0.38 * sc,
        minZ: sp.z - 0.38 * sc,
        maxZ: sp.z + 0.38 * sc,
        minY: sp.y,
        maxY: sp.y + 3.0 * sc,
        active: true,
      });
    }
  }

  trunkInst.instanceMatrix.needsUpdate = true;
  crownInst.instanceMatrix.needsUpdate = true;
  shadowInst.instanceMatrix.needsUpdate = true;
  if (crownInst.instanceColor) {
    crownInst.instanceColor.needsUpdate = true;
  }
  trunkInst.computeBoundingSphere();
  crownInst.computeBoundingSphere();
  shadowInst.computeBoundingSphere();
  scene.add(trunkInst, crownInst, shadowInst);

  const swayCrowns = (t: number, windBoost = 0) => {
    const amp = 0.018 + windBoost * 0.045;
    for (let k = 0; k < crownMeta.length; k++) {
      const m = crownMeta[k];
      rootObj.position.set(m.baseX, m.baseY, m.baseZ);
      rootObj.rotation.set(0, m.treeRy, Math.sin(t * 1.2 + m.phase) * amp);
      rootObj.scale.setScalar(m.sc);
      rootObj.updateMatrix();
      partObj.position.set(m.lx, m.ly, m.lz);
      partObj.rotation.set(0, 0, 0);
      partObj.scale.set(m.fs * 1.12, m.fs * 0.82, m.fs * 1.12);
      partObj.updateMatrix();
      matWorld.multiplyMatrices(rootObj.matrix, partObj.matrix);
      crownInst.setMatrixAt(k, matWorld);
    }
    crownInst.instanceMatrix.needsUpdate = true;
  };

  return { trunkInst, boughInst: null, crownInst, swayCrowns };
}

export function buildCamphorTree(
  ctx: SceneContext,
  x: number,
  y: number,
  z: number,
  scale = 1,
  solid = false,
): THREE.Group {
  const { T, scene, tex, track, createMaterial, colliders } = ctx;
  const g = new T.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(scale);

  const barkMat = createMaterial({
    map: tex.wood('#5e4835', '#3d2e20', 'bark'),
    normalMap: tex.woodNormal('bark_n', 2.4),
    roughness: 0.92,
  });
  const leafMatA = createMaterial({ color: 0x45753d, roughness: 0.85 });
  const leafMatB = createMaterial({ color: 0x568846, roughness: 0.83 });

  const trunkParts: GeoPartSpec[] = [
    { geo: new T.CylinderGeometry(0.19, 0.36, 2.8, 10), y: 1.4 },
    { geo: new T.CylinderGeometry(0.28, 0.48, 0.45, 10), y: 0.22 },
    { geo: new T.CylinderGeometry(0.08, 0.15, 1.4, 8), x: -0.4, y: 2.9, z: 0.25, rx: 0.4, rz: 0.5 },
    { geo: new T.CylinderGeometry(0.08, 0.15, 1.4, 8), x: 0.45, y: 3.0, z: -0.2, rx: -0.35, rz: -0.5 },
    { geo: new T.CylinderGeometry(0.08, 0.15, 1.4, 8), x: 0.1, y: 3.1, z: 0.42, rx: 0.5, rz: -0.15 },
    { geo: new T.CylinderGeometry(0.07, 0.13, 1.25, 8), x: -0.15, y: 3.05, z: -0.42, rx: -0.46, rz: 0.22 },
  ];
  const trunkMesh = new T.Mesh(track(mergePartsToGeometry(trunkParts)), barkMat);
  trunkMesh.castShadow = true;
  trunkMesh.receiveShadow = true;
  g.add(trunkMesh);

  const foliageGeo = track(new T.IcosahedronGeometry(1.42, 2));
  for (const [fx, fy, fz, fs, m] of [
    [0, 4.45, 0, 1.18, leafMatA],
    [-1.08, 3.68, 0.55, 0.88, leafMatB],
    [1.1, 3.72, -0.45, 0.9, leafMatA],
    [0.2, 3.88, 1.04, 0.84, leafMatB],
    [-0.25, 3.78, -0.98, 0.82, leafMatA],
    [0.52, 4.78, 0.28, 0.72, leafMatB],
  ] as [number, number, number, number, THREE.MeshStandardMaterial][]) {
    const crown = new T.Mesh(foliageGeo, m);
    crown.position.set(fx, fy, fz);
    crown.scale.set(fs * 1.12, fs * 0.82, fs * 1.12);
    crown.castShadow = true;
    crown.receiveShadow = true;
    g.add(crown);
  }

  scene.add(g);
  addContactShadow(ctx, x, y, z, 4.2 * scale, 4.2 * scale, 0.34);
  if (solid) {
    colliders.push({
      minX: x - 0.38 * scale,
      maxX: x + 0.38 * scale,
      minZ: z - 0.38 * scale,
      maxZ: z + 0.38 * scale,
      minY: y,
      maxY: y + 3.0 * scale,
      active: true,
    });
  }
  return g;
}

export function buildAcCondenser(
  ctx: SceneContext,
  x: number,
  y: number,
  z: number,
  ry = 0,
): THREE.Group {
  const { T, scene, tex, track, createMaterial } = ctx;
  const g = new T.Group();
  g.position.set(x, y, z);
  g.rotation.y = ry;
  const bodyMat = createMaterial({
    color: 0xd6dad8,
    normalMap: tex.corrugatedNormal('ac_n', 1.4),
    roughness: 0.48,
    metalness: 0.32,
  });
  const darkMat = createMaterial({ color: 0x242a30, roughness: 0.62, metalness: 0.22 });
  const fanMat = createMaterial({ color: 0x5c6670, metalness: 0.58, roughness: 0.3 });
  const copperMat = createMaterial({ color: 0xb66e46, metalness: 0.84, roughness: 0.26 });

  const bodyMesh = new T.Mesh(
    track(
      mergePartsToGeometry([
        { geo: new T.BoxGeometry(0.94, 0.68, 0.34), y: 0.36 },
        { geo: new T.BoxGeometry(0.97, 0.045, 0.37), y: 0.71 },
        { geo: new T.BoxGeometry(0.06, 0.64, 0.36), x: -0.45, y: 0.36 },
      ]),
    ),
    bodyMat,
  );
  bodyMesh.castShadow = true;

  const darkParts: GeoPartSpec[] = [
    { geo: new T.TorusGeometry(0.245, 0.022, 8, 22), x: -0.14, y: 0.37, z: 0.175 },
    { geo: new T.TorusGeometry(0.16, 0.012, 8, 18), x: -0.14, y: 0.37, z: 0.178 },
    { geo: new T.TorusGeometry(0.08, 0.01, 8, 14), x: -0.14, y: 0.37, z: 0.178 },
    { geo: new T.BoxGeometry(0.5, 0.014, 0.014), x: -0.14, y: 0.37, z: 0.18 },
    { geo: new T.BoxGeometry(0.014, 0.5, 0.014), x: -0.14, y: 0.37, z: 0.18 },
    { geo: new T.CylinderGeometry(0.22, 0.22, 0.04, 16), x: -0.14, y: 0.37, z: 0.155, rx: Math.PI / 2 },
    { geo: new T.BoxGeometry(0.24, 0.44, 0.03), x: 0.28, y: 0.37, z: 0.16 },
    { geo: new T.BoxGeometry(0.08, 0.04, 0.4), x: -0.36, y: 0.02 },
    { geo: new T.BoxGeometry(0.08, 0.04, 0.4), x: 0.36, y: 0.02 },
  ];
  const darkMesh = new T.Mesh(track(mergePartsToGeometry(darkParts)), darkMat);

  const rotorParts: GeoPartSpec[] = [
    { geo: new T.CylinderGeometry(0.045, 0.045, 0.04, 10), x: -0.14, y: 0.37, z: 0.168, rx: Math.PI / 2 },
  ];
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3;
    rotorParts.push({
      geo: new T.BoxGeometry(0.08, 0.19, 0.012),
      x: -0.14 + Math.cos(a) * 0.1,
      y: 0.37 + Math.sin(a) * 0.1,
      z: 0.168,
      rz: a + 1.2,
    });
  }
  const rotorMesh = new T.Mesh(track(mergePartsToGeometry(rotorParts)), fanMat);
  const copperPipe = new T.Mesh(
    track(
      mergePartsToGeometry([
        { geo: new T.CylinderGeometry(0.018, 0.018, 0.34, 8), x: 0.5, y: 0.24, z: -0.06 },
        { geo: new T.CylinderGeometry(0.014, 0.014, 0.3, 8), x: 0.5, y: 0.26, z: 0.02 },
        { geo: new T.CylinderGeometry(0.026, 0.026, 0.06, 8), x: 0.5, y: 0.18, z: -0.06, rz: Math.PI / 2 },
      ]),
    ),
    copperMat,
  );

  g.add(bodyMesh, darkMesh, rotorMesh, copperPipe);
  scene.add(g);
  addContactShadow(ctx, x, y, z, 1.15, 0.58, 0.3);
  return g;
}

export function buildVendingMachine(
  ctx: SceneContext,
  x: number,
  y: number,
  z: number,
  ry = 0,
  accentHex = 0x2b6cb0,
  solid = true,
): THREE.Group {
  const { T, scene, track, createMaterial, colliders } = ctx;
  const g = new T.Group();
  g.position.set(x, y, z);
  g.rotation.y = ry;
  const bodyMat = createMaterial({ color: accentHex, roughness: 0.32, metalness: 0.36 });
  const trimMat = createMaterial({ color: 0x21262c, metalness: 0.62, roughness: 0.34 });
  const glowMat = createMaterial({
    color: 0xeaf6ff,
    emissive: 0xc2e6ff,
    emissiveIntensity: 0.78,
    roughness: 0.2,
  });
  const glassMat = track(
    new T.MeshPhysicalMaterial({
      color: 0xd8f0ff,
      transparent: true,
      opacity: 0.26,
      roughness: 0.06,
      clearcoat: 1.0,
      ior: 1.5,
    }),
  );

  const bodyMesh = new T.Mesh(
    track(
      mergePartsToGeometry([
        { geo: new T.BoxGeometry(1.06, 1.92, 0.78), y: 0.96 },
        { geo: new T.BoxGeometry(1.08, 0.06, 0.8), y: 1.94 },
        { geo: new T.BoxGeometry(0.24, 0.26, 0.04), x: 0.35, y: 1.12, z: 0.38 },
      ]),
    ),
    bodyMat,
  );
  bodyMesh.castShadow = true;

  const trimMesh = new T.Mesh(
    track(
      mergePartsToGeometry([
        { geo: new T.BoxGeometry(0.2, 0.5, 0.05), x: 0.35, y: 1.24, z: 0.38 },
        { geo: new T.BoxGeometry(0.7, 0.25, 0.06), x: -0.1, y: 0.36, z: 0.39 },
        { geo: new T.BoxGeometry(0.74, 0.03, 0.06), x: -0.1, y: 1.78, z: 0.39 },
        { geo: new T.BoxGeometry(0.74, 0.03, 0.06), x: -0.1, y: 0.71, z: 0.39 },
        { geo: new T.BoxGeometry(0.03, 1.08, 0.06), x: -0.45, y: 1.24, z: 0.39 },
        { geo: new T.BoxGeometry(0.03, 1.08, 0.06), x: 0.25, y: 1.24, z: 0.39 },
        { geo: new T.BoxGeometry(0.92, 0.04, 0.72), y: 0.02 },
      ]),
    ),
    trimMat,
  );
  const glowMesh = new T.Mesh(track(new T.BoxGeometry(0.68, 1.05, 0.04)), glowMat);
  glowMesh.position.set(-0.1, 1.24, 0.38);
  const keypadGlow = new T.Mesh(track(new T.BoxGeometry(0.11, 0.14, 0.02)), glowMat);
  keypadGlow.position.set(0.35, 1.38, 0.405);
  const frontGlass = new T.Mesh(track(new T.BoxGeometry(0.68, 1.04, 0.015)), glassMat);
  frontGlass.position.set(-0.1, 1.24, 0.412);
  g.add(bodyMesh, trimMesh, glowMesh, keypadGlow, frontGlass);

  const canMats = [0xd9483b, 0x3b8c5e, 0xe8b538, 0x3a72b8].map((col) =>
    createMaterial({ color: col, roughness: 0.26, metalness: 0.3 }),
  );
  for (let colorIdx = 0; colorIdx < 4; colorIdx++) {
    const canParts: GeoPartSpec[] = [];
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 5; col++) {
        if ((row + col) % 4 === colorIdx) {
          canParts.push({
            geo: new T.CylinderGeometry(0.03, 0.03, 0.1, 8),
            x: -0.34 + col * 0.12,
            y: 0.85 + row * 0.24,
            z: 0.395,
          });
        }
      }
    }
    if (canParts.length > 0) {
      g.add(new T.Mesh(track(mergePartsToGeometry(canParts)), canMats[colorIdx]));
    }
  }

  scene.add(g);
  addContactShadow(ctx, x, y, z, 1.25, 0.95, 0.36);
  if (solid) {
    colliders.push({
      minX: x - 0.56,
      maxX: x + 0.56,
      minZ: z - 0.44,
      maxZ: z + 0.44,
      minY: y,
      maxY: y + 1.95,
      active: true,
    });
  }
  return g;
}

export function buildSedanCar(
  ctx: SceneContext,
  x: number,
  y: number,
  z: number,
  ry = 0,
  colorHex = 0x3b4d5c,
  solid = true,
): { group: THREE.Group; headLightMat: THREE.MeshStandardMaterial } {
  const { T, scene, track, createMaterial, colliders } = ctx;
  const cache = getPropCache(ctx);
  if (!cache.sedan) {
    const darkMat = createMaterial({ color: 0x181b1f, roughness: 0.82, metalness: 0.18 });
    const alloyMat = createMaterial({ color: 0xc8d0d8, metalness: 0.86, roughness: 0.2 });
    const caliperMat = createMaterial({ color: 0xc82b24, metalness: 0.38, roughness: 0.35 });
    const glassMat = track(
      new T.MeshPhysicalMaterial({
        color: 0x162632,
        transparent: true,
        opacity: 0.58,
        metalness: 0.18,
        roughness: 0.06,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        ior: 1.52,
      }),
    );
    const tailMat = createMaterial({ color: 0xb8241e, emissive: 0x7a120d, emissiveIntensity: 0.42 });

    const shape = new THREE.Shape();
    shape.moveTo(-2.18, 0.26);
    shape.lineTo(2.12, 0.26);
    shape.lineTo(2.16, 0.62);
    shape.lineTo(1.98, 0.85);
    shape.lineTo(1.06, 0.93);
    shape.lineTo(0.46, 1.4);
    shape.lineTo(-0.88, 1.4);
    shape.lineTo(-1.58, 0.93);
    shape.lineTo(-2.14, 0.83);
    shape.closePath();

    const bodyGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 1.72,
      bevelEnabled: true,
      bevelThickness: 0.065,
      bevelSize: 0.05,
      bevelSegments: 2,
    });
    const paintParts: GeoPartSpec[] = [
      { geo: bodyGeo, x: -0.86, ry: Math.PI / 2 },
      { geo: new T.BoxGeometry(0.16, 0.09, 0.1), x: -0.94, y: 0.96, z: 0.52 },
      { geo: new T.BoxGeometry(0.16, 0.09, 0.1), x: 0.94, y: 0.96, z: 0.52 },
      { geo: new T.BoxGeometry(1.52, 0.05, 0.22), x: 0, y: 0.95, z: -1.96 },
      { geo: new T.ConeGeometry(0.04, 0.16, 6), x: 0, y: 1.48, z: -0.58, rx: -0.35 },
      { geo: new T.BoxGeometry(0.05, 0.04, 1.2), x: -0.62, y: 1.46, z: -0.22 },
      { geo: new T.BoxGeometry(0.05, 0.04, 1.2), x: 0.62, y: 1.46, z: -0.22 },
    ];

    const trimParts: GeoPartSpec[] = [
      { geo: new T.BoxGeometry(1.16, 0.24, 0.06), y: 0.58, z: 2.17 },
      { geo: new T.BoxGeometry(1.82, 0.16, 0.15), y: 0.33, z: 2.14 },
      { geo: new T.BoxGeometry(1.82, 0.16, 0.15), y: 0.33, z: -2.14 },
      { geo: new T.BoxGeometry(1.66, 0.08, 4.02), y: 0.24, z: 0 },
      { geo: new T.BoxGeometry(0.5, 0.11, 0.03), y: 0.42, z: 2.19 },
      { geo: new T.BoxGeometry(0.5, 0.11, 0.03), y: 0.52, z: -2.17 },
      { geo: new T.BoxGeometry(1.68, 0.4, 0.09), y: 1.13, z: -0.16 },
    ];
    const rimParts: GeoPartSpec[] = [
      { geo: new T.BoxGeometry(1.12, 0.03, 0.07), y: 0.58, z: 2.18 },
      { geo: new T.BoxGeometry(1.12, 0.03, 0.07), y: 0.52, z: 2.18 },
      { geo: new T.CylinderGeometry(0.035, 0.035, 0.14, 10), x: -0.52, y: 0.26, z: -2.18, rx: Math.PI / 2 },
      { geo: new T.CylinderGeometry(0.035, 0.035, 0.14, 10), x: 0.52, y: 0.26, z: -2.18, rx: Math.PI / 2 },
      { geo: new T.BoxGeometry(0.02, 0.03, 0.14), x: -0.92, y: 0.8, z: 0.22 },
      { geo: new T.BoxGeometry(0.02, 0.03, 0.14), x: 0.92, y: 0.8, z: 0.22 },
    ];
    const caliperParts: GeoPartSpec[] = [];
    for (const [wx, wz] of [[-0.84, 1.34], [0.84, 1.34], [-0.84, -1.34], [0.84, -1.34]]) {
      trimParts.push({ geo: new T.CylinderGeometry(0.32, 0.32, 0.22, 20), x: wx, y: 0.32, z: wz, rz: Math.PI / 2 });
      trimParts.push({
        geo: new T.TorusGeometry(0.38, 0.045, 8, 12, Math.PI),
        x: wx > 0 ? wx + 0.06 : wx - 0.06,
        y: 0.36,
        z: wz,
        ry: Math.PI / 2,
      });
      rimParts.push({ geo: new T.TorusGeometry(0.2, 0.025, 6, 16), x: wx > 0 ? wx + 0.095 : wx - 0.095, y: 0.32, z: wz, ry: Math.PI / 2 });
      rimParts.push({ geo: new T.CylinderGeometry(0.07, 0.07, 0.23, 12), x: wx, y: 0.32, z: wz, rz: Math.PI / 2 });
      for (let sp = 0; sp < 5; sp++) {
        const ang = (sp * Math.PI * 2) / 5;
        rimParts.push({
          geo: new T.BoxGeometry(0.22, 0.032, 0.032),
          x: wx,
          y: 0.32 + Math.sin(ang) * 0.1,
          z: wz + Math.cos(ang) * 0.1,
          rx: ang,
        });
      }
      caliperParts.push({ geo: new T.BoxGeometry(0.16, 0.11, 0.07), x: wx > 0 ? wx + 0.03 : wx - 0.03, y: 0.34, z: wz - 0.11 });
    }

    cache.sedan = {
      darkMat,
      alloyMat,
      caliperMat,
      glassMat,
      tailMat,
      paintGeo: track(mergePartsToGeometry(paintParts)),
      glassGeo: track(
        mergePartsToGeometry([
          { geo: new T.BoxGeometry(1.48, 0.56, 0.04), y: 1.12, z: 0.74, rx: 0.78 },
          { geo: new T.BoxGeometry(1.46, 0.54, 0.04), y: 1.13, z: -1.18, rx: -0.82 },
          { geo: new T.BoxGeometry(1.66, 0.38, 1.35), y: 1.12, z: -0.22 },
        ]),
      ),
      trimGeo: track(mergePartsToGeometry(trimParts)),
      rimGeo: track(mergePartsToGeometry(rimParts)),
      caliperGeo: track(mergePartsToGeometry(caliperParts)),
      hlGeo: track(
        mergePartsToGeometry([
          { geo: new T.BoxGeometry(0.3, 0.12, 0.05), x: -0.68, y: 0.68, z: 2.16 },
          { geo: new T.BoxGeometry(0.3, 0.12, 0.05), x: 0.68, y: 0.68, z: 2.16 },
        ]),
      ),
      tlGeo: track(
        mergePartsToGeometry([
          { geo: new T.BoxGeometry(0.34, 0.11, 0.05), x: -0.66, y: 0.72, z: -2.15 },
          { geo: new T.BoxGeometry(0.34, 0.11, 0.05), x: 0.66, y: 0.72, z: -2.15 },
          { geo: new T.BoxGeometry(0.96, 0.04, 0.04), x: 0, y: 0.74, z: -2.15 },
        ]),
      ),
    };
  }

  const sd = cache.sedan;
  const g = new T.Group();
  g.position.set(x, y, z);
  g.rotation.y = ry;

  const paintMat = track(
    new T.MeshPhysicalMaterial({
      color: colorHex,
      metalness: 0.54,
      roughness: 0.18,
      clearcoat: 0.94,
      clearcoatRoughness: 0.07,
    }),
  );
  const headLightMat = createMaterial({ color: 0xfff4d4, emissive: 0xffe4a0, emissiveIntensity: 0.08 });

  const body = new T.Mesh(sd.paintGeo, paintMat);
  body.castShadow = true;
  body.receiveShadow = true;
  const glassMesh = new T.Mesh(sd.glassGeo, sd.glassMat);
  const trimMesh = new T.Mesh(sd.trimGeo, sd.darkMat);
  trimMesh.castShadow = true;
  const rimMesh = new T.Mesh(sd.rimGeo, sd.alloyMat);
  const caliperMesh = new T.Mesh(sd.caliperGeo, sd.caliperMat);
  const hlMesh = new T.Mesh(sd.hlGeo, headLightMat);
  const tlMesh = new T.Mesh(sd.tlGeo, sd.tailMat);

  g.add(body, glassMesh, trimMesh, rimMesh, caliperMesh, hlMesh, tlMesh);
  scene.add(g);
  addContactShadow(ctx, x, y, z, Math.abs(Math.sin(ry)) > 0.7 ? 4.8 : 2.35, Math.abs(Math.sin(ry)) > 0.7 ? 2.35 : 4.8, 0.48);

  if (solid) {
    const swapped = Math.abs(Math.sin(ry)) > 0.7;
    const hw = swapped ? 2.15 : 0.95;
    const hd = swapped ? 0.95 : 2.15;
    colliders.push({
      minX: x - hw,
      maxX: x + hw,
      minZ: z - hd,
      maxZ: z + hd,
      minY: y,
      maxY: y + 1.45,
      active: true,
    });
  }
  return { group: g, headLightMat };
}

export function buildHospitalBed(
  ctx: SceneContext,
  x: number,
  y: number,
  z: number,
  ry = 0,
  solid = true,
): THREE.Group {
  const { T, scene, track, createMaterial, colliders } = ctx;
  const g = new T.Group();
  g.position.set(x, y, z);
  g.rotation.y = ry;
  const steelMat = createMaterial({ color: 0xc2cad0, metalness: 0.72, roughness: 0.25 });
  const darkMat = createMaterial({ color: 0x262d34, roughness: 0.6 });
  const sheetMat = createMaterial({ color: 0xf4f5f0, roughness: 0.85 });
  const blanketMat = createMaterial({ color: 0xa4c8ba, roughness: 0.9 });

  const steelParts: GeoPartSpec[] = [
    { geo: new T.BoxGeometry(1.96, 0.06, 0.98), y: 0.42 },
    { geo: new T.BoxGeometry(0.05, 0.62, 0.96), x: 0.96, y: 0.7 },
    { geo: new T.BoxGeometry(0.05, 0.46, 0.96), x: -0.96, y: 0.62 },
  ];
  for (const sz of [-0.51, 0.51]) {
    steelParts.push({ geo: new T.BoxGeometry(0.95, 0.025, 0.025), x: 0.22, y: 0.78, z: sz });
    steelParts.push({ geo: new T.BoxGeometry(0.95, 0.025, 0.025), x: 0.22, y: 0.56, z: sz });
    for (const px of [-0.22, 0.22, 0.66]) {
      steelParts.push({ geo: new T.CylinderGeometry(0.012, 0.012, 0.34, 8), x: px, y: 0.62, z: sz });
    }
  }
  for (const [lx, lz] of [[-0.9, -0.44], [0.9, -0.44], [-0.9, 0.44], [0.9, 0.44]]) {
    steelParts.push({ geo: new T.CylinderGeometry(0.026, 0.026, 0.38, 8), x: lx, y: 0.24, z: lz });
  }
  const wheelParts: GeoPartSpec[] = [];
  for (const [lx, lz] of [[-0.9, -0.44], [0.9, -0.44], [-0.9, 0.44], [0.9, 0.44]]) {
    wheelParts.push({ geo: new T.CylinderGeometry(0.05, 0.05, 0.036, 12), x: lx, y: 0.05, z: lz, rx: Math.PI / 2 });
  }

  const sheetParts: GeoPartSpec[] = [
    { geo: new T.BoxGeometry(1.88, 0.16, 0.92), y: 0.52 },
    { geo: new T.BoxGeometry(0.38, 0.11, 0.66), x: 0.72, y: 0.64 },
  ];
  const steelMesh = new T.Mesh(track(mergePartsToGeometry(steelParts)), steelMat);
  steelMesh.castShadow = true;
  const wheelMesh = new T.Mesh(track(mergePartsToGeometry(wheelParts)), darkMat);
  const sheetMesh = new T.Mesh(track(mergePartsToGeometry(sheetParts)), sheetMat);
  sheetMesh.castShadow = true;
  const blanketMesh = new T.Mesh(track(new T.BoxGeometry(1.16, 0.175, 0.94)), blanketMat);
  blanketMesh.position.set(-0.34, 0.525, 0);
  g.add(steelMesh, wheelMesh, sheetMesh, blanketMesh);
  scene.add(g);
  addContactShadow(ctx, x, y, z, Math.abs(Math.sin(ry)) > 0.7 ? 1.25 : 2.25, Math.abs(Math.sin(ry)) > 0.7 ? 2.25 : 1.25, 0.38);

  if (solid) {
    const swapped = Math.abs(Math.sin(ry)) > 0.7;
    const hw = swapped ? 0.52 : 1.0;
    const hd = swapped ? 1.0 : 0.52;
    colliders.push({
      minX: x - hw,
      maxX: x + hw,
      minZ: z - hd,
      maxZ: z + hd,
      minY: y,
      maxY: y + 0.9,
      active: true,
    });
  }
  return g;
}

export function buildStreetLamp(
  ctx: SceneContext,
  x: number,
  y: number,
  z: number,
  ry = 0,
  lit = true,
): THREE.Group {
  const { T, scene, track, createMaterial } = ctx;
  const g = new T.Group();
  g.position.set(x, y, z);
  g.rotation.y = ry;
  const poleMat = createMaterial({ color: 0x2c3239, metalness: 0.74, roughness: 0.3 });
  const bulbMat = createMaterial({
    color: 0xfff5d6,
    emissive: 0xffc66e,
    emissiveIntensity: lit ? 1.55 : 0.1,
  });

  const baseProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.21, 0.0),
    new THREE.Vector2(0.2, 0.1),
    new THREE.Vector2(0.14, 0.18),
    new THREE.Vector2(0.12, 0.48),
    new THREE.Vector2(0.085, 0.62),
    new THREE.Vector2(0.0, 0.62),
  ];
  const poleMesh = new T.Mesh(
    track(
      mergePartsToGeometry([
        { geo: new T.LatheGeometry(baseProfile, 12), y: 0 },
        { geo: new T.CylinderGeometry(0.055, 0.085, 3.85, 10), y: 2.54 },
        { geo: new T.TorusGeometry(0.095, 0.018, 6, 12), y: 4.38, rx: Math.PI / 2 },
        { geo: new T.BoxGeometry(1.12, 0.06, 0.06), x: 0.52, y: 4.5, rz: 0.08 },
        { geo: new T.BoxGeometry(0.46, 0.085, 0.25), x: 1.0, y: 4.5 },
        { geo: new T.BoxGeometry(0.32, 0.04, 0.2), x: 1.0, y: 4.555 },
      ]),
    ),
    poleMat,
  );
  poleMesh.castShadow = true;

  const lens = new T.Mesh(track(new T.BoxGeometry(0.36, 0.04, 0.18)), bulbMat);
  lens.position.set(1.0, 4.445, 0);
  g.add(poleMesh, lens);
  scene.add(g);
  addContactShadow(ctx, x, y, z, 0.72, 0.72, 0.34);
  return g;
}

export interface LayeredSkyOptions {
  radius?: number;
  topHex?: number;
  midHex?: number;
  botHex?: number;
  cloudHex?: number;
  cloudAltHex?: number;
  cloudCount?: number;
  cloudAltitude?: number;
  cloudSpeed?: number;
  ridgeHex?: number;
  ridgeOpacity?: number;
}

export function addLayeredSkyAndClouds(
  ctx: SceneContext,
  opts: LayeredSkyOptions = {},
): THREE.Group {
  const { T, scene, track, updaters } = ctx;
  const radius = opts.radius ?? 320;
  addSkyDome(
    ctx,
    opts.topHex ?? 0x4d7cb0,
    opts.midHex ?? 0x9bc0dd,
    opts.botHex ?? 0xd8e2ea,
    radius,
  );

  const cloudGroup = new T.Group();
  const cloudCount = opts.cloudCount ?? 18;
  const baseAlt = opts.cloudAltitude ?? radius * 0.24;
  const cloudSpeed = opts.cloudSpeed ?? 1.8;
  const spreadR = radius * 0.68;

  const cloudGeo = track(new T.IcosahedronGeometry(1, 1));
  const cloudMatA = track(
    new T.MeshBasicMaterial({
      color: opts.cloudHex ?? 0xf4f7fb,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      fog: false,
    }),
  );
  const cloudMatB = track(
    new T.MeshBasicMaterial({
      color: opts.cloudAltHex ?? 0xdce6f2,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
      fog: false,
    }),
  );

  const puffDefs: {
    baseX: number;
    y: number;
    z: number;
    sx: number;
    sy: number;
    sz: number;
    speedMul: number;
    layer: 0 | 1;
  }[] = [];

  for (let i = 0; i < cloudCount; i++) {
    const angle = (i / cloudCount) * Math.PI * 2 + (i % 3) * 0.17;
    const dist = spreadR * (0.28 + ((i * 37) % 100) / 145);
    const cx = Math.cos(angle) * dist;
    const cz = Math.sin(angle) * dist;
    const cy = baseAlt + (i % 3) * (radius * 0.045);
    const clusterScale = (radius / 320) * (12 + (i % 4) * 3.5);
    const layer = (i % 2) as 0 | 1;
    const puffs = 4;
    for (let p = 0; p < puffs; p++) {
      const px = cx + (p - 1.5) * clusterScale * 0.55;
      const pz = cz + ((p % 2 === 0 ? 1 : -1) * clusterScale * 0.22);
      const py = cy + (p === 1 || p === 2 ? clusterScale * 0.16 : 0);
      puffDefs.push({
        baseX: px,
        y: py,
        z: pz,
        sx: clusterScale * (p === 1 ? 1.35 : 0.95),
        sy: clusterScale * 0.38,
        sz: clusterScale * 0.88,
        speedMul: 0.75 + layer * 0.45,
        layer,
      });
    }
  }

  const puffsA = puffDefs.filter((p) => p.layer === 0);
  const puffsB = puffDefs.filter((p) => p.layer === 1);
  const instA = new T.InstancedMesh(cloudGeo, cloudMatA, Math.max(1, puffsA.length));
  const instB = new T.InstancedMesh(cloudGeo, cloudMatB, Math.max(1, puffsB.length));
  instA.frustumCulled = false;
  instB.frustumCulled = false;

  const dummy = new T.Object3D();
  const syncCloudInst = (inst: THREE.InstancedMesh, list: typeof puffDefs, t: number) => {
    const wrap = spreadR * 2;
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      const shifted = (((p.baseX + t * cloudSpeed * p.speedMul + spreadR) % wrap) + wrap) % wrap - spreadR;
      dummy.position.set(shifted, p.y, p.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(p.sx, p.sy, p.sz);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  };
  syncCloudInst(instA, puffsA, 0);
  syncCloudInst(instB, puffsB, 0);
  cloudGroup.add(instA, instB);

  const horizonGeo = track(
    new T.CylinderGeometry(radius * 0.86, radius * 0.9, radius * 0.14, 48, 1, true),
  );
  const hPos = horizonGeo.attributes.position;
  for (let i = 0; i < hPos.count; i++) {
    const py = hPos.getY(i);
    if (py > 0) {
      const ang = Math.atan2(hPos.getZ(i), hPos.getX(i));
      const wave =
        Math.sin(ang * 7) * 0.35 +
        Math.cos(ang * 13 + 0.8) * 0.25 +
        Math.sin(ang * 23) * 0.15;
      hPos.setY(i, py + wave * radius * 0.045);
    }
  }
  horizonGeo.computeVertexNormals();
  const horizonMat = track(
    new T.MeshBasicMaterial({
      color: opts.ridgeHex ?? 0x8ea4b8,
      transparent: true,
      opacity: opts.ridgeOpacity ?? 0.34,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    }),
  );
  const horizonRing = new T.Mesh(horizonGeo, horizonMat);
  horizonRing.position.y = radius * 0.02;
  cloudGroup.add(horizonRing);
  scene.add(cloudGroup);

  updaters.push((_dt, t) => {
    syncCloudInst(instA, puffsA, t);
    syncCloudInst(instB, puffsB, t);
  });

  return cloudGroup;
}

