import { MathUtils } from 'three';

export type Quality = 'low' | 'high';

export const QUALITY_SETTINGS = {
  low: { maxDpr: 1.25, petals: 80, flowers: 140, trees: 10 },
  high: { maxDpr: 2, petals: 180, flowers: 300, trees: 16 },
} as const;

/** True when the browser can create a WebGL context. */
export function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

/** Conservative tier choice: phones and low-core/low-memory devices get the lighter scene. */
export function detectQuality(): Quality {
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const cores = navigator.hardwareConcurrency ?? 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  return coarse || cores <= 4 || (memory !== undefined && memory <= 4) ? 'low' : 'high';
}

/** Small deterministic PRNG so the garden looks identical on every visit. */
export function seededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp01 = (v: number) => MathUtils.clamp(v, 0, 1);
