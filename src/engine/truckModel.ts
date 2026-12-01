import * as THREE from 'three/webgpu';
import { mergePartsToGeometry, type GeoPartSpec } from './propKit';
import type { TexCache } from './texCache';
import type { VehicleType } from '../types/game';

export interface BoxTruckRig {
  vehicleType: VehicleType;
  group: THREE.Group;
  cabPivot: THREE.Group;
  frontSteerL: THREE.Group;
  frontSteerR: THREE.Group;
  wheelSpins: THREE.Group[];
  brakeMats: THREE.MeshStandardMaterial[];
  reverseMats: THREE.MeshStandardMaterial[];
  headLampMat: THREE.MeshStandardMaterial;
  turboGlowMat: THREE.MeshStandardMaterial;
  headSpot: THREE.SpotLight;
  headTarget: THREE.Object3D;
}

export type VehicleRig = BoxTruckRig;

function buildDeepRimGeo(): THREE.BufferGeometry {
  const pts = [
    new THREE.Vector2(0.0, -0.155),
    new THREE.Vector2(0.11, -0.155),
    new THREE.Vector2(0.13, -0.06),
    new THREE.Vector2(0.24, -0.06),
    new THREE.Vector2(0.275, -0.15),
    new THREE.Vector2(0.295, -0.15),
    new THREE.Vector2(0.295, 0.15),
    new THREE.Vector2(0.26, 0.15),
    new THREE.Vector2(0.23, 0.05),
    new THREE.Vector2(0.12, 0.05),
    new THREE.Vector2(0.1, 0.155),
    new THREE.Vector2(0.0, 0.155),
  ];
  const g = new THREE.LatheGeometry(pts, 22);
  g.rotateZ(Math.PI / 2);
  return g;
}

function buildSteppedTankGeo(): THREE.BufferGeometry {
  const pts = [
    new THREE.Vector2(0.0, -0.52),
    new THREE.Vector2(0.19, -0.52),
    new THREE.Vector2(0.225, -0.46),
    new THREE.Vector2(0.225, 0.46),
    new THREE.Vector2(0.19, 0.52),
    new THREE.Vector2(0.0, 0.52),
  ];
  const g = new THREE.LatheGeometry(pts, 18);
  g.rotateX(Math.PI / 2);
  return g;
}

function buildExhaustStackGeo(): THREE.BufferGeometry {
  const pts = [
    new THREE.Vector2(0.04, 0.0),
    new THREE.Vector2(0.048, 0.08),
    new THREE.Vector2(0.088, 0.14),
    new THREE.Vector2(0.088, 0.72),
    new THREE.Vector2(0.052, 0.78),
    new THREE.Vector2(0.052, 1.72),
    new THREE.Vector2(0.072, 1.88),
    new THREE.Vector2(0.062, 1.9),
  ];
  return new THREE.LatheGeometry(pts, 14);
}

function buildSportRimGeo(radius = 0.23, width = 0.24): THREE.BufferGeometry {
  const parts: GeoPartSpec[] = [
    { geo: new THREE.TorusGeometry(radius, 0.024, 8, 22), x: width * 0.36, ry: Math.PI / 2 },
    { geo: new THREE.TorusGeometry(radius * 0.96, 0.02, 6, 20), x: -width * 0.36, ry: Math.PI / 2 },
    { geo: new THREE.CylinderGeometry(0.065, 0.065, width * 0.96, 14), rz: Math.PI / 2 },
    { geo: new THREE.CylinderGeometry(radius * 0.88, radius * 0.88, width * 0.72, 18), rz: Math.PI / 2 },
  ];
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    for (const off of [-0.08, 0.08]) {
      const ang = a + off;
      parts.push({
        geo: new THREE.BoxGeometry(width * 0.22, 0.024, radius * 0.92),
        x: width * 0.35,
        y: Math.sin(ang) * radius * 0.45,
        z: Math.cos(ang) * radius * 0.45,
        rx: -ang,
      });
    }
  }
  return mergePartsToGeometry(parts);
}

function buildOffroadRimGeo(radius = 0.28, width = 0.31): THREE.BufferGeometry {
  const parts: GeoPartSpec[] = [
    { geo: new THREE.TorusGeometry(radius, 0.032, 8, 18), x: width * 0.4, ry: Math.PI / 2 },
    { geo: new THREE.CylinderGeometry(0.085, 0.085, width * 0.96, 12), rz: Math.PI / 2 },
    { geo: new THREE.CylinderGeometry(radius * 0.85, radius * 0.85, width * 0.74, 16), rz: Math.PI / 2 },
  ];
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI * 2) / 6;
    parts.push({
      geo: new THREE.BoxGeometry(width * 0.26, 0.044, radius * 0.92),
      x: width * 0.36,
      y: Math.sin(a) * radius * 0.44,
      z: Math.cos(a) * radius * 0.44,
      rx: -a,
    });
  }
  return mergePartsToGeometry(parts);
}

