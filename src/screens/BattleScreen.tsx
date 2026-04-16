/**
 * BattleScreen - the heart of the game. Sets up the scene, runs the
 * game loop every frame and renders the HUD on top of the Skia canvas.
 */

import React, { useEffect, useMemo, useRef } from 'react';
import { StyleSheet, View, PanResponder } from 'react-native';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import type { RouteProp } from '@react-navigation/native';
import type {
  GameEntity,
  MatchStatus,
  RootStackParamList,
  ShipClass,
  ShipEntity,
} from '../types';
import { OceanRenderer } from '../game/renderer/OceanRenderer';
import { ShipRenderer } from '../game/renderer/ShipRenderer';
import { UIRenderer } from '../game/renderer/UIRenderer';
import { Joystick } from '../components/Joystick';
import { FireButton } from '../components/FireButton';
import { useGameLoop } from '../hooks/useGameLoop';
import { useTouchControls } from '../hooks/useTouchControls';
import { useGameStore } from '../store/gameStore';
import { runTick } from '../game/GameLoop';
import { createPlayerShip } from '../game/entities/PlayerShip';
import { createEnemyShip } from '../game/entities/EnemyShip';
import { createIsland } from '../game/entities/Island';
import { DEFAULT_SHIP_CLASS, MATCH, WORLD } from '../game/GameConfig';
import { distance, randRange } from '../utils/math';
import { s } from '../utils/constants';
import { applyPinch } from '../game/systems/CameraSystem';

type Nav = StackNavigationProp<RootStackParamList, 'Battle'>;
type Rt = RouteProp<RootStackParamList, 'Battle'>;

/** Pick three enemy classes weighted toward cruisers. */
const ENEMY_ROSTER: ShipClass[] = [
  'DESTROYER',
  'CRUISER',
  'CRUISER',
  'BATTLESHIP',
  'DESTROYER',
];

/** Build the initial match entities (player + 5 enemies + islands). */
function buildMatchEntities(playerClass: ShipClass): { entities: GameEntity[]; playerId: string } {
  const playerId = 'player_1';
  const entities: GameEntity[] = [];

  // Player spawns in the lower-left quadrant.
  entities.push(
    createPlayerShip(
      playerId,
      playerClass,
      { x: WORLD.width * 0.2, y: WORLD.height * 0.7 },
      -Math.PI / 4,
    ),
  );

  // Enemies spawn spread across the upper and right side.
  const placed: { x: number; y: number }[] = [{ x: WORLD.width * 0.2, y: WORLD.height * 0.7 }];
  let created = 0;
  let guard = 0;
  while (created < MATCH.enemyCount && guard < 200) {
    guard += 1;
    const p = {
      x: randRange(WORLD.width * 0.45, WORLD.width - 300),
      y: randRange(300, WORLD.height - 300),
    };
    const tooClose = placed.some((q) => distance(p, q) < MATCH.minSpawnSeparation);
    if (tooClose) continue;
    placed.push(p);
    const cls = ENEMY_ROSTER[created % ENEMY_ROSTER.length] ?? 'CRUISER';
    entities.push(createEnemyShip(`enemy_${created + 1}`, cls, p, randRange(-Math.PI, Math.PI)));
    created += 1;
  }

  // A few islands scattered through the middle for cover.
  entities.push(createIsland({ x: WORLD.width * 0.5, y: WORLD.height * 0.4 }, 110));
  entities.push(createIsland({ x: WORLD.width * 0.65, y: WORLD.height * 0.75 }, 90));
  entities.push(createIsland({ x: WORLD.width * 0.35, y: WORLD.height * 0.35 }, 70));

  return { entities, playerId };
}

