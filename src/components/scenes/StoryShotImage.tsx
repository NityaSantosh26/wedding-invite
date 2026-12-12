'use client';

import { focalToCss, type StoryShot } from '@/lib/storybook';
import Image from 'next/image';
import { useState } from 'react';
import styles from './StorybookScene.module.css';

/**
 * One photograph, cropped by its focal point. A soft gradient stands in when no photo is supplied
 * or when the file fails to load, so a broken path never leaves a blank or broken-image frame.
 */
export function StoryShotImage({ shot }: { shot: StoryShot }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!shot.photo || failedSrc === shot.photo.src) return <div className={styles.fallback} aria-hidden="true" />;

  return (
    <Image
      src={shot.photo.src}
      alt={shot.photo.alt}
      fill
      sizes="100vw"
      loading="eager"
      className={styles.image}
      style={{ objectPosition: focalToCss(shot.photo) }}
      onError={() => setFailedSrc(shot.photo?.src ?? null)}
    />
  );
}