export function buildBoxTruckModel(
  track: <G extends THREE.BufferGeometry | THREE.Material | THREE.Texture>(obj: G) => G,
  tex: TexCache,
): BoxTruckRig {
  const group = new THREE.Group();
  const cabPivot = new THREE.Group();
  group.add(cabPivot);

  const frameMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1d2126, metalness: 0.68, roughness: 0.42 }),
  );
  const darkSteelMat = track(
    new THREE.MeshStandardMaterial({ color: 0x14171b, metalness: 0.45, roughness: 0.58 }),
  );
  const chromeMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xdce2e8,
      metalness: 0.92,
      roughness: 0.14,
      clearcoat: 0.7,
    }),
  );
  const alloyMat = track(
    new THREE.MeshStandardMaterial({ color: 0xbac2c9, metalness: 0.78, roughness: 0.24 }),
  );
  const cabPaintMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x1e4a78,
      metalness: 0.46,
      roughness: 0.2,
      clearcoat: 0.92,
      clearcoatRoughness: 0.09,
    }),
  );
  const cabTrimMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1b1f25, metalness: 0.28, roughness: 0.6 }),
  );
  const cargoWallMat = track(
    new THREE.MeshPhysicalMaterial({
      map: tex.truckLivery(),
      normalMap: tex.corrugatedNormal('trk_n', 1.5),
      metalness: 0.22,
      roughness: 0.34,
      clearcoat: 0.45,
      clearcoatRoughness: 0.22,
    }),
  );
  const cargoRoofMat = track(
    new THREE.MeshStandardMaterial({
      map: tex.corrugated('#eef2f5', 'trk_roof'),
      normalMap: tex.corrugatedNormal('trk_rn', 1.8),
      metalness: 0.3,
      roughness: 0.44,
    }),
  );
  const glassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x182b3a,
      transparent: true,
      opacity: 0.52,
      metalness: 0.18,
      roughness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      ior: 1.52,
    }),
  );
  const tireMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x191b1e,
      roughness: 0.88,
      metalness: 0.08,
      bumpMap: tex.bumpNoise('tire_b', 28),
      bumpScale: 0.008,
    }),
  );
  const headLampMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfff8e6,
      emissive: 0xffe6a8,
      emissiveIntensity: 1.2,
      roughness: 0.18,
    }),
  );
  const amberMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf09224,
      emissive: 0xe67212,
      emissiveIntensity: 0.85,
      roughness: 0.24,
    }),
  );
  const tailBrakeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xc9261e,
      emissive: 0x99120c,
      emissiveIntensity: 0.38,
      roughness: 0.24,
    }),
  );
  const reverseMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd8dfe3,
      emissive: 0xffffff,
      emissiveIntensity: 0.08,
      roughness: 0.24,
    }),
  );
  const turboGlowMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x5cc8ff,
      emissive: 0x38a6ff,
      emissiveIntensity: 0.0,
      roughness: 0.2,
    }),
  );
  const interiorMat = track(
    new THREE.MeshStandardMaterial({ color: 0x2a2e34, roughness: 0.84 }),
  );

  const frameParts: GeoPartSpec[] = [
    { geo: new THREE.BoxGeometry(0.11, 0.18, 5.95), x: -0.42, y: 0.56, z: 0.08 },
    { geo: new THREE.BoxGeometry(0.11, 0.18, 5.95), x: 0.42, y: 0.56, z: 0.08 },
    { geo: new THREE.BoxGeometry(1.78, 0.11, 0.12), y: 0.44, z: -1.75 },
    { geo: new THREE.BoxGeometry(1.78, 0.14, 0.14), y: 0.44, z: 1.8 },
    { geo: new THREE.CylinderGeometry(0.15, 0.15, 0.34, 14), y: 0.44, z: 1.8, rz: Math.PI / 2 },
    { geo: new THREE.BoxGeometry(0.38, 0.28, 0.56), x: 0.76, y: 0.52, z: -0.18 },
    { geo: new THREE.BoxGeometry(2.2, 0.18, 0.14), y: 0.46, z: 3.04 },
    { geo: new THREE.TorusGeometry(0.23, 0.015, 6, 18), x: -0.78, y: 0.5, z: -0.38 },
    { geo: new THREE.TorusGeometry(0.23, 0.015, 6, 18), x: -0.78, y: 0.5, z: 0.2 },
    { geo: new THREE.BoxGeometry(2.26, 0.14, 4.06), y: 0.72, z: 0.96 },
    { geo: new THREE.BoxGeometry(0.1, 0.24, 1.5), x: -1.04, y: 0.44, z: 0.82 },
    { geo: new THREE.BoxGeometry(0.1, 0.24, 1.5), x: 1.04, y: 0.44, z: 0.82 },
  ];
  for (const cz of [-2.4, -1.1, 0.3, 1.7, 2.75]) {
    frameParts.push({ geo: new THREE.BoxGeometry(0.92, 0.12, 0.12), y: 0.56, z: cz });
  }
  const frameMesh = new THREE.Mesh(track(mergePartsToGeometry(frameParts)), frameMat);
  frameMesh.castShadow = true;
  frameMesh.receiveShadow = true;
  group.add(frameMesh);

  const alloyStaticParts: GeoPartSpec[] = [
    { geo: buildSteppedTankGeo(), x: -0.78, y: 0.5, z: -0.09 },
    { geo: buildSteppedTankGeo(), x: 0.78, y: 0.5, z: 0.52, sz: 0.75 },
  ];
  const alloyStaticMesh = new THREE.Mesh(track(mergePartsToGeometry(alloyStaticParts)), alloyMat);
  alloyStaticMesh.castShadow = true;
  group.add(alloyStaticMesh);

  const exhaustParts: GeoPartSpec[] = [
    { geo: buildExhaustStackGeo(), x: 1.0, y: 0.58, z: -0.96 },
    { geo: buildExhaustStackGeo(), x: -1.0, y: 0.58, z: -0.96 },
  ];
  const exhaustMesh = new THREE.Mesh(track(mergePartsToGeometry(exhaustParts)), chromeMat);
  exhaustMesh.castShadow = true;
  group.add(exhaustMesh);

  const exhaustTipGlow = new THREE.Mesh(
    track(
      mergePartsToGeometry([
        { geo: new THREE.CylinderGeometry(0.045, 0.055, 0.14, 12), x: 1.0, y: 2.52, z: -0.96 },
        { geo: new THREE.CylinderGeometry(0.045, 0.055, 0.14, 12), x: -1.0, y: 2.52, z: -0.96 },
      ]),
    ),
    turboGlowMat,
  );
  group.add(exhaustTipGlow);

  const mudflapMesh = new THREE.Mesh(
    track(
      mergePartsToGeometry([
        { geo: new THREE.BoxGeometry(0.36, 0.44, 0.03), x: -0.94, y: 0.32, z: 2.54 },
        { geo: new THREE.BoxGeometry(0.36, 0.44, 0.03), x: 0.94, y: 0.32, z: 2.54 },
        { geo: new THREE.BoxGeometry(0.14, 0.18, 0.14), x: -0.92, y: 0.56, z: 3.06 },
        { geo: new THREE.BoxGeometry(0.14, 0.18, 0.14), x: 0.92, y: 0.56, z: 3.06 },
      ]),
    ),
    darkSteelMat,
  );
  group.add(mudflapMesh);

  const rearHaz = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.08, 0.06, 0.02)),
    track(new THREE.MeshStandardMaterial({ map: tex.hazard('trk_haz') })),
  );
  rearHaz.position.set(0, 0.46, 3.12);
  group.add(rearHaz);

  const cabShape = new THREE.Shape();
  cabShape.moveTo(0, 0.66);
  cabShape.lineTo(1.78, 0.66);
  cabShape.lineTo(1.78, 2.4);
  cabShape.lineTo(0.64, 2.4);
  cabShape.lineTo(0.22, 1.48);
  cabShape.lineTo(0.02, 1.28);
  cabShape.lineTo(0, 0.66);
  cabShape.closePath();
  const cabGeo = new THREE.ExtrudeGeometry(cabShape, {
    depth: 2.04,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.045,
    bevelSegments: 2,
  });

  const cowlShape = new THREE.Shape();
  cowlShape.moveTo(0, 0.66);
  cowlShape.lineTo(0.64, 0.66);
  cowlShape.lineTo(0.64, 1.48);
  cowlShape.lineTo(0.18, 1.42);
  cowlShape.lineTo(0, 1.24);
  cowlShape.closePath();
  const cowlGeo = new THREE.ExtrudeGeometry(cowlShape, {
    depth: 2.1,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.03,
    bevelSegments: 2,
  });

  const deflectorShape = new THREE.Shape();
  deflectorShape.moveTo(0, 2.39);
  deflectorShape.lineTo(1.02, 2.39);
  deflectorShape.lineTo(1.02, 3.02);
  deflectorShape.lineTo(0.28, 2.7);
  deflectorShape.closePath();
  const defGeo = new THREE.ExtrudeGeometry(deflectorShape, {
    depth: 1.96,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.035,
    bevelSegments: 2,
  });

  const paintMesh = new THREE.Mesh(
    track(
      mergePartsToGeometry([
        { geo: cabGeo, x: 1.02, z: -2.92, ry: -Math.PI / 2 },
        { geo: cowlGeo, x: 1.05, z: -2.96, ry: -Math.PI / 2 },
        { geo: defGeo, x: 0.98, z: -2.14, ry: -Math.PI / 2 },
        { geo: new THREE.BoxGeometry(1.94, 0.08, 0.26), y: 2.36, z: -2.74, rx: -0.16 },
        { geo: new THREE.BoxGeometry(0.1, 0.22, 1.22), x: -1.04, y: 0.56, z: 0.25 },
        { geo: new THREE.BoxGeometry(0.1, 0.22, 1.22), x: 1.04, y: 0.56, z: 0.25 },
      ]),
    ),
    cabPaintMat,
  );
  paintMesh.castShadow = true;
  paintMesh.receiveShadow = true;
  cabPivot.add(paintMesh);

  const glassMesh = new THREE.Mesh(
    track(
      mergePartsToGeometry([
        { geo: new THREE.BoxGeometry(1.88, 0.86, 0.05), y: 1.91, z: -2.47, rx: 0.42 },
        { geo: new THREE.BoxGeometry(0.06, 0.68, 0.88), x: -0.99, y: 1.88, z: -1.78 },
        { geo: new THREE.BoxGeometry(0.06, 0.68, 0.88), x: 0.99, y: 1.88, z: -1.78 },
      ]),
    ),
    glassMat,
  );
  cabPivot.add(glassMesh);

  const interiorParts: GeoPartSpec[] = [
    { geo: new THREE.BoxGeometry(1.72, 0.24, 0.42), y: 1.48, z: -2.26 },
    { geo: new THREE.TorusGeometry(0.16, 0.022, 6, 16), x: -0.45, y: 1.56, z: -2.02, rx: -0.7 },
    { geo: new THREE.BoxGeometry(0.44, 0.62, 0.36), x: -0.45, y: 1.38, z: -1.56 },
    { geo: new THREE.BoxGeometry(0.44, 0.62, 0.36), x: 0.45, y: 1.38, z: -1.56 },
  ];
  cabPivot.add(new THREE.Mesh(track(mergePartsToGeometry(interiorParts)), interiorMat));

  const bullCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.78, 0.72, -3.02),
    new THREE.Vector3(-0.76, 1.08, -3.14),
    new THREE.Vector3(0.0, 1.12, -3.16),
    new THREE.Vector3(0.76, 1.08, -3.14),
    new THREE.Vector3(0.78, 0.72, -3.02),
  ]);
  const mirrorL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.02, 2.02, -2.26),
    new THREE.Vector3(-1.22, 1.98, -2.2),
    new THREE.Vector3(-1.22, 1.62, -2.2),
    new THREE.Vector3(-1.02, 1.58, -2.26),
  ]);
  const mirrorR = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.02, 2.02, -2.26),
    new THREE.Vector3(1.22, 1.98, -2.2),
    new THREE.Vector3(1.22, 1.62, -2.2),
    new THREE.Vector3(1.02, 1.58, -2.26),
  ]);

  const chromeTrimParts: GeoPartSpec[] = [
    { geo: new THREE.TubeGeometry(bullCurve, 20, 0.028, 8, false) },
    { geo: new THREE.BoxGeometry(1.46, 0.032, 0.04), y: 0.9, z: -3.14 },
    { geo: new THREE.BoxGeometry(0.28, 0.08, 0.04), y: 1.13, z: -3.03 },
    { geo: new THREE.CylinderGeometry(0.036, 0.02, 0.28, 10), x: -0.58, y: 2.48, z: -2.18, rx: Math.PI / 2 },
    { geo: new THREE.CylinderGeometry(0.036, 0.02, 0.28, 10), x: 0.58, y: 2.48, z: -2.18, rx: Math.PI / 2 },
    { geo: new THREE.BoxGeometry(0.02, 0.36, 0.11), x: -1.19, y: 1.8, z: -2.17 },
    { geo: new THREE.BoxGeometry(0.02, 0.36, 0.11), x: 1.19, y: 1.8, z: -2.17 },
    { geo: new THREE.CylinderGeometry(0.022, 0.022, 2.08, 8), x: -0.52, y: 1.86, z: 3.01 },
    { geo: new THREE.CylinderGeometry(0.022, 0.022, 2.08, 8), x: 0.52, y: 1.86, z: 3.01 },
  ];
  for (const gy of [0.97, 1.07, 1.17, 1.27]) {
    chromeTrimParts.push({ geo: new THREE.BoxGeometry(1.36, 0.028, 0.085), y: gy, z: -2.99 });
  }
  const chromeTrimMesh = new THREE.Mesh(track(mergePartsToGeometry(chromeTrimParts)), chromeMat);
  cabPivot.add(chromeTrimMesh);

  const trimParts: GeoPartSpec[] = [
    { geo: new THREE.BoxGeometry(2.16, 0.26, 0.22), y: 0.72, z: -2.98 },
    { geo: new THREE.BoxGeometry(1.44, 0.44, 0.08), y: 1.12, z: -2.97 },
    { geo: new THREE.TubeGeometry(mirrorL, 14, 0.018, 6, false) },
    { geo: new THREE.TubeGeometry(mirrorR, 14, 0.018, 6, false) },
    { geo: new THREE.BoxGeometry(0.06, 0.42, 0.15), x: -1.21, y: 1.8, z: -2.2 },
    { geo: new THREE.BoxGeometry(0.06, 0.42, 0.15), x: 1.21, y: 1.8, z: -2.2 },
    { geo: new THREE.BoxGeometry(0.46, 0.025, 0.025), x: -0.42, y: 1.56, z: -2.64, rz: 0.14 },
    { geo: new THREE.BoxGeometry(0.46, 0.025, 0.025), x: 0.42, y: 1.56, z: -2.64, rz: 0.14 },
    { geo: new THREE.BoxGeometry(0.46, 0.16, 0.05), x: -0.78, y: 0.72, z: 2.99 },
    { geo: new THREE.BoxGeometry(0.46, 0.16, 0.05), x: 0.78, y: 0.72, z: 2.99 },
    { geo: new THREE.BoxGeometry(0.07, 0.24, 0.04), x: -1.06, y: 1.5, z: -1.48 },
    { geo: new THREE.BoxGeometry(0.07, 0.24, 0.04), x: 1.06, y: 1.5, z: -1.48 },
    { geo: new THREE.BoxGeometry(0.08, 0.06, 0.42), x: -1.02, y: 0.65, z: -1.78 },
    { geo: new THREE.BoxGeometry(0.08, 0.06, 0.42), x: 1.02, y: 0.65, z: -1.78 },
  ];
  const cabTrimMesh = new THREE.Mesh(track(mergePartsToGeometry(trimParts)), cabTrimMat);
  cabTrimMesh.castShadow = true;
  cabPivot.add(cabTrimMesh);

  const plate = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.46, 0.14, 0.02)),
    track(
      new THREE.MeshStandardMaterial({
        map: tex.sign('沪A·8025M', '#224c8a', '#ffffff', '', false, 0.46 / 0.14),
      }),
    ),
  );
  plate.position.set(0, 0.72, -3.1);
  cabPivot.add(plate);

  const headLampMesh = new THREE.Mesh(
    track(
      mergePartsToGeometry([
        { geo: new THREE.BoxGeometry(0.25, 0.15, 0.08), x: -0.84, y: 1.04, z: -2.99 },
        { geo: new THREE.BoxGeometry(0.25, 0.15, 0.08), x: 0.84, y: 1.04, z: -2.99 },
        { geo: new THREE.BoxGeometry(0.16, 0.08, 0.06), x: -0.84, y: 0.73, z: -3.08 },
        { geo: new THREE.BoxGeometry(0.16, 0.08, 0.06), x: 0.84, y: 0.73, z: -3.08 },
      ]),
    ),
    headLampMat,
  );
  cabPivot.add(headLampMesh);

  const amberParts: GeoPartSpec[] = [
    { geo: new THREE.BoxGeometry(0.25, 0.06, 0.08), x: -0.84, y: 1.15, z: -2.99 },
    { geo: new THREE.BoxGeometry(0.25, 0.06, 0.08), x: 0.84, y: 1.15, z: -2.99 },
    { geo: new THREE.BoxGeometry(0.11, 0.11, 0.06), x: -0.9, y: 0.72, z: 3.01 },
    { geo: new THREE.BoxGeometry(0.11, 0.11, 0.06), x: 0.9, y: 0.72, z: 3.01 },
  ];
  for (const cx of [-0.55, 0, 0.55]) {
    amberParts.push({ geo: new THREE.BoxGeometry(0.12, 0.05, 0.06), x: cx, y: 2.43, z: -2.26 });
  }
  for (const sx of [-1.12, 1.12]) {
    for (const mz of [-0.6, 0.96, 2.5]) {
      amberParts.push({ geo: new THREE.BoxGeometry(0.04, 0.05, 0.12), x: sx, y: 0.72, z: mz });
    }
  }
  cabPivot.add(new THREE.Mesh(track(mergePartsToGeometry(amberParts)), amberMat));

  const cargoBox = new THREE.Mesh(track(new THREE.BoxGeometry(2.22, 2.18, 4.02)), cargoWallMat);
  cargoBox.position.set(0, 1.84, 0.96);
  cargoBox.castShadow = true;
  cargoBox.receiveShadow = true;
  cabPivot.add(cargoBox);

  const roofParts: GeoPartSpec[] = [
    { geo: new THREE.BoxGeometry(2.24, 0.12, 4.04), y: 2.94, z: 0.96 },
    { geo: new THREE.BoxGeometry(1.94, 2.02, 0.04), y: 1.86, z: 2.98 },
  ];
  const cargoRoofMesh = new THREE.Mesh(track(mergePartsToGeometry(roofParts)), cargoRoofMat);
  cargoRoofMesh.castShadow = true;
  cargoRoofMesh.receiveShadow = true;
  cabPivot.add(cargoRoofMesh);

  const alloyBodyParts: GeoPartSpec[] = [];
  for (const sx of [-1.11, 1.11]) {
    alloyBodyParts.push({ geo: new THREE.BoxGeometry(0.06, 2.26, 0.08), x: sx, y: 1.84, z: -1.03 });
    alloyBodyParts.push({ geo: new THREE.BoxGeometry(0.06, 2.26, 0.08), x: sx, y: 1.84, z: 2.95 });
    alloyBodyParts.push({ geo: new THREE.BoxGeometry(0.05, 0.08, 4.04), x: sx, y: 2.92, z: 0.96 });
    alloyBodyParts.push({ geo: new THREE.BoxGeometry(0.04, 0.06, 1.5), x: sx * 0.96, y: 0.44, z: 0.65 });
  }
  for (let sy = 0.96; sy <= 2.74; sy += 0.22) {
    alloyBodyParts.push({ geo: new THREE.BoxGeometry(1.92, 0.02, 0.05), y: sy, z: 2.98 });
  }
  cabPivot.add(new THREE.Mesh(track(mergePartsToGeometry(alloyBodyParts)), alloyMat));

  const brakeMats: THREE.MeshStandardMaterial[] = [];
  const reverseMats: THREE.MeshStandardMaterial[] = [];
  for (const tx of [-0.78, 0.78]) {
    const bm = track(tailBrakeMat.clone());
    const rm = track(reverseMat.clone());
    brakeMats.push(bm);
    reverseMats.push(rm);
    const bmMesh = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.11, 0.06)), bm);
    bmMesh.position.set(tx - Math.sign(tx) * 0.1, 0.72, 3.0);
    const rmMesh = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.11, 0.06)), rm);
    rmMesh.position.set(tx, 0.72, 3.0);
    cabPivot.add(bmMesh, rmMesh);
  }

  const headTarget = new THREE.Object3D();
  headTarget.position.set(0, 0.35, -24);
  cabPivot.add(headTarget);
  const headSpot = new THREE.SpotLight(0xfff1cf, 1.8, 42, 0.54, 0.65);
  headSpot.position.set(0, 1.18, -3.05);
  headSpot.target = headTarget;
  cabPivot.add(headSpot);

  const tireGeo = track(new THREE.CylinderGeometry(0.44, 0.44, 0.28, 28));
  tireGeo.rotateZ(Math.PI / 2);
  const rimGeo = track(buildDeepRimGeo());
  const hubLugParts: GeoPartSpec[] = [
    { geo: new THREE.CylinderGeometry(0.095, 0.095, 0.33, 12), rz: Math.PI / 2 },
  ];
  for (let b = 0; b < 8; b++) {
    const ang = (b / 8) * Math.PI * 2;
    hubLugParts.push({
      geo: new THREE.CylinderGeometry(0.017, 0.017, 0.32, 6),
      y: Math.sin(ang) * 0.175,
      z: Math.cos(ang) * 0.175,
      rz: Math.PI / 2,
    });
  }
  const hubLugGeo = track(mergePartsToGeometry(hubLugParts));

  const wheelSpins: THREE.Group[] = [];
  function createWheel(x: number, z: number, dual: boolean): THREE.Group {
    const steerPivot = new THREE.Group();
    steerPivot.position.set(x, 0.44, z);
    const spin = new THREE.Group();
    steerPivot.add(spin);
    wheelSpins.push(spin);

    const offsets = dual ? [0, -Math.sign(x) * 0.26] : [0];
    offsets.forEach((ox, idx) => {
      const tire = new THREE.Mesh(tireGeo, tireMat);
      tire.position.x = ox;
      tire.castShadow = true;
      spin.add(tire);
      if (idx === 0) {
        const rim = new THREE.Mesh(rimGeo, alloyMat);
        rim.position.x = ox;
        const hub = new THREE.Mesh(hubLugGeo, chromeMat);
        hub.position.x = ox;
        spin.add(rim, hub);
      }
    });
    group.add(steerPivot);
    return steerPivot;
  }

  const frontSteerL = createWheel(-0.98, -1.75, false);
  const frontSteerR = createWheel(0.98, -1.75, false);
  createWheel(-0.92, 1.8, true);
  createWheel(0.92, 1.8, true);

  return {
    vehicleType: 'truck',
    group,
    cabPivot,
    frontSteerL,
    frontSteerR,
    wheelSpins,
    brakeMats,
    reverseMats,
    headLampMat,
    turboGlowMat,
    headSpot,
    headTarget,
  };
}

