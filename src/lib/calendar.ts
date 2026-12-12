import type { WeddingConfig } from './wedding-schema';

/** Pure helpers for "Add to Calendar". Event content comes only from the wedding config. */

const MINUTE = 60_000;

export interface EventWindow {
  start: Date;
  /** Undefined when neither an end time nor a default duration is configured; nothing is invented. */
  end?: Date;
}

function parseIso(value: string | undefined): Date | null {
  if (!value) return null;
  const time = Date.parse(value);
  return Number.isNaN(time) ? null : new Date(time);
}

/** Returns the event start (and end, when configured), or null when the configured date is invalid. */
export function getEventWindow(config: WeddingConfig): EventWindow | null {
  const start = parseIso(config.event.dateTime);
  if (!start) return null;

  const explicitEnd = parseIso(config.event.endDateTime);
  if (explicitEnd && explicitEnd.getTime() > start.getTime()) return { start, end: explicitEnd };

  const minutes = config.calendar.defaultDurationMinutes;
  if (minutes) return { start, end: new Date(start.getTime() + minutes * MINUTE) };

  return { start };
}

/** True when the calendar action should be offered at all. */
export function canOfferCalendar(config: WeddingConfig): boolean {
  return config.calendar.enabled && getEventWindow(config) !== null;
}

/** Static URL of the generated `.ics` file for an invitation. */
export function icsPath(slug: string): string {
  return `/${slug}/calendar.ics`;
}

export function eventTitle(config: WeddingConfig): string {
  return config.calendar.eventTitle ?? `Wedding of ${config.couple.brideName} & ${config.couple.groomName}`;
}

function eventLocation(config: WeddingConfig): string {
  return `${config.event.venueName}, ${config.event.address}`;
}

function eventDescription(config: WeddingConfig): string {
  const parts = [config.calendar.description, `Directions: ${config.event.mapsUrl}`].filter(Boolean);
  return parts.join('\n\n');
}

/** UTC basic format, e.g. 20270301T050000Z. */
function formatUtc(date: Date): string {
  return date
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}Z$/, 'Z');
}

/** Escapes TEXT values per RFC 5545 section 3.3.11. */
function escapeText(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

/** Folds a content line to at most 75 octets, continuing with a leading space (RFC 5545 section 3.1). */
function fold(line: string): string {
  const encoder = new TextEncoder();
  if (encoder.encode(line).length <= 75) return line;

  const parts: string[] = [];
  let current = '';
  let size = 0;
  let limit = 75;
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    if (size + bytes > limit) {
      parts.push(current);
      current = '';
      size = 0;
      limit = 74; // continuation lines start with one space
    }
    current += char;
    size += bytes;
  }
  parts.push(current);
  return parts.join('\r\n ');
}

/** Builds an RFC 5545 calendar with one event. Lines end with CRLF; times are UTC so no VTIMEZONE is needed. */
export function buildIcs(config: WeddingConfig, now: Date = new Date()): string | null {
  const window = getEventWindow(config);
  if (!window) return null;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//A Little Click of Love//Wedding Invitation//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${config.slug}@little-click-of-love`,
    `DTSTAMP:${formatUtc(now)}`,
    `DTSTART:${formatUtc(window.start)}`,
  ];
  if (window.end) lines.push(`DTEND:${formatUtc(window.end)}`);
  lines.push(
    `SUMMARY:${escapeText(eventTitle(config))}`,
    `LOCATION:${escapeText(eventLocation(config))}`,
    `DESCRIPTION:${escapeText(eventDescription(config))}`,
    `URL:${config.event.mapsUrl}`,
    'STATUS:CONFIRMED'
  );
  const reminder = config.calendar.reminderMinutesBefore;
  if (reminder) {
    lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${escapeText(eventTitle(config))}`, `TRIGGER:-PT${reminder}M`, 'END:VALARM');
  }
  lines.push('END:VEVENT', 'END:VCALENDAR');

  return lines.map(fold).join('\r\n') + '\r\n';
}

/** Google Calendar "template" link, offered as a secondary option. */
export function googleCalendarUrl(config: WeddingConfig): string | null {
  const window = getEventWindow(config);
  if (!window) return null;

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: eventTitle(config),
    dates: `${formatUtc(window.start)}/${formatUtc(window.end ?? window.start)}`,
    details: eventDescription(config),
    location: eventLocation(config),
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
