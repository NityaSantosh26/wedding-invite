'use client';

import { useSceneController } from '@/components/experience/SceneController';
import type { ReactNode } from 'react';
import { SceneFrame } from './SceneFrame';
import styles from './SceneFrame.module.css';

/** Temporary scene body used until a phase implements the real scene. */
export function PlaceholderScene({
  title,
  phase,
  actionLabel = 'Continue',
  children,
}: {
  title: string;
  phase: number;
  actionLabel?: string;
  children?: ReactNode;
}) {
  const { next } = useSceneController();

  return (
    <SceneFrame title={title}>
      <p className={styles.badge}>Placeholder scene · built in Phase {phase}</p>
      {children}
      <button type="button" className="button" onClick={next}>
        {actionLabel}
      </button>
    </SceneFrame>
  );
}
