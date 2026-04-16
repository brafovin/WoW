/**
 * useTouchControls - lightweight wrapper that maps the joystick vector
 * and fire-button state to the player ship's input channel on every
 * frame. Uses refs so HUD interactions don't cause Zustand notifications.
 */

import { useCallback, useRef } from 'react';
import type { JoystickVector, ShipEntity } from '../types';
import { applyPlayerInput } from '../game/entities/PlayerShip';

export interface TouchControls {
  /** Called by the Joystick onChange. */
  onJoystick: (v: JoystickVector) => void;
  /** Called by the FireButton press events. */
  onFireStart: () => void;
  onFireEnd: () => void;
  /** Invoked every frame to push inputs into the player ship. */
  syncToShip: (ship: ShipEntity) => void;
}

/** Hook that owns the player's current joystick/firing state. */
export function useTouchControls(): TouchControls {
  const joyRef = useRef<JoystickVector>({ x: 0, y: 0, magnitude: 0 });
  const firingRef = useRef<boolean>(false);

  const onJoystick = useCallback((v: JoystickVector) => {
    joyRef.current = v;
  }, []);
  const onFireStart = useCallback(() => {
    firingRef.current = true;
  }, []);
  const onFireEnd = useCallback(() => {
    firingRef.current = false;
  }, []);
  const syncToShip = useCallback((ship: ShipEntity) => {
    applyPlayerInput(ship, joyRef.current, firingRef.current);
  }, []);

  return { onJoystick, onFireStart, onFireEnd, syncToShip };
}
