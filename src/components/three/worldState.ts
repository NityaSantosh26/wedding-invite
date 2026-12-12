/**
 * Plain, mutable animation state for "Their world".
 *
 * GSAP tweens these numbers; the three.js scene only reads them each frame. This keeps one system in
 * charge of each property (GSAP = timing, three.js = rendering) as the plan requires.
 */
export interface WorldState {
  brideX: number;
  groomX: number;
  /** 0..1 walking amount per character (drives the walk cycle). */
  brideWalk: number;
  groomWalk: number;
  /** 0 = walking in profile, 1 = turned toward each other and the camera. */
  face: number;
  smile: number;
  /** Short pulse for the moment of recognition. */
  recognise: number;
  /** Blend towards holding hands. */
  hands: number;
  /** Garlands appear in the hands (0..1). Stays at 1 while they are worn. */
  garlandShown: number;
  /** Progress of the garland the bride places on the groom: lift, over the head, onto the neck (0..1). */
  brideGarland: number;
  /** Progress of the garland the groom places on the bride (0..1). */
  groomGarland: number;
  brideBow: number;
  groomBow: number;
  /** Garden flowers blooming around the couple. */
  bloom: number;
  /** Celebratory dance amount. */
  dance: number;
  /** Fraction of the petal pool that is visible. */
  petals: number;
  /** Extra warmth/brightness. */
  glow: number;
  cam: { x: number; y: number; z: number; lookX: number; lookY: number; lookZ: number };
}

export function createWorldState(): WorldState {
  return {
    brideX: -5,
    groomX: 5,
    brideWalk: 0,
    groomWalk: 0,
    face: 0,
    smile: 0.15,
    recognise: 0,
    hands: 0,
    garlandShown: 0,
    brideGarland: 0,
    groomGarland: 0,
    brideBow: 0,
    groomBow: 0,
    bloom: 0,
    dance: 0,
    petals: 0,
    glow: 0,
    cam: { x: 0, y: 2.8, z: 9.5, lookX: 0, lookY: 1.1, lookZ: 0 },
  };
}
