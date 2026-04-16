/**
 * useGameLoop - schedules a fixed-rate (requestAnimationFrame-driven)
 * game loop and calls the supplied tick function with a delta time.
 * The loop auto-pauses when the component unmounts.
 */

import { useEffect, useRef } from 'react';
import { MAX_FRAME_MS } from '../game/GameConfig';

export type GameTick = (dtSeconds: number) => void;

/**
 * React hook that drives a per-frame tick. The callback always sees a
 * clamped deltatime (MAX_FRAME_MS) so slow frames can't blow up physics.
 */
export function useGameLoop(tick: GameTick, running: boolean): void {
  const tickRef = useRef<GameTick>(tick);
  tickRef.current = tick;

  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = Date.now();
    const frame = (): void => {
      const now = Date.now();
      let dt = now - last;
      last = now;
      if (dt > MAX_FRAME_MS) dt = MAX_FRAME_MS;
      try {
        tickRef.current(dt / 1000);
      } catch (err) {
        // Game loop must never crash; log and keep scheduling.
        // eslint-disable-next-line no-console
        console.warn('[GameLoop] tick error:', err);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [running]);
}
