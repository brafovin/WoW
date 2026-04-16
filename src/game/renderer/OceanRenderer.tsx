/**
 * OceanRenderer - animated ocean background drawn with Skia.
 * Uses a low-cost procedural wave pattern (layered sinusoidal circles)
 * instead of a full shader so it runs everywhere Skia runs.
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  Canvas,
  Fill,
  LinearGradient,
  vec as sVec,
  Group,
  Circle,
} from '@shopify/react-native-skia';
import { StyleSheet, View } from 'react-native';
import { SCREEN_HEIGHT, SCREEN_WIDTH } from '../../utils/constants';

/** Frames per second for the background animation - kept low to save CPU. */
const BG_FPS = 24;

/**
 * Ocean backdrop with animated wave crests.
 * Rendered once behind the game canvas.
 */
export const OceanRenderer: React.FC = () => {
  const [phase, setPhase] = useState<number>(0);
  const lastRef = useRef<number>(Date.now());

  useEffect(() => {
    const id = setInterval(() => {
      const now = Date.now();
      const dt = (now - lastRef.current) / 1000;
      lastRef.current = now;
      setPhase((p) => (p + dt) % 1000);
    }, 1000 / BG_FPS);
    return () => clearInterval(id);
  }, []);

  return (
    <View style={styles.container} pointerEvents="none">
      <Canvas style={styles.canvas}>
        <Fill>
          <LinearGradient
            start={sVec(0, 0)}
            end={sVec(0, SCREEN_HEIGHT)}
            colors={['#0b2540', '#082033', '#050f1c']}
          />
        </Fill>
        <Group opacity={0.28}>
          <WaveRow yBase={SCREEN_HEIGHT * 0.22} speed={0.9} color="#4ea8ff" spacing={44} phase={phase} />
          <WaveRow yBase={SCREEN_HEIGHT * 0.52} speed={1.3} color="#6fd3ff" spacing={38} phase={phase} />
          <WaveRow yBase={SCREEN_HEIGHT * 0.82} speed={0.7} color="#3b86c2" spacing={50} phase={phase} />
        </Group>
      </Canvas>
    </View>
  );
};

interface WaveRowProps {
  yBase: number;
  speed: number;
  spacing: number;
  color: string;
  phase: number;
}

/** Horizontal row of translucent bubbles that rise and fall in a sine wave. */
const WaveRow: React.FC<WaveRowProps> = ({ yBase, speed, spacing, color, phase }) => {
  const count = Math.ceil(SCREEN_WIDTH / spacing) + 2;
  const nodes: React.ReactNode[] = [];
  for (let i = 0; i < count; i++) {
    const x = i * spacing;
    const y = yBase + Math.sin(phase * speed + i * 0.35) * 7;
    nodes.push(<Circle key={`w-${yBase}-${i}`} cx={x} cy={y} r={spacing * 0.55} color={color} />);
  }
  return <>{nodes}</>;
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  canvas: {
    flex: 1,
  },
});

export default OceanRenderer;
