import { z } from 'zod';

const photoSchema = z.object({
  src: z.string().min(1),
  alt: z.string().min(1),
  focalPoint: z.object({ x: z.number().min(0).max(1), y: z.number().min(0).max(1) }).optional(),
});

const httpsUrl = z.url().refine((value) => value.startsWith('https://'), 'Must be an https URL');

/** A secondary ceremony shown in the details (for example a pre-wedding function). Not used for the countdown or calendar. */
const secondaryEventSchema = z.object({
  label: z.string().min(1),
  displayDate: z.string().min(1),
  displayTime: z.string().min(1),
  venueName: z.string().min(1),
  address: z.string().min(1),
  mapsUrl: httpsUrl.optional(),
});

export const weddingConfigSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase-kebab-case'),
  couple: z.object({
    brideName: z.string().min(1),
    groomName: z.string().min(1),
    /** Shorter names shown under the characters in the animation. Default to the first word of the full name. */
    brideShortName: z.string().min(1).optional(),
    groomShortName: z.string().min(1).optional(),
    bridePhotos: z.array(photoSchema),
    groomPhotos: z.array(photoSchema),
    couplePhotos: z.array(photoSchema),
  }),
  event: z.object({
    /** ISO 8601 with an explicit offset, e.g. 2027-01-01T10:30:00+05:30 */
    dateTime: z.iso.datetime({ offset: true }),
    endDateTime: z.iso.datetime({ offset: true }).optional(),
    /** IANA timezone, e.g. Asia/Kolkata */
    timeZone: z.string().min(1),
    displayDate: z.string().min(1),
    displayTime: z.string().min(1).optional(),
    /** Heading for the main ceremony. Defaults to "Muhurtham". */
    label: z.string().min(1).optional(),
    /** Extra line under the time, e.g. the nakshatram and lagnam. */
    displayNote: z.string().min(1).optional(),
    venueName: z.string().min(1),
    address: z.string().min(1),
    /** Omit when the client does not want to publish a map location. */
    mapsUrl: httpsUrl.optional(),
    /** Functions that take place before the main ceremony, in display order. */
    earlierEvents: z.array(secondaryEventSchema).optional(),
  }),
  invitation: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    message: z.string().min(1).optional(),
    closingMessage: z.string().min(1).optional(),
    /** Shown instead of the countdown once the event is over. */
    postEventMessage: z.string().min(1).optional(),
    ogImage: z.string().min(1),
  }),
  /** Optional client-approved lines shown under each name in the storybook. */
  storybook: z
    .object({
      brideLine: z.string().min(1).optional(),
      groomLine: z.string().min(1).optional(),
      togetherLine: z.string().min(1).optional(),
    })
    .optional(),
  media: z.object({
    musicUrl: z.string().min(1).optional(),
    musicEnabled: z.boolean(),
  }),
  calendar: z.object({
    enabled: z.boolean(),
    eventTitle: z.string().min(1).optional(),
    description: z.string().min(1).optional(),
    defaultDurationMinutes: z.number().int().positive().optional(),
    reminderMinutesBefore: z.number().int().positive().optional(),
  }),
  theme: z.object({
    /** Order: [background, paper, accent, ink]. Missing entries fall back to CSS defaults. */
    palette: z.array(z.string().min(1)),
    displayFont: z.string().min(1).optional(),
    bodyFont: z.string().min(1).optional(),
  }),
  experience: z.object({
    enable3D: z.boolean(),
    enableSoundEffects: z.boolean(),
    allowSkip: z.boolean(),
    /** Show the garland exchange beat. Off unless the couple has approved how it is portrayed. */
    garlandExchange: z.boolean().optional(),
  }),
});

export type WeddingConfig = z.infer<typeof weddingConfigSchema>;

/** Validates an invitation config; throws a readable error so a bad config fails the build. */
export function parseWeddingConfig(input: unknown): WeddingConfig {
  const result = weddingConfigSchema.safeParse(input);
  if (!result.success) {
    const slug = typeof input === 'object' && input !== null && 'slug' in input ? String((input as { slug: unknown }).slug) : 'unknown';
    throw new Error(`Invalid wedding config "${slug}":\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}
