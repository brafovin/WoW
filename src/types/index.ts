/**
 * Global TypeScript interfaces for the WoW mobile game.
 * All types used across entities, systems, stores and UI live here.
 */

// ---------------------------------------------------------------------------
// Math / geometry primitives
// ---------------------------------------------------------------------------

/** 2D vector with x/y components. */
export interface Vector2 {
  x: number;
  y: number;
}

/** Axis-aligned bounding box. */
export interface AABB {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Circle collider (center + radius). */
export interface Circle {
  x: number;
  y: number;
  radius: number;
}

// ---------------------------------------------------------------------------
// Ships
// ---------------------------------------------------------------------------

/** The three ship classes available in the game. */
export type ShipClass = 'DESTROYER' | 'CRUISER' | 'BATTLESHIP';

/** Faction labels used for friendly-fire and UI coloring. */
export type Faction = 'PLAYER' | 'ENEMY';

/** Editable stats that define a ship class. */
export interface ShipStats {
  /** Maximum hit points. */
  maxHp: number;
  /** Maximum linear speed in world-units / s. */
  maxSpeed: number;
  /** Angular velocity in radians / s. */
  turnRate: number;
  /** Radius of the circular collider in world-units. */
  radius: number;
  /** Damage per projectile. */
  projectileDamage: number;
  /** Seconds between shots. */
  reloadTime: number;
  /** Muzzle velocity in world-units / s. */
  projectileSpeed: number;
  /** Max travel distance before a projectile despawns. */
  projectileRange: number;
  /** Number of projectiles fired per salvo. */
  salvoSize: number;
  /** Angular spread (radians) applied to salvo projectiles. */
  salvoSpread: number;
  /** Display name for menus. */
  displayName: string;
  /** Primary sprite color. */
  color: string;
}

// ---------------------------------------------------------------------------
// Entities (runtime state for the ECS-like loop)
// ---------------------------------------------------------------------------

/** Discriminator for all entity shapes. */
export type EntityType = 'SHIP' | 'PROJECTILE' | 'ISLAND';

/** Base properties shared by every entity. */
export interface BaseEntity {
  id: string;
  type: EntityType;
  position: Vector2;
  rotation: number;
  radius: number;
  alive: boolean;
}

/** AI finite-state-machine states. */
export type AIState = 'PATROL' | 'ALERT' | 'ATTACK';

/** Mutable AI memory attached to enemy ships. */
export interface AIMemory {
  state: AIState;
  target: Vector2;
  targetShipId: string | null;
  nextDecisionAt: number;
  waypoints: Vector2[];
  waypointIndex: number;
}

/** A ship entity used by the game loop. */
export interface ShipEntity extends BaseEntity {
  type: 'SHIP';
  shipClass: ShipClass;
  faction: Faction;
  velocity: Vector2;
  hp: number;
  maxHp: number;
  stats: ShipStats;
  reloadTimer: number;
  /** Player-controlled input snapshot (-1..1 for move, -1..1 for turn). */
  input: { throttle: number; steer: number; firing: boolean };
  /** AI memory; null for player ships. */
  ai: AIMemory | null;
  /** Sinking animation timer when hp reaches 0. */
  sinkTimer: number;
}

/** A projectile entity (cannon shell or torpedo). */
export interface ProjectileEntity extends BaseEntity {
  type: 'PROJECTILE';
  velocity: Vector2;
  damage: number;
  ownerId: string;
  faction: Faction;
  distanceTraveled: number;
  maxDistance: number;
  /** Time since spawn, used for muzzle-flash fade. */
  lifetime: number;
}

/** A static island obstacle. */
export interface IslandEntity extends BaseEntity {
  type: 'ISLAND';
  size: number;
}

/** Discriminated union over all entity shapes. */
export type GameEntity = ShipEntity | ProjectileEntity | IslandEntity;

// ---------------------------------------------------------------------------
// UI / HUD helpers
// ---------------------------------------------------------------------------

/** Floating damage popup used by DamageNumber.tsx. */
export interface DamageNumber {
  id: string;
  value: number;
  position: Vector2;
  ageMs: number;
}

/** Joystick normalized output. */
export interface JoystickVector {
  x: number;
  y: number;
  magnitude: number;
}

// ---------------------------------------------------------------------------
// Camera / world
// ---------------------------------------------------------------------------

/** Camera state (world-space position and zoom). */
export interface Camera {
  position: Vector2;
  zoom: number;
  targetZoom: number;
}

// ---------------------------------------------------------------------------
// Navigation
// ---------------------------------------------------------------------------

/** Typed route params for the root stack navigator. */
export type RootStackParamList = {
  MainMenu: undefined;
  Garage: undefined;
  Battle: { shipClass: ShipClass };
  Result: { victory: boolean; score: number; damageDealt: number; hpRemaining: number };
};

// ---------------------------------------------------------------------------
// Game state (Zustand slice contracts)
// ---------------------------------------------------------------------------

/** High-level match status. */
export type MatchStatus = 'IDLE' | 'RUNNING' | 'VICTORY' | 'DEFEAT';

/** Shape of the gameplay store (see /store/gameStore.ts). */
export interface GameStoreState {
  status: MatchStatus;
  entities: GameEntity[];
  damageNumbers: DamageNumber[];
  camera: Camera;
  score: number;
  damageDealt: number;
  playerId: string | null;
  elapsedMs: number;
  // Actions
  setStatus: (s: MatchStatus) => void;
  setEntities: (entities: GameEntity[]) => void;
  setCamera: (camera: Camera) => void;
  addDamageNumber: (dn: DamageNumber) => void;
  setDamageNumbers: (list: DamageNumber[]) => void;
  registerDamage: (amount: number) => void;
  setPlayerId: (id: string | null) => void;
  tick: (dtMs: number) => void;
  reset: () => void;
}

/** Shape of the persistent player profile store. */
export interface PlayerStoreState {
  xp: number;
  credits: number;
  selectedShip: ShipClass;
  unlockedShips: ShipClass[];
  // Actions
  selectShip: (cls: ShipClass) => void;
  unlockShip: (cls: ShipClass) => void;
  addXp: (amount: number) => void;
  addCredits: (amount: number) => void;
}
