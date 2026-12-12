import type { WeddingConfig } from './wedding-schema';

export type StorySegmentId = 'bride' | 'groom' | 'together';

export type StoryPhoto = WeddingConfig['couple']['bridePhotos'][number];

export interface StorySegment {
  id: StorySegmentId;
  /** Display text for the name reveal. */
  names: string;
  /** Optional client-approved line shown under the names. */
  line?: string;
  photos: StoryPhoto[];
}

export interface StoryShot {
  segmentId: StorySegmentId;
  indexInSegment: number;
  /** Undefined when the client has not supplied a photo yet; a graceful fallback is rendered. */
  photo?: StoryPhoto;
}

/** Turns the wedding config into the ordered segments and shots of the storybook scene. */
export function buildStory(wedding: WeddingConfig): { segments: StorySegment[]; shots: StoryShot[] } {
  const { couple, storybook } = wedding;

  const segments: StorySegment[] = [
    { id: 'bride', names: couple.brideName, line: storybook?.brideLine, photos: couple.bridePhotos },
    { id: 'groom', names: couple.groomName, line: storybook?.groomLine, photos: couple.groomPhotos },
    {
      id: 'together',
      names: `${couple.brideName} & ${couple.groomName}`,
      line: storybook?.togetherLine,
      photos: couple.couplePhotos,
    },
  ];

  const shots = segments.flatMap((segment) => {
    const photos: Array<StoryPhoto | undefined> = segment.photos.length > 0 ? segment.photos : [undefined];
    return photos.map((photo, indexInSegment): StoryShot => ({ segmentId: segment.id, indexInSegment, photo }));
  });

  return { segments, shots };
}

export function focalToCss(photo?: StoryPhoto): string {
  const x = (photo?.focalPoint?.x ?? 0.5) * 100;
  const y = (photo?.focalPoint?.y ?? 0.5) * 100;
  return `${x}% ${y}%`;
}
