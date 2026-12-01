import type { Bounds, TruckGear, VehicleType } from '../types/game';
import {
  querySpatialColliderGrid,
  type SimpleCollider,
  type SpatialColliderGrid,
} from './physics';

export interface VehicleSpec {
  id: VehicleType;
  name: string;
  shortName: string;
  tag: string;
  maxFwd: number;
  maxTurbo: number;
  maxRev: number;
  accelFwd: number;
  accelRev: number;
  torqueCurveBase: number;
  torqueCurveDrop: number;
  turboThrust: number;
  footBrake: number;
  parkLockDecel: number;
  handBrakeDecel: number;
  rollingDrag: number;
  aeroDrag: number;
  wheelBase: number;
  maxSteerBase: number;
  maxSteerSpeedDrop: number;
  steerRefSpeed: number;
  steerBlendOn: number;
  steerBlendOff: number;
  driftBoost: number;
  maxAngVel: number;
  angBlend: number;
  latGripHigh: number;
  latGripLow: number;
  driftGrip: number;
  boostDrainRate: number;
  boostRegenActive: number;
  boostRegenIdle: number;
  wheelRadius: number;
  pitchFactor: number;
  pitchMax: number;
  rollFactor: number;
  rollMax: number;
  suspBlend: number;
  groundDamping: number;
  halfWidth: number;
  halfLength: number;
  bodyHeight: number;
  probeOffset: number;
  probeRadius: number;
  margin: number;
  camDistBase: number;
  camDistSpeedMul: number;
  camHeight: number;
  fovSpeedGain: number;
  shadowWidth: number;
  shadowLength: number;
}

export const VEHICLE_ORDER: readonly VehicleType[] = ['truck', 'coupe', 'offroad'];

