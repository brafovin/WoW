/**
 * FireButton - large right-side touch target. Emits pressed/released so
 * the caller can toggle `ship.input.firing`.
 */

import React, { useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { THEME } from '../game/GameConfig';
import { s } from '../utils/constants';

export interface FireButtonProps {
  onFireStart: () => void;
  onFireEnd: () => void;
  reloadPct: number;
  size?: number;
}

/**
 * Circular FIRE button. The ring around it depletes while reloading and
 * refills when the ship is ready to shoot.
 */
export const FireButton: React.FC<FireButtonProps> = ({
  onFireStart,
  onFireEnd,
  reloadPct,
  size,
}) => {
  const diameter = size ?? s(110);
  const pressed = useRef(false);

  return (
    <View
      style={[
        styles.wrap,
        { width: diameter, height: diameter, borderRadius: diameter / 2 },
      ]}
    >
      <View
        style={[
          styles.ring,
          {
            width: diameter,
            height: diameter,
            borderRadius: diameter / 2,
            borderColor: reloadPct >= 1 ? THEME.accent : THEME.textMuted,
          },
        ]}
      />
      <Pressable
        onPressIn={() => {
          pressed.current = true;
          onFireStart();
        }}
        onPressOut={() => {
          if (pressed.current) onFireEnd();
          pressed.current = false;
        }}
        style={({ pressed: p }) => [
          styles.btn,
          {
            width: diameter * 0.8,
            height: diameter * 0.8,
            borderRadius: (diameter * 0.8) / 2,
            backgroundColor: p ? '#c0522b' : THEME.accent,
            opacity: reloadPct >= 1 ? 1 : 0.55,
          },
        ]}
      >
        <Text style={styles.label}>FIRE</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    borderWidth: 3,
  },
  btn: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    color: '#12222f',
    fontWeight: '800',
    letterSpacing: 2,
  },
});

export default FireButton;
