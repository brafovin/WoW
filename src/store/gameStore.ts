/**
 * Zustand store holding the live gameplay state: entities, camera, score
 * and match status. Mutating actions are kept small; the game loop drives
 * simulation through `tick`.
 */

import { create } from 'zustand';
import type { Camera, DamageNumber, GameEntity, GameStoreState, MatchStatus } from '../types';
import { CAMERA, MATCH, WORLD } from '../game/GameConfig';

/** Initial camera centered on the world. */
const initialCamera: Camera = {
  position: { x: WORLD.width / 2, y: WORLD.height / 2 },
  zoom: CAMERA.defaultZoom,
  targetZoom: CAMERA.defaultZoom,
};

export const useGameStore = create<GameStoreState>((set, get) => ({
  status: 'IDLE',
  entities: [],
  damageNumbers: [],
  camera: initialCamera,
  score: 0,
  damageDealt: 0,
  playerId: null,
  elapsedMs: 0,

  setStatus: (s: MatchStatus) => set({ status: s }),
  setEntities: (entities) => set({ entities }),
  setCamera: (camera) => set({ camera }),

  addDamageNumber: (dn: DamageNumber) =>
    set((state) => ({ damageNumbers: [...state.damageNumbers, dn] })),

  setDamageNumbers: (list) => set({ damageNumbers: list }),

  registerDamage: (amount) =>
    set((state) => ({ damageDealt: state.damageDealt + amount })),

  setPlayerId: (id) => set({ playerId: id }),

  /**
   * Aggregate per-frame updates that don't warrant dedicated setters -
   * keeps Zustand notifications limited to one per tick.
   */
  tick: (dtMs: number) => {
    const { status, elapsedMs, damageNumbers } = get();
    if (status !== 'RUNNING') return;
    const nextDamageNumbers = damageNumbers
      .map((d) => ({ ...d, ageMs: d.ageMs + dtMs }))
      .filter((d) => d.ageMs < MATCH.damageNumberTtl * 1000);
    set({ elapsedMs: elapsedMs + dtMs, damageNumbers: nextDamageNumbers });
  },

  reset: () =>
    set({
      status: 'IDLE',
      entities: [],
      damageNumbers: [],
      camera: initialCamera,
      score: 0,
      damageDealt: 0,
      playerId: null,
      elapsedMs: 0,
    }),
}));
