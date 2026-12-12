'use client';

import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef, type RefObject } from 'react';
import { Color, Object3D, type InstancedMesh } from 'three';
import type { CoupleFrame } from './coupleSolver';

const COUNT = 36;
const LEAF = new Color('#3f7d3a');
/** Longest drop of the worn garland down the chest, in character units. */
const DROOP = 0.55;

/**
 * A flower garland: a closed ring of blooms and leaves, rebuilt each frame from the solver's ring
 * parameters (`tilt` turns it from a held loop to a loop over the head, `wear` drapes the front down the chest).
 * Final garland art can replace this component and read the same frame.
 */
export function GarlandProp({
  frame,
  which,
  palette,
}: {
  frame: RefObject<CoupleFrame>;
  which: 'brideGarland' | 'groomGarland';
  /** Flower colours, repeated around the ring. */
  palette: string[];
}) {
  const mesh = useRef<InstancedMesh>(null);
  const dummy = useMemo(() => new Object3D(), []);
  const sizes = useMemo(
    () => Array.from({ length: COUNT }, (_, i) => (i % 9 === 0 ? 0.075 : i % 4 === 3 ? 0.04 : i % 2 ? 0.05 : 0.058)),
    [],
  );

  useLayoutEffect(() => {
    const target = mesh.current;
    if (!target) return;
    const colour = new Color();
    for (let i = 0; i < COUNT; i += 1) {
      if (i % 4 === 3) colour.copy(LEAF);
      else colour.set(palette[(i - Math.floor(i / 4)) % palette.length]);
      target.setColorAt(i, colour);
    }
    if (target.instanceColor) target.instanceColor.needsUpdate = true;
  }, [palette]);

  useFrame((state) => {
    const target = mesh.current;
    if (!target) return;
    const g = frame.current[which];
    target.visible = g.visible;
    if (!g.visible) return;

    const radius = g.radius * g.scale;
    const cosTilt = Math.cos(g.tilt);
    const sinTilt = Math.sin(g.tilt);
    const cosYaw = Math.cos(g.yaw);
    const sinYaw = Math.sin(g.yaw);
    const t = state.clock.elapsedTime;

    for (let i = 0; i < COUNT; i += 1) {
      const theta = (i / COUNT) * Math.PI * 2;
      const c = Math.cos(theta);
      const s = Math.sin(theta);
      const front = Math.max(0, s);
      const lx = radius * c * (1 - 0.25 * g.wear * front);
      const lz = radius * s * sinTilt * (1 + 0.15 * g.wear);
      const ly =
        radius * s * cosTilt - g.wear * DROOP * g.scale * front * front + g.wear * Math.sin(t * 2.2 + theta * 3) * 0.006;

      dummy.position.set(g.x + lx * cosYaw + lz * sinYaw, g.y + ly, g.z - lx * sinYaw + lz * cosYaw);
      dummy.scale.setScalar(sizes[i] * g.scale);
      dummy.updateMatrix();
      target.setMatrixAt(i, dummy.matrix);
    }
    target.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, COUNT]} frustumCulled={false} visible={false}>
      <sphereGeometry args={[1, 8, 6]} />
      <meshLambertMaterial />
    </instancedMesh>
  );
}
