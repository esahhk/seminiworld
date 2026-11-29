import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createKnockableStreetlamp,
  LAMP_DESPAWN_DELAY_SEC,
  LAMP_KNOCK_SPEED_THRESHOLD,
  stepStreetlampsPhysics,
  type LampKnockEvent,
} from './streetlampPhysics';

test('streetlamp ignores low-speed contact below threshold and knocks on high-speed hit', () => {
  const lamp = createKnockableStreetlamp(1, 0, 0, 0, 0);
  const events: LampKnockEvent[] = [];

  stepStreetlampsPhysics(
    [lamp],
    { x: 0, y: 0, z: 1.0, vx: 0, vz: -(LAMP_KNOCK_SPEED_THRESHOLD - 1.2), yaw: 0, speed: 3.4 },
    [],
    null,
    1 / 30,
    () => 0,
    (ev) => events.push(ev),
  );
  assert.equal(lamp.status, 'upright');
  assert.equal(events.length, 0);

  stepStreetlampsPhysics(
    [lamp],
    { x: 0, y: 0, z: 1.0, vx: 0, vz: -16, yaw: 0, speed: 16 },
    [],
    null,
    1 / 30,
    () => 0,
    (ev) => events.push(ev),
  );
  assert.equal(lamp.status, 'falling');
  assert.equal(lamp.collider.active, false);
  assert.equal(lamp.scored, true);
  assert.equal(events.length, 1);
  assert.equal(events[0].lampId, 1);
});

test('knocked streetlamp falls to ground, settles, and despawns after delay', () => {
  const lamp = createKnockableStreetlamp(7, 10, 0, 10, Math.PI / 2);
  stepStreetlampsPhysics(
    [lamp],
    { x: 10, y: 0, z: 11.2, vx: 0, vz: -18, yaw: 0, speed: 18 },
    [],
    null,
    1 / 30,
    () => 0,
  );
  assert.equal(lamp.status, 'falling');

  for (let i = 0; i < 120 && lamp.status === 'falling'; i++) {
    stepStreetlampsPhysics([lamp], null, [], null, 1 / 30, () => 0);
  }
  assert.equal(lamp.status, 'fallen');
  assert.ok(Math.abs(lamp.tiltAngle - Math.PI * 0.5) < 0.05);

  const stepsForDespawn = Math.ceil((LAMP_DESPAWN_DELAY_SEC + 0.5) / 0.04);
  let despawned: number[] = [];
  for (let i = 0; i < stepsForDespawn; i++) {
    const out = stepStreetlampsPhysics([lamp], null, [], null, 0.04, () => 0);
    if (out.length > 0) {
      despawned = despawned.concat(out);
    }
  }
  assert.equal(lamp.status, 'despawned');
  assert.deepEqual(despawned, [7]);
});
