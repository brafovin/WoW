/**
 * PlayerShip - thin wrapper around the Ship factory that tags the entity
 * as faction=PLAYER and wires up initial zero-input. Controls are pushed
 * into `ship.input` from the React HUD via useTouchControls.
 */

import type { ShipClass, ShipEntity, Vector2 } from '../../types';
import { createShipEntity } from './Ship';

/** Create a player ship positioned at `position`. */
export function createPlayerShip(
  id: string,
  shipClass: ShipClass,
  position: Vector2,
  rotation = 0,
): ShipEntity {
  return createShipEntity({ id, shipClass, faction: 'PLAYER', position, rotation });
}

/**
 * Apply a joystick vector and a firing flag to a player ship's input
 * channel. Called from the touch-controls hook every frame.
 */
export function applyPlayerInput(
  ship: ShipEntity,
  joystick: { x: number; y: number; magnitude: number },
  firing: boolean,
): void {
  // Throttle comes from joystick magnitude so holding center = idle.
  ship.input.throttle = Math.min(1, joystick.magnitude);
  // Steer is the horizontal axis: -1 = port, +1 = starboard.
  ship.input.steer = joystick.x;
  ship.input.firing = firing;
}
