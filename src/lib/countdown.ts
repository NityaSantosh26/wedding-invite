import { getEventWindow } from './calendar';
import type { WeddingConfig } from './wedding-schema';

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export type CountdownState = { kind: 'invalid' } | { kind: 'upcoming'; parts: CountdownParts } | { kind: 'live' } | { kind: 'ended' };

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export function splitDuration(ms: number): CountdownParts {
  const safe = Math.max(0, ms);
  return {
    days: Math.floor(safe / DAY),
    hours: Math.floor((safe % DAY) / HOUR),
    minutes: Math.floor((safe % HOUR) / MINUTE),
    seconds: Math.floor((safe % MINUTE) / SECOND),
  };
}

/**
 * Time remaining until the event. The start is an ISO timestamp with an explicit UTC offset, so the result is
 * the same wherever the guest is. The event is "live" until its end (when one is configured), then "ended".
 */
export function getCountdownState(config: WeddingConfig, now: number): CountdownState {
  const window = getEventWindow(config);
  if (!window) return { kind: 'invalid' };

  const start = window.start.getTime();
  if (now < start) return { kind: 'upcoming', parts: splitDuration(start - now) };
  if (window.end && now < window.end.getTime()) return { kind: 'live' };
  return { kind: 'ended' };
}