export const VEHICLE_SPECS: Record<VehicleType, VehicleSpec> = {
  truck: {
    id: 'truck',
    name: '重型厢式卡车',
    shortName: '厢式卡车',
    tag: '重装稳健 · 强撞击惯性',
    maxFwd: 44.0,
    maxTurbo: 62.0,
    maxRev: 16.0,
    accelFwd: 24.5,
    accelRev: 17.5,
    torqueCurveBase: 1.22,
    torqueCurveDrop: 0.6,
    turboThrust: 18.0,
    footBrake: 42.0,
    parkLockDecel: 46.0,
    handBrakeDecel: 29.0,
    rollingDrag: 1.65,
    aeroDrag: 0.011,
    wheelBase: 3.55,
    maxSteerBase: 0.62,
    maxSteerSpeedDrop: 0.28,
    steerRefSpeed: 42.0,
    steerBlendOn: 10.5,
    steerBlendOff: 13.0,
    driftBoost: 1.32,
    maxAngVel: 2.6,
    angBlend: 12.0,
    latGripHigh: 9.8,
    latGripLow: 12.8,
    driftGrip: 2.35,
    boostDrainRate: 0.34,
    boostRegenActive: 0.04,
    boostRegenIdle: 0.22,
    wheelRadius: 0.44,
    pitchFactor: 0.0014,
    pitchMax: 0.055,
    rollFactor: 0.16,
    rollMax: 0.072,
    suspBlend: 9.0,
    groundDamping: 18.0,
    halfWidth: 1.16,
    halfLength: 3.12,
    bodyHeight: 3.05,
    probeOffset: 1.65,
    probeRadius: 1.12,
    margin: 1.95,
    camDistBase: 9.2,
    camDistSpeedMul: 0.085,
    camHeight: 3.85,
    fovSpeedGain: 0.23,
    shadowWidth: 3.6,
    shadowLength: 7.6,
  },
  coupe: {
    id: 'coupe',
    name: '流线性能跑车',
    shortName: '性能跑车',
    tag: '极速推背 · 丝滑长漂移',
    maxFwd: 58.0,
    maxTurbo: 82.0,
    maxRev: 19.0,
    accelFwd: 42.0,
    accelRev: 22.0,
    torqueCurveBase: 1.32,
    torqueCurveDrop: 0.52,
    turboThrust: 26.0,
    footBrake: 62.0,
    parkLockDecel: 58.0,
    handBrakeDecel: 26.0,
    rollingDrag: 1.25,
    aeroDrag: 0.008,
    wheelBase: 2.76,
    maxSteerBase: 0.66,
    maxSteerSpeedDrop: 0.34,
    steerRefSpeed: 56.0,
    steerBlendOn: 15.5,
    steerBlendOff: 18.0,
    driftBoost: 1.56,
    maxAngVel: 3.35,
    angBlend: 16.5,
    latGripHigh: 11.4,
    latGripLow: 13.8,
    driftGrip: 1.55,
    boostDrainRate: 0.26,
    boostRegenActive: 0.05,
    boostRegenIdle: 0.32,
    wheelRadius: 0.35,
    pitchFactor: 0.00075,
    pitchMax: 0.032,
    rollFactor: 0.095,
    rollMax: 0.042,
    suspBlend: 13.5,
    groundDamping: 20.0,
    halfWidth: 0.98,
    halfLength: 2.28,
    bodyHeight: 1.38,
    probeOffset: 1.24,
    probeRadius: 0.94,
    margin: 1.75,
    camDistBase: 7.5,
    camDistSpeedMul: 0.078,
    camHeight: 3.12,
    fovSpeedGain: 0.27,
    shadowWidth: 2.75,
    shadowLength: 5.5,
  },
  offroad: {
    id: 'offroad',
    name: '全地形越野车',
    shortName: '越野车',
    tag: '短轴强扭 · 长行程高抓地',
    maxFwd: 48.0,
    maxTurbo: 68.0,
    maxRev: 22.0,
    accelFwd: 36.5,
    accelRev: 24.0,
    torqueCurveBase: 1.38,
    torqueCurveDrop: 0.68,
    turboThrust: 21.0,
    footBrake: 52.0,
    parkLockDecel: 52.0,
    handBrakeDecel: 34.0,
    rollingDrag: 1.55,
    aeroDrag: 0.01,
    wheelBase: 2.82,
    maxSteerBase: 0.78,
    maxSteerSpeedDrop: 0.26,
    steerRefSpeed: 46.0,
    steerBlendOn: 14.0,
    steerBlendOff: 16.0,
    driftBoost: 1.44,
    maxAngVel: 3.1,
    angBlend: 14.8,
    latGripHigh: 12.6,
    latGripLow: 15.6,
    driftGrip: 2.7,
    boostDrainRate: 0.3,
    boostRegenActive: 0.05,
    boostRegenIdle: 0.28,
    wheelRadius: 0.51,
    pitchFactor: 0.0022,
    pitchMax: 0.078,
    rollFactor: 0.24,
    rollMax: 0.095,
    suspBlend: 7.2,
    groundDamping: 24.0,
    halfWidth: 1.06,
    halfLength: 2.4,
    bodyHeight: 2.15,
    probeOffset: 1.3,
    probeRadius: 1.04,
    margin: 1.85,
    camDistBase: 8.1,
    camDistSpeedMul: 0.08,
    camHeight: 3.32,
    fovSpeedGain: 0.24,
    shadowWidth: 3.05,
    shadowLength: 5.9,
  },
};

export function getVehicleSpec(vehicleType?: VehicleType): VehicleSpec {
  return VEHICLE_SPECS[vehicleType ?? 'truck'] ?? VEHICLE_SPECS.truck;
}

export interface TruckState {
  vehicleType: VehicleType;
  x: number;
  y: number;
  z: number;
  vx: number;
  vz: number;
  yaw: number;
  speed: number;
  steerAngle: number;
  angularVel: number;
  wheelSpin: number;
  pitch: number;
  roll: number;
  braking: boolean;
  reversing: boolean;
  turbo: boolean;
  boostEnergy: number;
  driftAngle: number;
  rpm: number;
  gear: TruckGear;
}

export interface TruckInput {
  gas: number;
  brake: number;
  steer: number;
  handbrake: boolean;
  turbo?: boolean;
  autoReverse?: boolean;
}

export type TruckCollider = SimpleCollider;

export function createTruckState(
  x = 0,
  z = 0,
  yaw = 0,
  gear: TruckGear = 'D',
  vehicleType: VehicleType = 'truck',
): TruckState {
  return {
    vehicleType,
    x,
    y: 0,
    z,
    vx: 0,
    vz: 0,
    yaw,
    speed: 0,
    steerAngle: 0,
    angularVel: 0,
    wheelSpin: 0,
    pitch: 0,
    roll: 0,
    braking: false,
    reversing: false,
    turbo: false,
    boostEnergy: 1,
    driftAngle: 0,
    rpm: 0.14,
    gear,
  };
}

