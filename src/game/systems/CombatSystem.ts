/**
 * CombatSystem - handles firing, projectile vs ship collisions, damage,
 * sinking and victory/defeat detection. Keeps mutations local to the
 * passed-in entity list so the caller can persist the new snapshot
 * into the Zustand store.
 */

import type { DamageNumber, GameEntity, ShipEntity } from '../../types';
import { circleVsCircle } from '../../utils/collision';
import { createProjectile } from '../entities/Projectile';
import { THEME } from '../GameConfig';
import { fromAngle } from '../../utils/math';

/** Side-effects returned by a combat tick for the store to consume. */
export interface CombatEvents {
  newProjectiles: GameEntity[];
  damageNumbers: DamageNumber[];
  damageDealtByPlayer: number;
}

/**
 * Process one combat tick: advance reload timers, fire salvos when
 * requested, resolve projectile/ship collisions, apply damage.
 */
export function updateCombat(
  entities: GameEntity[],
  dt: number,
  playerId: string | null,
): CombatEvents {
  const events: CombatEvents = {
    newProjectiles: [],
    damageNumbers: [],
    damageDealtByPlayer: 0,
  };

  // --- Firing ------------------------------------------------------------
  for (const e of entities) {
    if (e.type !== 'SHIP' || !e.alive || e.hp <= 0) continue;
    e.reloadTimer = Math.max(0, e.reloadTimer - dt);
    if (!e.input.firing || e.reloadTimer > 0) continue;
    fireSalvo(e, events);
    e.reloadTimer = e.stats.reloadTime;
  }

  // --- Projectile vs Ship -----------------------------------------------
  for (const proj of entities) {
    if (proj.type !== 'PROJECTILE' || !proj.alive) continue;
    for (const ship of entities) {
      if (ship.type !== 'SHIP' || !ship.alive || ship.hp <= 0) continue;
      if (ship.id === proj.ownerId) continue;
      // Friendly-fire disabled.
      if (ship.faction === proj.faction) continue;
      const hit = circleVsCircle(
        { x: proj.position.x, y: proj.position.y, radius: proj.radius },
        { x: ship.position.x, y: ship.position.y, radius: ship.radius },
      );
      if (!hit) continue;
      proj.alive = false;
      applyDamage(ship, proj.damage, events);
      if (proj.ownerId === playerId) {
        events.damageDealtByPlayer += proj.damage;
      }
      break; // a projectile is consumed by the first ship it hits
    }
  }

  return events;
}

/** Spawn one salvo from the given ship in its facing direction. */
function fireSalvo(ship: ShipEntity, events: CombatEvents): void {
  const { stats } = ship;
  const muzzleOffset = stats.radius + 8;
  const forward = fromAngle(ship.rotation);
  const originX = ship.position.x + forward.x * muzzleOffset;
  const originY = ship.position.y + forward.y * muzzleOffset;

  const salvo = Math.max(1, stats.salvoSize);
  const spread = stats.salvoSpread;
  const baseAngle = ship.rotation - (spread * (salvo - 1)) / 2;

  for (let i = 0; i < salvo; i++) {
    const angle = baseAngle + spread * i;
    events.newProjectiles.push(
      createProjectile({
        origin: { x: originX, y: originY },
        angle,
        speed: stats.projectileSpeed,
        damage: stats.projectileDamage,
        maxDistance: stats.projectileRange,
        ownerId: ship.id,
        faction: ship.faction,
      }),
    );
  }
}

/** Apply damage to a ship, pushing a floating damage popup. */
function applyDamage(ship: ShipEntity, amount: number, events: CombatEvents): void {
  ship.hp = Math.max(0, ship.hp - amount);
  const dn: DamageNumber = {
    id: `${ship.id}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    value: Math.round(amount),
    position: { x: ship.position.x, y: ship.position.y - ship.radius - 18 },
    ageMs: 0,
  };
  events.damageNumbers.push(dn);
  // Signal sinking visuals via sinkTimer in MovementSystem once hp hits 0.
  if (ship.hp <= 0) {
    ship.sinkTimer = 0;
    // Delay removal to let the sinking animation play.
  }
}

/** Remove entities whose sinking animation has completed. */
export function cullDeadEntities(entities: GameEntity[]): GameEntity[] {
  return entities.filter((e) => {
    if (e.type === 'SHIP') {
      // Keep for 2.5s of sinking animation before culling.
      if (e.hp <= 0 && e.sinkTimer > 2.5) return false;
      return true;
    }
    return e.alive;
  });
}

/** Determine match outcome based on surviving factions. */
export function evaluateOutcome(
  entities: GameEntity[],
  playerId: string | null,
): 'RUNNING' | 'VICTORY' | 'DEFEAT' {
  const player = entities.find((e) => e.id === playerId && e.type === 'SHIP') as
    | ShipEntity
    | undefined;
  const enemiesAlive = entities.some(
    (e) => e.type === 'SHIP' && e.faction === 'ENEMY' && e.hp > 0,
  );
  if (!player || player.hp <= 0) return 'DEFEAT';
  if (!enemiesAlive) return 'VICTORY';
  return 'RUNNING';
}

/** Convenience color for damage numbers (kept here to avoid store churn). */
export const DAMAGE_NUMBER_COLOR = THEME.danger;
