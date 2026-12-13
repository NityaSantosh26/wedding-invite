import { gsap } from './animationHelpers';

/** Durations in seconds. Tune the feel of the curtain sequence here. */
export const CURTAIN_TIMING = {
  promptOut: 0.5,
  soundAt: 0.25,
  openStart: 0.3,
  /** Time for each silk panel to be drawn aside; slow, because the cloth is heavy. */
  open: 4.6,
  /** The right panel trails slightly so the two sides never move in lockstep. */
  rightLag: 0.14,
  /** Final width of a drawn panel, as a fraction of its closed width (the silk bunches up). */
  gathered: 0.14,
  /** Degrees the leading edge swings toward the viewer while the cloth moves. */
  swing: 9,
  petalStart: 0.9,
  petalSpread: 3.2,
  petalFall: 4.6,
  revealAt: 2.2,
  /** How long the finished reveal is held before the scene hands off. */
  hold: 2.4,
  leave: 0.9,
} as const;

export interface CurtainTargets {
  prompt: HTMLElement;
  glow: HTMLElement;
  left: HTMLElement;
  right: HTMLElement;
  shades: HTMLElement[];
  greeting: HTMLElement;
  divider: HTMLElement;
  subtitle: HTMLElement;
  names: HTMLElement;
  heart: HTMLElement;
  petals: HTMLElement[];
}

/** One-shot shower: each petal falls once, swaying and turning, then fades out. Transform and opacity only. */
function buildPetalShower(petals: HTMLElement[]) {
  const d = CURTAIN_TIMING;
  const tl = gsap.timeline();
  const height = window.innerHeight;

  petals.forEach((petal, i) => {
    const start = (i / petals.length) * d.petalSpread + ((i * 7) % 5) * 0.06;
    const fall = d.petalFall + ((i * 5) % 6) * 0.35;
    const sway = (i % 2 ? 1 : -1) * (24 + ((i * 11) % 50));

    tl.set(petal, { autoAlpha: 1 }, start)
      .fromTo(petal, { y: -40 }, { y: height + 40, duration: fall, ease: 'power1.in' }, start)
      .fromTo(petal, { x: 0 }, { x: sway, duration: fall / 2, ease: 'sine.inOut', yoyo: true, repeat: 1 }, start)
      .fromTo(petal, { rotation: 0 }, { rotation: sway * 5, duration: fall, ease: 'none' }, start)
      .to(petal, { autoAlpha: 0, duration: 0.6 }, start + fall - 0.6);
  });

  return tl;
}

/**
 * The silk panels are drawn aside from the centre, petals fall, and the greeting and names are revealed
 * behind them. `onDone` fires once after the reveal has been held; it does not wait for the last petal.
 */
export function buildCurtainTimeline(t: CurtainTargets, { onSound, onDone }: { onSound: () => void; onDone: () => void }) {
  const d = CURTAIN_TIMING;
  const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });

  gsap.set([t.left, t.right], { transformPerspective: 1100 });

  tl.to(t.prompt, { autoAlpha: 0, duration: d.promptOut }, 0)
    .call(onSound, undefined, d.soundAt)
    .to(t.glow, { opacity: 1, duration: d.open, ease: 'power1.inOut' }, d.openStart)
    .to(t.shades, { opacity: 1, duration: d.open, ease: 'power1.in' }, d.openStart)
    // Each panel bunches toward its pillar (origin is the outer edge) rather than sliding off-screen.
    .to(t.left, { scaleX: d.gathered, duration: d.open, ease: 'power3.inOut' }, d.openStart)
    .to(t.right, { scaleX: d.gathered, duration: d.open, ease: 'power3.inOut' }, d.openStart + d.rightLag)
    // The leading edge lifts toward the viewer, then settles: heavy cloth swinging as it is pulled.
    .fromTo(t.left, { rotateY: 0 }, { rotateY: -d.swing, duration: d.open / 2, ease: 'sine.inOut', yoyo: true, repeat: 1 }, d.openStart)
    .fromTo(t.right, { rotateY: 0 }, { rotateY: d.swing, duration: d.open / 2, ease: 'sine.inOut', yoyo: true, repeat: 1 }, d.openStart + d.rightLag)
    .add(buildPetalShower(t.petals), d.petalStart)
    .addLabel('reveal', d.revealAt)
    .fromTo(t.greeting, { autoAlpha: 0, y: 16, scale: 0.94 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1.6, ease: 'power3.out' }, 'reveal')
    .fromTo(t.divider, { autoAlpha: 0, scaleX: 0 }, { autoAlpha: 1, scaleX: 1, duration: 1 }, 'reveal+=0.9')
    .fromTo(t.subtitle, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 1.1 }, 'reveal+=1.3')
    .fromTo(t.names, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 1.3 }, 'reveal+=2.1')
    .fromTo(t.heart, { scale: 0 }, { scale: 1, duration: 0.8, ease: 'back.out(2.4)' }, 'reveal+=2.7')
    .call(onDone, undefined, `reveal+=${3.4 + d.hold}`);

  return tl;
}