const _truckQueryIndices: number[] = [];

function resolveCircleAabb(
  cx: number,
  cz: number,
  radius: number,
  colliders: readonly TruckCollider[],
  truckY: number,
  bodyHeight: number,
  grid?: SpatialColliderGrid | null,
): [number, number, boolean] {
  let x = cx;
  let z = cz;
  let hit = false;

  const checkCol = (c: TruckCollider) => {
    if (!c.active || truckY + bodyHeight < c.minY || truckY + 0.12 > c.maxY) {
      return;
    }
    const qx = Math.max(c.minX, Math.min(x, c.maxX));
    const qz = Math.max(c.minZ, Math.min(z, c.maxZ));
    const dx = x - qx;
    const dz = z - qz;
    const distSq = dx * dx + dz * dz;
    if (distSq < radius * radius) {
      hit = true;
      if (distSq > 1e-6) {
        const dist = Math.sqrt(distSq);
        const push = radius - dist;
        x += (dx / dist) * push;
        z += (dz / dist) * push;
      } else {
        const ox1 = Math.abs(x - c.minX);
        const ox2 = Math.abs(c.maxX - x);
        const oz1 = Math.abs(z - c.minZ);
        const oz2 = Math.abs(c.maxZ - z);
        const m = Math.min(ox1, ox2, oz1, oz2);
        if (m === ox1) {
          x = c.minX - radius;
        } else if (m === ox2) {
          x = c.maxX + radius;
        } else if (m === oz1) {
          z = c.minZ - radius;
        } else {
          z = c.maxZ + radius;
        }
      }
    }
  };

  if (grid && grid.colliders === colliders) {
    querySpatialColliderGrid(
      grid,
      x - radius - 0.5,
      x + radius + 0.5,
      z - radius - 0.5,
      z + radius + 0.5,
      _truckQueryIndices,
    );
    for (let i = 0; i < _truckQueryIndices.length; i++) {
      checkCol(colliders[_truckQueryIndices[i]]);
    }
  } else {
    for (let i = 0; i < colliders.length; i++) {
      checkCol(colliders[i]);
    }
  }

  return [x, z, hit];
}

