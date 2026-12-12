import { createWorldState, type WorldState } from '@/components/three/worldState';
import { gsap } from './animationHelpers';

export interface CoupleWorldOptions {
  /** Include the garland exchange beat. Only when the client has approved it. */
  garland: boolean;
  /** Full-bleed DOM overlay that fades in to leave the scene. */
  wash: HTMLElement;
  onComplete: () => void;
}

/**
 * Master timeline for "Their world".
 *
 * GSAP owns all timing by tweening the plain `WorldState` object; the three.js scene only reads it.
 * Beats are placed with a cursor so optional beats (the garland exchange) can be skipped cleanly.
 *
 *   A  Arrival      bride and groom walk in from opposite sides, meet, and recognise each other
 *   B  Joining      they step close, smile and join hands while the garden blooms
 *   C  Garlands     (optional) each places a garland on the other, petals begin to fall
 *   D  Celebration  the camera pulls back, a short dance, then a warm wash to the next scene
 */
export function buildCoupleWorldTimeline(w: WorldState, { garland, wash, onComplete }: CoupleWorldOptions) {
  Object.assign(w, createWorldState());
  const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } });

  // A: arrival
  tl.to(w.cam, { y: 1.9, z: 6.2, duration: 9, ease: 'power1.inOut' }, 0);
  tl.to(w, { brideWalk: 1, duration: 0.4 }, 0.8);
  tl.to(w, { brideX: -1.5, duration: 4.4, ease: 'power1.out' }, 0.8);
  tl.to(w, { brideWalk: 0, duration: 0.5 }, 4.8);
  tl.to(w, { groomWalk: 1, duration: 0.4 }, 1.6);
  tl.to(w, { groomX: 1.5, duration: 4.4, ease: 'power1.out' }, 1.6);
  tl.to(w, { groomWalk: 0, duration: 0.5 }, 5.6);
  tl.to(w, { face: 1, duration: 1.2 }, 6.3);
  tl.to(w, { recognise: 1, duration: 0.35 }, 6.8);
  tl.to(w, { recognise: 0, duration: 0.8 }, 7.15);
  tl.to(w, { smile: 0.55, duration: 0.8 }, 6.8);

  // B: joining
  tl.to(w, { smile: 1, duration: 1.5 }, 9);
  tl.to(w, { brideWalk: 0.35, groomWalk: 0.35, duration: 0.5 }, 9);
  tl.to(w, { brideX: -0.55, groomX: 0.55, duration: 3 }, 9);
  tl.to(w, { brideWalk: 0, groomWalk: 0, duration: 0.5 }, 11.8);
  tl.to(w, { hands: 1, duration: 1.2 }, 12.2);
  tl.to(w, { bloom: 1, duration: 8, ease: 'power1.out' }, 8);
  tl.to(w, { glow: 1, duration: 5 }, 10);
  tl.to(w.cam, { y: 1.55, z: 4.6, lookY: 1.15, duration: 6 }, 9);

  let cursor = 15.5;

  // C: garland exchange (optional)
  if (garland) {
    tl.to(w, { hands: 0, duration: 1 }, cursor);
    tl.to(w, { brideX: -0.4, groomX: 0.4, duration: 1.2 }, cursor);
    tl.to(w.cam, { y: 1.6, z: 3.9, lookY: 1.3, duration: 2 }, cursor);
    tl.to(w, { garlandShown: 1, duration: 1.2 }, cursor + 0.8);
    // The bride places her garland on the groom: he bows, it rises over his head and settles on his neck.
    tl.to(w, { groomBow: 1, duration: 0.8 }, cursor + 2.4);
    tl.to(w, { brideGarland: 1, duration: 3, ease: 'none' }, cursor + 2.6);
    tl.to(w, { groomBow: 0, duration: 0.9 }, cursor + 4.9);
    // Then the groom does the same for her.
    tl.to(w, { brideBow: 1, duration: 0.8 }, cursor + 6.3);
    tl.to(w, { groomGarland: 1, duration: 3, ease: 'none' }, cursor + 6.5);
    tl.to(w, { brideBow: 0, duration: 0.9 }, cursor + 8.8);
    tl.to(w, { petals: 0.7, duration: 2 }, cursor + 8.6);
    tl.to(w, { hands: 1, duration: 1.2 }, cursor + 10);
    cursor += 11.5;
  }

  // D: celebration and exit
  tl.to(w.cam, { x: 0, y: 1.9, z: 6.4, lookY: 1.1, duration: 2.5 }, cursor);
  tl.to(w, { hands: 1, brideX: -0.6, groomX: 0.6, duration: 1.2 }, cursor);
  tl.to(w, { petals: 1, duration: 2 }, cursor);
  tl.to(w, { dance: 1, duration: 1 }, cursor + 1.5);
  tl.to(w, { dance: 0, duration: 1 }, cursor + 7.5);
  tl.to(wash, { opacity: 1, duration: 1.3, ease: 'power1.in' }, cursor + 9);
  tl.call(onComplete, undefined, cursor + 10.3);

  return tl;
}
