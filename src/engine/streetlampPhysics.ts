import type { VehicleType } from '../types/game';
import {
  querySpatialColliderGrid,
  type SimpleCollider,
  type SpatialColliderGrid,
} from './physics';

export type StreetlampStatus = 'upright' | 'falling' | 'fallen' | 'despawned';

export interface KnockableStreetlamp {
  id: number;
  x: number;
  y: number;
  z: number;
  ry: number;
  height: number;
  status: StreetlampStatus;
  tiltAngle: number;
  tiltDirX: number;
  tiltDirZ: number;
  angVel: number;
  velX: number;
  velZ: number;
  fallenTimer: number;
  scored: boolean;
  collider: SimpleCollider;
}

export interface LampImpactTruck {
  vehicleType?: VehicleType;
  x: number;
  y: number;
  z: number;
  vx: number;
  vz: number;
  yaw: number;
  speed: number;
}

export interface LampKnockEvent {
  lampId: number;
  impactSpeed: number;
}

export const LAMP_DESPAWN_DELAY_SEC = 8.0;
export const LAMP_KNOCK_SPEED_THRESHOLD = 4.6;

export function createKnockableStreetlamp(
  id: number,
  x: number,
  y: number,
  z: number,
  ry: number,
  height = 4.8,
): KnockableStreetlamp {
  return {
    id,
    x,
    y,
    z,
    ry,
    height,
    status: 'upright',
    tiltAngle: 0,
    tiltDirX: Math.cos(ry),
    tiltDirZ: -Math.sin(ry),
    angVel: 0,
    velX: 0,
    velZ: 0,
    fallenTimer: 0,
    scored: false,
    collider: {
      minX: x - 0.24,
      maxX: x + 0.24,
      minZ: z - 0.24,
      maxZ: z + 0.24,
      minY: y,
      maxY: y + height,
      active: true,
    },
  };
}

const _lampQueryOut: number[] = [];

function checkTipWallCollision(
  x: number,
  z: number,
  y: number,
  ownCollider: SimpleCollider,
  colliders: readonly SimpleCollider[],
  grid?: SpatialColliderGrid | null,
): [number, number, boolean] {
  let outX = x;
  let outZ = z;
  let hit = false;
  const r = 0.28;

  const testCol = (c: SimpleCollider) => {
    if (c === ownCollider || !c.active || y > c.maxY || y + 0.4 < c.minY) {
      return;
    }
    if (outX + r > c.minX && outX - r < c.maxX && outZ + r > c.minZ && outZ - r < c.maxZ) {
      const ox1 = outX + r - c.minX;
      const ox2 = c.maxX - (outX - r);
      const oz1 = outZ + r - c.minZ;
      const oz2 = c.maxZ - (outZ - r);
      const minO = Math.min(ox1, ox2, oz1, oz2);
      if (minO === ox1) {
        outX = c.minX - r;
      } else if (minO === ox2) {
        outX = c.maxX + r;
      } else if (minO === oz1) {
        outZ = c.minZ - r;
      } else {
        outZ = c.maxZ + r;
      }
      hit = true;
    }
  };

  if (grid && grid.colliders === colliders) {
    querySpatialColliderGrid(grid, outX - 1, outX + 1, outZ - 1, outZ + 1, _lampQueryOut);
    for (let i = 0; i < _lampQueryOut.length; i++) {
      testCol(colliders[_lampQueryOut[i]]);
    }
  } else {
    for (let i = 0; i < colliders.length; i++) {
      testCol(colliders[i]);
    }
  }

  return [outX, outZ, hit];
}

