'use client';

import { useSceneController } from '@/components/experience/SceneController';
import type { WeddingConfig } from '@/lib/wedding-schema';
import { SceneFrame } from './SceneFrame';
import { StoryShotImage } from './StoryShotImage';
import storyStyles from './StorybookScene.module.css';

/**
 * Static stand-in for "Their world": used when 3D is disabled, reduced motion is requested,
 * WebGL is unavailable, or the 3D scene fails to load or loses its context.
 */
export function CoupleWorldFallback({ wedding }: { wedding: WeddingConfig }) {
  const { next } = useSceneController();
  const { couple } = wedding;

  return (
    <SceneFrame title="Their world" hideTitle variant="fullscreen">
      <div className={storyStyles.stage}>
        <div className={`${storyStyles.shot} ${storyStyles.staticShot}`}>
          <div className={storyStyles.kb}>
            <StoryShotImage shot={{ segmentId: 'together', indexInSegment: 0, photo: couple.couplePhotos[0] }} />
          </div>
        </div>
        <div className={storyStyles.grade} />
        <div className={`${storyStyles.caption} ${storyStyles.staticCaption}`}>
          <h3 className={storyStyles.names}>
            {couple.brideName} &amp; {couple.groomName}
          </h3>
        </div>
        <div className={storyStyles.controls}>
          <button type="button" className={storyStyles.control} onClick={next}>
            Continue
          </button>
        </div>
      </div>
    </SceneFrame>
  );
}
