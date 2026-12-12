import { gsap } from './animationHelpers';

/** Durations in seconds. Tune the feel of the envelope sequence here. */
export const ENVELOPE_TIMING = {
  entrance: 1,
  floatDistance: 8,
  floatDuration: 2.4,
  sealCrack: 0.55,
  flapOpen: 1,
  cardSlide: 0.9,
  envelopeExit: 0.7,
  letterUnroll: 1,
  charStagger: 0.045,
  leave: 0.7,
} as const;

export interface EnvelopeTargets {
  envelope: HTMLElement;
  floater: HTMLElement;
  shadow: HTMLElement;
  hint: HTMLElement | null;
  seal: HTMLElement;
  sealLeft: HTMLElement;
  sealRight: HTMLElement;
  flap: HTMLElement;
  card: HTMLElement;
  letter: HTMLElement;
  ornaments: HTMLElement[];
  chars: HTMLElement[];
  extras: HTMLElement[];
}

/** Entrance fade/scale followed by a restrained looping float. Returns a stop() for the loop. */
export function playEnvelopeIdle({ envelope, floater, shadow }: Pick<EnvelopeTargets, 'envelope' | 'floater' | 'shadow'>) {
  const { entrance, floatDistance, floatDuration } = ENVELOPE_TIMING;

  gsap.from(envelope, { opacity: 0, scale: 0.92, y: 24, duration: entrance, ease: 'power2.out' });
  const floatLoop = { duration: floatDuration, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: entrance };
  const floatTween = gsap.to(floater, { y: -floatDistance, ...floatLoop });
  const shadowTween = gsap.to(shadow, { scaleX: 0.9, ...floatLoop });

  return () => {
    floatTween.kill();
    shadowTween.kill();
    gsap.to(floater, { y: 0, duration: 0.3 });
    gsap.to(shadow, { scaleX: 1, duration: 0.3 });
  };
}

/** Seal cracks, flap opens, card slides out, then the card becomes the unrolled letter with the names. */
export function buildOpenTimeline(t: EnvelopeTargets, onComplete: () => void) {
  const d = ENVELOPE_TIMING;
  const tl = gsap.timeline({ defaults: { ease: 'power2.out' }, onComplete });

  // The flap swings in 3D; the perspective lives on the flap's own transform.
  gsap.set(t.flap, { transformPerspective: 900 });

  tl.to(t.hint, { opacity: 0, duration: 0.3 }, 0)
    .to(t.seal, { scale: 1.12, duration: 0.18, ease: 'power1.out' }, 0)
    .to(t.sealLeft, { xPercent: -70, y: 12, rotate: -20, opacity: 0, duration: d.sealCrack, ease: 'power2.in' }, 0.18)
    .to(t.sealRight, { xPercent: 70, y: 12, rotate: 20, opacity: 0, duration: d.sealCrack, ease: 'power2.in' }, 0.18)
    .addLabel('flap', 0.4)
    .to(t.flap, { rotateX: 180, duration: d.flapOpen, ease: 'power2.inOut' }, 'flap')
    // Edge-on at 90deg, so the stacking swap is invisible: the open flap now sits behind the card.
    .set(t.flap, { zIndex: 0 }, `flap+=${d.flapOpen / 2}`)
    .to(t.card, { yPercent: -55, duration: d.cardSlide }, `flap+=${d.flapOpen * 0.7}`)
    .addLabel('exit', '>+0.15')
    .to(t.envelope, { y: 90, scale: 0.96, opacity: 0, duration: d.envelopeExit, ease: 'power2.in' }, 'exit')
    .fromTo(
      t.letter,
      { autoAlpha: 0, scale: 0.88, clipPath: 'inset(0% 0% 88% 0% round 6px)' },
      { autoAlpha: 1, scale: 1, clipPath: 'inset(0% 0% 0% 0% round 6px)', duration: d.letterUnroll, ease: 'power3.out', clearProps: 'clipPath' },
      'exit+=0.1'
    )
    .fromTo(t.ornaments, { opacity: 0 }, { opacity: 1, duration: 0.6, stagger: 0.15 }, '>-0.5')
    .fromTo(t.chars, { yPercent: 70, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, stagger: d.charStagger }, '>-0.4');
  // The message is optional; with none, there is nothing to reveal.
  if (t.extras.length > 0) {
    tl.fromTo(t.extras, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.2 }, '>-0.1');
  }

  return tl;
}
