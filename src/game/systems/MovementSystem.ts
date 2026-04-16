/**
 * MovementSystem - updates ship rotation/velocity/position from the
 * `input` block (throttle and steer) and advances projectiles.
 * All deltas are multiplied by `dt` so physics stay frame-rate-independent.
 */

import type { GameEntity, ShipEntity, ProjectileEntity } from '../../types';
import { WORLD } from '../GameConfig';
import { clamp, fromAngle } from '../../utils/math';

/** Advance one simulation step for every movable entity. */
export function updateMovement(entities: GameEntity[], dt: number): void {
  for (const e of entities) {
    if (!e.alive) continue;
    if (e.type === 'SHIP') updateShip(e, dt);
    else if (e.type === 'PROJECTILE') updateProjectile(e, dt);
  }
}

/** Apply throttle, steering and translate the ship. */
function updateShip(ship: ShipEntity, dt: number): void {
  if (ship.hp <= 0) {
    // Sinking animation - decelerate smoothly, no user control.
    ship.velocity.x *= 0.95;
    ship.velocity.y *= 0.95;
    ship.position.x += ship.velocity.x * dt;
    ship.position.y += ship.velocity.y * dt;
    ship.sinkTimer += dt;
    return;
  }

  const { stats, input } = ship;

  // Steering turns the ship only when actually moving (WoW-style inertia).
  const turnFactor = clamp(ship.input.throttle, 0.15, 1);
  ship.rotation += input.steer * stats.turnRate * turnFactor * dt;

  // Target velocity along the facing vector, scaled by throttle.
  const dir = fromAngle(ship.rotation);
  const targetSpeed = stats.maxSpeed * input.throttle;
  const targetVx = dir.x * targetSpeed;
  const targetVy = dir.y * targetSpeed;

  // Smoothly approach the target velocity (acceleration ~ maxSpeed/2 per s).
  const accel = stats.maxSpeed * 2;
  const dvx = targetVx - ship.velocity.x;
  const dvy = targetVy - ship.velocity.y;
  const dvLen = Math.hypot(dvx, dvy);
  if (dvLen > 0) {
    const step = Math.min(accel * dt, dvLen);
    ship.velocity.x += (dvx / dvLen) * step;
    ship.velocity.y += (dvy / dvLen) * step;
  }

  ship.position.x += ship.velocity.x * dt;
  ship.position.y += ship.velocity.y * dt;

  // Clamp to world bounds so ships can't leave the arena.
  ship.position.x = clamp(ship.position.x, stats.radius, WORLD.width - stats.radius);
  ship.position.y = clamp(ship.position.y, stats.radius, WORLD.height - stats.radius);
}

/** Translate a projectile and track range. */
function updateProjectile(p: ProjectileEntity, dt: number): void {
  const dx = p.velocity.x * dt;
  const dy = p.velocity.y * dt;
  p.position.x += dx;
  p.position.y += dy;
  p.distanceTraveled += Math.hypot(dx, dy);
  p.lifetime += dt;
  if (p.distanceTraveled >= p.maxDistance) {
    p.alive = false;
  }
  if (
    p.position.x < 0 ||
    p.position.y < 0 ||
    p.position.x > WORLD.width ||
    p.position.y > WORLD.height
  ) {
    p.alive = false;
  }
}
