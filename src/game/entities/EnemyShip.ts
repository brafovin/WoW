/**
 * EnemyShip - Ship factory pre-wired with an AIMemory block so AISystem
 * can drive it through PATROL -> ALERT -> ATTACK states.
 */

import type { AIMemory, ShipClass, ShipEntity, Vector2 } from '../../types';
import { createShipEntity } from './Ship';
import { WORLD } from '../GameConfig';
import { randRange } from '../../utils/math';

/** Build a few random waypoints spread across the world. */
function randomWaypoints(count: number): Vector2[] {
  const waypoints: Vector2[] = [];
  for (let i = 0; i < count; i++) {
    waypoints.push({
      x: randRange(200, WORLD.width - 200),
      y: randRange(200, WORLD.height - 200),
    });
  }
  return waypoints;
}

/** Factory for an enemy ship entity with an initialized AI state machine. */
export function createEnemyShip(
  id: string,
  shipClass: ShipClass,
  position: Vector2,
  rotation = 0,
): ShipEntity {
  const ship = createShipEntity({ id, shipClass, faction: 'ENEMY', position, rotation });
  const waypoints = randomWaypoints(3);
  const memory: AIMemory = {
    state: 'PATROL',
    target: waypoints[0] ?? { x: position.x, y: position.y },
    targetShipId: null,
    nextDecisionAt: 0,
    waypoints,
    waypointIndex: 0,
  };
  ship.ai = memory;
  return ship;
}
