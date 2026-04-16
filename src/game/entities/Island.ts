/**
 * Island - static circular obstacle blocking ship movement and projectiles.
 * Not implemented as dynamic physics; ships steer around them via AI.
 */

import type { IslandEntity, Vector2 } from '../../types';

let nextId = 1;
/** Monotonic id factory. */
function nextIslandId(): string {
  nextId += 1;
  return `island_${nextId}`;
}

/** Create a new IslandEntity at the given center with the given radius. */
export function createIsland(position: Vector2, size: number): IslandEntity {
  return {
    id: nextIslandId(),
    type: 'ISLAND',
    position: { ...position },
    rotation: 0,
    radius: size,
    size,
    alive: true,
  };
}
