'use client';

import { gsap } from '@/components/animations/animationHelpers';
import { buildCurtainTimeline, CURTAIN_TIMING, type CurtainTargets } from '@/components/animations/curtainTimeline';
import { washTo } from '@/components/animations/transitionTimelines';
import { audioEngine, isAudioAvailable } from '@/components/audio/audioEngine';
import { useSceneController } from '@/components/experience/SceneController';
import { CurtainDefs, Deepam, FlowerStrand, GoldDivider, HeartGlyph, PatternFill, Toranam } from '@/components/ornaments/CurtainArt';
import { preloadImages } from '@/lib/asset-loading';
import { buildStory } from '@/lib/storybook';
import type { WeddingConfig } from '@/lib/wedding-schema';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import styles from './CurtainScene.module.css';
import { SceneFrame } from './SceneFrame';

type Phase = 'closed' | 'opening' | 'leaving';

const PETAL_COUNT = 24;
/** Fewer petals on phones keeps the shower cheap. */
const PETAL_COUNT_SMALL = 14;
const PETALS = Array.from({ length: PETAL_COUNT }, (_, i) => ({
  jasmine: i % 3 === 0,
  style: {
    left: `${(i * 41 + 7) % 96}%`,
    '--size': `${0.55 + ((i * 3) % 4) * 0.13}rem`,
  } as CSSProperties,
}));

/** The first tap turns sound on once; afterwards the visitor's own toggle decides, even across replays. */
const sound = { offered: false };

function collectTargets(root: HTMLElement): CurtainTargets {
  const one = (name: string) => {
    const el = root.querySelector<HTMLElement>(`[data-part="${name}"]`);
    if (!el) throw new Error(`CurtainScene: missing part "${name}"`);
    return el;
  };
  const small = window.matchMedia('(max-width: 640px)').matches;
  const petals = gsap.utils.toArray<HTMLElement>('[data-petal]', root);
  // Petals beyond the budget are removed from rendering altogether.
  gsap.set(petals.slice(small ? PETAL_COUNT_SMALL : PETAL_COUNT), { display: 'none' });

  return {
    prompt: one('prompt'),
    glow: one('glow'),
    left: one('panelLeft'),
    right: one('panelRight'),
    shades: gsap.utils.toArray<HTMLElement>('[data-part="shade"]', root),
    greeting: one('greeting'),
    divider: one('divider'),
    subtitle: one('subtitle'),
    names: one('names'),
    heart: one('heart'),
    petals: petals.slice(0, small ? PETAL_COUNT_SMALL : PETAL_COUNT),
  };
}

function Panel({ side }: { side: 'left' | 'right' }) {
  return (
    <div data-part={side === 'left' ? 'panelLeft' : 'panelRight'} data-side={side} className={styles.panel}>
      <PatternFill pattern="tc-buti" className={styles.buti} />
      <div className={styles.edgeBand}>
        <PatternFill pattern="tc-zari" />
      </div>
      <div className={styles.hem}>
        <PatternFill pattern="tc-zari" />
      </div>
      <div className={styles.sheen} />
      <div data-part="shade" className={styles.shade} />
    </div>
  );
}

