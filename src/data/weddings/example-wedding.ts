import type { WeddingConfig } from '@/lib/wedding-schema';

// SAMPLE CONTENT ONLY. Every value below is a development placeholder and
// must be replaced with client-confirmed details before publishing.
export const exampleWedding: WeddingConfig = {
  slug: 'example-wedding',
  couple: {
    brideName: 'Bride Name',
    groomName: 'Groom Name',
    // Abstract sample images so the storybook can be developed; swap for approved photographs.
    bridePhotos: [{ src: '/assets/images/sample-bride.svg', alt: 'Sample placeholder image for the bride', focalPoint: { x: 0.5, y: 0.4 } }],
    groomPhotos: [{ src: '/assets/images/sample-groom.svg', alt: 'Sample placeholder image for the groom', focalPoint: { x: 0.5, y: 0.4 } }],
    couplePhotos: [{ src: '/assets/images/sample-couple.svg', alt: 'Sample placeholder image of the couple', focalPoint: { x: 0.5, y: 0.45 } }],
  },
  event: {
    dateTime: '2027-03-01T10:30:00+05:30',
    timeZone: 'Asia/Kolkata',
    displayDate: 'Sample date (to be confirmed)',
    displayTime: 'Sample muhurtham (to be confirmed)',
    venueName: 'Sample Venue Name',
    address: 'Sample venue address, City, State (to be confirmed)',
    mapsUrl: 'https://www.google.com/maps',
  },
  invitation: {
    title: 'Bride Name & Groom Name — Wedding Invitation',
    description: 'Join us as Bride Name and Groom Name begin their forever. View their wedding invitation and celebration details.',
    message: 'With the blessings of our elders and the love of our families, we request the honour of your presence as we begin our forever.',
    closingMessage: "We can't wait to celebrate with you!",
    postEventMessage: 'Thank you for being part of our celebration.',
    ogImage: '/assets/images/og-wedding-cover.png',
  },
  media: {
    // Placeholder path: add a licensed or client-approved Nadaswaram and Thavil track here.
    // A missing file is ignored; the invitation works silently without it.
    musicUrl: '/assets/audio/nadaswaram-thavil.mp3',
    musicEnabled: true,
  },
  calendar: {
    enabled: true,
    defaultDurationMinutes: 180,
    reminderMinutesBefore: 1440,
  },
  theme: {
    palette: ['#2b0d1a', '#fbf3e4', '#c9a24b', '#3a1e12'],
  },
  experience: {
    enable3D: true,
    enableSoundEffects: true,
    allowSkip: true,
    garlandExchange: true,
  },
};
