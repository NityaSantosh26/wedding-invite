'use client';

import { buildMandapamEntry } from '@/components/animations/detailsTimelines';
import { useGSAP } from '@/components/animations/animationHelpers';
import { AddToCalendar } from '@/components/details/AddToCalendar';
import { CopyAddress } from '@/components/details/CopyAddress';
import { WeddingDetails } from '@/components/details/WeddingDetails';
import { useSceneController } from '@/components/experience/SceneController';
import { DriftingPetals } from '@/components/ornaments/DriftingPetals';
import { BrassLamp, MandapamPillar, MandapamToran } from '@/components/ornaments/MandapamArt';
import { FloralMotif } from '@/components/ornaments/Ornaments';
import type { WeddingConfig } from '@/lib/wedding-schema';
import { useRef } from 'react';
import styles from './MandapamScene.module.css';
import { SceneFrame } from './SceneFrame';

export function MandapamScene({ wedding }: { wedding: WeddingConfig }) {
  const { next, reducedMotion } = useSceneController();
  const rootRef = useRef<HTMLDivElement>(null);
  const entry = useRef<ReturnType<typeof buildMandapamEntry> | null>(null);

  useGSAP(
    () => {
      if (reducedMotion || !rootRef.current) return;
      entry.current = buildMandapamEntry(rootRef.current);
      return () => {
        entry.current = null;
      };
    },
    { scope: rootRef, dependencies: [reducedMotion] }
  );

  // Any tap or key press finishes the opening so the details are never held back by the animation.
  const finishEntry = () => entry.current?.progress(1);

  return (
    <SceneFrame title="Wedding details" hideTitle>
      <div ref={rootRef} className={styles.root} onPointerDown={finishEntry} onKeyDown={finishEntry}>
        <div className={styles.backdrop} data-backdrop aria-hidden="true">
          <div className={styles.spot} data-spot />
          <div className={styles.stage}>
            <div className={`${styles.pillar} ${styles.left}`}>
              <MandapamPillar />
            </div>
            <div className={`${styles.pillar} ${styles.right}`}>
              <MandapamPillar />
            </div>
            <div className={styles.toran}>
              <MandapamToran />
            </div>
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.lamps} aria-hidden="true">
            <BrassLamp className={styles.lamp} />
            <FloralMotif className={styles.motif} data-reveal />
            <BrassLamp className={styles.lamp} />
          </div>
          <WeddingDetails
            wedding={wedding}
            addressAction={<CopyAddress text={`${wedding.event.venueName}, ${wedding.event.address}`} />}
            actions={<AddToCalendar wedding={wedding} />}
          />
          <div className="button-row" data-reveal>
            <button type="button" className="button" onClick={next}>
              Continue
            </button>
          </div>
        </div>

        <div className={styles.entryWash} data-entry-wash aria-hidden="true" />
        <div className={styles.entryPetals} data-entry-petals aria-hidden="true">
          <DriftingPetals pace="fast" count={18} />
        </div>
      </div>
    </SceneFrame>
  );
}
