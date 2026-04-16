/**
 * GarageScreen - browse the three available ship classes, read their
 * stats and pick one for the next battle. No actual persistence yet.
 */

import React from 'react';
import { StyleSheet, Text, View, Pressable, ScrollView } from 'react-native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { useNavigation } from '@react-navigation/native';
import type { RootStackParamList, ShipClass } from '../types';
import { SHIP_STATS, THEME } from '../game/GameConfig';
import { s } from '../utils/constants';
import { usePlayerStore } from '../store/playerStore';

type Nav = StackNavigationProp<RootStackParamList, 'Garage'>;

const ORDER: ShipClass[] = ['DESTROYER', 'CRUISER', 'BATTLESHIP'];

/** Garage / ship select screen. */
export const GarageScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const selectedShip = usePlayerStore((st) => st.selectedShip);
  const unlockedShips = usePlayerStore((st) => st.unlockedShips);
  const selectShip = usePlayerStore((st) => st.selectShip);

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Pressable onPress={() => nav.goBack()} style={styles.back}>
          <Text style={styles.backText}>{'< BACK'}</Text>
        </Pressable>
        <Text style={styles.title}>GARAGE</Text>
        <View style={styles.back} />
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        {ORDER.map((cls) => {
          const stats = SHIP_STATS[cls];
          const unlocked = unlockedShips.includes(cls);
          const selected = selectedShip === cls;
          return (
            <Pressable
              key={cls}
              onPress={() => unlocked && selectShip(cls)}
              style={[
                styles.card,
                selected && styles.cardSelected,
                !unlocked && styles.cardLocked,
              ]}
            >
              <View style={styles.cardHeader}>
                <Text style={[styles.cardTitle, { color: stats.color }]}>
                  {stats.displayName.toUpperCase()}
                </Text>
                <Text style={styles.cardTag}>{cls}</Text>
              </View>
              <StatRow label="HP" value={stats.maxHp.toLocaleString()} />
              <StatRow label="Speed" value={`${stats.maxSpeed}`} />
              <StatRow label="Turn" value={stats.turnRate.toFixed(2)} />
              <StatRow
                label="Damage"
                value={`${stats.projectileDamage} × ${stats.salvoSize}`}
              />
              <StatRow label="Reload" value={`${stats.reloadTime.toFixed(1)} s`} />
              {selected ? (
                <Text style={styles.selectedLabel}>SELECTED</Text>
              ) : unlocked ? (
                <Text style={styles.tapHint}>TAP TO SELECT</Text>
              ) : (
                <Text style={styles.lockedLabel}>LOCKED</Text>
              )}
            </Pressable>
          );
        })}
      </ScrollView>

      <Pressable
        style={styles.deploy}
        onPress={() => nav.navigate('Battle', { shipClass: selectedShip })}
      >
        <Text style={styles.deployText}>DEPLOY</Text>
      </Pressable>
    </View>
  );
};

interface StatRowProps {
  label: string;
  value: string;
}
const StatRow: React.FC<StatRowProps> = ({ label, value }) => (
  <View style={styles.statRow}>
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={styles.statValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.background,
    padding: s(12),
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: s(6),
    paddingHorizontal: s(4),
  },
  back: {
    minWidth: s(70),
  },
  backText: {
    color: THEME.textMuted,
    fontSize: s(12),
    letterSpacing: 2,
  },
  title: {
    color: THEME.textPrimary,
    fontSize: s(18),
    fontWeight: '800',
    letterSpacing: 4,
  },
  list: {
    paddingVertical: s(12),
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: s(12),
    justifyContent: 'center',
  },
  card: {
    width: s(220),
    backgroundColor: THEME.panel,
    borderColor: THEME.panelEdge,
    borderWidth: 1,
    padding: s(12),
    borderRadius: s(8),
  },
  cardSelected: {
    borderColor: THEME.accent,
  },
  cardLocked: {
    opacity: 0.4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: s(8),
  },
  cardTitle: {
    fontSize: s(18),
    fontWeight: '800',
    letterSpacing: 2,
  },
  cardTag: {
    color: THEME.textMuted,
    fontSize: s(10),
    letterSpacing: 2,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: s(2),
  },
  statLabel: {
    color: THEME.textMuted,
    fontSize: s(11),
  },
  statValue: {
    color: THEME.textPrimary,
    fontSize: s(11),
    fontWeight: '700',
  },
  selectedLabel: {
    marginTop: s(8),
    color: THEME.accent,
    fontSize: s(11),
    letterSpacing: 3,
    textAlign: 'center',
  },
  tapHint: {
    marginTop: s(8),
    color: THEME.textMuted,
    fontSize: s(10),
    letterSpacing: 2,
    textAlign: 'center',
  },
  lockedLabel: {
    marginTop: s(8),
    color: THEME.danger,
    fontSize: s(11),
    letterSpacing: 3,
    textAlign: 'center',
  },
  deploy: {
    backgroundColor: THEME.accent,
    paddingVertical: s(14),
    borderRadius: s(8),
    alignItems: 'center',
    marginHorizontal: s(12),
  },
  deployText: {
    color: '#0a1929',
    fontSize: s(18),
    fontWeight: '900',
    letterSpacing: 5,
  },
});

export default GarageScreen;
