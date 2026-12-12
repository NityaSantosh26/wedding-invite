'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from 'react';
import { BackSide, BufferAttribute, Color, InstancedMesh, Object3D, SphereGeometry, type AmbientLight, type DirectionalLight } from 'three';
import { clamp01, QUALITY_SETTINGS, seededRandom, type Quality } from './quality';
import type { WorldState } from './worldState';

const HORIZON = '#fbe6c4';
const SKY_TOP = '#f2b49c';
const FLOWER_COLOURS = ['#f4a6c0', '#fbe29a', '#ffffff', '#e86a8a', '#f2a31b'];
const FOLIAGE_COLOURS = ['#4f7f3f', '#5b8c46', '#43713a', '#6a9650'];

const dummy = new Object3D();
const tint = new Color();

/** Big inverted sphere with a vertex-coloured gradient. Cheaper and more robust than a sky texture. */
function SkyDome() {
  const geometry = useMemo(() => {
    const sphere = new SphereGeometry(70, 20, 14);
    const position = sphere.getAttribute('position');
    const colours = new Float32Array(position.count * 3);
    const top = new Color(SKY_TOP);
    const horizon = new Color(HORIZON);
    for (let i = 0; i < position.count; i++) {
      const height = clamp01(position.getY(i) / 70);
      tint.copy(horizon).lerp(top, Math.pow(height, 0.7));
      colours.set([tint.r, tint.g, tint.b], i * 3);
    }
    sphere.setAttribute('color', new BufferAttribute(colours, 3));
    return sphere;
  }, []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry}>
      <meshBasicMaterial vertexColors side={BackSide} fog={false} depthWrite={false} />
    </mesh>
  );
}

function Trees({ count }: { count: number }) {
  const trunks = useRef<InstancedMesh>(null);
  const crownsA = useRef<InstancedMesh>(null);
  const crownsB = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    if (!trunks.current || !crownsA.current || !crownsB.current) return;
    const random = seededRandom(7);
    for (let i = 0; i < count; i++) {
      // Spread behind and to the sides so the centre of the frame stays open for the couple.
      const angle = Math.PI * (0.08 + 0.84 * (i / (count - 1))) + (random() - 0.5) * 0.18;
      const radius = 9 + random() * 8;
      const x = Math.cos(angle) * radius * 1.15;
      const z = -Math.sin(angle) * radius - 2;
      const size = 0.8 + random() * 0.7;

      dummy.rotation.set(0, 0, 0);
      dummy.position.set(x, 0.8 * size, z);
      dummy.scale.set(size, size, size);
      dummy.updateMatrix();
      trunks.current.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, 2.3 * size, z);
      dummy.scale.set(size * 1.1, size * 0.95, size * 1.1);
      dummy.updateMatrix();
      crownsA.current.setMatrixAt(i, dummy.matrix);
      crownsA.current.setColorAt(i, tint.set(FOLIAGE_COLOURS[i % FOLIAGE_COLOURS.length]));

      dummy.position.set(x + 0.5 * size, 3.1 * size, z + 0.2);
      dummy.scale.set(size * 0.8, size * 0.75, size * 0.8);
      dummy.updateMatrix();
      crownsB.current.setMatrixAt(i, dummy.matrix);
      crownsB.current.setColorAt(i, tint.set(FOLIAGE_COLOURS[(i + 2) % FOLIAGE_COLOURS.length]));
    }
    for (const mesh of [trunks.current, crownsA.current, crownsB.current]) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }, [count]);

  return (
    <>
      <instancedMesh ref={trunks} args={[undefined, undefined, count]}>
        <cylinderGeometry args={[0.12, 0.2, 1.6, 6]} />
        <meshLambertMaterial color="#6b4a32" />
      </instancedMesh>
      <instancedMesh ref={crownsA} args={[undefined, undefined, count]}>
        <icosahedronGeometry args={[1.25, 1]} />
        <meshLambertMaterial color="#ffffff" />
      </instancedMesh>
      <instancedMesh ref={crownsB} args={[undefined, undefined, count]}>
        <icosahedronGeometry args={[1, 1]} />
        <meshLambertMaterial color="#ffffff" />
      </instancedMesh>
    </>
  );
}

function Flowers({ count, world }: { count: number; world: RefObject<WorldState> }) {
  const mesh = useRef<InstancedMesh>(null);
  const flowers = useMemo(() => {
    const random = seededRandom(21);
    return Array.from({ length: count }, (_, i) => {
      // Denser near the couple; keep a clear strip near the camera so the frame stays clean.
      const radius = 1.2 + Math.pow(random(), 0.8) * 8;
      const angle = random() * Math.PI * 2;
      const x = Math.cos(angle) * radius * 1.2;
      const z = Math.min(Math.sin(angle) * radius * 0.8 - 0.5, 1.6 + random() * 1.2);
      return { x, z, distance: Math.hypot(x, z), delay: random() * 0.25, colour: FLOWER_COLOURS[i % FLOWER_COLOURS.length] };
    });
  }, [count]);

  const lastBloom = useRef(-1);

  useLayoutEffect(() => {
    if (!mesh.current) return;
    flowers.forEach((flower, i) => mesh.current!.setColorAt(i, tint.set(flower.colour)));
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
  }, [flowers]);

  useFrame(() => {
    const target = mesh.current;
    const bloom = world.current.bloom;
    if (!target || Math.abs(bloom - lastBloom.current) < 0.002) return;
    lastBloom.current = bloom;

    flowers.forEach((flower, i) => {
      const grown = clamp01(bloom * 1.8 - flower.distance * 0.09 - flower.delay);
      const scale = 0.28 + 0.9 * grown;
      dummy.position.set(flower.x, 0.05 + 0.04 * scale, flower.z);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      target.setMatrixAt(i, dummy.matrix);
    });
    target.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.06, 6, 5]} />
      <meshLambertMaterial color="#ffffff" />
    </instancedMesh>
  );
}

function Lighting({ world }: { world: RefObject<WorldState> }) {
  const ambient = useRef<AmbientLight>(null);
  const sun = useRef<DirectionalLight>(null);

  useFrame(() => {
    const glow = world.current.glow;
    if (ambient.current) ambient.current.intensity = 1.25 + glow * 0.35;
    if (sun.current) sun.current.intensity = 1.6 + glow * 0.5;
  });

  return (
    <>
      <ambientLight ref={ambient} color="#fff0dc" intensity={1.25} />
      <directionalLight ref={sun} color="#ffd9a8" position={[3, 6, 5]} intensity={1.6} />
    </>
  );
}

export function GardenEnvironment({ world, quality }: { world: RefObject<WorldState>; quality: Quality }) {
  const settings = QUALITY_SETTINGS[quality];

  return (
    <>
      <color attach="background" args={[HORIZON]} />
      <fog attach="fog" args={['#f8e1bd', 14, 46]} />
      <SkyDome />
      <Lighting world={world} />

      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[45, 48]} />
        <meshLambertMaterial color="#6f9a52" />
      </mesh>
      {/* A pale clearing marks where the couple meet. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]} scale={[1.9, 1.15, 1]}>
        <circleGeometry args={[2.1, 32]} />
        <meshLambertMaterial color="#d9c593" />
      </mesh>

      <Trees count={settings.trees} />
      <Flowers count={settings.flowers} world={world} />
    </>
  );
}
