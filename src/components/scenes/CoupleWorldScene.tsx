'use client';

import { useSceneController } from '@/components/experience/SceneController';
import type { WeddingConfig } from '@/lib/wedding-schema';
import dynamic from 'next/dynamic';
import { CoupleWorldFallback } from './CoupleWorldFallback';
import styles from './CoupleWorldScene.module.css';

// three.js and React Three Fiber are only downloaded when this scene is reached.
const CoupleWorldExperience = dynamic(() => import('./CoupleWorldExperience'), {
  ssr: false,
  loading: () => (
    <div className={styles.loading} role="status">
      Preparing their world…
    </div>
  ),
});

export function CoupleWorldScene({ wedding }: { wedding: WeddingConfig }) {
  const { reducedMotion } = useSceneController();

  if (!wedding.experience.enable3D || reducedMotion) return <CoupleWorldFallback wedding={wedding} />;
  return <CoupleWorldExperience wedding={wedding} />;
}
