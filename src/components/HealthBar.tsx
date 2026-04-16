/**
 * HealthBar - simple horizontal HP bar used for the player HUD and
 * optionally for floating enemy health indicators.
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { THEME } from '../game/GameConfig';

export interface HealthBarProps {
  current: number;
  max: number;
  width: number;
  height: number;
  showText?: boolean;
}

/** HP bar with optional numeric overlay. */
export const HealthBar: React.FC<HealthBarProps> = ({
  current,
  max,
  width,
  height,
  showText = true,
}) => {
  const pct = Math.max(0, Math.min(1, current / max));
  const color = pct > 0.6 ? THEME.success : pct > 0.3 ? THEME.accent : THEME.danger;
  return (
    <View style={[styles.wrap, { width, height }]}>
      <View
        style={[
          styles.fill,
          {
            width: width * pct,
            backgroundColor: color,
          },
        ]}
      />
      {showText ? (
        <Text style={styles.text}>
          {Math.round(current).toLocaleString()} / {Math.round(max).toLocaleString()}
        </Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 3,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: THEME.panelEdge,
  },
  fill: {
    height: '100%',
  },
  text: {
    position: 'absolute',
    alignSelf: 'center',
    top: 0,
    color: THEME.textPrimary,
    fontSize: 9,
    fontWeight: '700',
    textShadowColor: 'rgba(0,0,0,0.7)',
    textShadowRadius: 2,
    lineHeight: 12,
  },
});

export default HealthBar;
