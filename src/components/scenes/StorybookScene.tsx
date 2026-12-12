'use client';

import { SplitChars } from '@/components/animations/SplitChars';
import { gsap, queryChars, useGSAP } from '@/components/animations/animationHelpers';
import { advanceStory, buildStoryTimeline, type StoryTargets } from '@/components/animations/storybookTimeline';
import { useSceneController } from '@/components/experience/SceneController';
import { buildStory, focalToCss, type StorySegmentId } from '@/lib/storybook';
import type { WeddingConfig } from '@/lib/wedding-schema';
import { useRef } from 'react';
import { SceneFrame } from './SceneFrame';
import { StoryShotImage } from './StoryShotImage';
import styles from './StorybookScene.module.css';
import { StorybookStaticView } from './StorybookStaticView';

function collectTargets(root: HTMLElement): StoryTargets {
  const one = (selector: string) => {
    const el = root.querySelector<HTMLElement>(selector);
    if (!el) throw new Error(`StorybookScene: missing ${selector}`);
    return el;
  };

  return {
    shots: gsap.utils.toArray<HTMLElement>('[data-shot]', root).map((el) => ({
      el,
      kb: el.querySelector<HTMLElement>('[data-kb]') as HTMLElement,
      segmentId: el.dataset.segment as StorySegmentId,
      indexInSegment: Number(el.dataset.index),
    })),
    segments: gsap.utils.toArray<HTMLElement>('[data-caption]', root).map((caption) => ({
      id: caption.dataset.caption as StorySegmentId,
      caption,
      chars: queryChars(caption),
      extras: gsap.utils.toArray<HTMLElement>('[data-extra]', caption),
    })),
    light: one('[data-light]'),
    introWash: one('[data-wash="in"]'),
    exitWash: one('[data-wash="out"]'),
  };
}

export function StorybookScene({ wedding }: { wedding: WeddingConfig }) {
  const { reducedMotion } = useSceneController();
  if (reducedMotion) return <StorybookStaticView wedding={wedding} />;
  return <AnimatedStorybook wedding={wedding} />;
}

function AnimatedStorybook({ wedding }: { wedding: WeddingConfig }) {
  const { next } = useSceneController();
  const { segments, shots } = buildStory(wedding);
  const rootRef = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const seek = useRef<gsap.core.Tween | null>(null);

  useGSAP(
    () => {
      if (!rootRef.current) return;
      timeline.current = buildStoryTimeline(collectTargets(rootRef.current), next);
    },
    { scope: rootRef, dependencies: [] }
  );

  const handleStageClick = (event: React.MouseEvent) => {
    if ((event.target as HTMLElement).closest('button')) return;
    if (timeline.current) advanceStory(timeline.current, seek);
  };

  return (
    <SceneFrame title="Our story" hideTitle variant="fullscreen">
      <div ref={rootRef} className={styles.stage} onClick={handleStageClick}>
        <div className={styles.shots}>
          {shots.map((shot, i) => (
            <div key={i} data-shot data-segment={shot.segmentId} data-index={shot.indexInSegment} className={styles.shot}>
              <div data-kb className={styles.kb} style={{ transformOrigin: focalToCss(shot.photo) }}>
                <StoryShotImage shot={shot} />
              </div>
            </div>
          ))}
        </div>
        <div className={styles.grade} />
        <div data-light className={styles.light} />

        {segments.map((segment) => (
          <div key={segment.id} data-caption={segment.id} className={styles.caption}>
            <h3 className={styles.names}>
              <SplitChars text={segment.names} />
            </h3>
            {segment.line ? (
              <p data-extra className={styles.line}>
                {segment.line}
              </p>
            ) : null}
          </div>
        ))}

        <div data-wash="in" className={styles.introWash} />
        <div data-wash="out" className={styles.exitWash} />

        <div className={styles.controls}>
          <button type="button" className={styles.control} onClick={() => timeline.current && advanceStory(timeline.current, seek)}>
            Next
          </button>
          <button type="button" className={styles.control} onClick={next}>
            Skip story
          </button>
        </div>
      </div>
    </SceneFrame>
  );
}