export function buildSportsCoupeModel(
  track: <G extends THREE.BufferGeometry | THREE.Material | THREE.Texture>(obj: G) => G,
  tex: TexCache,
): BoxTruckRig {
  const group = new THREE.Group();
  const cabPivot = new THREE.Group();
  group.add(cabPivot);

  const paintMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xb8242e,
      metalness: 0.62,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    }),
  );
  const carbonMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x171a1f,
      metalness: 0.36,
      roughness: 0.42,
      bumpMap: tex.bumpNoise('carbon_b', 18),
      bumpScale: 0.004,
    }),
  );
  const alloyMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd0d7de, metalness: 0.9, roughness: 0.16 }),
  );
  const caliperMat = track(
    new THREE.MeshStandardMaterial({ color: 0xef3d2e, metalness: 0.35, roughness: 0.28 }),
  );
  const chromeMat = track(
    new THREE.MeshPhysicalMaterial({ color: 0xe6ecf2, metalness: 0.94, roughness: 0.12 }),
  );
  const glassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x142430,
      transparent: true,
      opacity: 0.56,
      metalness: 0.2,
      roughness: 0.05,
      clearcoat: 1.0,
      ior: 1.52,
    }),
  );
  const tireMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x16181b,
      roughness: 0.86,
      metalness: 0.06,
      bumpMap: tex.bumpNoise('tire_sp', 24),
      bumpScale: 0.007,
    }),
  );
  const interiorMat = track(
    new THREE.MeshStandardMaterial({ color: 0x22262c, roughness: 0.78 }),
  );
  const headLampMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf4fbff,
      emissive: 0xd8f0ff,
      emissiveIntensity: 1.35,
      roughness: 0.15,
    }),
  );
  const tailBrakeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe02820,
      emissive: 0xb81610,
      emissiveIntensity: 0.42,
      roughness: 0.2,
    }),
  );
  const reverseMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8ec,
      emissive: 0xffffff,
      emissiveIntensity: 0.08,
      roughness: 0.2,
    }),
  );
  const turboGlowMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x62d6ff,
      emissive: 0x29b6ff,
      emissiveIntensity: 0.0,
      roughness: 0.16,
    }),
  );

  const chassisMesh = new THREE.Mesh(
    track(
      mergePartsToGeometry([
        { geo: new THREE.BoxGeometry(1.74, 0.1, 4.18), y: 0.2, z: 0 },
        { geo: new THREE.BoxGeometry(1.94, 0.06, 0.42), y: 0.18, z: -2.14 },
        { geo: new THREE.BoxGeometry(1.88, 0.14, 0.32), y: 0.24, z: 2.12 },
        { geo: new THREE.BoxGeometry(0.14, 0.16, 2.3), x: -0.94, y: 0.22, z: 0 },
        { geo: new THREE.BoxGeometry(0.14, 0.16, 2.3), x: 0.94, y: 0.22, z: 0 },
        { geo: new THREE.BoxGeometry(1.36, 0.22, 0.08), y: 0.42, z: -2.23 },
        { geo: new THREE.BoxGeometry(0.05, 0.42, 0.24), x: -0.62, y: 1.1, z: 1.98, rx: 0.14 },
        { geo: new THREE.BoxGeometry(0.05, 0.42, 0.24), x: 0.62, y: 1.1, z: 1.98, rx: 0.14 },
        { geo: new THREE.BoxGeometry(1.76, 0.045, 0.28), y: 1.31, z: 2.04, rx: 0.08 },
        { geo: new THREE.BoxGeometry(0.04, 0.14, 0.34), x: -0.89, y: 1.32, z: 2.04 },
        { geo: new THREE.BoxGeometry(0.04, 0.14, 0.34), x: 0.89, y: 1.32, z: 2.04 },
        { geo: new THREE.BoxGeometry(0.24, 0.02, 2.6), x: -0.18, y: 0.86, z: -0.78 },
        { geo: new THREE.BoxGeometry(0.24, 0.02, 2.6), x: 0.18, y: 0.86, z: -0.78 },
        { geo: new THREE.BoxGeometry(0.18, 0.02, 1.35), x: -0.18, y: 1.32, z: 0.12 },
        { geo: new THREE.BoxGeometry(0.18, 0.02, 1.35), x: 0.18, y: 1.32, z: 0.12 },
      ]),
    ),
    carbonMat,
  );
  chassisMesh.castShadow = true;
  cabPivot.add(chassisMesh);

  const coupeProfile = new THREE.Shape();
  coupeProfile.moveTo(-2.22, 0.22);
  coupeProfile.lineTo(2.14, 0.22);
  coupeProfile.lineTo(2.2, 0.54);
  coupeProfile.lineTo(2.04, 0.82);
  coupeProfile.lineTo(1.24, 0.91);
  coupeProfile.lineTo(0.42, 1.27);
  coupeProfile.lineTo(-0.56, 1.27);
  coupeProfile.lineTo(-1.38, 0.84);
  coupeProfile.lineTo(-2.2, 0.64);
  coupeProfile.lineTo(-2.24, 0.36);
  coupeProfile.closePath();

  const coupeGeo = new THREE.ExtrudeGeometry(coupeProfile, {
    depth: 1.76,
    bevelEnabled: true,
    bevelThickness: 0.075,
    bevelSize: 0.055,
    bevelSegments: 2,
  });

  const paintMesh = new THREE.Mesh(
    track(
      mergePartsToGeometry([
        { geo: coupeGeo, x: -0.88, ry: Math.PI / 2 },
        { geo: new THREE.BoxGeometry(0.18, 0.24, 0.86), x: -0.94, y: 0.56, z: 1.32 },
        { geo: new THREE.BoxGeometry(0.18, 0.24, 0.86), x: 0.94, y: 0.56, z: 1.32 },
        { geo: new THREE.BoxGeometry(0.18, 0.08, 0.12), x: -0.96, y: 0.86, z: -0.62 },
        { geo: new THREE.BoxGeometry(0.18, 0.08, 0.12), x: 0.96, y: 0.86, z: -0.62 },
      ]),
    ),
    paintMat,
  );
  paintMesh.castShadow = true;
  paintMesh.receiveShadow = true;
  cabPivot.add(paintMesh);

  const glassMesh = new THREE.Mesh(
    track(
      mergePartsToGeometry([
        { geo: new THREE.BoxGeometry(1.52, 0.52, 0.04), y: 1.04, z: -0.88, rx: 0.86 },
        { geo: new THREE.BoxGeometry(1.48, 0.64, 0.04), y: 1.06, z: 0.86, rx: -0.96 },
        { geo: new THREE.BoxGeometry(1.74, 0.34, 1.05), y: 1.03, z: -0.05 },
      ]),
    ),
    glassMat,
  );
  cabPivot.add(glassMesh);

  const interiorMesh = new THREE.Mesh(
    track(
      mergePartsToGeometry([
        { geo: new THREE.BoxGeometry(1.48, 0.18, 0.34), y: 0.76, z: -0.68 },
        { geo: new THREE.TorusGeometry(0.14, 0.018, 6, 16), x: -0.38, y: 0.82, z: -0.46, rx: -0.45 },
        { geo: new THREE.BoxGeometry(0.38, 0.5, 0.3), x: -0.38, y: 0.68, z: 0.04 },
        { geo: new THREE.BoxGeometry(0.38, 0.5, 0.3), x: 0.38, y: 0.68, z: 0.04 },
      ]),
    ),
    interiorMat,
  );
  cabPivot.add(interiorMesh);

  const quadExhaustParts: GeoPartSpec[] = [];
  const exhaustGlowParts: GeoPartSpec[] = [];
  for (const ex of [-0.62, -0.46, 0.46, 0.62]) {
    quadExhaustParts.push({
      geo: new THREE.CylinderGeometry(0.042, 0.046, 0.18, 12),
      x: ex,
      y: 0.25,
      z: 2.25,
      rx: Math.PI / 2,
    });
    exhaustGlowParts.push({
      geo: new THREE.CylinderGeometry(0.032, 0.038, 0.1, 10),
      x: ex,
      y: 0.25,
      z: 2.31,
      rx: Math.PI / 2,
    });
  }
  cabPivot.add(new THREE.Mesh(track(mergePartsToGeometry(quadExhaustParts)), chromeMat));
  cabPivot.add(new THREE.Mesh(track(mergePartsToGeometry(exhaustGlowParts)), turboGlowMat));

  const plate = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.42, 0.11, 0.02)),
    track(
      new THREE.MeshStandardMaterial({
        map: tex.sign('GT-RS·09', '#14171c', '#f5dfb0', '', false, 0.42 / 0.11),
      }),
    ),
  );
  plate.position.set(0, 0.42, -2.28);
  cabPivot.add(plate);

  const headLampMesh = new THREE.Mesh(
    track(
      mergePartsToGeometry([
        { geo: new THREE.BoxGeometry(0.34, 0.09, 0.08), x: -0.68, y: 0.56, z: -2.21 },
        { geo: new THREE.BoxGeometry(0.34, 0.09, 0.08), x: 0.68, y: 0.56, z: -2.21 },
        { geo: new THREE.BoxGeometry(0.24, 0.035, 0.06), x: -0.68, y: 0.34, z: -2.22 },
        { geo: new THREE.BoxGeometry(0.24, 0.035, 0.06), x: 0.68, y: 0.34, z: -2.22 },
      ]),
    ),
    headLampMat,
  );
  cabPivot.add(headLampMesh);

  const brakeMats: THREE.MeshStandardMaterial[] = [];
  const reverseMats: THREE.MeshStandardMaterial[] = [];
  const bmMain = track(tailBrakeMat.clone());
  brakeMats.push(bmMain);
  const lightBar = new THREE.Mesh(
    track(
      mergePartsToGeometry([
        { geo: new THREE.BoxGeometry(0.36, 0.075, 0.05), x: -0.68, y: 0.68, z: 2.2 },
        { geo: new THREE.BoxGeometry(0.36, 0.075, 0.05), x: 0.68, y: 0.68, z: 2.2 },
        { geo: new THREE.BoxGeometry(1.1, 0.032, 0.045), x: 0, y: 0.68, z: 2.2 },
      ]),
    ),
    bmMain,
  );
  cabPivot.add(lightBar);

  for (const tx of [-0.54, 0.54]) {
    const rm = track(reverseMat.clone());
    reverseMats.push(rm);
    const rmMesh = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.04, 0.05)), rm);
    rmMesh.position.set(tx, 0.61, 2.2);
    cabPivot.add(rmMesh);
  }

  const headTarget = new THREE.Object3D();
  headTarget.position.set(0, 0.25, -24);
  cabPivot.add(headTarget);
  const headSpot = new THREE.SpotLight(0xeef7ff, 1.9, 44, 0.52, 0.65);
  headSpot.position.set(0, 0.66, -2.25);
  headSpot.target = headTarget;
  cabPivot.add(headSpot);

  const tireGeo = track(new THREE.CylinderGeometry(0.35, 0.35, 0.25, 28));
  tireGeo.rotateZ(Math.PI / 2);
  const rimGeo = track(buildSportRimGeo(0.24, 0.25));
  const caliperGeo = track(new THREE.BoxGeometry(0.18, 0.14, 0.09));

  const wheelSpins: THREE.Group[] = [];
  function createWheel(x: number, z: number): THREE.Group {
    const steerPivot = new THREE.Group();
    steerPivot.position.set(x, 0.35, z);
    const caliper = new THREE.Mesh(caliperGeo, caliperMat);
    caliper.position.set(x > 0 ? 0.02 : -0.02, 0.03, -0.11);
    steerPivot.add(caliper);

    const spin = new THREE.Group();
    steerPivot.add(spin);
    wheelSpins.push(spin);

    const tire = new THREE.Mesh(tireGeo, tireMat);
    tire.castShadow = true;
    const rim = new THREE.Mesh(rimGeo, alloyMat);
    spin.add(tire, rim);
    group.add(steerPivot);
    return steerPivot;
  }

  const frontSteerL = createWheel(-0.9, -1.38);
  const frontSteerR = createWheel(0.9, -1.38);
  createWheel(-0.9, 1.38);
  createWheel(0.9, 1.38);

  return {
    vehicleType: 'coupe',
    group,
    cabPivot,
    frontSteerL,
    frontSteerR,
    wheelSpins,
    brakeMats,
    reverseMats,
    headLampMat,
    turboGlowMat,
    headSpot,
    headTarget,
  };
}

