'use client';

import type { WeddingConfig } from '@/lib/wedding-schema';
import { useEffect } from 'react';
import styles from './LoadingState.module.css';
import { useSceneController } from './SceneController';

// Never hold the visitor longer than this waiting for fonts.
const MAX_WAIT_MS = 1500;

export function LoadingState({ wedding }: { wedding: WeddingConfig }) {
  const { goTo } = useSceneController();
  const monogram = `${wedding.couple.brideName.charAt(0)}${wedding.couple.groomName.charAt(0)}`;

  useEffect(() => {
    let cancelled = false;
    const timeout = new Promise<void>((resolve) => setTimeout(resolve, MAX_WAIT_MS));
    const fonts = document.fonts?.ready ?? Promise.resolve();

    Promise.race([fonts, timeout]).then(() => {
      if (!cancelled) goTo('envelope');
    });

    return () => {
      cancelled = true;
    };
  }, [goTo]);

  return (
    <div className={styles.loading} role="status" aria-live="polite">
      <span className={styles.monogram} aria-hidden="true">
        {monogram}
      </span>
      <span className={styles.bar} aria-hidden="true" />
      <span className="visually-hidden">Preparing your invitation</span>
    </div>
  );
}
