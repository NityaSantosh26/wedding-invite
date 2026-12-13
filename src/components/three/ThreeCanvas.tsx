'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { useRef, type RefObject } from 'react';
import { MathUtils, PerspectiveCamera } from 'three';
import { createCoupleFrame, solveCouple, type CoupleFrame } from './coupleSolver';
import { GardenEnvironment } from './GardenEnvironment';
import { GarlandProp } from './GarlandProp';
import { NameTag } from './NameTag';
import { PetalParticles } from './PetalParticles';
import { PlaceholderCharacter } from './PlaceholderCharacter';
import { QUALITY_SETTINGS, type Quality } from './quality';
import type { WorldState } from './worldState';

/** Drives the camera from `world.cam`, pulling back on narrow portrait screens so both characters stay framed. */
function CameraRig({ world }: { world: RefObject<WorldState> }) {
  useFrame(({ camera, size }) => {
    const c = world.current.cam;
    const aspect = size.width / size.height;
    const distance = MathUtils.clamp(0.85 / aspect, 1, 1.9);
    const fov = aspect < 0.8 ? 46 : 38;
    if (camera instanceof PerspectiveCamera && camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    camera.position.set(c.x, c.y, c.z * distance);
    camera.lookAt(c.lookX, c.lookY, c.lookZ);
  });
  return null;
}

const BRIDE_GARLAND_PALETTE = ['#f5a623', '#ff8c1a', '#fff3d6'];
const GROOM_GARLAND_PALETTE = ['#e86a8a', '#f5a623', '#f9d6de'];

function CoupleActors({ world, brideLabel, groomLabel }: { world: RefObject<WorldState>; brideLabel: string; groomLabel: string }) {
  const frame = useRef<CoupleFrame>(createCoupleFrame());

  // Runs before the characters' own frame callbacks (lower priority value runs first).
  useFrame((state) => solveCouple(world.current, state.clock.elapsedTime, frame.current), -2);

  return (
    <>
      <PlaceholderCharacter role="bride" frame={frame} />
      <PlaceholderCharacter role="groom" frame={frame} />
      <NameTag role="bride" text={brideLabel} frame={frame} />
      <NameTag role="groom" text={groomLabel} frame={frame} />
      <GarlandProp frame={frame} which="brideGarland" palette={BRIDE_GARLAND_PALETTE} />
      <GarlandProp frame={frame} which="groomGarland" palette={GROOM_GARLAND_PALETTE} />
    </>
  );
}

/** Writes fps and draw-call counts into `#perf-readout` when the page is opened with `?perf=1`. */
function PerfStats() {
  const last = useRef({ time: 0, frames: 0 });

  useFrame(({ gl, clock }) => {
    const readout = document.getElementById('perf-readout');
    if (!readout) return;
    last.current.frames += 1;
    const now = clock.elapsedTime;
    if (now - last.current.time < 1) return;
    const fps = Math.round(last.current.frames / (now - last.current.time));
    readout.textContent = `${fps} fps · ${gl.info.render.calls} calls · ${gl.info.render.triangles} tris`;
    last.current = { time: now, frames: 0 };
  });
  return null;
}

const WARMUP_SECONDS = 2;
const WINDOW_SECONDS = 2;
const MIN_FPS = 20;
const STRIKES_ALLOWED = 2;

/**
 * Calls `onSlow` once if the frame rate stays under MIN_FPS for consecutive windows after a short warm-up
 * (shader compilation makes the first frames unrepresentative). Frames following a long gap, such as a
 * hidden tab, restart the measurement instead of counting against the device.
 */
function PerformanceGuard({ onSlow }: { onSlow: () => void }) {
  const stats = useRef({ elapsed: 0, windowTime: 0, frames: 0, strikes: 0, fired: false });

  useFrame((_, delta) => {
    const s = stats.current;
    if (s.fired) return;
    if (delta > 0.5) {
      s.windowTime = 0;
      s.frames = 0;
      return;
    }
    s.elapsed += delta;
    if (s.elapsed < WARMUP_SECONDS) return;
    s.windowTime += delta;
    s.frames += 1;
    if (s.windowTime < WINDOW_SECONDS) return;
    s.strikes = s.frames / s.windowTime < MIN_FPS ? s.strikes + 1 : 0;
    s.windowTime = 0;
    s.frames = 0;
    if (s.strikes >= STRIKES_ALLOWED) {
      s.fired = true;
      onSlow();
    }
  });
  return null;
}

export interface ThreeCanvasProps {
  world: RefObject<WorldState>;
  quality: Quality;
  showStats: boolean;
  /** Names shown under the bride and groom. */
  brideLabel: string;
  groomLabel: string;
  /** Called if the WebGL context is lost so the scene can fall back to its static view. */
  onContextLost: () => void;
  /** Called when the frame rate stays too low; the caller may lower quality or fall back to the static view. */
  onSlow: () => void;
}

export function ThreeCanvas({ world, quality, showStats, brideLabel, groomLabel, onContextLost, onSlow }: ThreeCanvasProps) {
  return (
    <Canvas
      dpr={[1, QUALITY_SETTINGS[quality].maxDpr]}
      camera={{ fov: 38, near: 0.1, far: 120, position: [0, 2.8, 9.5] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      flat
      aria-hidden="true"
      onCreated={({ gl }) => {
        gl.domElement.addEventListener('webglcontextlost', (event) => {
          event.preventDefault();
          onContextLost();
        });
      }}
    >
      <CameraRig world={world} />
      <GardenEnvironment world={world} quality={quality} />
      <CoupleActors world={world} brideLabel={brideLabel} groomLabel={groomLabel} />
      <PetalParticles world={world} quality={quality} />
      {showStats ? <PerfStats /> : <PerformanceGuard key={quality} onSlow={onSlow} />}
    </Canvas>
  );
}
