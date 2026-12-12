import { gsap } from './animationHelpers';

/**
 * Opening sequence for the mandapam. It continues from the golden wash that closes "Their world": the wash
 * clears, the mandapam art arrives while petals fall, the lamps are lit, then each `[data-reveal]` block of
 * details fades up in reading order. Everything is visible by default; this only hides then reveals, so the
 * details stay readable if the timeline never runs or is finished early.
 */
export function buildMandapamEntry(root: HTMLElement) {
  const q = <T extends HTMLElement | SVGElement = HTMLElement>(selector: string) => gsap.utils.toArray<T>(selector, root);
  const wash = q('[data-entry-wash]');
  const art = q('[data-backdrop]');
  const petals = q('[data-entry-petals]');
  const glows = q<SVGElement>('[data-glow]');
  const flames = q<SVGElement>('[data-flame]');
  const spot = q('[data-spot]');
  const reveals = q('[data-reveal]');

  gsap.set(wash, { opacity: 1 });
  gsap.set(art, { opacity: 0, scale: 1.06, transformOrigin: '50% 0%' });
  gsap.set(petals, { opacity: 1 });
  gsap.set(glows, { opacity: 0 });
  gsap.set(flames, { scale: 0, transformOrigin: '50% 100%' });
  gsap.set(spot, { opacity: 0 });
  gsap.set(reveals, { opacity: 0, y: 18 });

  const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
  tl.to(wash, { opacity: 0, duration: 1.6, ease: 'power1.inOut' }, 0.2);
  tl.to(art, { opacity: 1, scale: 1, duration: 2, ease: 'power2.out' }, 0.4);
  tl.to(petals, { opacity: 0, duration: 1.4, ease: 'power1.in' }, 1.8);
  tl.to(glows, { opacity: 1, duration: 1.2, stagger: 0.3 }, 1.9);
  tl.to(flames, { scale: 1, duration: 0.9, stagger: 0.3, ease: 'back.out(2)' }, 1.9);
  tl.to(spot, { opacity: 1, duration: 1.6 }, 2);
  tl.to(reveals, { opacity: 1, y: 0, duration: 0.8, stagger: 0.28 }, 2.3);
  return tl;
}

/**
 * Opening sequence for the countdown: the atmosphere warms, the clock dial scales in, then the names,
 * closing line and actions follow. Same "visible by default" approach as the mandapam.
 */
export function buildCountdownEntry(root: HTMLElement) {
  const q = (selector: string) => gsap.utils.toArray<HTMLElement>(selector, root);
  const atmosphere = q('[data-atmosphere]');
  const dial = q('[data-dial]');
  const units = q('[data-unit]');
  const reveals = q('[data-reveal]');

  gsap.set(atmosphere, { opacity: 0 });
  gsap.set(dial, { opacity: 0, scale: 0.82 });
  gsap.set(units, { opacity: 0, y: 14 });
  gsap.set(reveals, { opacity: 0, y: 16 });

  const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
  tl.to(atmosphere, { opacity: 1, duration: 1.8, ease: 'power1.inOut' }, 0);
  tl.to(dial, { opacity: 1, scale: 1, duration: 1.4, ease: 'back.out(1.4)' }, 0.5);
  tl.to(units, { opacity: 1, y: 0, duration: 0.7, stagger: 0.18 }, 1.5);
  tl.to(reveals, { opacity: 1, y: 0, duration: 0.8, stagger: 0.3 }, 2.6);
  return tl;
}
