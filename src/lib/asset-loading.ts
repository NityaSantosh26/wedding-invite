/** Warm the browser cache for later scenes. Failures are ignored: scenes have their own fallbacks. */
export function preloadImages(sources: string[]) {
  for (const src of sources) {
    const image = new Image();
    image.decoding = 'async';
    image.src = src;
  }
}
