/**
 * Joystick - virtual on-screen joystick used for ship movement.
 * Reports a normalized vector + magnitude through `onChange`.
 * Uses PanResponder which is available everywhere React Native is.
 */

import React, { useRef, useState } from 'react';
import {
  StyleSheet,
  View,
  PanResponder,
  GestureResponderEvent,
  PanResponderGestureState,
} from 'react-native';
import type { JoystickVector } from '../types';
import { THEME } from '../game/GameConfig';
import { s } from '../utils/constants';

export interface JoystickProps {
  onChange: (v: JoystickVector) => void;
  size?: number;
}

/**
 * Virtual joystick. The knob follows the finger inside the ring, clamped
 * to a maximum radius so the magnitude stays in 0..1.
 */
export const Joystick: React.FC<JoystickProps> = ({ onChange, size }) => {
  const diameter = size ?? s(140);
  const radius = diameter / 2;
  const [knob, setKnob] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const knobRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const update = (_e: GestureResponderEvent, g: PanResponderGestureState): void => {
    let dx = g.dx;
    let dy = g.dy;
    const len = Math.hypot(dx, dy);
    if (len > radius) {
      dx = (dx / len) * radius;
      dy = (dy / len) * radius;
    }
    const next = { x: dx, y: dy };
    knobRef.current = next;
    setKnob(next);
    onChange({ x: dx / radius, y: dy / radius, magnitude: Math.min(1, len / radius) });
  };

  const release = (): void => {
    knobRef.current = { x: 0, y: 0 };
    setKnob({ x: 0, y: 0 });
    onChange({ x: 0, y: 0, magnitude: 0 });
  };

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: update,
      onPanResponderRelease: release,
      onPanResponderTerminate: release,
    }),
  ).current;

  return (
    <View
      style={[
        styles.ring,
        {
          width: diameter,
          height: diameter,
          borderRadius: radius,
          borderColor: THEME.panelEdge,
        },
      ]}
      {...responder.panHandlers}
    >
      <View
        style={[
          styles.knob,
          {
            width: diameter * 0.4,
            height: diameter * 0.4,
            borderRadius: (diameter * 0.4) / 2,
            transform: [{ translateX: knob.x }, { translateY: knob.y }],
            backgroundColor: THEME.accent,
          },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  ring: {
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(17,38,59,0.4)',
  },
  knob: {
    opacity: 0.9,
  },
});

export default Joystick;