export function buildOffroadTruckModel(
  track: <G extends THREE.BufferGeometry | THREE.Material | THREE.Texture>(obj: G) => G,
  tex: TexCache,
): BoxTruckRig {
  const group = new THREE.Group();
  const cabPivot = new THREE.Group();
  group.add(cabPivot);

  const paintMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x4f6348,
      metalness: 0.36,
      roughness: 0.32,
      clearcoat: 0.52,
      clearcoatRoughness: 0.24,
    }),
  );
  const matteTrimMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1a1d21, metalness: 0.38, roughness: 0.64 }),
  );
  const steelMat = track(
    new THREE.MeshStandardMaterial({ color: 0x767f88, metalness: 0.78, roughness: 0.32 }),
  );
  const alloyMat = track(
    new THREE.MeshStandardMaterial({ color: 0xbac0c4, metalness: 0.82, roughness: 0.26 }),
  );
  const amberHookMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd96b27, metalness: 0.4, roughness: 0.38 }),
  );
  const glassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x182934,
      transparent: true,
      opacity: 0.54,
      metalness: 0.16,
      roughness: 0.06,
      clearcoat: 1.0,
      ior: 1.52,
    }),
  );
  const tireMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x17191b,
      roughness: 0.92,
      metalness: 0.05,
      bumpMap: tex.bumpNoise('tire_off', 38),
      bumpScale: 0.015,
    }),
  );
  const interiorMat = track(
    new THREE.MeshStandardMaterial({ color: 0x2a2b28, roughness: 0.84 }),
  );
  const headLampMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfff8e6,
      emissive: 0xffe4a0,
      emissiveIntensity: 1.25,
      roughness: 0.18,
    }),
  );
  const tailBrakeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xcc261e,
      emissive: 0x99120c,
      emissiveIntensity: 0.4,
      roughness: 0.24,
    }),
  );
  const reverseMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xdbe2e6,
      emissive: 0xffffff,
      emissiveIntensity: 0.08,
      roughness: 0.24,
    }),
  );
  const turboGlowMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x62d2ff,
      emissive: 0x35abff,
      emissiveIntensity: 0.0,
      roughness: 0.2,
    }),
  );

  const frameMesh = new THREE.Mesh(
    track(
      mergePartsToGeometry([
        { geo: new THREE.BoxGeometry(0.11, 0.16, 4.42), x: -0.4, y: 0.54, z: 0 },
        { geo: new THREE.BoxGeometry(0.11, 0.16, 4.42), x: 0.4, y: 0.54, z: 0 },
        { geo: new THREE.BoxGeometry(1.76, 0.12, 0.14), y: 0.5, z: -1.42 },
        { geo: new THREE.BoxGeometry(1.76, 0.12, 0.14), y: 0.5, z: 1.4 },
        { geo: new THREE.BoxGeometry(0.95, 0.08, 0.52), y: 0.42, z: -1.96, rx: 0.42 },
        { geo: new THREE.CylinderGeometry(0.075, 0.075, 0.28, 10), x: -0.76, y: 0.68, z: -1.42 },
        { geo: new THREE.CylinderGeometry(0.075, 0.075, 0.28, 10), x: 0.76, y: 0.68, z: -1.42 },
        { geo: new THREE.CylinderGeometry(0.075, 0.075, 0.28, 10), x: -0.76, y: 0.68, z: 1.4 },
        { geo: new THREE.CylinderGeometry(0.075, 0.075, 0.28, 10), x: 0.76, y: 0.68, z: 1.4 },
      ]),
    ),
    steelMat,
  );
  frameMesh.castShadow = true;
  group.add(frameMesh);

  const suvShape = new THREE.Shape();
  suvShape.moveTo(-2.12, 0.64);
  suvShape.lineTo(2.08, 0.64);
  suvShape.lineTo(2.12, 1.24);
  suvShape.lineTo(1.88, 1.94);
  suvShape.lineTo(-0.46, 1.96);
  suvShape.lineTo(-1.04, 1.38);
  suvShape.lineTo(-2.08, 1.26);
  suvShape.lineTo(-2.14, 0.88);
  suvShape.closePath();

  const suvGeo = new THREE.ExtrudeGeometry(suvShape, {
    depth: 1.78,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.045,
    bevelSegments: 2,
  });

  const paintMesh = new THREE.Mesh(
    track(
      mergePartsToGeometry([
        { geo: suvGeo, x: -0.89, ry: Math.PI / 2 },
        { geo: new THREE.BoxGeometry(0.16, 0.11, 0.1), x: -0.96, y: 1.46, z: -0.72 },
        { geo: new THREE.BoxGeometry(0.16, 0.11, 0.1), x: 0.96, y: 1.46, z: -0.72 },
      ]),
    ),
    paintMat,
  );
  paintMesh.castShadow = true;
  paintMesh.receiveShadow = true;
  cabPivot.add(paintMesh);

  const bullCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.74, 0.66, -2.2),
    new THREE.Vector3(-0.68, 1.14, -2.32),
    new THREE.Vector3(0.0, 1.18, -2.34),
    new THREE.Vector3(0.68, 1.14, -2.32),
    new THREE.Vector3(0.74, 0.66, -2.2),
  ]);

  const trimParts: GeoPartSpec[] = [
    { geo: new THREE.BoxGeometry(1.92, 0.24, 0.22), y: 0.68, z: -2.14 },
    { geo: new THREE.BoxGeometry(1.92, 0.24, 0.22), y: 0.68, z: 2.16 },
    { geo: new THREE.BoxGeometry(1.26, 0.34, 0.08), y: 1.06, z: -2.14 },
    { geo: new THREE.TubeGeometry(bullCurve, 18, 0.032, 8, false) },
    { geo: new THREE.BoxGeometry(0.18, 0.06, 1.56), x: -0.98, y: 0.56, z: 0 },
    { geo: new THREE.BoxGeometry(0.18, 0.06, 1.56), x: 0.98, y: 0.56, z: 0 },
    { geo: new THREE.CylinderGeometry(0.048, 0.056, 0.96, 10), x: 0.98, y: 1.48, z: -0.82 },
    { geo: new THREE.BoxGeometry(1.48, 0.06, 2.08), y: 2.02, z: 0.72 },
    { geo: new THREE.BoxGeometry(1.36, 0.08, 0.05), y: 2.1, z: -0.29 },
    { geo: new THREE.BoxGeometry(1.36, 0.08, 0.05), y: 2.1, z: 1.74 },
    { geo: new THREE.BoxGeometry(0.05, 0.08, 2.04), x: -0.71, y: 2.1, z: 0.72 },
    { geo: new THREE.BoxGeometry(0.05, 0.08, 2.04), x: 0.71, y: 2.1, z: 0.72 },
    { geo: new THREE.CylinderGeometry(0.45, 0.45, 0.26, 22), x: 0, y: 1.24, z: 2.24, rx: Math.PI / 2 },
    { geo: new THREE.CylinderGeometry(0.05, 0.055, 0.24, 10), x: -0.56, y: 0.52, z: 2.22, rx: Math.PI / 2 },
  ];
  for (const [fx, fz] of [[-0.94, -1.42], [0.94, -1.42], [-0.94, 1.4], [0.94, 1.4]]) {
    trimParts.push({
      geo: new THREE.TorusGeometry(0.56, 0.065, 8, 16, Math.PI),
      x: fx,
      y: 0.62,
      z: fz,
      ry: Math.PI / 2,
    });
  }
  const trimMesh = new THREE.Mesh(track(mergePartsToGeometry(trimParts)), matteTrimMat);
  trimMesh.castShadow = true;
  cabPivot.add(trimMesh);

  const spareRim = new THREE.Mesh(track(buildOffroadRimGeo(0.25, 0.27)), alloyMat);
  spareRim.rotation.y = Math.PI / 2;
  spareRim.position.set(0, 1.24, 2.25);
  cabPivot.add(spareRim);

  const hooksMesh = new THREE.Mesh(
    track(
      mergePartsToGeometry([
        { geo: new THREE.TorusGeometry(0.055, 0.016, 6, 12), x: -0.52, y: 0.58, z: -2.26 },
        { geo: new THREE.TorusGeometry(0.055, 0.016, 6, 12), x: 0.52, y: 0.58, z: -2.26 },
        { geo: new THREE.TorusGeometry(0.055, 0.016, 6, 12), x: 0.52, y: 0.58, z: 2.26 },
      ]),
    ),
    amberHookMat,
  );
  cabPivot.add(hooksMesh);

  const turboTip = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.042, 0.048, 0.12, 10)),
    turboGlowMat,
  );
  turboTip.rotation.x = Math.PI / 2;
  turboTip.position.set(-0.56, 0.52, 2.3);
  cabPivot.add(turboTip);

  const glassMesh = new THREE.Mesh(
    track(
      mergePartsToGeometry([
        { geo: new THREE.BoxGeometry(1.58, 0.6, 0.05), y: 1.66, z: -0.74, rx: 0.62 },
        { geo: new THREE.BoxGeometry(1.82, 0.44, 2.1), y: 1.64, z: 0.68 },
      ]),
    ),
    glassMat,
  );
  cabPivot.add(glassMesh);

  const interiorMesh = new THREE.Mesh(
    track(
      mergePartsToGeometry([
        { geo: new THREE.BoxGeometry(1.56, 0.22, 0.36), y: 1.32, z: -0.62 },
        { geo: new THREE.TorusGeometry(0.15, 0.02, 6, 14), x: -0.42, y: 1.4, z: -0.4, rx: -0.55 },
        { geo: new THREE.BoxGeometry(0.42, 0.54, 0.34), x: -0.42, y: 1.24, z: 0.08 },
        { geo: new THREE.BoxGeometry(0.42, 0.54, 0.34), x: 0.42, y: 1.24, z: 0.08 },
      ]),
    ),
    interiorMat,
  );
  cabPivot.add(interiorMesh);

  const plate = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.42, 0.12, 0.02)),
    track(
      new THREE.MeshStandardMaterial({
        map: tex.sign('TRAIL·4X4', '#263829', '#f5e6c4', '', false, 0.42 / 0.12),
      }),
    ),
  );
  plate.position.set(0, 0.68, -2.26);
  cabPivot.add(plate);

  const headLampMesh = new THREE.Mesh(
    track(
      mergePartsToGeometry([
        { geo: new THREE.CylinderGeometry(0.11, 0.11, 0.08, 16), x: -0.68, y: 1.08, z: -2.14, rx: Math.PI / 2 },
        { geo: new THREE.CylinderGeometry(0.11, 0.11, 0.08, 16), x: 0.68, y: 1.08, z: -2.14, rx: Math.PI / 2 },
        { geo: new THREE.CylinderGeometry(0.075, 0.075, 0.07, 12), x: -0.32, y: 0.94, z: -2.26, rx: Math.PI / 2 },
        { geo: new THREE.CylinderGeometry(0.075, 0.075, 0.07, 12), x: 0.32, y: 0.94, z: -2.26, rx: Math.PI / 2 },
        { geo: new THREE.BoxGeometry(1.18, 0.065, 0.08), y: 2.08, z: -0.24 },
      ]),
    ),
    headLampMat,
  );
  cabPivot.add(headLampMesh);

  const brakeMats: THREE.MeshStandardMaterial[] = [];
  const reverseMats: THREE.MeshStandardMaterial[] = [];
  for (const tx of [-0.78, 0.78]) {
    const bm = track(tailBrakeMat.clone());
    const rm = track(reverseMat.clone());
    brakeMats.push(bm);
    reverseMats.push(rm);
    const bmMesh = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.24, 0.06)), bm);
    bmMesh.position.set(tx, 1.08, 2.13);
    const rmMesh = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.09, 0.06)), rm);
    rmMesh.position.set(tx, 0.9, 2.13);
    cabPivot.add(bmMesh, rmMesh);
  }

  const headTarget = new THREE.Object3D();
  headTarget.position.set(0, 0.4, -24);
  cabPivot.add(headTarget);
  const headSpot = new THREE.SpotLight(0xfff1cf, 2.0, 46, 0.56, 0.65);
  headSpot.position.set(0, 1.15, -2.22);
  headSpot.target = headTarget;
  cabPivot.add(headSpot);

  const tireGeo = track(new THREE.CylinderGeometry(0.51, 0.51, 0.32, 24));
  tireGeo.rotateZ(Math.PI / 2);
  const rimGeo = track(buildOffroadRimGeo(0.29, 0.33));

  const wheelSpins: THREE.Group[] = [];
  function createWheel(x: number, z: number): THREE.Group {
    const steerPivot = new THREE.Group();
    steerPivot.position.set(x, 0.51, z);
    const spin = new THREE.Group();
    steerPivot.add(spin);
    wheelSpins.push(spin);

    const tire = new THREE.Mesh(tireGeo, tireMat);
    tire.castShadow = true;
    const rim = new THREE.Mesh(rimGeo, alloyMat);
    spin.add(tire, rim);
    group.add(steerPivot);
    return steerPivot;
  }

  const frontSteerL = createWheel(-0.92, -1.42);
  const frontSteerR = createWheel(0.92, -1.42);
  createWheel(-0.92, 1.4);
  createWheel(0.92, 1.4);

  return {
    vehicleType: 'offroad',
    group,
    cabPivot,
    frontSteerL,
    frontSteerR,
    wheelSpins,
    brakeMats,
    reverseMats,
    headLampMat,
    turboGlowMat,
    headSpot,
    headTarget,
  };
}

export function buildVehicleModel(
  vehicleType: VehicleType,
  track: <G extends THREE.BufferGeometry | THREE.Material | THREE.Texture>(obj: G) => G,
  tex: TexCache,
): BoxTruckRig {
  if (vehicleType === 'coupe') {
    return buildSportsCoupeModel(track, tex);
  }
  if (vehicleType === 'offroad') {
    return buildOffroadTruckModel(track, tex);
  }
  return buildBoxTruckModel(track, tex);
}
