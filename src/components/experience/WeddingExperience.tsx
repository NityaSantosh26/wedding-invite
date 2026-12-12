'use client';

import type { WeddingConfig } from '@/lib/wedding-schema';
import { ExperienceShell } from './ExperienceShell';
import { SceneControllerProvider } from './SceneController';

export function WeddingExperience({ wedding }: { wedding: WeddingConfig }) {
  return (
    <SceneControllerProvider allowSkip={wedding.experience.allowSkip}>
      <ExperienceShell wedding={wedding} />
    </SceneControllerProvider>
  );
}
