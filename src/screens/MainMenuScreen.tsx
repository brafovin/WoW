/**
 * MainMenuScreen - title card with Play and Garage buttons. First screen
 * the player sees. Uses the military dark-blue theme.
 */

import React from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { useNavigation } from '@react-navigation/native';
import type { RootStackParamList } from '../types';
import { THEME } from '../game/GameConfig';
import { s } from '../utils/constants';
import { usePlayerStore } from '../store/playerStore';

type Nav = StackNavigationProp<RootStackParamList, 'MainMenu'>;

/** Main menu with Play and Garage entries. */
export const MainMenuScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const selectedShip = usePlayerStore((st) => st.selectedShip);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>WARSHIPS</Text>
        <Text style={styles.subtitle}>MOBILE FLEET COMMAND</Text>
      </View>

      <View style={styles.buttons}>
        <Pressable
          style={({ pressed }) => [styles.primary, pressed && styles.pressed]}
          onPress={() => nav.navigate('Battle', { shipClass: selectedShip })}
        >
          <Text style={styles.primaryText}>BATTLE</Text>
          <Text style={styles.primarySub}>{selectedShip}</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}
          onPress={() => nav.navigate('Garage')}
        >
          <Text style={styles.secondaryText}>GARAGE</Text>
        </Pressable>
      </View>

      <Text style={styles.footer}>v0.1 · scaffold build</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.background,
    padding: s(24),
    justifyContent: 'space-between',
  },
  header: {
    marginTop: s(32),
    alignItems: 'center',
  },
  title: {
    color: THEME.textPrimary,
    fontSize: s(44),
    fontWeight: '900',
    letterSpacing: 8,
  },
  subtitle: {
    color: THEME.accent,
    fontSize: s(12),
    letterSpacing: 6,
    marginTop: s(6),
  },
  buttons: {
    alignItems: 'center',
    gap: s(16),
  },
  primary: {
    backgroundColor: THEME.accent,
    paddingHorizontal: s(64),
    paddingVertical: s(18),
    borderRadius: s(8),
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
  primaryText: {
    color: '#0a1929',
    fontSize: s(22),
    fontWeight: '900',
    letterSpacing: 4,
  },
  primarySub: {
    color: '#0a1929',
    fontSize: s(10),
    letterSpacing: 3,
    marginTop: s(2),
    opacity: 0.7,
  },
  secondary: {
    borderColor: THEME.panelEdge,
    borderWidth: 2,
    paddingHorizontal: s(48),
    paddingVertical: s(12),
    borderRadius: s(8),
  },
  secondaryText: {
    color: THEME.textPrimary,
    fontSize: s(14),
    letterSpacing: 4,
  },
  footer: {
    textAlign: 'center',
    color: THEME.textMuted,
    fontSize: s(10),
  },
});

export default MainMenuScreen;
