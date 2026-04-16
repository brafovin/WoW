/**
 * Pure vector/angle math helpers used by physics, AI and rendering.
 * All operations are allocation-light: they return fresh objects where
 * clarity matters more than peak throughput.
 */

import type { Vector2 } from '../types';

/** Create a new vector. */
export function vec(x: number, y: number): Vector2 {
  return { x, y };
}

/** Add two vectors. */
export function add(a: Vector2, b: Vector2): Vector2 {
  return { x: a.x + b.x, y: a.y + b.y };
}

/** Subtract b from a. */
export function sub(a: Vector2, b: Vector2): Vector2 {
  return { x: a.x - b.x, y: a.y - b.y };
}

/** Multiply vector by a scalar. */
export function scale(a: Vector2, s: number): Vector2 {
  return { x: a.x * s, y: a.y * s };
}

/** Vector length. */
export function length(a: Vector2): number {
  return Math.hypot(a.x, a.y);
}

/** Squared length (cheaper than length). */
export function lengthSq(a: Vector2): number {
  return a.x * a.x + a.y * a.y;
}

/** Euclidean distance between two points. */
export function distance(a: Vector2, b: Vector2): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/** Squared distance (avoids the sqrt). */
export function distanceSq(a: Vector2, b: Vector2): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return dx * dx + dy * dy;
}

/**
 * Normalize a vector. Returns {0,0} if the input is zero-length.
 */
export function normalize(a: Vector2): Vector2 {
  const len = length(a);
  if (len === 0) return { x: 0, y: 0 };
  return { x: a.x / len, y: a.y / len };
}

/** Create a unit vector pointing in the given angle (radians). */
export function fromAngle(angle: number): Vector2 {
  return { x: Math.cos(angle), y: Math.sin(angle) };
}

/** Angle (radians) of the vector from the +x axis. */
export function angleOf(a: Vector2): number {
  return Math.atan2(a.y, a.x);
}

/** Shortest angular delta (-PI..PI) from a to b. */
export function angleDiff(a: number, b: number): number {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/** Clamp a value between min and max. */
export function clamp(v: number, min: number, max: number): number {
  if (v < min) return min;
  if (v > max) return max;
  return v;
}

/** Linear interpolation. */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Vector linear interpolation. */
export function lerpVec(a: Vector2, b: Vector2, t: number): Vector2 {
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) };
}

/** Frame-rate-independent smoothing factor for lerp: t = 1 - exp(-rate*dt). */
export function smoothT(rate: number, dtSeconds: number): number {
  return 1 - Math.exp(-rate * dtSeconds);
}

/** Random float in [min, max). */
export function randRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

/** Random integer in [min, max] inclusive. */
export function randInt(min: number, max: number): number {
  return Math.floor(randRange(min, max + 1));
}

/** Degrees to radians. */
export function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/** Radians to degrees. */
export function toDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}
