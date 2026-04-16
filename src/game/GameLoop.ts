/**
 * GameLoop - orchestrates one simulation step. Pure function operating
 * on a snapshot of entities and returning the next state. All heavy
 * logic lives in the individual systems; this file is composition only.
 */

import type { Camera, DamageNumber, GameEntity, MatchStatus } from '../types';
import { updateMovement } from './systems/MovementSystem';
import { cullDeadEntities, evaluateOutcome, updateCombat } from './systems/CombatSystem';
import { updateAI } from './systems/AISystem';
import { updateCamera } from './systems/CameraSystem';

export interface GameLoopResult {
  entities: GameEntity[];
  camera: Camera;
  newDamageNumbers: DamageNumber[];
  damageDealtByPlayer: number;
  status: MatchStatus;
}

/**
 * Run one simulation tick.
 *
 * Order matters:
 *   1. AI writes input
 *   2. Movement advances positions
 *   3. Combat spawns projectiles & resolves collisions
 *   4. Cull dead entities (after sinking animation completes)
 *   5. Camera smoothly follows the player
 *   6. Evaluate match outcome
 */
export function runTick(
  entities: GameEntity[],
  camera: Camera,
  dt: number,
  playerId: string | null,
): GameLoopResult {
  // Work on a shallow-cloned array so React sees a new reference; we
  // keep per-entity mutations to avoid allocating thousands of objects.
  const working: GameEntity[] = entities.slice();

  try {
    updateAI(working, dt, playerId);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('[GameLoop] AI error:', err);
  }

  try {
    updateMovement(working, dt);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('[GameLoop] Movement error:', err);
  }

  let damageNumbers: DamageNumber[] = [];
  let damageDealtByPlayer = 0;
  try {
    const ev = updateCombat(working, dt, playerId);
    damageNumbers = ev.damageNumbers;
    damageDealtByPlayer = ev.damageDealtByPlayer;
    if (ev.newProjectiles.length > 0) working.push(...ev.newProjectiles);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('[GameLoop] Combat error:', err);
  }

  const culled = cullDeadEntities(working);
  const nextCamera = updateCamera(camera, culled, playerId, dt);
  const status = evaluateOutcome(culled, playerId);

  return {
    entities: culled,
    camera: nextCamera,
    newDamageNumbers: damageNumbers,
    damageDealtByPlayer,
    status,
  };
}
