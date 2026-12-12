'use client';

import { AudioControls } from '@/components/audio/AudioControls';
import styles from './NavigationControls.module.css';
import { useSceneController } from './SceneController';

export function NavigationControls({ audioAvailable }: { audioAvailable: boolean }) {
  const { scene, allowSkip, skipToDetails, replay } = useSceneController();

  if (scene === 'loading') return null;

  const showSkip = allowSkip && scene !== 'mandapam' && scene !== 'countdown';
  const showReplay = scene === 'mandapam' || scene === 'countdown';

  return (
    <nav className={styles.controls} aria-label="Invitation navigation">
      {audioAvailable ? <AudioControls /> : null}
      {showSkip ? (
        <button type="button" className={styles.control} onClick={skipToDetails}>
          Skip to wedding details
        </button>
      ) : null}
      {showReplay ? (
        <button type="button" className={styles.control} onClick={replay}>
          Replay
        </button>
      ) : null}
    </nav>
  );
}
