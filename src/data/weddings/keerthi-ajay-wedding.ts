import type { WeddingConfig } from '@/lib/wedding-schema';

export const keerthiAjayWedding: WeddingConfig = {
  slug: 'keerthi-and-ajaykumar',
  couple: {
    brideName: 'Keerthi Reddy',
    groomName: 'Ajay Kumar Reddy',
    brideShortName: 'Keerthi',
    groomShortName: 'Ajay Kumar',
    bridePhotos: [{ src: '/assets/images/details/Bride.jpeg', alt: 'Keerthi Reddy smiling by a lakeside railing', focalPoint: { x: 0.6, y: 0.45 } }],
    groomPhotos: [{ src: '/assets/images/details/Groom.jpeg', alt: 'Ajay Kumar Reddy smiling on the beach', focalPoint: { x: 0.5, y: 0.3 } }],
    couplePhotos: [
      { src: '/assets/images/details/Them-together-1.jpeg', alt: 'Keerthi and Ajay Kumar holding hands by the sea', focalPoint: { x: 0.5, y: 0.3 } },
      { src: '/assets/images/details/Them-together-2.jpeg', alt: 'Keerthi and Ajay Kumar in traditional attire', focalPoint: { x: 0.5, y: 0.3 } },
    ],
  },
  event: {
    dateTime: '2026-12-19T20:15:00+05:30',
    timeZone: 'Asia/Kolkata',
    label: 'Sumuhurtham',
    displayDate: 'Saturday, 19th December 2026',
    displayTime: '8:15 PM',
    displayNote: 'Aswini Nakshatram · Karkataka Lagnam',
    venueName: "Groom's Residence",
    address: 'Pasarlapadu (V), Rentachintala (M), Palnadu (Dt)',
    mapsUrl: 'https://maps.app.goo.gl/dNvC6uQEenbXV3dGA?g_st=iw',
    earlierEvents: [
      {
        label: 'Pradhanam & Lunch',
        displayDate: 'Saturday, 19th December 2026',
        displayTime: '12:00 PM',
        venueName: 'Our Residence',
        address: 'Nehrunagar, 2nd Line, Macherla, Palnadu (Dt)',
        mapsUrl: 'https://maps.app.goo.gl/mn4mkjcBXrjV8vXZ6?g_st=aw',
      },
    ],
  },
  invitation: {
    title: 'Keerthi Reddy & Ajay Kumar Reddy — Wedding Invitation',
    description: 'Join us as Keerthi Reddy and Ajay Kumar Reddy begin their forever. View their wedding invitation and celebration details.',
    message: 'With the blessings of our elders and the love of our families, we request the honour of your presence as we begin our forever.',
    closingMessage: "We can't wait to celebrate with you!",
    postEventMessage: 'Thank you for being part of our celebration.',
    ogImage: '/assets/images/og-wedding-cover.png',
  },
  media: {
    musicUrl: '/assets/audio/wedding-music.mp3',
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
