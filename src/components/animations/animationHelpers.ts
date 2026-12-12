import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

// Registered once here so every scene imports GSAP from the same place.
gsap.registerPlugin(useGSAP);

export { gsap, useGSAP };

/** Query the per-character spans rendered by <SplitChars>. */
export function queryChars(root: Element): HTMLElement[] {
  return gsap.utils.toArray<HTMLElement>('[data-char]', root);
}
