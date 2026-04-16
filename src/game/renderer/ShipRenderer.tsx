/**
 * ShipRenderer - draws all ship/projectile/island entities with Skia.
 * Uses simple top-down silhouettes (rectangle hull + triangle bow) and
 * emits a wake trail and muzzle flashes.
 */

import React from 'react';
import {
  Canvas,
  Group,
  Rect,
  Circle,
  Path,
  Skia,
} from '@shopify/react-native-skia';
import { StyleSheet } from 'react-native';
import type { Camera, GameEntity, ProjectileEntity, ShipEntity } from '../../types';
import { SCREEN_HEIGHT, SCREEN_WIDTH } from '../../utils/constants';
import { THEME } from '../GameConfig';
import { worldToScreen } from '../systems/CameraSystem';

export interface ShipRendererProps {
  entities: GameEntity[];
  camera: Camera;
}

/** Top-level scene renderer for all in-world entities. */
export const ShipRenderer: React.FC<ShipRendererProps> = ({ entities, camera }) => {
  return (
    <Canvas style={styles.canvas}>
      <Group>
        {entities.map((e) => {
          if (e.type === 'ISLAND') return <IslandSprite key={e.id} entity={e} camera={camera} />;
          return null;
        })}
        {entities.map((e) => {
          if (e.type !== 'SHIP') return null;
          return <ShipSprite key={e.id} ship={e} camera={camera} />;
        })}
        {entities.map((e) => {
          if (e.type !== 'PROJECTILE') return null;
          return <ProjectileSprite key={e.id} proj={e} camera={camera} />;
        })}
      </Group>
    </Canvas>
  );
};

// ---------------------------------------------------------------------------
// Individual sprite components
// ---------------------------------------------------------------------------

interface ShipSpriteProps {
  ship: ShipEntity;
  camera: Camera;
}

const ShipSprite: React.FC<ShipSpriteProps> = ({ ship, camera }) => {
  const s = worldToScreen(ship.position, camera);
  const z = camera.zoom;
  if (s.x < -80 || s.x > SCREEN_WIDTH + 80 || s.y < -80 || s.y > SCREEN_HEIGHT + 80) {
    return null;
  }

  const hullLength = ship.radius * 2.6 * z;
  const hullWidth = ship.radius * 1.0 * z;
  const color = ship.stats.color;
  const isSinking = ship.hp <= 0;
  const opacity = isSinking ? Math.max(0, 1 - ship.sinkTimer / 2.5) : 1;

  // Build a hull path (rounded rect + triangle bow).
  const path = Skia.Path.Make();
  const halfL = hullLength / 2;
  const halfW = hullWidth / 2;
  path.moveTo(-halfL, -halfW);
  path.lineTo(halfL * 0.7, -halfW);
  path.lineTo(halfL, 0);
  path.lineTo(halfL * 0.7, halfW);
  path.lineTo(-halfL, halfW);
  path.close();

  return (
    <Group transform={[{ translateX: s.x }, { translateY: s.y }, { rotate: ship.rotation }]} opacity={opacity}>
      {/* Wake trail behind the ship */}
      <Group opacity={0.25}>
        <Rect
          x={-halfL * 2.2}
          y={-halfW * 0.4}
          width={halfL * 1.7}
          height={halfW * 0.8}
          color="#ffffff"
        />
      </Group>
      {/* Hull */}
      <Path path={path} color={color} />
      {/* Superstructure */}
      <Rect
        x={-halfL * 0.35}
        y={-halfW * 0.55}
        width={halfL * 0.55}
        height={halfW * 1.1}
        color="#2a3a4e"
      />
      {/* Turret */}
      <Circle cx={halfL * 0.1} cy={0} r={halfW * 0.35} color="#1c2735" />
      {/* Muzzle flash */}
      {ship.reloadTimer > 0 && ship.reloadTimer > ship.stats.reloadTime - 0.08 ? (
        <Circle cx={halfL + 4} cy={0} r={10 * z} color="#ffc86b" />
      ) : null}
    </Group>
  );
};

interface ProjectileSpriteProps {
  proj: ProjectileEntity;
  camera: Camera;
}

const ProjectileSprite: React.FC<ProjectileSpriteProps> = ({ proj, camera }) => {
  const s = worldToScreen(proj.position, camera);
  const z = camera.zoom;
  const tailColor = proj.faction === 'PLAYER' ? THEME.playerBlue : THEME.enemyRed;
  return (
    <Group transform={[{ translateX: s.x }, { translateY: s.y }, { rotate: proj.rotation }]}>
      <Rect x={-10 * z} y={-2 * z} width={10 * z} height={4 * z} color={tailColor} />
      <Circle cx={0} cy={0} r={Math.max(2, proj.radius * z)} color="#ffd28a" />
    </Group>
  );
};

interface IslandSpriteProps {
  entity: GameEntity;
  camera: Camera;
}

const IslandSprite: React.FC<IslandSpriteProps> = ({ entity, camera }) => {
  if (entity.type !== 'ISLAND') return null;
  const s = worldToScreen(entity.position, camera);
  const r = entity.radius * camera.zoom;
  return (
    <Group>
      <Circle cx={s.x} cy={s.y} r={r} color="#2a3a4f" />
      <Circle cx={s.x} cy={s.y} r={r * 0.75} color="#3a4a5e" />
    </Group>
  );
};

const styles = StyleSheet.create({
  canvas: {
    flex: 1,
  },
});

export default ShipRenderer;
