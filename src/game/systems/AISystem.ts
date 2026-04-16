/**
 * AISystem - three-state FSM driving enemy ships:
 *   PATROL  -> chase random waypoints
 *   ALERT   -> player within sightRadius: rotate to face, throttle up
 *   ATTACK  -> player within attackRadius: open fire, kite at kiteDistance
 *
 * The system mutates `ship.input` so MovementSystem / CombatSystem
 * treat AI ships uniformly with player ships.
 */

import type { GameEntity, ShipEntity, Vector2 } from '../../types';
import { AI, WORLD } from '../GameConfig';
import { angleDiff, angleOf, distance, randRange, sub } from '../../utils/math';

/**
 * Run one AI tick across all enemy ships in the entity list.
 * `playerId` is used to resolve the current target position.
 */
export function updateAI(entities: GameEntity[], dt: number, playerId: string | null): void {
  const player = entities.find(
    (e) => e.id === playerId && e.type === 'SHIP' && e.alive && e.hp > 0,
  ) as ShipEntity | undefined;

  for (const e of entities) {
    if (e.type !== 'SHIP' || e.faction !== 'ENEMY' || !e.ai) continue;
    if (e.hp <= 0) {
      // Dead ships emit no input.
      e.input.throttle = 0;
      e.input.steer = 0;
      e.input.firing = false;
      continue;
    }
    tickShip(e, dt, player);
  }
}

/** Per-ship AI update. */
function tickShip(ship: ShipEntity, dt: number, player: ShipEntity | undefined): void {
  const ai = ship.ai;
  if (!ai) return;
  ai.nextDecisionAt = Math.max(0, ai.nextDecisionAt - dt);

  // ---- State transitions ------------------------------------------------
  if (player) {
    const dist = distance(ship.position, player.position);
    if (dist <= AI.attackRadius) {
      ai.state = 'ATTACK';
      ai.targetShipId = player.id;
    } else if (dist <= AI.sightRadius) {
      ai.state = 'ALERT';
      ai.targetShipId = player.id;
    } else if (ai.state !== 'PATROL') {
      ai.state = 'PATROL';
      ai.targetShipId = null;
    }
  } else if (ai.state !== 'PATROL') {
    ai.state = 'PATROL';
    ai.targetShipId = null;
  }

  // ---- State behaviour --------------------------------------------------
  switch (ai.state) {
    case 'PATROL':
      runPatrol(ship, dt);
      break;
    case 'ALERT':
      if (player) runAlert(ship, player);
      break;
    case 'ATTACK':
      if (player) runAttack(ship, player);
      break;
  }
}

/** Drive toward the current waypoint; pick a new one on arrival. */
function runPatrol(ship: ShipEntity, dt: number): void {
  const ai = ship.ai;
  if (!ai) return;
  const wp = ai.waypoints[ai.waypointIndex];
  if (!wp || distance(ship.position, wp) < 60) {
    ai.waypointIndex = (ai.waypointIndex + 1) % Math.max(1, ai.waypoints.length);
    ai.waypoints[ai.waypointIndex] = randomWaypoint();
  }
  const target = ai.waypoints[ai.waypointIndex] ?? ship.position;
  steerTowards(ship, target);
  ship.input.throttle = 0.55;
  ship.input.firing = false;
  // Avoid shooting idly - no target.
  void dt;
}

/** Orient toward the player and speed up, but don't fire yet. */
function runAlert(ship: ShipEntity, player: ShipEntity): void {
  steerTowards(ship, player.position);
  ship.input.throttle = 0.8;
  ship.input.firing = false;
}

/** Close to `kiteDistance`, fire when roughly aligned with target. */
function runAttack(ship: ShipEntity, player: ShipEntity): void {
  const dist = distance(ship.position, player.position);
  // Predict the target's position using simple lead.
  const lead: Vector2 = {
    x: player.position.x + player.velocity.x * AI.aimLead,
    y: player.position.y + player.velocity.y * AI.aimLead,
  };
  steerTowards(ship, lead);

  if (dist > AI.kiteDistance * 1.3) {
    ship.input.throttle = 0.8;
  } else if (dist < AI.kiteDistance * 0.7) {
    // Too close - slow down so broadside stays useful.
    ship.input.throttle = 0.25;
  } else {
    ship.input.throttle = 0.5;
  }

  // Fire only when we are roughly facing the target (+/- 15 degrees).
  const toTarget = angleOf(sub(lead, ship.position));
  const delta = Math.abs(angleDiff(ship.rotation, toTarget));
  ship.input.firing = delta < 0.26;
}

/** Mutate steering input to rotate the ship toward `target`. */
function steerTowards(ship: ShipEntity, target: Vector2): void {
  const desired = angleOf(sub(target, ship.position));
  const delta = angleDiff(ship.rotation, desired);
  // Convert angular error (radians) to a -1..1 steer channel.
  const steer = Math.max(-1, Math.min(1, delta / 0.6));
  ship.input.steer = steer;
}

/** Pick a fresh random waypoint inside the world bounds. */
function randomWaypoint(): Vector2 {
  return {
    x: randRange(200, WORLD.width - 200),
    y: randRange(200, WORLD.height - 200),
  };
}