export function CurtainScene({ wedding }: { wedding: WeddingConfig }) {
  const { next, reducedMotion, audioEnabled, toggleAudio } = useSceneController();
  const { brideName, groomName } = wedding.couple;

  const [phase, setPhase] = useState<Phase>('closed');
  const rootRef = useRef<HTMLDivElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  // Guards against repeated activation while the sequence is running or leaving.
  const busy = useRef(false);
  const leaving = useRef(false);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const wash = useRef<gsap.core.Tween | null>(null);

  // These are created from event handlers, so they are cleaned up here rather than by a GSAP context.
  useEffect(() => {
    return () => {
      timeline.current?.kill();
      wash.current?.kill();
    };
  }, []);

  // Warm the cache for the storybook photos while the visitor looks at the curtains.
  useEffect(() => {
    const sources = buildStory(wedding).shots.flatMap((shot) => (shot.photo ? [shot.photo.src] : []));
    preloadImages(sources);
  }, [wedding]);

  // The curtain button unmounts on activation; hand focus to the next control.
  useEffect(() => {
    if (phase === 'opening') actionRef.current?.focus();
  }, [phase]);

  // Starts inside the visitor's own tap, which is what lets mobile browsers play audio.
  const startSound = () => {
    if (sound.offered) return;
    sound.offered = true;
    if (audioEnabled || !isAudioAvailable(wedding)) return;
    audioEngine.setEnabled(true);
    toggleAudio();
  };

  const leave = () => {
    const veil = rootRef.current?.querySelector<HTMLElement>('[data-part="wash"]');
    if (leaving.current || !veil) return;
    leaving.current = true;
    setPhase('leaving');
    if (reducedMotion) {
      next();
      return;
    }
    wash.current = washTo(veil, 1, CURTAIN_TIMING.leave, next);
  };

  const handleOpen = () => {
    if (busy.current || !rootRef.current) return;
    busy.current = true;
    startSound();
    setPhase('opening');
    timeline.current = buildCurtainTimeline(collectTargets(rootRef.current), {
      onSound: () => audioEngine.play('curtain'),
      onDone: leave,
    });
  };

  const handleContinue = () => {
    startSound();
    leave();
  };

  const showAction = reducedMotion || phase !== 'closed';

  return (
    <SceneFrame title={`The wedding celebration of ${brideName} and ${groomName}`} hideTitle variant="fullscreen">
      <div ref={rootRef} className={styles.stage} data-static={reducedMotion || undefined}>
        <CurtainDefs />
        <div className={styles.doorway}>
          <div className={styles.opening}>
            <div data-part="glow" className={styles.glow} />
          </div>

          <div className={styles.reveal}>
            <p data-part="greeting" lang="te" className={`${styles.revealItem} ${styles.greeting}`}>
              శుభమస్తు
            </p>
            <GoldDivider data-part="divider" className={`${styles.revealItem} ${styles.divider}`} />
            <p data-part="subtitle" className={`${styles.revealItem} ${styles.subtitle}`}>
              The wedding celebration of
            </p>
            <p data-part="names" className={`${styles.revealItem} ${styles.names}`}>
              <span className={styles.name}>{brideName}</span>
              <span className="visually-hidden">and</span>
              <span data-part="heart" aria-hidden="true" className={styles.heart}>
                <HeartGlyph />
              </span>
              <span className={styles.name}>{groomName}</span>
            </p>
          </div>

          <div className={styles.curtains}>
            <Panel side="left" />
            <Panel side="right" />
          </div>

          <div className={`${styles.pillar} ${styles.pillarLeft}`} />
          <div className={`${styles.pillar} ${styles.pillarRight}`} />
          <Toranam className={styles.toranam} />
          <FlowerStrand className={`${styles.strand} ${styles.strandLeft}`} />
          <FlowerStrand className={`${styles.strand} ${styles.strandRight}`} />
          <div className={`${styles.lamp} ${styles.lampLeft}`}>
            <span className={styles.lampGlow} />
            <Deepam className={styles.lampArt} flameClassName={styles.flame} />
          </div>
          <div className={`${styles.lamp} ${styles.lampRight}`}>
            <span className={styles.lampGlow} />
            <Deepam className={styles.lampArt} flameClassName={styles.flame} />
          </div>

          <div data-part="prompt" className={styles.prompt} aria-hidden="true">
            <span className={styles.promptText}>An auspicious beginning awaits...</span>
            <span className={styles.promptHint}>Tap the curtain</span>
          </div>
          {phase === 'closed' && !reducedMotion ? (
            <button type="button" className={styles.tapTarget} aria-label="Open the curtains. An auspicious beginning awaits." onClick={handleOpen} />
          ) : null}
        </div>

        <div className={styles.petals} aria-hidden="true">
          {PETALS.map((petal, i) => (
            <span key={i} data-petal className={`${styles.petal} ${petal.jasmine ? styles.jasmine : styles.marigold}`} style={petal.style} />
          ))}
        </div>

        {showAction ? (
          <button ref={actionRef} type="button" className={styles.action} onClick={handleContinue} disabled={phase === 'leaving'}>
            Continue
          </button>
        ) : null}

        <div data-part="wash" className={styles.wash} />
      </div>
    </SceneFrame>
  );
}