export function stepStreetlampsPhysics(
  lamps: KnockableStreetlamp[],
  truck: LampImpactTruck | null,
  colliders: readonly SimpleCollider[],
  grid: SpatialColliderGrid | null,
  dt: number,
  groundYFn: (x: number, z: number) => number,
  onKnock?: (ev: LampKnockEvent) => void,
): number[] {
  const despawnedIds: number[] = [];
  const stepDt = Math.min(0.05, Math.max(0, dt));
  if (stepDt <= 0) {
    return despawnedIds;
  }

  const rx = truck ? Math.cos(truck.yaw) : 1;
  const rz = truck ? -Math.sin(truck.yaw) : 0;
  const bx = truck ? Math.sin(truck.yaw) : 0;
  const bz = truck ? Math.cos(truck.yaw) : 1;
  const truckSpeed = truck ? Math.hypot(truck.vx, truck.vz) : 0;

  const hitHalfW =
    truck?.vehicleType === 'coupe' ? 1.18 : truck?.vehicleType === 'offroad' ? 1.28 : 1.38;
  const hitHalfL =
    truck?.vehicleType === 'coupe' ? 2.52 : truck?.vehicleType === 'offroad' ? 2.65 : 3.35;

  for (let i = 0; i < lamps.length; i++) {
    const lamp = lamps[i];
    if (lamp.status === 'despawned') {
      continue;
    }

    if (lamp.status === 'upright') {
      if (truck && truckSpeed >= LAMP_KNOCK_SPEED_THRESHOLD) {
        const dx = lamp.x - truck.x;
        const dz = lamp.z - truck.z;
        if (Math.abs(dx) < 4.5 && Math.abs(dz) < 4.5 && Math.abs(lamp.y - truck.y) < 2.8) {
          const lx = dx * rx + dz * rz;
          const lz = dx * bx + dz * bz;
          if (Math.abs(lx) < hitHalfW && lz > -hitHalfL && lz < hitHalfL) {
            lamp.status = 'falling';
            lamp.collider.active = false;
            const vLen = Math.max(0.01, truckSpeed);
            const pushDirX = truck.vx / vLen * 0.78 + (dx / Math.max(0.4, Math.hypot(dx, dz))) * 0.22;
            const pushDirZ = truck.vz / vLen * 0.78 + (dz / Math.max(0.4, Math.hypot(dx, dz))) * 0.22;
            const pLen = Math.max(0.01, Math.hypot(pushDirX, pushDirZ));
            lamp.tiltDirX = pushDirX / pLen;
            lamp.tiltDirZ = pushDirZ / pLen;
            lamp.angVel = Math.min(8.8, 2.5 + truckSpeed * 0.18);
            lamp.velX = lamp.tiltDirX * Math.min(6.5, truckSpeed * 0.22);
            lamp.velZ = lamp.tiltDirZ * Math.min(6.5, truckSpeed * 0.22);
            lamp.tiltAngle = 0.08;
            if (!lamp.scored) {
              lamp.scored = true;
              onKnock?.({ lampId: lamp.id, impactSpeed: truckSpeed });
            }
          }
        }
      }
      continue;
    }

    if (lamp.status === 'falling') {
      const gravTorque = (9.8 / (lamp.height * 0.48)) * Math.sin(Math.max(0.24, lamp.tiltAngle));
      lamp.angVel += gravTorque * stepDt * 1.9;
      lamp.tiltAngle += lamp.angVel * stepDt;

      lamp.x += lamp.velX * stepDt;
      lamp.z += lamp.velZ * stepDt;
      lamp.velX *= Math.exp(-3.4 * stepDt);
      lamp.velZ *= Math.exp(-3.4 * stepDt);

      const sinT = Math.sin(lamp.tiltAngle);
      const cosT = Math.cos(lamp.tiltAngle);
      const tipX = lamp.x + lamp.tiltDirX * lamp.height * sinT;
      const tipZ = lamp.z + lamp.tiltDirZ * lamp.height * sinT;
      const tipY = lamp.y + lamp.height * Math.max(0, cosT);

      const [cTipX, cTipZ, hitWall] = checkTipWallCollision(
        tipX,
        tipZ,
        tipY,
        lamp.collider,
        colliders,
        grid,
      );
      if (hitWall) {
        lamp.x += (cTipX - tipX) * 0.85;
        lamp.z += (cTipZ - tipZ) * 0.85;
        lamp.velX *= -0.25;
        lamp.velZ *= -0.25;
        lamp.angVel *= 0.68;
      }

      const baseGround = groundYFn(lamp.x, lamp.z);
      const tipGround = groundYFn(cTipX, cTipZ);
      if (lamp.y < baseGround) {
        lamp.y = baseGround;
      }
      const targetMaxTilt =
        Math.PI * 0.5 - Math.atan2(Math.max(-0.2, tipGround - lamp.y), lamp.height);

      if (lamp.tiltAngle >= targetMaxTilt) {
        lamp.tiltAngle = targetMaxTilt;
        if (lamp.angVel > 2.2) {
          lamp.angVel = -lamp.angVel * 0.24;
        } else {
          lamp.angVel = 0;
          lamp.velX = 0;
          lamp.velZ = 0;
          lamp.status = 'fallen';
          lamp.fallenTimer = 0;
        }
      }
      continue;
    }

    if (lamp.status === 'fallen') {
      lamp.fallenTimer += stepDt;
      if (lamp.fallenTimer >= LAMP_DESPAWN_DELAY_SEC) {
        lamp.status = 'despawned';
        despawnedIds.push(lamp.id);
      }
    }
  }

  return despawnedIds;
}
