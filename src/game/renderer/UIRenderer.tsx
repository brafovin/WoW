/**
 * UIRenderer - top-level HUD container. Composes the HealthBar, Minimap
 * and DamageNumber overlays. Kept as a thin wrapper so BattleScreen only
 * has to place one HUD component on top of the game canvas.
 */

import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { useGameStore } from '../../store/gameStore';
import { HealthBar } from '../../components/HealthBar';
import { Minimap } from '../../components/Minimap';
import { DamageNumber } from '../../components/DamageNumber';
import { THEME } from '../GameConfig';
import { s } from '../../utils/constants';
import type { ShipEntity } from '../../types';

/**
 * Composite HUD: player HP bar (bottom-left), reload indicator,
 * minimap (top-right), floating damage numbers over targets.
 */
export const UIRenderer: React.FC = () => {
  const entities = useGameStore((st) => st.entities);
  const playerId = useGameStore((st) => st.playerId);
  const damageNumbers = useGameStore((st) => st.damageNumbers);
  const camera = useGameStore((st) => st.camera);

  const player = entities.find((e) => e.id === playerId && e.type === 'SHIP') as
    | ShipEntity
    | undefined;

  const reloadPct = player
    ? Math.max(0, 1 - player.reloadTimer / player.stats.reloadTime)
    : 0;

  return (
    <View style={styles.container} pointerEvents="box-none">
      {/* Top-left match info */}
      <View style={styles.topLeft} pointerEvents="none">
        <Text style={styles.label}>ENEMIES</Text>
        <Text style={styles.value}>
          {entities.filter((e) => e.type === 'SHIP' && e.faction === 'ENEMY' && e.hp > 0).length}
        </Text>
      </View>

      {/* Minimap top right */}
      <View style={styles.minimap} pointerEvents="none">
        <Minimap entities={entities} playerId={playerId} />
      </View>

      {/* Player HP bottom-left */}
      {player ? (
        <View style={styles.playerHp} pointerEvents="none">
          <Text style={styles.shipLabel}>{player.stats.displayName.toUpperCase()}</Text>
          <HealthBar current={player.hp} max={player.maxHp} width={s(220)} height={s(14)} />
          <View style={styles.reloadRow}>
            <Text style={styles.label}>RELOAD</Text>
            <View style={[styles.reloadBar, { width: s(220) }]}>
              <View
                style={[
                  styles.reloadFill,
                  { width: s(220) * reloadPct, backgroundColor: THEME.accent },
                ]}
              />
            </View>
          </View>
        </View>
      ) : null}

      {/* Floating damage popups */}
      {damageNumbers.map((d) => (
        <DamageNumber key={d.id} damage={d} camera={camera} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  topLeft: {
    position: 'absolute',
    top: s(12),
    left: s(12),
    padding: s(8),
    backgroundColor: 'rgba(10,25,41,0.65)',
    borderRadius: s(6),
    borderWidth: 1,
    borderColor: THEME.panelEdge,
  },
  label: {
    color: THEME.textMuted,
    fontSize: s(10),
    letterSpacing: 1,
  },
  shipLabel: {
    color: THEME.accent,
    fontSize: s(11),
    letterSpacing: 2,
    marginBottom: s(4),
  },
  value: {
    color: THEME.textPrimary,
    fontSize: s(18),
    fontWeight: '700',
  },
  minimap: {
    position: 'absolute',
    top: s(12),
    right: s(12),
  },
  playerHp: {
    position: 'absolute',
    bottom: s(12),
    left: s(12),
  },
  reloadRow: {
    marginTop: s(6),
  },
  reloadBar: {
    height: s(6),
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: s(3),
    overflow: 'hidden',
    marginTop: s(2),
  },
  reloadFill: {
    height: '100%',
  },
});

export default UIRenderer;