export function stepTruckPhysics(
  truck: TruckState,
  input: TruckInput,
  bounds: Bounds,
  colliders: readonly TruckCollider[],
  dt: number,
  grid?: SpatialColliderGrid | null,
  groundYFn?: ((x: number, z: number) => number) | null,
): TruckState {
  const spec = getVehicleSpec(truck.vehicleType);
  const maxFwd = spec.maxFwd;
  const maxTurbo = spec.maxTurbo;
  const maxRev = spec.maxRev;
  const accelFwd = spec.accelFwd;
  const accelRev = spec.accelRev;
  const footBrake = spec.footBrake;
  const parkLockDecel = spec.parkLockDecel;
  const handBrakeDecel = spec.handBrakeDecel;
  const rollingDrag = spec.rollingDrag;
  const aeroDrag = spec.aeroDrag;
  const wheelBase = spec.wheelBase;

  const gas = Math.max(0, Math.min(1, input.gas));
  const brake = Math.max(0, Math.min(1, input.brake));
  const st = Math.max(-1, Math.min(1, input.steer));
  const autoReverse = input.autoReverse ?? true;

  const fx0 = -Math.sin(truck.yaw);
  const fz0 = -Math.cos(truck.yaw);

  let vx = truck.vx;
  let vz = truck.vz;
  if (Math.abs(vx) < 1e-6 && Math.abs(vz) < 1e-6 && Math.abs(truck.speed) > 1e-6) {
    vx = fx0 * truck.speed;
    vz = fz0 * truck.speed;
  }

  let vLong = vx * fx0 + vz * fz0;
  const vLong0 = vLong;

  let boostEnergy = truck.boostEnergy ?? 1;
  const wantTurbo = Boolean(input.turbo) && truck.gear === 'D' && gas > 0.1;
  const turboActive = wantTurbo && boostEnergy > 0.04;
  if (turboActive) {
    boostEnergy = Math.max(0, boostEnergy - dt * spec.boostDrainRate);
  } else {
    boostEnergy = Math.min(
      1,
      boostEnergy + dt * (wantTurbo ? spec.boostRegenActive : spec.boostRegenIdle),
    );
  }

  let braking = false;
  let longAccel = 0;

  if (truck.gear === 'P') {
    braking = Math.abs(vLong) > 0.08 || brake > 0.05;
    const dec = parkLockDecel * dt;
    vLong = Math.abs(vLong) <= dec ? 0 : vLong - Math.sign(vLong) * dec;
    vx *= Math.exp(-16 * dt);
    vz *= Math.exp(-16 * dt);
  } else if (input.handbrake) {
    braking = Math.abs(vLong) > 0.08 || brake > 0.05;
    const dec = handBrakeDecel * dt;
    if (Math.abs(vLong) <= dec) {
      vLong = 0;
    } else {
      longAccel = -Math.sign(vLong) * handBrakeDecel;
      vLong -= Math.sign(vLong) * dec;
    }
  } else if (brake > 0.04) {
    if (vLong > 0.25) {
      braking = true;
      const dec = footBrake * brake * dt;
      longAccel = -footBrake * brake;
      vLong = Math.max(0, vLong - dec);
    } else if (truck.gear === 'D' && autoReverse) {
      longAccel = -accelRev * brake * 0.88;
      vLong = Math.max(-maxRev * 0.9, vLong + longAccel * dt);
    } else if (truck.gear === 'R' && gas < 0.05) {
      braking = Math.abs(vLong) > 0.1;
      const dec = footBrake * brake * dt;
      vLong = Math.abs(vLong) <= dec ? 0 : vLong - Math.sign(vLong) * dec;
    } else {
      braking = Math.abs(vLong) > 0.08;
      const dec = footBrake * brake * dt;
      vLong = Math.abs(vLong) <= dec ? 0 : vLong - Math.sign(vLong) * dec;
    }
  } else if (truck.gear === 'D' && gas > 0.04) {
    if (vLong < -0.25) {
      braking = true;
      longAccel = footBrake * gas;
      vLong = Math.min(0, vLong + longAccel * dt);
    } else {
      const cap = turboActive ? maxTurbo : maxFwd;
      const ratio = Math.max(0, Math.min(1, vLong / cap));
      const torqueCurve = spec.torqueCurveBase - ratio * spec.torqueCurveDrop;
      const thrust = (accelFwd * torqueCurve + (turboActive ? spec.turboThrust : 0)) * gas;
      longAccel = thrust;
      vLong = Math.min(cap, vLong + thrust * dt);
    }
  } else if (truck.gear === 'R' && gas > 0.04) {
    if (vLong > 0.25) {
      braking = true;
      longAccel = -footBrake * gas;
      vLong = Math.max(0, vLong + longAccel * dt);
    } else {
      longAccel = -accelRev * gas;
      vLong = Math.max(-maxRev, vLong + longAccel * dt);
    }
  } else {
    const drop = (rollingDrag + Math.abs(vLong) * 0.09 + vLong * vLong * aeroDrag) * dt;
    if (Math.abs(vLong) <= drop) {
      vLong = 0;
    } else {
      vLong -= Math.sign(vLong) * drop;
    }
  }

  const speedFactor = Math.min(1, Math.abs(vLong) / spec.steerRefSpeed);
  const maxSteer = spec.maxSteerBase - speedFactor * spec.maxSteerSpeedDrop;
  const targetSteer = st * maxSteer;
  const steerBlend = Math.min(
    1,
    dt * (Math.abs(st) > 0.05 ? spec.steerBlendOn : spec.steerBlendOff),
  );
  const steerAngle = truck.steerAngle + (targetSteer - truck.steerAngle) * steerBlend;

  const dvLong = vLong - vLong0;
  vx += fx0 * dvLong;
  vz += fz0 * dvLong;

  let yaw = truck.yaw;
  let angularVel = truck.angularVel ?? 0;
  if (Math.abs(vLong) > 0.08 && truck.gear !== 'P') {
    const rawAng = (vLong / wheelBase) * Math.tan(steerAngle);
    const driftBoost = input.handbrake && Math.abs(steerAngle) > 0.05 ? spec.driftBoost : 1.0;
    const clampedAng = Math.max(-spec.maxAngVel, Math.min(spec.maxAngVel, rawAng * driftBoost));
    angularVel += (clampedAng - angularVel) * Math.min(1, dt * spec.angBlend);
    yaw += angularVel * dt;
  } else {
    angularVel *= Math.exp(-12 * dt);
  }

  const fx = -Math.sin(yaw);
  const fz = -Math.cos(yaw);
  const rx = Math.cos(yaw);
  const rz = -Math.sin(yaw);

  const postVLong = vx * fx + vz * fz;
  let postVLat = vx * rx + vz * rz;
  const latGrip = input.handbrake
    ? spec.driftGrip
    : Math.abs(postVLong) > 12
      ? spec.latGripHigh
      : spec.latGripLow;
  postVLat *= Math.exp(-latGrip * dt);

  vx = fx * postVLong + rx * postVLat;
  vz = fz * postVLong + rz * postVLat;

  let nx = truck.x + vx * dt;
  let nz = truck.z + vz * dt;

  const margin = spec.margin;
  const minX = bounds.minX + margin;
  const maxX = bounds.maxX - margin;
  const minZ = bounds.minZ + margin;
  const maxZ = bounds.maxZ - margin;
  let pushX = 0;
  let pushZ = 0;
  let anyHit = false;

  if (nx < minX) {
    pushX += minX - nx;
    nx = minX;
    anyHit = true;
  } else if (nx > maxX) {
    pushX += maxX - nx;
    nx = maxX;
    anyHit = true;
  }
  if (nz < minZ) {
    pushZ += minZ - nz;
    nz = minZ;
    anyHit = true;
  } else if (nz > maxZ) {
    pushZ += maxZ - nz;
    nz = maxZ;
    anyHit = true;
  }

  const targetGroundY = groundYFn ? groundYFn(nx, nz) : truck.y;
  const nextY = groundYFn
    ? truck.y + (targetGroundY - truck.y) * Math.min(1, dt * spec.groundDamping)
    : truck.y;

  const halfProbe = spec.probeOffset;
  const probeRadius = spec.probeRadius;
  for (const offset of [halfProbe, 0, -halfProbe]) {
    const px = nx + fx * offset;
    const pz = nz + fz * offset;
    const [rX, rZ, hit] = resolveCircleAabb(
      px,
      pz,
      probeRadius,
      colliders,
      nextY,
      spec.bodyHeight,
      grid,
    );
    if (hit) {
      const dxp = rX - px;
      const dzp = rZ - pz;
      nx += dxp;
      nz += dzp;
      pushX += dxp;
      pushZ += dzp;
      anyHit = true;
    }
  }

  if (anyHit) {
    const pLen = Math.hypot(pushX, pushZ);
    if (pLen > 1e-5) {
      const pnx = pushX / pLen;
      const pnz = pushZ / pLen;
      const vn = vx * pnx + vz * pnz;
      if (vn < 0) {
        vx -= pnx * vn * 1.06;
        vz -= pnz * vn * 1.06;
      }
      vx *= 0.92;
      vz *= 0.92;
    } else {
      vx *= 0.72;
      vz *= 0.72;
    }
  }

  const cleanVx = Math.abs(vx) < 1e-9 ? 0 : vx;
  const cleanVz = Math.abs(vz) < 1e-9 ? 0 : vz;
  const finalVLong = cleanVx * fx + cleanVz * fz;
  const finalVLat = cleanVx * rx + cleanVz * rz;
  const speed = Math.abs(finalVLong) < 1e-9 ? 0 : finalVLong;
  const driftAngle =
    Math.abs(finalVLong) > 3.0 ? Math.atan2(finalVLat, Math.abs(finalVLong)) : 0;

  const targetPitch = Math.max(-spec.pitchMax, Math.min(spec.pitchMax, -longAccel * spec.pitchFactor));
  const targetRoll = Math.max(
    -spec.rollMax,
    Math.min(
      spec.rollMax,
      steerAngle * Math.min(1, Math.abs(speed) / 14) * Math.sign(speed || 1) * spec.rollFactor,
    ),
  );
  const suspBlend = Math.min(1, dt * spec.suspBlend);
  const pitch = truck.pitch + (targetPitch - truck.pitch) * suspBlend;
  const roll = truck.roll + (targetRoll - truck.roll) * suspBlend;
  const wheelSpin = truck.wheelSpin + (speed / spec.wheelRadius) * dt;
  const rpmTarget =
    truck.gear === 'P'
      ? 0.12
      : Math.min(
          1,
          0.16 + (Math.abs(speed) / (turboActive ? maxTurbo : maxFwd)) * 0.78 + gas * 0.14,
        );
  const rpm = (truck.rpm ?? 0.14) + (rpmTarget - (truck.rpm ?? 0.14)) * Math.min(1, dt * 8.0);

  return {
    vehicleType: spec.id,
    x: nx,
    y: nextY,
    z: nz,
    vx: cleanVx,
    vz: cleanVz,
    yaw,
    speed,
    steerAngle,
    angularVel,
    wheelSpin,
    pitch,
    roll,
    braking,
    reversing: truck.gear === 'R' || speed < -0.18,
    turbo: turboActive,
    boostEnergy,
    driftAngle,
    rpm,
    gear: truck.gear,
  };
}

