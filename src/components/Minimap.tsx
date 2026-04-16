/**
 * Minimap - tiny top-right overview of the battle arena. Renders ships
 * and islands as colored pixels.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { GameEntity } from '../types';
import { WORLD, THEME } from '../game/GameConfig';
import { s } from '../utils/constants';

export interface MinimapProps {
  entities: GameEntity[];
  playerId: string | null;
}

/** Top-down minimap with a fixed aspect ratio. */
export const Minimap: React.FC<MinimapProps> = ({ entities, playerId }) => {
  const width = s(120);
  const height = width * (WORLD.height / WORLD.width);

  return (
    <View style={[styles.wrap, { width, height }]}>
      {entities.map((e) => {
        const x = (e.position.x / WORLD.width) * width;
        const y = (e.position.y / WORLD.height) * height;
        const isPlayer = e.id === playerId;
        let bg = '#ffffff';
        let dotSize = 4;
        if (e.type === 'SHIP') {
          if (isPlayer) bg = THEME.playerBlue;
          else if (e.faction === 'ENEMY') bg = e.hp > 0 ? THEME.enemyRed : '#555';
          dotSize = 5;
        } else if (e.type === 'ISLAND') {
          bg = '#3a4a5e';
          dotSize = Math.max(4, (e.radius / WORLD.width) * width * 2);
        } else {
          return null;
        }
        return (
          <View
            key={e.id}
            style={[
              styles.dot,
              {
                left: x - dotSize / 2,
                top: y - dotSize / 2,
                width: dotSize,
                height: dotSize,
                borderRadius: dotSize / 2,
                backgroundColor: bg,
              },
            ]}
          />
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: 'rgba(10,25,41,0.75)',
    borderWidth: 1,
    borderColor: THEME.panelEdge,
    borderRadius: 6,
    overflow: 'hidden',
  },
  dot: {
    position: 'absolute',
  },
});

export default Minimap;
