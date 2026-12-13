import type { StorySegmentId } from '@/lib/storybook';
import { gsap } from './animationHelpers';

/** Seconds. Tune the pacing of the storybook here. */
export const STORY_TIMING = {
  photoSeconds: 4.6,
  dissolve: 1.2,
  nameDelay: 0.6,
  charStagger: 0.05,
  captionOut: 0.6,
  introWash: 1.2,
  exitWash: 1.1,
} as const;

interface KenBurns {
  scale: [number, number];
  x: [number, number];
  y: [number, number];
}

// Different but matching camera moves. Scale stays >= 1.06 so pans never reveal an edge.
const MOTIONS: Record<StorySegmentId, KenBurns> = {
  bride: { scale: [1.06, 1.2], x: [-2, 2], y: [1, -1] },
  groom: { scale: [1.2, 1.06], x: [2, -2], y: [-1, 1] },
  together: { scale: [1.06, 1.16], x: [0, 0], y: [2, -1] },
};

export interface StoryShotTarget {
  el: HTMLElement;
  kb: HTMLElement;
  segmentId: StorySegmentId;
  indexInSegment: number;
}

export interface StorySegmentTarget {
  id: StorySegmentId;
  caption: HTMLElement;
  chars: HTMLElement[];
  extras: HTMLElement[];
}

export interface StoryTargets {
  shots: StoryShotTarget[];
  segments: StorySegmentTarget[];
  light: HTMLElement;
  introWash: HTMLElement;
  exitWash: HTMLElement;
}

export function buildStoryTimeline(t: StoryTargets, onComplete: () => void) {
  const { photoSeconds: P, dissolve: D, nameDelay, charStagger, captionOut } = STORY_TIMING;
  const tl = gsap.timeline({ defaults: { ease: 'none' }, onComplete });

  // The cream wash that closes the curtain scene lifts away to reveal the first photograph.
  tl.fromTo(t.introWash, { opacity: 1 }, { opacity: 0, duration: STORY_TIMING.introWash, ease: 'power2.inOut' }, 0);

  const segmentStart = new Map<StorySegmentId, number>();
  const segmentEnd = new Map<StorySegmentId, number>();

  t.shots.forEach((shot, i) => {
    const start = i * P;
    tl.addLabel(`shot-${i}`, start);
    if (!segmentStart.has(shot.segmentId)) segmentStart.set(shot.segmentId, start);
    segmentEnd.set(shot.segmentId, start + P);

    // Each photo dissolves in over the previous one, which is hidden only once fully covered.
    tl.fromTo(shot.el, { opacity: 0 }, { opacity: 1, duration: i === 0 ? 0.01 : D, ease: 'power1.inOut' }, start);
    if (i > 0) tl.set(t.shots[i - 1].el, { opacity: 0 }, start + D);

    const motion = MOTIONS[shot.segmentId];
    const [from, to] = shot.indexInSegment % 2 === 0 ? [0, 1] : [1, 0];
    tl.fromTo(
      shot.kb,
      { scale: motion.scale[from], xPercent: motion.x[from], yPercent: motion.y[from] },
      { scale: motion.scale[to], xPercent: motion.x[to], yPercent: motion.y[to], duration: P + D },
      start
    );
  });

  t.segments.forEach((segment) => {
    const start = segmentStart.get(segment.id);
    const end = segmentEnd.get(segment.id);
    if (start === undefined || end === undefined) return;

    const reveal = start + nameDelay;
    tl.set(segment.caption, { autoAlpha: 1 }, reveal).fromTo(
      segment.chars,
      { yPercent: 70, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 0.7, stagger: charStagger, ease: 'power2.out' },
      reveal
    );
    if (segment.extras.length > 0) {
      tl.fromTo(segment.extras, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' }, reveal + 0.6);
    }
    tl.to(segment.caption, { autoAlpha: 0, duration: captionOut, ease: 'power1.in' }, end - captionOut + 0.1);
  });

  // A soft sweep of warm light carries the eye between people (not a carousel slide).
  const boundaries = t.segments
    .slice(0, -1)
    .map((segment) => segmentEnd.get(segment.id))
    .filter((time): time is number => time !== undefined);
  boundaries.forEach((time) => {
    tl.fromTo(t.light, { xPercent: -100, skewX: -12, opacity: 0 }, { xPercent: 150, duration: D + 0.4, ease: 'sine.inOut' }, time - 0.2)
      .to(t.light, { opacity: 0.6, duration: 0.5, ease: 'sine.out' }, time - 0.2)
      .to(t.light, { opacity: 0, duration: 0.6, ease: 'sine.in' }, time + 0.5);
  });

  // Hand off: the photograph falls into the dark palette colour that the next scene opens on.
  const exitAt = t.shots.length * P - 0.2;
  tl.addLabel('exit', exitAt).fromTo(t.exitWash, { opacity: 0 }, { opacity: 1, duration: STORY_TIMING.exitWash, ease: 'power2.inOut' }, exitAt);

  return tl;
}

/** Tap-to-continue: fast-forward to the next shot (or finish after the last one). */
export function advanceStory(tl: gsap.core.Timeline, seek: { current: gsap.core.Tween | null }) {
  seek.current?.kill();
  const now = tl.time();
  const target = Object.values(tl.labels)
    .filter((time) => time > now + 0.05)
    .sort((a, b) => a - b)[0];

  if (target === undefined) {
    tl.progress(1);
    return;
  }
  tl.pause();
  seek.current = tl.tweenTo(target, { duration: 0.8, ease: 'power2.inOut', onComplete: () => void tl.play() });
}
