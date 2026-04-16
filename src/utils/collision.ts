/**
 * Collision helpers - circle/circle and AABB/AABB.
 * Works on plain shape records so it stays engine-agnostic.
 */

import type { AABB, Circle, Vector2 } from '../types';
import { distanceSq } from './math';

/** Returns true if two circles overlap. */
export function circleVsCircle(a: Circle, b: Circle): boolean {
  const r = a.radius + b.radius;
  return distanceSq({ x: a.x, y: a.y }, { x: b.x, y: b.y }) <= r * r;
}

/** Returns true if point lies inside circle. */
export function pointInCircle(p: Vector2, c: Circle): boolean {
  return distanceSq(p, { x: c.x, y: c.y }) <= c.radius * c.radius;
}

/** Returns true if two axis-aligned boxes overlap. */
export function aabbVsAabb(a: AABB, b: AABB): boolean {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

/** Returns true if a point is inside an AABB. */
export function pointInAabb(p: Vector2, box: AABB): boolean {
  return (
    p.x >= box.x &&
    p.x <= box.x + box.width &&
    p.y >= box.y &&
    p.y <= box.y + box.height
  );
}

/**
 * Returns true if a circle overlaps an AABB.
 * Uses the classical clamp-to-box nearest-point check.
 */
export function circleVsAabb(c: Circle, box: AABB): boolean {
  const nx = Math.max(box.x, Math.min(c.x, box.x + box.width));
  const ny = Math.max(box.y, Math.min(c.y, box.y + box.height));
  const dx = c.x - nx;
  const dy = c.y - ny;
  return dx * dx + dy * dy <= c.radius * c.radius;
}
