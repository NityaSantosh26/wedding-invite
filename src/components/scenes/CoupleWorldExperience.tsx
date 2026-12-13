'use client';

import { useGSAP } from '@/components/animations/animationHelpers';
import { buildCoupleWorldTimeline } from '@/components/animations/coupleWorldTimeline';
import { useSceneController } from '@/components/experience/SceneController';
import { SceneErrorBoundary } from '@/components/experience/SceneErrorBoundary';
import { IS_PLACEHOLDER_ART } from '@/components/three/PlaceholderCharacter';
import { ThreeCanvas } from '@/components/three/ThreeCanvas';
import { detectQuality, hasWebGL } from '@/components/three/quality';
import { createWorldState } from '@/components/three/worldState';
import type { WeddingConfig } from '@/lib/wedding-schema';
import { useRef, useState } from 'react';
import { CoupleWorldFallback } from './CoupleWorldFallback';
import styles from './CoupleWorldScene.module.css';
import { SceneFrame } from './SceneFrame';
import storyStyles from './StorybookScene.module.css';

function Stage({ wedding, onFallback }: { wedding: WeddingConfig; onFallback: () => void }) {
  const { next } = useSceneController();
  const rootRef = useRef<HTMLDivElement>(null);
  const world = useRef(createWorldState());
  const [quality, setQuality] = useState(detectQuality);
  const [showStats] = useState(() => new URLSearchParams(window.location.search).has('perf'));
  const garland = Boolean(wedding.experience.garlandExchange);

  // Slow device: first drop to the lighter quality tier, and if it is still slow show the static view.
  const handleSlow = () => {
    if (quality === 'high') setQuality('low');
    else onFallback();
  };

  useGSAP(
    () => {
      const wash = rootRef.current?.querySelector<HTMLElement>('[data-wash]');
      if (!wash) return;
      buildCoupleWorldTimeline(world.current, { garland, wash, onComplete: next });
    },
    { scope: rootRef, dependencies: [] }
  );

  const { brideName, groomName } = wedding.couple;
  const brideShortName = wedding.couple.brideShortName ?? brideName.split(' ')[0];
  const groomShortName = wedding.couple.groomShortName ?? groomName.split(' ')[0];

  return (
    <SceneFrame title="Their world" hideTitle variant="fullscreen">
      <div ref={rootRef} className={styles.stage}>
        <div className={styles.canvas} aria-hidden="true">
          <ThreeCanvas
            world={world}
            quality={quality}
            showStats={showStats}
            brideLabel={brideShortName}
            groomLabel={groomShortName}
            onContextLost={onFallback}
            onSlow={handleSlow}
          />
        </div>
        <p className="visually-hidden">
          An animated garden scene: {brideName} and {groomName} walk toward each other, meet and join hands
          {garland ? ', then exchange garlands' : ''}. Use the Skip button to continue.
        </p>
        {IS_PLACEHOLDER_ART ? <p className={styles.badge}>Placeholder characters</p> : null}
        {showStats ? <p id="perf-readout" className={styles.perf} /> : null}
        <div data-wash className={styles.wash} />
        <div className={storyStyles.controls}>
          <button type="button" className={storyStyles.control} onClick={next}>
            Skip
          </button>
        </div>
      </div>
    </SceneFrame>
  );
}

/** Loaded lazily (client only). Falls back to the static view if WebGL is missing, errors, is lost, or runs too slowly. */
export default function CoupleWorldExperience({ wedding }: { wedding: WeddingConfig }) {
  const [supported] = useState(hasWebGL);
  const [lost, setLost] = useState(false);
  const fallback = <CoupleWorldFallback wedding={wedding} />;

  if (!supported || lost) return fallback;

  return (
    <SceneErrorBoundary fallback={fallback}>
      <Stage wedding={wedding} onFallback={() => setLost(true)} />
    </SceneErrorBoundary>
  );
}
