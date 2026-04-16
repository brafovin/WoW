/**
 * CameraSystem - smoothly follows the player and lerps zoom toward the
 * pinch target. Dt-based lerp (`smoothT`) keeps the feel independent
 * of the frame rate.
 */

import type { Camera, GameEntity, ShipEntity } from '../../types';
import { CAMERA, WORLD } from '../GameConfig';
import { clamp, lerp, smoothT } from '../../utils/math';
import { SCREEN_HEIGHT, SCREEN_WIDTH } from '../../utils/constants';

/**
 * Advance the camera one tick. Returns a fresh Camera record so the
 * store replaces its state immutably.
 */
export function updateCamera(
  cam: Camera,
  entities: GameEntity[],
  playerId: string | null,
  dt: number,
): Camera {
  const player = entities.find(
    (e) => e.id === playerId && e.type === 'SHIP',
  ) as ShipEntity | undefined;

  const targetX = player ? player.position.x : WORLD.width / 2;
  const targetY = player ? player.position.y : WORLD.height / 2;

  const tFollow = smoothT(CAMERA.followLerp, dt);
  const tZoom = smoothT(CAMERA.zoomLerp, dt);

  const zoom = lerp(cam.zoom, cam.targetZoom, tZoom);

  // Keep the camera inside world bounds given the current zoom & screen.
  const halfW = SCREEN_WIDTH / 2 / zoom;
  const halfH = SCREEN_HEIGHT / 2 / zoom;
  const x = clamp(lerp(cam.position.x, targetX, tFollow), halfW, WORLD.width - halfW);
  const y = clamp(lerp(cam.position.y, targetY, tFollow), halfH, WORLD.height - halfH);

  return { position: { x, y }, zoom, targetZoom: cam.targetZoom };
}

/**
 * Update the camera's zoom target from a pinch gesture scale factor.
 * `scaleDelta` > 1 means the user is spreading fingers (zoom in).
 */
export function applyPinch(cam: Camera, scaleDelta: number): Camera {
  const nextTarget = clamp(cam.targetZoom * scaleDelta, CAMERA.minZoom, CAMERA.maxZoom);
  return { ...cam, targetZoom: nextTarget };
}

/**
 * Convert a world-space point to screen coordinates given the camera.
 * Used by renderers to position sprites inside the viewport.
 */
export function worldToScreen(
  world: { x: number; y: number },
  cam: Camera,
): { x: number; y: number } {
  return {
    x: (world.x - cam.position.x) * cam.zoom + SCREEN_WIDTH / 2,
    y: (world.y - cam.position.y) * cam.zoom + SCREEN_HEIGHT / 2,
  };
}
