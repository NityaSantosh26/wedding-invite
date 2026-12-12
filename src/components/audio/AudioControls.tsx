'use client';

import { useSceneController } from '@/components/experience/SceneController';
import styles from './AudioControls.module.css';
import { audioEngine } from './audioEngine';

/** Sound is off until the visitor turns it on; this one control mutes, pauses and resumes everything. */
export function AudioControls() {
  const { audioEnabled, toggleAudio } = useSceneController();

  const onClick = () => {
    // Start audio inside the click itself so mobile browsers allow playback.
    audioEngine.setEnabled(!audioEnabled);
    toggleAudio();
  };

  return (
    <button type="button" className={styles.button} aria-label="Sound" aria-pressed={audioEnabled} onClick={onClick}>
      <svg
        viewBox="0 0 24 24"
        width="22"
        height="22"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" fillOpacity="0.25" />
        {audioEnabled ? (
          <>
            <path d="M15.5 9a4 4 0 0 1 0 6" />
            <path d="M18 6.5a7.5 7.5 0 0 1 0 11" />
          </>
        ) : (
          <path d="M16 9.5l5 5M21 9.5l-5 5" />
        )}
      </svg>
    </button>
  );
}
