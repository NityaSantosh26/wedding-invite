'use client';

import { useSceneController } from '@/components/experience/SceneController';
import { buildStory, focalToCss } from '@/lib/storybook';
import type { WeddingConfig } from '@/lib/wedding-schema';
import { useState } from 'react';
import { SceneFrame } from './SceneFrame';
import { StoryShotImage } from './StoryShotImage';
import styles from './StorybookScene.module.css';

/** Reduced-motion storybook: no camera moves or auto-play; the visitor steps through at their own pace. */
export function StorybookStaticView({ wedding }: { wedding: WeddingConfig }) {
  const { next } = useSceneController();
  const { segments, shots } = buildStory(wedding);
  const [index, setIndex] = useState(0);

  const shot = shots[index];
  const segment = segments.find((s) => s.id === shot.segmentId);
  const isLast = index === shots.length - 1;

  return (
    <SceneFrame title="Our story" hideTitle variant="fullscreen">
      <div className={styles.stage}>
        <div key={index} className={`${styles.shot} ${styles.staticShot}`} style={{ transformOrigin: focalToCss(shot.photo) }}>
          <div className={styles.kb}>
            <StoryShotImage shot={shot} />
          </div>
        </div>
        <div className={styles.grade} />
        <div className={`${styles.caption} ${styles.staticCaption}`}>
          <h3 className={styles.names}>{segment?.names}</h3>
          {segment?.line && shot.indexInSegment === 0 ? <p className={styles.line}>{segment.line}</p> : null}
        </div>
        <div className={styles.controls}>
          <button type="button" className={styles.control} onClick={isLast ? next : () => setIndex(index + 1)}>
            {isLast ? 'Continue' : 'Next'}
          </button>
        </div>
      </div>
    </SceneFrame>
  );
}
