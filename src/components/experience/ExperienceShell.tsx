'use client';

import { AudioBridge } from '@/components/audio/AudioBridge';
import { isAudioAvailable } from '@/components/audio/audioEngine';
import { WeddingDetails } from '@/components/details/WeddingDetails';
import { CountdownScene } from '@/components/scenes/CountdownScene';
import { CoupleWorldScene } from '@/components/scenes/CoupleWorldScene';
import { EnvelopeScene } from '@/components/scenes/EnvelopeScene';
import { MandapamScene } from '@/components/scenes/MandapamScene';
import { StorybookScene } from '@/components/scenes/StorybookScene';
import type { WeddingConfig } from '@/lib/wedding-schema';
import type { CSSProperties } from 'react';
import styles from './ExperienceShell.module.css';
import { LoadingState } from './LoadingState';
import { NavigationControls } from './NavigationControls';
import { useSceneController } from './SceneController';
import { SceneErrorBoundary } from './SceneErrorBoundary';

const PALETTE_VARS = ['--bg', '--paper', '--accent', '--ink'] as const;

function themeStyle(palette: string[]): CSSProperties {
  const vars: Record<string, string> = {};
  PALETTE_VARS.forEach((name, index) => {
    if (palette[index]) vars[name] = palette[index];
  });
  return vars as CSSProperties;
}

function ActiveScene({ wedding }: { wedding: WeddingConfig }) {
  const { scene } = useSceneController();

  switch (scene) {
    case 'loading':
      return <LoadingState wedding={wedding} />;
    case 'envelope':
      return <EnvelopeScene wedding={wedding} />;
    case 'storybook':
      return <StorybookScene wedding={wedding} />;
    case 'couple-world':
      return <CoupleWorldScene wedding={wedding} />;
    case 'mandapam':
      return <MandapamScene wedding={wedding} />;
    case 'countdown':
      return <CountdownScene wedding={wedding} />;
  }
}

/** If a scene throws, the wedding details are still shown. */
function SceneGuard({ wedding }: { wedding: WeddingConfig }) {
  const { scene } = useSceneController();

  return (
    <SceneErrorBoundary
      key={scene}
      fallback={
        <div className={styles.fallback}>
          <WeddingDetails wedding={wedding} />
        </div>
      }
    >
      <ActiveScene wedding={wedding} />
    </SceneErrorBoundary>
  );
}

export function ExperienceShell({ wedding }: { wedding: WeddingConfig }) {
  return (
    <main className={styles.shell} style={themeStyle(wedding.theme.palette)}>
      <AudioBridge wedding={wedding} />
      <NavigationControls audioAvailable={isAudioAvailable(wedding)} />
      <SceneGuard wedding={wedding} />
      {/* Readable fallback when JavaScript is unavailable. */}
      <noscript>
        <div className={styles.noscript}>
          <WeddingDetails wedding={wedding} />
        </div>
      </noscript>
    </main>
  );
}
