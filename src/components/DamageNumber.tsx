/**
 * DamageNumber - floating red damage popup that rises and fades.
 * Rendered as a React Native Text element on top of the Skia canvas.
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Camera, DamageNumber as DN } from '../types';
import { worldToScreen } from '../game/systems/CameraSystem';
import { THEME, MATCH } from '../game/GameConfig';

export interface DamageNumberProps {
  damage: DN;
  camera: Camera;
}

/** One floating damage popup above a hit target. */
export const DamageNumber: React.FC<DamageNumberProps> = ({ damage, camera }) => {
  const screen = worldToScreen(damage.position, camera);
  const lifePct = Math.min(1, damage.ageMs / (MATCH.damageNumberTtl * 1000));
  const opacity = 1 - lifePct;
  const lift = lifePct * 28;

  return (
    <View
      pointerEvents="none"
      style={[
        styles.wrap,
        {
          left: screen.x - 40,
          top: screen.y - lift - 12,
          opacity,
        },
      ]}
    >
      <Text style={styles.text}>-{damage.value.toLocaleString()}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    width: 80,
    alignItems: 'center',
  },
  text: {
    color: THEME.danger,
    fontSize: 16,
    fontWeight: '800',
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowRadius: 3,
  },
});

export default DamageNumber;