/** Main battle screen. */
export const BattleScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const route = useRoute<Rt>();
  const shipClass = route.params?.shipClass ?? DEFAULT_SHIP_CLASS;

  const controls = useTouchControls();

  const {
    entities,
    camera,
    status,
    setEntities,
    setCamera,
    setStatus,
    setPlayerId,
    addDamageNumber,
    setDamageNumbers,
    registerDamage,
    damageDealt,
    playerId,
    reset,
    tick,
    damageNumbers,
  } = useGameStore();

  // Initialize the match once when focused.
  useFocusEffect(
    React.useCallback(() => {
      reset();
      const { entities: initial, playerId: pid } = buildMatchEntities(shipClass);
      setEntities(initial);
      setPlayerId(pid);
      setStatus('RUNNING');
      return () => {
        setStatus('IDLE');
      };
    }, [shipClass, reset, setEntities, setPlayerId, setStatus]),
  );

  // Pinch-to-zoom: use a PanResponder that tracks two concurrent touches.
  const touchesRef = useRef<{ id: number; x: number; y: number }[]>([]);
  const lastPinchRef = useRef<number | null>(null);
  const pinchResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderMove: (evt) => {
          const touches = evt.nativeEvent.touches;
          if (touches.length < 2) {
            lastPinchRef.current = null;
            return;
          }
          const [a, b] = touches;
          const dx = (a.pageX ?? 0) - (b.pageX ?? 0);
          const dy = (a.pageY ?? 0) - (b.pageY ?? 0);
          const dist = Math.hypot(dx, dy);
          const last = lastPinchRef.current;
          if (last !== null && last > 0) {
            const delta = dist / last;
            const cam = useGameStore.getState().camera;
            setCamera(applyPinch(cam, delta));
          }
          lastPinchRef.current = dist;
        },
        onPanResponderRelease: () => {
          lastPinchRef.current = null;
          touchesRef.current = [];
        },
      }),
    [setCamera],
  );

  // Drive one tick per animation frame.
  useGameLoop((dt) => {
    const state = useGameStore.getState();
    if (state.status !== 'RUNNING') return;

    // Push touch input to player ship before simulation.
    const player = state.entities.find((e) => e.id === state.playerId && e.type === 'SHIP') as
      | ShipEntity
      | undefined;
    if (player) controls.syncToShip(player);

    const result = runTick(state.entities, state.camera, dt, state.playerId);
    setEntities(result.entities);
    setCamera(result.camera);

    for (const dn of result.newDamageNumbers) addDamageNumber(dn);
    if (result.damageDealtByPlayer > 0) registerDamage(result.damageDealtByPlayer);

    tick(dt * 1000);

    if (result.status !== 'RUNNING' && state.status === 'RUNNING') {
      const finalStatus: MatchStatus = result.status;
      setStatus(finalStatus);
      const playerEntity = result.entities.find(
        (e) => e.id === state.playerId && e.type === 'SHIP',
      ) as ShipEntity | undefined;
      const hpRemaining = playerEntity ? playerEntity.hp : 0;
      const score = Math.round(state.damageDealt + result.damageDealtByPlayer) +
        Math.round(hpRemaining * 0.5);
      nav.replace('Result', {
        victory: finalStatus === 'VICTORY',
        score,
        damageDealt: Math.round(state.damageDealt + result.damageDealtByPlayer),
        hpRemaining: Math.round(hpRemaining),
      });
    }
  }, status === 'RUNNING');

  const player = entities.find((e) => e.id === playerId && e.type === 'SHIP') as
    | ShipEntity
    | undefined;
  const reloadPct = player
    ? Math.max(0, 1 - player.reloadTimer / player.stats.reloadTime)
    : 0;

  // Suppress unused warnings (reflect in UI components).
  void damageDealt;
  void damageNumbers;
  void setDamageNumbers;

  return (
    <View style={styles.container} {...pinchResponder.panHandlers}>
      <OceanRenderer />
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <ShipRenderer entities={entities} camera={camera} />
      </View>
      <UIRenderer />
      <View style={styles.leftControl} pointerEvents="box-none">
        <Joystick onChange={controls.onJoystick} />
      </View>
      <View style={styles.rightControl} pointerEvents="box-none">
        <FireButton
          onFireStart={controls.onFireStart}
          onFireEnd={controls.onFireEnd}
          reloadPct={reloadPct}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050f1c',
  },
  leftControl: {
    position: 'absolute',
    bottom: s(28),
    left: s(28),
  },
  rightControl: {
    position: 'absolute',
    bottom: s(28),
    right: s(28),
  },
});

export default BattleScreen;
