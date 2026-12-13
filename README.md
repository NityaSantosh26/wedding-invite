# A Little Click of Love - wedding invitation

Interactive, mobile-first wedding invitation built with Next.js (static export), GSAP and three.js.
Scenes: Telugu wedding curtain (తెర), storybook, couple's world (3D), mandapam details, countdown.

## Commands

```bash
npm run dev     # local development at http://localhost:3000 (the invitation is served at the root)
npm run lint
npx tsc --noEmit
npm run build   # static site in out/
```

Add `?perf` to the URL to show a frame-rate readout in the 3D scene.

## Adding an invitation

1. Copy `src/data/weddings/example-wedding.ts` and replace every value with client-confirmed details.
2. Register it in `src/data/weddings/index.ts`. Configs are validated at build time, so a bad config fails the build.
3. Put approved photographs in `public/assets/images/` and reference them from the config.

The invitation is served at `/<slug>`, with a calendar file at `/<slug>/calendar.ics`.

## Sound

Sound is off until the visitor turns it on with the speaker button. The button appears only when something can play.

- Music: set `media.musicEnabled: true` and `media.musicUrl` (for example `/assets/audio/theme.mp3`). Only use licensed
  or client-approved music. The file is not downloaded until sound is turned on.
- Effects: set `experience.enableSoundEffects: true`. These are short synthesised cues, so no files are needed.

## Social preview

Set `invitation.ogImage` to a 1200x630 image and set `NEXT_PUBLIC_SITE_URL` (see `.env.example`) before building.
Without the site URL, crawlers such as WhatsApp cannot resolve the preview image.
The sample uses a generated placeholder image.

## Deployment

`npm run build` writes a fully static site to `out/`. Upload that folder to any static host.

- Set `NEXT_PUBLIC_SITE_URL` in the build environment.
- Serve `.ics` files as `text/calendar` (most hosts do this by default).
- Cache `/_next/static/` and `/assets/` for a long time; do not cache the HTML.
- Serve over HTTPS (required for the clipboard button and for audio on some browsers).
- [vercel.json](vercel.json) applies these headers (plus basic security headers) on Vercel. Other hosts need the equivalent.
- With exactly one invitation registered, it is served at the site root (`https://<project>.vercel.app/`) and also at `/<slug>`. With several, the home page does not list them, so links stay private. Invitation pages are indexable by default; add `robots: { index: false }` in `src/lib/metadata.ts` if the couple prefers they stay out of search results.
