/**
 * ResultScreen - victory / defeat summary with score, damage dealt and
 * HP remaining. Offers "Play again" and "Main menu" buttons.
 */

import React, { useEffect } from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import type { RouteProp } from '@react-navigation/native';
import type { RootStackParamList } from '../types';
import { THEME } from '../game/GameConfig';
import { s } from '../utils/constants';
import { usePlayerStore } from '../store/playerStore';

type Nav = StackNavigationProp<RootStackParamList, 'Result'>;
type Rt = RouteProp<RootStackParamList, 'Result'>;

/** Post-match summary screen. */
export const ResultScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const route = useRoute<Rt>();
  const selectedShip = usePlayerStore((st) => st.selectedShip);
  const addXp = usePlayerStore((st) => st.addXp);
  const addCredits = usePlayerStore((st) => st.addCredits);

  const { victory, score, damageDealt, hpRemaining } = route.params;

  // Award progression rewards once when the screen mounts.
  useEffect(() => {
    addXp(victory ? 250 : 80);
    addCredits(victory ? 500 : 150);
  }, [victory, addXp, addCredits]);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: victory ? '#0a2a18' : '#2a0a0a' },
      ]}
    >
      <View style={styles.inner}>
        <Text style={[styles.headline, { color: victory ? THEME.success : THEME.danger }]}>
          {victory ? 'VICTORY' : 'DEFEAT'}
        </Text>
        <Text style={styles.subheadline}>
          {victory ? 'All enemy vessels neutralized.' : 'Your flagship has been sunk.'}
        </Text>

        <View style={styles.statsCard}>
          <StatLine label="SCORE" value={score.toLocaleString()} emphasis />
          <StatLine label="DAMAGE DEALT" value={damageDealt.toLocaleString()} />
          <StatLine label="HP REMAINING" value={hpRemaining.toLocaleString()} />
        </View>

        <View style={styles.actions}>
          <Pressable
            style={styles.primary}
            onPress={() => nav.replace('Battle', { shipClass: selectedShip })}
          >
            <Text style={styles.primaryText}>PLAY AGAIN</Text>
          </Pressable>
          <Pressable
            style={styles.secondary}
            onPress={() => nav.navigate('MainMenu')}
          >
            <Text style={styles.secondaryText}>MAIN MENU</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

interface StatLineProps {
  label: string;
  value: string;
  emphasis?: boolean;
}
const StatLine: React.FC<StatLineProps> = ({ label, value, emphasis }) => (
  <View style={styles.statRow}>
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={[styles.statValue, emphasis && styles.statEmph]}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: s(24),
  },
  inner: {
    maxWidth: s(460),
    width: '100%',
    alignItems: 'center',
  },
  headline: {
    fontSize: s(56),
    fontWeight: '900',
    letterSpacing: 8,
  },
  subheadline: {
    color: THEME.textMuted,
    fontSize: s(12),
    marginTop: s(6),
    letterSpacing: 2,
  },
  statsCard: {
    width: '100%',
    backgroundColor: THEME.panel,
    borderRadius: s(10),
    borderColor: THEME.panelEdge,
    borderWidth: 1,
    padding: s(16),
    marginTop: s(24),
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: s(6),
  },
  statLabel: {
    color: THEME.textMuted,
    fontSize: s(12),
    letterSpacing: 2,
  },
  statValue: {
    color: THEME.textPrimary,
    fontSize: s(16),
    fontWeight: '700',
  },
  statEmph: {
    color: THEME.accent,
    fontSize: s(22),
  },
  actions: {
    flexDirection: 'row',
    gap: s(12),
    marginTop: s(24),
  },
  primary: {
    backgroundColor: THEME.accent,
    paddingHorizontal: s(28),
    paddingVertical: s(12),
    borderRadius: s(8),
  },
  primaryText: {
    color: '#0a1929',
    fontSize: s(14),
    fontWeight: '900',
    letterSpacing: 3,
  },
  secondary: {
    borderColor: THEME.panelEdge,
    borderWidth: 2,
    paddingHorizontal: s(28),
    paddingVertical: s(12),
    borderRadius: s(8),
  },
  secondaryText: {
    color: THEME.textPrimary,
    fontSize: s(14),
    letterSpacing: 3,
  },
});

export default ResultScreen;
