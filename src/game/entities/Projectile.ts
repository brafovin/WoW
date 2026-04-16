/**
 * Projectile - cannon shells / torpedoes. Travel in a straight line at
 * constant velocity until they exceed max range or hit something.
 */

import type { Faction, ProjectileEntity, Vector2 } from '../../types';
import { fromAngle, scale } from '../../utils/math';

let nextId = 1;
/** Simple monotonic id factory for projectiles. */
export function nextProjectileId(): string {
  nextId += 1;
  return `proj_${nextId}`;
}

/** Parameters for spawning a projectile. */
export interface CreateProjectileOptions {
  origin: Vector2;
  angle: number;
  speed: number;
  damage: number;
  maxDistance: number;
  ownerId: string;
  faction: Faction;
  radius?: number;
}

/** Instantiate a fresh ProjectileEntity at the given muzzle. */
export function createProjectile(opts: CreateProjectileOptions): ProjectileEntity {
  const dir = fromAngle(opts.angle);
  const velocity = scale(dir, opts.speed);
  return {
    id: nextProjectileId(),
    type: 'PROJECTILE',
    position: { x: opts.origin.x, y: opts.origin.y },
    velocity,
    rotation: opts.angle,
    radius: opts.radius ?? 6,
    damage: opts.damage,
    ownerId: opts.ownerId,
    faction: opts.faction,
    distanceTraveled: 0,
    maxDistance: opts.maxDistance,
    alive: true,
    lifetime: 0,
  };
}
