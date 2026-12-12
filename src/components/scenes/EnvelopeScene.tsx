'use client';

import { gsap, queryChars, useGSAP } from '@/components/animations/animationHelpers';
import { buildOpenTimeline, ENVELOPE_TIMING, playEnvelopeIdle, type EnvelopeTargets } from '@/components/animations/envelopeTimeline';
import { SplitChars } from '@/components/animations/SplitChars';
import { washTo } from '@/components/animations/transitionTimelines';
import { audioEngine } from '@/components/audio/audioEngine';
import { useSceneController } from '@/components/experience/SceneController';
import { CornerFlourish, FloralMotif, WaxSealGraphic } from '@/components/ornaments/Ornaments';
import { preloadImages } from '@/lib/asset-loading';
import { buildStory } from '@/lib/storybook';
import type { WeddingConfig } from '@/lib/wedding-schema';
import { useEffect, useRef, useState } from 'react';
import styles from './EnvelopeScene.module.css';
import { SceneFrame } from './SceneFrame';

type Phase = 'closed' | 'opening' | 'ready' | 'leaving';

function collectTargets(root: HTMLElement): EnvelopeTargets {
  const part = (name: string) => {
    const el = root.querySelector<HTMLElement>(`[data-part="${name}"]`);
    if (!el) throw new Error(`EnvelopeScene: missing part "${name}"`);
    return el;
  };
  const letter = part('letter');

  return {
    envelope: part('envelope'),
    floater: part('floater'),
    shadow: part('shadow'),
    hint: root.querySelector<HTMLElement>('[data-part="hint"]'),
    seal: part('seal'),
    sealLeft: part('sealLeft'),
    sealRight: part('sealRight'),
    flap: part('flap'),
    card: part('card'),
    letter,
    ornaments: gsap.utils.toArray<HTMLElement>('[data-ornament]', letter),
    chars: queryChars(letter),
    extras: gsap.utils.toArray<HTMLElement>('[data-extra]', letter),
  };
}

