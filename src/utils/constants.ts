/**
 * Screen dimensions and scaling helpers. All layouts scale relative to the
 * current window so the UI adapts to phones and tablets without hardcoding.
 */

import { Dimensions } from 'react-native';

const win = Dimensions.get('window');

/** Screen width at load time (landscape expected). */
export const SCREEN_WIDTH = win.width;
/** Screen height at load time. */
export const SCREEN_HEIGHT = win.height;

/** Reference width used to derive scale factors. */
const REFERENCE_WIDTH = 812; // iPhone X landscape short-edge

/** Uniform scale factor. */
export const SCALE = Math.max(SCREEN_WIDTH, SCREEN_HEIGHT) / REFERENCE_WIDTH;

/** Scale a pixel value using the current screen. */
export function s(value: number): number {
  return value * SCALE;
}

/** Vertical rhythm helper (4dp baseline). */
export const GRID = s(4);

/** Z-indexes used across HUD components. */
export const Z = {
  ocean: 0,
  entities: 10,
  particles: 20,
  hud: 30,
  modal: 40,
} as const;
