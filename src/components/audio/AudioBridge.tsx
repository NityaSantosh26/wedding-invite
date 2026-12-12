'use client';

import { useSceneController, type SceneId } from '@/components/experience/SceneController';
import type { WeddingConfig } from '@/lib/wedding-schema';
import { useEffect } from 'react';
import { audioEngine, getAudioOptions, type SoundEffect } from './audioEngine';

/** Soft cue played as each scene begins. Scenes without an entry stay silent. */
const SCENE_SOUNDS: Partial<Record<SceneId, SoundEffect>> = {
  storybook: 'paper',
  mandapam: 'chime',
  countdown: 'sparkle',
};

/** Keeps the audio engine in step with the scene controller. Renders nothing. */
export function AudioBridge({ wedding }: { wedding: WeddingConfig }) {
  const { scene, audioEnabled } = useSceneController();
  const { musicUrl, effects } = getAudioOptions(wedding);

  useEffect(() => {
    audioEngine.configure({ musicUrl, effects });
  }, [musicUrl, effects]);

  useEffect(() => {
    audioEngine.setEnabled(audioEnabled);
  }, [audioEnabled]);

  useEffect(() => {
    const onVisibility = () => audioEngine.setSuspended(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    const effect = SCENE_SOUNDS[scene];
    if (effect) audioEngine.play(effect);
  }, [scene]);

  useEffect(() => () => audioEngine.dispose(), []);

  return null;
}
