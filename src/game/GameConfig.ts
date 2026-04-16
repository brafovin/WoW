/**
 * GameConfig.ts
 * ---------------------------------------------------------------------------
 * Central place for every balancing value. All gameplay numbers live here
 * so designers can tweak without touching the runtime systems.
 */

import type { ShipClass, ShipStats } from '../types';

// ---------------------------------------------------------------------------
// World / simulation
// ---------------------------------------------------------------------------

/** Fixed world dimensions used by the battle arena (in world-units). */
export const WORLD = {
  width: 4800,
  height: 3200,
} as const;

/** Target frame rate used by the loop scheduler. */
export const TARGET_FPS = 60;

/** Maximum dt clamp (ms) to keep physics stable on slow frames. */
export const MAX_FRAME_MS = 50;

// ---------------------------------------------------------------------------
// Ship stats per class (balancing values – edit freely)
// ---------------------------------------------------------------------------

export const SHIP_STATS: Record<ShipClass, ShipStats> = {
  DESTROYER: {
    maxHp: 8_000,
    maxSpeed: 260,
    turnRate: 1.6,
    radius: 26,
    projectileDamage: 450,
    reloadTime: 0.9,
    projectileSpeed: 760,
    projectileRange: 900,
    salvoSize: 1,
    salvoSpread: 0,
    displayName: 'Destroyer',
    color: '#6fd3ff',
  },
  CRUISER: {
    maxHp: 28_000,
    maxSpeed: 180,
    turnRate: 1.1,
    radius: 38,
    projectileDamage: 1_400,
    reloadTime: 2.0,
    projectileSpeed: 700,
    projectileRange: 1_100,
    salvoSize: 2,
    salvoSpread: 0.06,
    displayName: 'Cruiser',
    color: '#b8c7d9',
  },
  BATTLESHIP: {
    maxHp: 75_000,
    maxSpeed: 120,
    turnRate: 0.6,
    radius: 56,
    projectileDamage: 6_800,
    reloadTime: 6.0,
    projectileSpeed: 640,
    projectileRange: 1_400,
    salvoSize: 3,
    salvoSpread: 0.08,
    displayName: 'Battleship',
    color: '#8a6f3e',
  },
};

// ---------------------------------------------------------------------------
// AI tuning
// ---------------------------------------------------------------------------

export const AI = {
  /** Alert sight radius (world-units). */
  sightRadius: 400,
  /** Attack/engage radius. */
  attackRadius: 250,
  /** Min distance the AI keeps from the player while kiting. */
  kiteDistance: 180,
  /** Decision interval for choosing a new patrol waypoint (seconds). */
  patrolInterval: 6,
  /** How much to lead the target (in seconds) when firing. */
  aimLead: 0.4,
} as const;

// ---------------------------------------------------------------------------
// Camera
// ---------------------------------------------------------------------------

export const CAMERA = {
  minZoom: 0.5,
  maxZoom: 1.4,
  defaultZoom: 1.0,
  followLerp: 6,
  zoomLerp: 6,
} as const;

// ---------------------------------------------------------------------------
// Match rules
// ---------------------------------------------------------------------------

export const MATCH = {
  enemyCount: 5,
  /** Spawn radius around world center for the player. */
  playerSpawnInset: 300,
  /** Minimum distance between any two spawns. */
  minSpawnSeparation: 500,
  /** Seconds shown on the damage popup before fading out. */
  damageNumberTtl: 1.2,
} as const;

// ---------------------------------------------------------------------------
// UI palette (dark-military theme with orange accents)
// ---------------------------------------------------------------------------

export const THEME = {
  background: '#0a1929',
  panel: '#11263b',
  panelEdge: '#1f3d5c',
  textPrimary: '#e6edf3',
  textMuted: '#8ba3b8',
  accent: '#ff8a3d',
  danger: '#ff4b4b',
  success: '#4cd964',
  playerBlue: '#4ea8ff',
  enemyRed: '#ff6464',
} as const;

/** Convenience: default starting ship class. */
export const DEFAULT_SHIP_CLASS: ShipClass = 'CRUISER';
