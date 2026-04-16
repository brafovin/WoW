/**
 * Persistent (in-memory for the scaffold) profile store: selected ship,
 * unlocked ships, XP and credits. Saving to disk can be layered on later
 * via zustand/middleware/persist.
 */

import { create } from 'zustand';
import type { PlayerStoreState, ShipClass } from '../types';
import { DEFAULT_SHIP_CLASS } from '../game/GameConfig';

export const usePlayerStore = create<PlayerStoreState>((set, get) => ({
  xp: 0,
  credits: 500,
  selectedShip: DEFAULT_SHIP_CLASS,
  unlockedShips: ['DESTROYER', 'CRUISER', 'BATTLESHIP'],

  selectShip: (cls: ShipClass) => {
    const { unlockedShips } = get();
    if (!unlockedShips.includes(cls)) return;
    set({ selectedShip: cls });
  },

  unlockShip: (cls: ShipClass) => {
    const { unlockedShips } = get();
    if (unlockedShips.includes(cls)) return;
    set({ unlockedShips: [...unlockedShips, cls] });
  },

  addXp: (amount: number) => set((s) => ({ xp: s.xp + amount })),
  addCredits: (amount: number) => set((s) => ({ credits: s.credits + amount })),
}));