export function EnvelopeScene({ wedding }: { wedding: WeddingConfig }) {
  const { next, reducedMotion } = useSceneController();
  const { brideName, groomName } = wedding.couple;
  const monogram = `${brideName.charAt(0)}${groomName.charAt(0)}`;

  const [phase, setPhase] = useState<Phase>(reducedMotion ? 'ready' : 'closed');
  const rootRef = useRef<HTMLDivElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const stopIdle = useRef<(() => void) | null>(null);
  const openTimeline = useRef<gsap.core.Timeline | null>(null);
  // Guards against repeated activation while a timeline is running.
  const busy = useRef(false);

  useGSAP(
    () => {
      if (reducedMotion || !rootRef.current) return;
      const t = collectTargets(rootRef.current);
      stopIdle.current = playEnvelopeIdle(t);
    },
    { scope: rootRef, dependencies: [reducedMotion] }
  );

  // Warm the cache for the storybook photos while the visitor reads the envelope.
  useEffect(() => {
    const sources = buildStory(wedding).shots.flatMap((shot) => (shot.photo ? [shot.photo.src] : []));
    preloadImages(sources);
  }, [wedding]);

  // The envelope button unmounts on activation; hand focus to the next control.
  useEffect(() => {
    if (phase === 'opening') actionRef.current?.focus();
  }, [phase]);

  // Timelines created from event handlers are not part of the useGSAP context, so clean them up here.
  useEffect(() => {
    const root = rootRef.current;
    return () => {
      openTimeline.current?.kill();
      if (root) gsap.killTweensOf(root.querySelectorAll('[data-part]'));
    };
  }, []);

  const handleOpen = () => {
    if (busy.current || !rootRef.current) return;
    busy.current = true;
    stopIdle.current?.();
    audioEngine.play('seal');
    setPhase('opening');
    openTimeline.current = buildOpenTimeline(collectTargets(rootRef.current), () => setPhase('ready'));
  };

  const handleSkipAnimation = () => {
    openTimeline.current?.progress(1);
  };

  const handleContinue = () => {
    if (!rootRef.current) return;
    if (reducedMotion) {
      next();
      return;
    }
    setPhase('leaving');
    const letter = rootRef.current.querySelector<HTMLElement>('[data-part="letter"]');
    const wash = rootRef.current.querySelector<HTMLElement>('[data-part="wash"]');
    if (letter) gsap.to(letter, { scale: 1.06, duration: ENVELOPE_TIMING.leave, ease: 'power2.in' });
    if (wash) washTo(wash, 1, ENVELOPE_TIMING.leave, next);
    else next();
  };

  const onAction = phase === 'opening' ? handleSkipAnimation : handleContinue;
  const actionLabel = phase === 'opening' ? 'Skip animation' : 'Continue';

  return (
    <SceneFrame title="You are invited" hideTitle>
      <div ref={rootRef} className={styles.root}>
        {!reducedMotion ? (
          <div className={styles.stage}>
            <div data-part="floater" className={styles.floater}>
              <div data-part="shadow" className={styles.shadow} />
              <div data-part="envelope" className={styles.envelope}>
                <div className={styles.back} />
                <div data-part="card" className={styles.card}>
                  <FloralMotif className={styles.cardMotif} />
                </div>
                <div className={styles.front}>
                  <svg viewBox="0 0 100 70" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                    <path d="M0 70 50 38.5 100 70M0 0 50 38.5 100 0" />
                  </svg>
                </div>
                <div data-part="flap" className={styles.flap}>
                  <div className={styles.flapFront}>
                    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                      <path d="M0 0 50 100 100 0" />
                    </svg>
                  </div>
                  <div className={styles.flapBack} />
                </div>
                <div data-part="seal" className={styles.seal}>
                  <div data-part="sealLeft" className={`${styles.sealHalf} ${styles.sealLeft}`}>
                    <WaxSealGraphic monogram={monogram} />
                  </div>
                  <div data-part="sealRight" className={`${styles.sealHalf} ${styles.sealRight}`}>
                    <WaxSealGraphic monogram={monogram} />
                  </div>
                </div>
                {phase === 'closed' ? (
                  <button type="button" className={styles.openButton} aria-label="Open the invitation" onClick={handleOpen} />
                ) : null}
              </div>
            </div>
            <p data-part="hint" className={styles.hint} aria-hidden="true">
              Tap to open
            </p>
          </div>
        ) : null}

        <div className={styles.letterSlot}>
          <div data-part="letter" className={styles.letter} data-static={reducedMotion || undefined}>
            <CornerFlourish data-ornament className={`${styles.corner} ${styles.cornerTL}`} />
            <CornerFlourish data-ornament className={`${styles.corner} ${styles.cornerTR}`} />
            <CornerFlourish data-ornament className={`${styles.corner} ${styles.cornerBL}`} />
            <CornerFlourish data-ornament className={`${styles.corner} ${styles.cornerBR}`} />
            <div className={styles.letterBody}>
              <FloralMotif data-ornament className={styles.letterMotif} />
              <h3 className={styles.names}>
                <SplitChars text={brideName} className={styles.name} />
                <span className="visually-hidden">and</span>
                <span data-char aria-hidden="true" className={styles.amp}>
                  &amp;
                </span>
                <SplitChars text={groomName} className={styles.name} />
              </h3>
              {wedding.invitation.message ? (
                <p data-extra className={styles.message}>
                  {wedding.invitation.message}
                </p>
              ) : null}
            </div>
          </div>
          {phase !== 'closed' ? (
            <button ref={actionRef} type="button" className={`button ${styles.action}`} onClick={onAction} disabled={phase === 'leaving'}>
              {actionLabel}
            </button>
          ) : null}
        </div>

        <div data-part="wash" className={styles.wash} />
      </div>
    </SceneFrame>
  );
}