export function isTruckClearAt(
  x: number,
  z: number,
  yaw: number,
  bounds: Bounds,
  colliders: readonly TruckCollider[],
  grid?: SpatialColliderGrid | null,
  groundY = 0,
  vehicleType: VehicleType = 'truck',
): boolean {
  const spec = getVehicleSpec(vehicleType);
  const margin = spec.margin + 0.45;
  if (
    x < bounds.minX + margin ||
    x > bounds.maxX - margin ||
    z < bounds.minZ + margin ||
    z > bounds.maxZ - margin
  ) {
    return false;
  }
  const fx = -Math.sin(yaw);
  const fz = -Math.cos(yaw);
  const offsetDist = spec.probeOffset + 0.15;
  const probeR = spec.probeRadius + 0.2;
  for (const offset of [offsetDist, 0, -offsetDist]) {
    const px = x + fx * offset;
    const pz = z + fz * offset;
    const [, , hit] = resolveCircleAabb(
      px,
      pz,
      probeR,
      colliders,
      groundY,
      spec.bodyHeight,
      grid,
    );
    if (hit) {
      return false;
    }
  }
  return true;
}

export function findTruckSummonPose(
  playerX: number,
  playerZ: number,
  playerYaw: number,
  bounds: Bounds,
  colliders: readonly TruckCollider[],
  roadCenters: readonly { x: number; z: number; yaw: number }[] = [],
  grid?: SpatialColliderGrid | null,
  groundYFn?: ((x: number, z: number) => number) | null,
  vehicleType: VehicleType = 'truck',
): { x: number; z: number; yaw: number } {
  const fx = -Math.sin(playerYaw);
  const fz = -Math.cos(playerYaw);
  const rx = Math.cos(playerYaw);
  const rz = -Math.sin(playerYaw);

  const candidates: { x: number; z: number; yaw: number }[] = [
    { x: playerX + fx * 5.2 + rx * 1.4, z: playerZ + fz * 5.2 + rz * 1.4, yaw: playerYaw },
    { x: playerX + fx * 5.2 - rx * 1.4, z: playerZ + fz * 5.2 - rz * 1.4, yaw: playerYaw },
    { x: playerX + rx * 4.2, z: playerZ + rz * 4.2, yaw: playerYaw },
    { x: playerX - rx * 4.2, z: playerZ - rz * 4.2, yaw: playerYaw },
    { x: playerX - fx * 5.2, z: playerZ - fz * 5.2, yaw: playerYaw },
  ];

  for (const c of candidates) {
    const gy = groundYFn ? groundYFn(c.x, c.z) : 0;
    if (isTruckClearAt(c.x, c.z, c.yaw, bounds, colliders, grid, gy, vehicleType)) {
      return c;
    }
  }

  let bestRoad: { x: number; z: number; yaw: number } | null = null;
  let bestDist = Infinity;
  for (const rp of roadCenters) {
    const gy = groundYFn ? groundYFn(rp.x, rp.z) : 0;
    if (!isTruckClearAt(rp.x, rp.z, rp.yaw, bounds, colliders, grid, gy, vehicleType)) {
      continue;
    }
    const d = Math.hypot(rp.x - playerX, rp.z - playerZ);
    if (d > 2.8 && d < bestDist) {
      bestDist = d;
      bestRoad = rp;
    }
  }
  if (bestRoad) {
    return bestRoad;
  }

  return {
    x: Math.max(bounds.minX + 4, Math.min(bounds.maxX - 4, playerX)),
    z: Math.max(bounds.minZ + 4, Math.min(bounds.maxZ - 4, playerZ + 4.5)),
    yaw: playerYaw,
  };
}
