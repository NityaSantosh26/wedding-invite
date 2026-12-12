'use client';

import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef, type RefObject } from 'react';
import { Color, DoubleSide, InstancedMesh, Object3D } from 'three';
import { QUALITY_SETTINGS, seededRandom, type Quality } from './quality';
import type { WorldState } from './worldState';

const PETAL_COLOURS = ['#f6b3c8', '#fbd7a0', '#ffffff', '#f08fae'];
const HEIGHT = 6.5;

const dummy = new Object3D();
const tint = new Color();

/** A single instanced mesh of drifting petals. The visible fraction follows `world.petals`. */
export function PetalParticles({ world, quality }: { world: RefObject<WorldState>; quality: Quality }) {
  const count = QUALITY_SETTINGS[quality].petals;
  const mesh = useRef<InstancedMesh>(null);

  const petals = useMemo(() => {
    const random = seededRandom(99);
    return Array.from({ length: count }, () => ({
      x: (random() - 0.5) * 11,
      y: random() * HEIGHT,
      z: -2.5 + random() * 6,
      speed: 0.45 + random() * 0.6,
      sway: 0.2 + random() * 0.35,
      phase: random() * Math.PI * 2,
      spin: 0.8 + random() * 1.8,
      size: 0.8 + random() * 0.7,
    }));
  }, [count]);

  useLayoutEffect(() => {
    if (!mesh.current) return;
    petals.forEach((_, i) => mesh.current!.setColorAt(i, tint.set(PETAL_COLOURS[i % PETAL_COLOURS.length])));
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
  }, [petals]);

  useFrame((state) => {
    const target = mesh.current;
    if (!target) return;
    const visible = Math.floor(count * Math.min(1, world.current.petals));
    target.visible = visible > 0;
    if (visible === 0) return;
    target.count = visible;

    const t = state.clock.elapsedTime;
    for (let i = 0; i < visible; i++) {
      const p = petals[i];
      const y = (((p.y - t * p.speed) % HEIGHT) + HEIGHT) % HEIGHT;
      dummy.position.set(p.x + Math.sin(t * 0.8 + p.phase) * p.sway, y - 0.2, p.z);
      dummy.rotation.set(t * p.spin, t * p.spin * 0.7 + p.phase, 0);
      dummy.scale.setScalar(p.size);
      dummy.updateMatrix();
      target.setMatrixAt(i, dummy.matrix);
    }
    target.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false} visible={false}>
      <planeGeometry args={[0.14, 0.09]} />
      <meshBasicMaterial color="#ffffff" side={DoubleSide} />
    </instancedMesh>
  );
}
