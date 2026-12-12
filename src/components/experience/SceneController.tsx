'use client';

import { createContext, useCallback, useContext, useMemo, useReducer, useSyncExternalStore, type ReactNode } from 'react';

export const SCENE_ORDER = ['loading', 'envelope', 'storybook', 'couple-world', 'mandapam', 'countdown'] as const;

export type SceneId = (typeof SCENE_ORDER)[number];

/** Scene that holds the wedding details; target of "skip to details". */
export const DETAILS_SCENE: SceneId = 'mandapam';
const FIRST_SCENE: SceneId = 'envelope';

interface ControllerState {
  scene: SceneId;
  audioEnabled: boolean;
}

type ControllerAction = { type: 'go'; scene: SceneId } | { type: 'toggle-audio' };

function reducer(state: ControllerState, action: ControllerAction): ControllerState {
  switch (action.type) {
    case 'go':
      return state.scene === action.scene ? state : { ...state, scene: action.scene };
    case 'toggle-audio':
      return { ...state, audioEnabled: !state.audioEnabled };
  }
}

interface SceneController {
  scene: SceneId;
  audioEnabled: boolean;
  reducedMotion: boolean;
  allowSkip: boolean;
  goTo: (scene: SceneId) => void;
  next: () => void;
  skipToDetails: () => void;
  replay: () => void;
  toggleAudio: () => void;
}

const SceneControllerContext = createContext<SceneController | null>(null);

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false
  );
}

/**
 * Single owner of the current scene. Scenes never decide navigation on their
 * own; they call the actions exposed here.
 */
export function SceneControllerProvider({ allowSkip, children }: { allowSkip: boolean; children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, {
    scene: 'loading',
    audioEnabled: false,
  });
  const reducedMotion = useReducedMotion();

  const goTo = useCallback((scene: SceneId) => dispatch({ type: 'go', scene }), []);
  const next = useCallback(() => {
    const index = SCENE_ORDER.indexOf(state.scene);
    const target = SCENE_ORDER[index + 1];
    if (target) dispatch({ type: 'go', scene: target });
  }, [state.scene]);
  const skipToDetails = useCallback(() => goTo(DETAILS_SCENE), [goTo]);
  const replay = useCallback(() => goTo(FIRST_SCENE), [goTo]);
  const toggleAudio = useCallback(() => dispatch({ type: 'toggle-audio' }), []);

  const value = useMemo<SceneController>(
    () => ({
      scene: state.scene,
      audioEnabled: state.audioEnabled,
      reducedMotion,
      allowSkip,
      goTo,
      next,
      skipToDetails,
      replay,
      toggleAudio,
    }),
    [state, reducedMotion, allowSkip, goTo, next, skipToDetails, replay, toggleAudio]
  );

  return <SceneControllerContext.Provider value={value}>{children}</SceneControllerContext.Provider>;
}

export function useSceneController(): SceneController {
  const controller = useContext(SceneControllerContext);
  if (!controller) {
    throw new Error('useSceneController must be used inside SceneControllerProvider');
  }
  return controller;
}
