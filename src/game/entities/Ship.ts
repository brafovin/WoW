/**
 * Ship - base factory for creating a ship entity. The game loop is
 * functional/data-oriented, so "entities" are plain objects; the class
 * style here is used only for the shared construction logic.
 */

import type { Faction, ShipClass, ShipEntity, Vector2 } from '../../types';
import { SHIP_STATS } from '../GameConfig';

/** Options accepted by the ship factory. */
export interface CreateShipOptions {
  id: string;
  shipClass: ShipClass;
  faction: Faction;
  position: Vector2;
  rotation?: number;
}

/**
 * Build a fresh ShipEntity with stats pulled from GameConfig.
 * Subclasses (PlayerShip / EnemyShip) only differ by their input source:
 * the player writes to `input` directly, the AI system writes to it via
 * the AI finite state machine.
 */
export function createShipEntity(opts: CreateShipOptions): ShipEntity {
  const stats = SHIP_STATS[opts.shipClass];
  return {
    id: opts.id,
    type: 'SHIP',
    shipClass: opts.shipClass,
    faction: opts.faction,
    position: { ...opts.position },
    velocity: { x: 0, y: 0 },
    rotation: opts.rotation ?? 0,
    radius: stats.radius,
    hp: stats.maxHp,
    maxHp: stats.maxHp,
    stats,
    reloadTimer: 0,
    input: { throttle: 0, steer: 0, firing: false },
    ai: null,
    alive: true,
    sinkTimer: 0,
  };
}
