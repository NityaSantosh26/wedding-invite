'use client';

import { buildCountdownEntry } from '@/components/animations/detailsTimelines';
import { useGSAP } from '@/components/animations/animationHelpers';
import { AddToCalendar } from '@/components/details/AddToCalendar';
import { useSceneController } from '@/components/experience/SceneController';
import { DriftingPetals } from '@/components/ornaments/DriftingPetals';
import { getCountdownState } from '@/lib/countdown';
import type { WeddingConfig } from '@/lib/wedding-schema';
import { useEffect, useRef, useState } from 'react';
import { ClockDial } from './ClockDial';
import styles from './CountdownScene.module.css';
import { SceneFrame } from './SceneFrame';

const DEFAULT_CLOSING = "We can't wait to celebrate with you!";
const DEFAULT_POST_EVENT = 'Thank you for being part of our celebration.';

/** Current time in ms, refreshed every second and whenever the tab becomes visible again. */
function useNow(): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const id = window.setInterval(tick, 1000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, []);

  return now;
}

export function CountdownScene({ wedding }: { wedding: WeddingConfig }) {
  const { goTo, replay, reducedMotion } = useSceneController();
  const rootRef = useRef<HTMLDivElement>(null);
  const state = getCountdownState(wedding, useNow());

  useGSAP(
    () => {
      if (reducedMotion || !rootRef.current) return;
      buildCountdownEntry(rootRef.current);
    },
    { scope: rootRef, dependencies: [reducedMotion] }
  );

  const { brideName, groomName } = wedding.couple;
  const closing = wedding.invitation.closingMessage ?? DEFAULT_CLOSING;
  const title = state.kind === 'ended' ? 'With love and thanks' : state.kind === 'live' ? 'The celebration is here' : 'Until forever begins';

  return (
    <SceneFrame title={title}>
      <div ref={rootRef} className={styles.root}>
        <div className={styles.atmosphere} data-atmosphere aria-hidden="true">
          <DriftingPetals count={12} />
        </div>

        <div className={styles.content}>
          {state.kind === 'upcoming' ? (
            <>
              <ClockDial parts={state.parts} />
              <p className="visually-hidden">
                {state.parts.days} days, {state.parts.hours} hours and {state.parts.minutes} minutes to go.
              </p>
            </>
          ) : null}

          <p className={styles.names} data-reveal>
            {brideName} &amp; {groomName}
          </p>
          <p className={styles.message} data-reveal>
            {state.kind === 'ended'
              ? (wedding.invitation.postEventMessage ?? DEFAULT_POST_EVENT)
              : state.kind === 'live'
                ? 'The celebration is happening now.'
                : closing}
          </p>

          {state.kind !== 'ended' ? (
            <div data-reveal>
              <AddToCalendar wedding={wedding} />
            </div>
          ) : null}

          <div className="button-row" data-reveal>
            <button type="button" className="button" onClick={() => goTo('mandapam')}>
              Wedding details
            </button>
            <button type="button" className={styles.secondary} onClick={replay}>
              Replay
            </button>
          </div>
        </div>
      </div>
    </SceneFrame>
  );
}
