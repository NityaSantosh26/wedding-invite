import { gsap } from './animationHelpers';

/** Full-screen colour wash used as the surface that carries one scene into the next. */
export function washTo(wash: HTMLElement, opacity: number, duration: number, onComplete?: () => void) {
  return gsap.to(wash, { opacity, duration, ease: 'power2.inOut', onComplete });
}
