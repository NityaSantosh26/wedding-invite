# A Little Click of Love --- Wedding Invitation Experience

## Product, UX, Animation and Technical Implementation Plan

**Document purpose:** This is the implementation brief for a coding
agent building the first premium wedding invitation experience for A
Little Click of Love.

**Status:** Product direction and experience flow are agreed.
Wedding-specific content and final visual assets will be supplied by the
client. Where information is unknown, implement configurable
placeholders rather than inventing details.

---

# 1. Product vision

Build a premium, mobile-first, cinematic wedding invitation that feels
like an interactive fairytale rather than a conventional wedding-card
website.

The visitor should feel as though they are opening a beautifully crafted
invitation and entering a short visual story about the couple. The
experience should be emotionally engaging, visually polished, easy to
navigate, and fast enough to work smoothly on ordinary Android and iOS
phones---especially when opened from WhatsApp.

This first client project should also establish a reusable foundation
for future A Little Click of Love invitations.

## 1.1 Creative direction

- **Overall aesthetic:** Royal palace meets modern fairytale.
- **Visual language:** Elegant, warm, romantic, premium, traditional
  Telugu wedding influences.
- **Experience:** One continuous journey, not five unrelated website
  sections.
- **Motion:** Cinematic transitions, carefully choreographed reveals,
  restrained decorative movement.
- **Characters:** Custom, consistent stylized 3D bride and groom
  characters.
- **Photography:** Use the couple's real photographs in the love-story
  scene. Do not replace their photographs with AI-generated portraits.
- **Primary device:** Mobile phone.
- **Navigation:** Visitors can experience the full journey or jump
  directly to wedding details.
- **Audio:** Optional music, started only after an explicit visitor
  interaction. Always provide mute/pause control.

## 1.2 Experience principles

1.  Emotion before information: the invitation should create
    anticipation before presenting logistics.
2.  One coherent visual world: transitions should connect scenes rather
    than abruptly switch between sections.
3.  Mobile-first: design and performance must be validated on mobile,
    not merely adapted at the end.
4.  Accessible alternatives: essential wedding information must remain
    readable and reachable if animation is reduced, WebGL is
    unavailable, or a device is slow.
5.  Reusable architecture: separate wedding content and assets from
    reusable scene components and animation logic.
6.  Do not invent personal or cultural details: use only
    client-confirmed names, rituals, dates, venue information and family
    wording.

---

# 2. End-to-end visitor journey

## 2.1 High-level flow

1.  Visitor opens a unique wedding URL, usually from WhatsApp.
2.  A lightweight loading/intro state appears while essential assets
    load.
3.  Visitor sees a royal envelope and taps it.
4.  Envelope opens; invitation letter unrolls and reveals the couple's
    names.
5.  The letter transitions into the couple's cinematic photo story.
6.  The visitor enters the couple's animated 3D world.
7.  The garden world transforms into a traditional Telugu wedding
    mandapam.
8.  Wedding date, muhurtham, venue and other confirmed details are
    revealed.
9.  The final scene presents a live countdown and emotional closing.
10. Visitor can revisit details, open Google Maps, add the wedding to
    their phone/computer calendar, or replay the experience. There is no
    RSVP.

## 2.2 Navigation and controls

Provide: - A clear sound toggle when audio is available. - A discreet
"Skip to wedding details" or "View details" action. - A way to replay
the experience. - A way to return to wedding details from the final
scene. - A visible loading state for large assets. - A graceful fallback
if the visitor skips animations or has reduced motion enabled.

Do not make the visitor scroll through long text to find the venue. The
details should be reachable with one obvious action.

## 2.3 Interaction model

The experience may use scroll-driven progression, tap-to-continue
interactions, or a hybrid. Prefer a controlled, scene-based journey over
relying on arbitrary page scroll positions for every animation.

Recommended approach: - Envelope: tap/click to open. - Storybook:
cinematic sequence plays, with optional tap to continue/skip. - Couple
world: orchestrated sequence plays; allow skip. - Mandapam: details are
revealed and remain readable. - Countdown: final scene. - Navigation
controls remain available without dominating the design.

The implementation must not trap keyboard or screen-reader users in an
animation.

---

# 3. Scene-by-scene storyboard and animation specification

# Scene 0 --- Loading and preparation

### Purpose

Prepare the experience without showing a blank screen or making the
visitor wait unnecessarily.

### Visual direction

- Use a simple branded background in the wedding's chosen palette.
- Display a small floral, ornamental or monogram motif.
- Avoid a long animated loading screen.

### Behaviour

- Load the page shell and critical fonts first.
- Load the envelope and first-scene assets as priority.
- Defer large 3D models, textures and later-scene assets until needed.
- Show meaningful progress only if it can be measured accurately;
  otherwise use a subtle indeterminate indicator.
- If an asset fails, show a graceful fallback rather than a blank
  scene.

### Acceptance criteria

- The first meaningful visual appears quickly on mobile.
- The visitor can begin the experience without waiting for every later
  scene to download.
- Loading errors do not prevent access to wedding details.

# Scene 1 --- The royal envelope

### Purpose

Create the first emotional moment: the visitor is personally opening an
invitation.

### Visual direction

- An ornate, premium envelope centred in the viewport.
- Warm cream/parchment, gold detailing and floral ornamentation.
- Wax seal or monogram, if approved by the client.
- Subtle depth, lighting and shadow; avoid excessive glow.

### Animation sequence

1.  Envelope enters with a gentle fade and scale.
2.  It floats subtly, with a restrained shadow movement.
3.  A tap/click activates the wax seal.
4.  Seal reacts with a small crack, split or elegant disappearance.
5.  Envelope flap rotates open using a 3D CSS transform.
6.  Invitation card slides out with natural easing.
7.  Card expands or unrolls into a letter/scroll.
8.  Couple's names appear in a deliberate typographic reveal.
9.  A short invitation line appears, if supplied/approved.
10. The paper becomes the transition surface into Scene 2.

### Animation implementation

- GSAP timeline for sequencing and timing.
- CSS 3D transforms for envelope flap and card depth.
- SVG for ornamental borders, seal details and decorative linework.
- Use transform and opacity for animation wherever possible.
- Avoid animating expensive layout properties.

### Interaction

- Entire envelope or a clearly indicated control is tappable.
- Support keyboard activation with Enter/Space.
- Prevent accidental repeated activation while the timeline is
  running.
- Provide a skip/continue path.

### Sound

Optional soft paper, seal or envelope sound. Sound must be muted by
default until the visitor opts in.

### Reduced-motion fallback

Show the envelope and names in a static composition with a simple fade.
The visitor can continue with one tap.

### Acceptance criteria

- The envelope opens reliably on touch and desktop.
- The animation does not depend on hover.
- Names are legible on small screens.
- The scene can be skipped.
- The transition does not leave invisible overlays blocking later
  content.

# Scene 2 --- The storybook: their real-photo love story

### Purpose

Introduce the bride and groom through a short, cinematic sequence that
feels like a romantic film---not a generic photo gallery.

### Visual direction

- Full-screen or near-full-screen photo presentation.
- Warm cinematic colour treatment, subtle film grain if performance
  permits.
- Elegant typography and carefully composed negative space.
- Use only client-provided, approved photographs.
- Do not use AI-generated likenesses or alter the couple's identity.

### Suggested sequence

1.  **Bride introduction**
    - Show a selected bride photograph.
    - Slowly pan or zoom using a Ken Burns-style movement.
    - Reveal her name with elegant typography.
    - Optional short descriptor or line only if client
      supplies/approves it.
2.  **Transition**
    - Cross-dissolve or use a paper/light wipe.
    - Avoid a generic slide-carousel transition.
3.  **Groom introduction**
    - Show a selected groom photograph.
    - Apply a different but matching slow camera movement.
    - Reveal his name.
4.  **Together**
    - Transition to a favourite couple photograph.
    - Bring both names together.
    - Optional short line such as "And then, there was us." Use only
      if the couple likes it.
5.  **Handoff**
    - Photo fades or transforms into the illustrated/3D garden world.
    - The transition should visually motivate the move into Scene 3.

### Animation implementation

- GSAP timelines for image opacity, scale, position and text.
- CSS overlays for gradients and typography.
- Use pre-optimised WebP/AVIF images with responsive sizes.
- Do not render the photographs as a video by default; use DOM images
  and GSAP so the sequence is easier to adapt and compress.
- If a pre-rendered video is later chosen, provide a poster image,
  compressed variants and a no-video fallback.

### Content configuration

- Bride name and preferred display spelling.
- Groom name and preferred display spelling.
- Ordered photo list with focal points/crop positions.
- Optional captions, if supplied.
- Optional final couple photograph.

### Acceptance criteria

- The scene feels like a short film, not a grid or standard carousel.
- Text remains legible over every photograph.
- Cropping works in portrait mobile viewports.
- Image loading does not cause layout shifts.
- The scene can be skipped without losing access to details.

# Scene 3 --- Their world: the custom 3D couple experience

### Purpose

This is the signature/highlight scene. The couple's custom animated
characters bring the invitation to life.

### Visual direction

- A romantic, stylized garden world.
- Custom 3D bride and groom characters, designed as one consistent
  pair.
- Character appearance, clothing, face, hairstyle, proportions and
  colours must remain consistent across all shots.
- The style should be charming and polished, not uncanny or overly
  realistic.
- Confirm clothing and visual cultural details with the couple. Do not
  assume exact wedding attire or rituals.

### Core character assets

- Bride model.
- Groom model.
- Rig/skeleton for each character.
- Facial controls or blend shapes for blinking and basic expressions
  where feasible.
- Materials and textures.
- Hair and clothing assets.
- Animation clips.
- Garden environment.
- Flowers, trees, leaves and background details.
- Garlands, if the couple approves the exchange scene.

### Story beats and animation

#### Beat A --- First meeting

1.  Establish the garden with a gentle camera move.
2.  Bride enters from one side.
3.  Groom enters from the opposite side.
4.  Both approach a meeting point.
5.  They stop and turn towards each other.
6.  Use a subtle expression/gesture to communicate recognition.

#### Beat B --- Connection

1.  Hold a short pause for emotional readability.
2.  Characters smile or exchange a glance.
3.  They move closer.
4.  They hold hands, if the rig supports it convincingly.
5.  Small flowers bloom or the garden brightens subtly.
6.  Keep the effect restrained; the characters remain the focal point.

#### Beat C --- Garland exchange

1.  Introduce flower garlands.
2.  Characters lift and exchange garlands in a clear, readable action.
3.  Add a gentle shower of petals.
4.  Use a camera angle that makes the action understandable on a small
    screen.
5.  The exact gesture and ritual styling must be validated with the
    client.

#### Beat D --- Togetherness

1.  Transition to a wider garden shot.
2.  Couple dances or performs a simple celebratory movement.
3.  They laugh/celebrate.
4.  Petals and small environmental elements move around them.
5.  End with the couple standing together.
6.  Use this final pose to transition into the mandapam.

### Animation production approach

Preferred first approach: - Create the character models and animation
clips in Blender. - Export optimised GLB assets with animation clips. -
Load and play the clips through Three.js / React Three Fiber. - Use GSAP
to orchestrate scene timing, camera moves, text and transitions.

Alternative: - Pre-render selected complex cinematic sequences from
Blender as video clips. - Use real-time 3D only for scenes where
interaction or camera movement adds meaningful value.

Choose the hybrid approach based on visual quality, production effort
and target-device performance. Do not assume every shot must be
real-time 3D.

### Technical notes

- Reuse the same two character models throughout.
- Prefer animation clips over building every movement procedurally.
- Keep polygon counts, materials, texture sizes and draw calls
  controlled.
- Use Draco or Meshopt compression where appropriate.
- Consider KTX2/Basis texture compression.
- Lazy-load this scene and its assets.
- Dispose of geometries, materials, textures and renderer resources
  when leaving/unmounting the scene.
- Pause animation when the scene is not visible or the tab is
  backgrounded.
- Provide a static/poster fallback for devices without WebGL or with
  reduced motion.

### Acceptance criteria

- Character identity and styling remain consistent across all beats.
- The actions are understandable on a phone screen.
- No character clipping, foot sliding, obvious mesh intersections or
  broken garlands.
- Animation remains smooth on a representative mid-range Android
  phone.
- The visitor can skip the sequence.
- If 3D fails, the invitation still works and wedding details remain
  accessible.

# Scene 4 --- The mandapam: wedding details

### Purpose

Move from the couple's romantic world into the actual wedding
celebration and make all practical information easy to find.

### Visual direction

- Traditional Telugu wedding-inspired mandapam.
- Possible elements: jasmine, marigold, mango leaves, brass lamps and
  floral decoration.
- Use only details appropriate to the couple's confirmed preferences
  and ceremony.
- Warm golden lighting and elegant ornamental framing.
- The couple's characters may appear in the environment, but the
  information must remain the priority.

### Transition from Scene 3

1.  The garden reaches its final celebratory pose.
2.  Camera moves forward or flowers/petals fill the frame.
3.  Garden elements transition into wedding decorations.
4.  A mandapam is revealed.
5.  Lamps illuminate and decorative elements settle.
6.  Wedding information appears in a readable sequence.

### Information hierarchy

Show only information confirmed by the client: 1. Couple names. 2.
Wedding date. 3. Muhurtam/time. 4. Venue name. 5. Full address. 6.
Google Maps directions link. 7. "Add to Calendar" action. 8. Optional
family invitation wording/blessing, supplied or approved by the client.

There is no RSVP in this product. Do not add RSVP forms, links or
response collection.

Suggested wording (editable, not mandatory): "With the blessings of our
elders and the love of our families, we request the honour of your
presence as we begin our forever."

Do not publish invented dates, times, addresses, family names, ritual
details or Telugu translations.

### Interactions

- Google Maps link opens the supplied/verified destination.
- An "Add to Calendar" action is always shown in the details (see
  section 3.1 below).
- Details remain accessible even if animations are skipped.
- Provide copyable address text if practical.

### Add to Calendar (platform-independent, front-end only)

Goal: one obvious button that works on Android, iOS and desktop without
any backend, account or login.

Implementation:

- Primary action: a single "Add to Calendar" button that opens a
  pre-built iCalendar (`.ics`) file.
  - Ship the `.ics` as a static asset (e.g.
    `public/assets/calendar/<slug>.ics`) generated at build time
    from the wedding config, served with
    `Content-Type: text/calendar`. A real URL is more reliable than
    a runtime Blob, especially inside the WhatsApp in-app browser.
  - iOS Safari offers to add the event to Apple Calendar; Android
    Chrome opens it in the default calendar app (Google Calendar,
    Samsung Calendar, etc.); desktop downloads it for Outlook,
    Apple Calendar or Google Calendar.
- Secondary action/fallback: a "Google Calendar" link using the
  `https://calendar.google.com/calendar/render?action=TEMPLATE&...`
  URL, built from the same config. Useful when the `.ics` cannot be
  opened (e.g. some in-app browsers).
- Do not detect the platform to choose different behaviour for the
  primary button; the same button must work everywhere. Show the
  secondary link as a small "Other options" text link.
- Event content comes only from `WeddingConfig`: title (e.g.
  "[Bride] & [Groom] — Wedding"), start/end date-time with explicit
  timezone, venue name and address as location, maps URL and short
  description. Do not invent an end time; use an explicitly
  configured `endDateTime` or a configurable default duration.
- `.ics` requirements: valid RFC 5545 format, CRLF line endings,
  escaped text, stable `UID`, `DTSTAMP`, and explicit timezone
  (`TZID=Asia/Kolkata` with `VTIMEZONE`, or UTC conversion). Optionally
  add a reminder (`VALARM`), e.g. one day before.
- Handle missing/invalid date by hiding the action rather than
  showing a broken button.
- Also show the calendar action in the final countdown scene.
- Accessible: semantic button/link with a clear label and a short
  helper text such as "Opens in your calendar app".

### Acceptance criteria

- Date, time and venue are immediately understandable.
- Maps link works and opens the correct location.
- Text contrast and font sizes are accessible.
- No essential details are embedded only in an image or video.
- The visitor can return to this scene later.

# Scene 5 --- Countdown: "Until Forever Begins"

### Purpose

End the journey with anticipation and a memorable final image.

### Visual direction

- Mandapam fades into a warm golden atmosphere.
- An ornate clock or timepiece appears.
- Couple names and a short closing message.
- Soft flower-petal animation.
- Elegant, restrained final composition.

### Animation sequence

1.  Mandapam lights soften.
2.  Background transitions into a golden scene.
3.  Clock appears with a subtle scale/fade.
4.  Countdown numbers animate into place.
5.  Display days, hours, minutes and seconds as appropriate.
6.  Petals drift across the screen.
7.  Couple names appear.
8.  Closing line appears, for example: "We can't wait to celebrate with
    you!"
9.  Provide replay and wedding-details actions.

### Countdown logic

- Use the wedding date and time configured for the invitation.
- Use an explicit timezone, expected to be `Asia/Kolkata` for this
  client unless confirmed otherwise.
- Calculate remaining time from the current time; do not decrement a
  stored counter.
- Update at an appropriate interval (one second if showing seconds).
- Handle invalid/missing dates.
- If the wedding time has passed, show a configurable post-event
  message rather than negative numbers.
- Avoid timezone ambiguity. Store an ISO timestamp with an explicit
  offset or construct it using a timezone-aware date strategy.

### Acceptance criteria

- Countdown is accurate and timezone-aware.
- No negative countdown after the event.
- The final scene is visually polished but not distracting.
- Replay and details navigation work.

---

# 4. Technical stack

## 4.1 Recommended stack

---

Area Technology Responsibility

---

Application framework Next.js App Router Routing, metadata,
static generation and
application structure

Language TypeScript Type safety and
maintainable content
models

UI React Reusable scene and
interface components

Styling CSS Modules or Tailwind Responsive layout and
CSS styling; choose one
primary styling
approach

Animation orchestration GSAP Timelines, transitions,
transforms, text
reveals

Scroll interactions GSAP ScrollTrigger, Scroll-driven effects;
only where useful do not force the entire
experience to be
scroll-dependent

3D rendering Three.js Browser-based 3D
rendering

React integration for React Three Fiber Declarative Three.js
3D scenes and components

3D asset creation Blender Modelling, rigging,
animation and rendering

3D asset loading Drei (optional) Helpers for React Three
Fiber

Decorative vector Lottie or Rive, Small decorative and
animation selectively interactive animations

Image formats WebP / AVIF Optimised photographs
and backgrounds

3D format GLB / glTF Models, materials and
animation clips

Audio MP3 / OGG Optional music and
sound effects

Hosting Vercel or any static Static deployment, CDN
host and preview deployments

Analytics Optional, Basic page/engagement
privacy-conscious metrics only if client
approves

---

## 4.2 Why Next.js

Use Next.js because this is intended to become a repeatable invitation
product: - Dynamic invitation routes such as `/rahul-weds-priya`. -
Per-invitation title, description and Open Graph image. - Good
WhatsApp/social link previews. - Static generation for fast delivery. -
Shared templates and reusable components. - Fully static output with
no server required.

The experience itself is predominantly client-side because GSAP, audio,
browser events and WebGL require the browser.

## 4.3 Rendering strategy

- Use Server Components for the outer route, metadata and static
  content where appropriate.
- Use Client Components for interactive scenes and browser-dependent
  animation.
- Load Three.js/React Three Fiber scenes dynamically on the client.
- Do not access `window`, `document`, WebGL or audio APIs during
  server rendering.
- The product is a front-end-only static site: use static
  generation/export (`generateStaticParams` for wedding slugs; static
  export if compatible) with all content and assets bundled or served
  from `public/`.
- No backend, API routes, server actions, database, authentication or
  third-party form services. Everything (including the calendar file)
  is produced at build time or in the browser.

## 4.4 Suggested project structure

```text
src/
  app/
    layout.tsx
    page.tsx
    [weddingSlug]/
      page.tsx
      # OG image: static file from public/ referenced in metadata

  components/
    experience/
      WeddingExperience.tsx
      ExperienceShell.tsx
      SceneController.tsx
      NavigationControls.tsx
      AudioControls.tsx
      LoadingState.tsx
      ReducedMotionFallback.tsx

    scenes/
      EnvelopeScene.tsx
      StorybookScene.tsx
      CoupleWorldScene.tsx
      MandapamScene.tsx
      CountdownScene.tsx

    animations/
      envelopeTimeline.ts
      storybookTimeline.ts
      transitionTimelines.ts
      animationHelpers.ts

    three/
      ThreeCanvas.tsx
      BrideCharacter.tsx
      GroomCharacter.tsx
      GardenEnvironment.tsx
      MandapamEnvironment.tsx
      PetalParticles.tsx

    details/
      WeddingDetails.tsx
      VenueLink.tsx
      AddToCalendar.tsx

  data/
    weddings/
      example-wedding.ts

  lib/
    wedding-schema.ts
    date-time.ts
    calendar.ts                # builds .ics content and Google Calendar URL
    asset-loading.ts
    metadata.ts

  styles/
    globals.css

public/
  assets/
    images/
    models/
    audio/
    calendar/                  # generated .ics files
    lottie/
    fonts/
```

The coding agent may adjust the structure if it has a clear reason, but
must preserve separation between wedding data, reusable UI, animation
orchestration and 3D assets.

---

# 5. Reusable wedding data model

Do not hardcode the first couple's names, date or venue into reusable
components.

Create a typed configuration object. Example:

```ts
export interface WeddingConfig {
  slug: string;
  couple: {
    brideName: string;
    groomName: string;
    bridePhotos: Array<{
      src: string;
      alt: string;
      focalPoint?: { x: number; y: number };
    }>;
    groomPhotos: Array<{
      src: string;
      alt: string;
      focalPoint?: { x: number; y: number };
    }>;
    couplePhotos: Array<{
      src: string;
      alt: string;
      focalPoint?: { x: number; y: number };
    }>;
  };
  event: {
    dateTime: string; // ISO 8601 with explicit timezone offset
    endDateTime?: string; // ISO 8601 with explicit offset; optional
    timeZone: string; // e.g. Asia/Kolkata
    displayDate: string;
    displayTime?: string;
    venueName: string;
    address: string;
    mapsUrl: string;
  };
  invitation: {
    title: string;
    description: string;
    message?: string;
    closingMessage?: string;
    ogImage: string;
  };
  media: {
    musicUrl?: string;
    musicEnabled: boolean;
  };
  calendar: {
    enabled: boolean;
    eventTitle?: string; // defaults to "[Bride] & [Groom] — Wedding"
    description?: string;
    defaultDurationMinutes?: number; // used if endDateTime is absent
    reminderMinutesBefore?: number; // optional VALARM
  };
  theme: {
    palette: string[];
    displayFont?: string;
    bodyFont?: string;
  };
  experience: {
    enable3D: boolean;
    enableSoundEffects: boolean;
    allowSkip: boolean;
  };
}
```

Validate the configuration at build time or when loading it. Required
fields must be present before publishing an invitation. Optional content
must be omitted gracefully.

Use a schema validator such as Zod if useful, but avoid adding
dependencies without a reason.

---

# 6. Animation architecture

## 6.1 Scene controller

Create one central controller that owns: - Current scene. - Scene
transition state. - Whether a timeline is running. - Whether the visitor
has opted into audio. - Whether reduced motion is enabled. - Skip/replay
actions. - Cleanup of active animations when changing scenes.

Represent scenes with a stable enum or union, for example: `loading`,
`envelope`, `storybook`, `couple-world`, `mandapam`, `countdown`.

Do not let unrelated components independently decide the current scene.

## 6.2 GSAP usage

- Use GSAP timelines for choreographed sequences.
- Keep timelines scoped to their component and clean them up on
  unmount.
- Use `gsap.context()` or the current recommended GSAP React
  integration pattern.
- Kill/revert timelines and ScrollTriggers during cleanup.
- Avoid duplicate timelines when React components re-render.
- Use transforms and opacity for smooth animation.
- Use ScrollTrigger only where scroll genuinely improves the
  experience.
- Make timeline durations and key timing values easy to tune.

## 6.3 Three.js lifecycle

- Create the renderer/canvas only when the 3D scene is needed.
- Use a single canvas for the 3D scene where practical.
- Load models asynchronously with a loading/fallback state.
- Pause rendering when the scene is not active or the tab is hidden.
- Dispose GPU resources on unmount.
- Limit shadows, lights, post-processing and particle counts on
  mobile.
- Use a static image/video fallback if WebGL is unavailable.
- Ensure the scene does not create horizontal overflow or block page
  navigation.

## 6.4 Animation coordination

GSAP should coordinate: - Scene-level transitions. - DOM text and image
reveals. - Camera movement, where integrated with Three.js. - Decorative
effects and timing.

Three.js should handle: - 3D models and environments. - Character
animation playback. - 3D camera and lighting. - 3D particles only when
they add meaningful value.

Do not attempt to make GSAP, CSS, Lottie and Three.js all control the
same element/property simultaneously.

---

# 7. Visual and asset production pipeline

## 7.1 Client-supplied assets

Request: - Bride's preferred photographs. - Groom's preferred
photographs. - Couple photographs. - Correct name spellings and
preferred display names. - Wedding date and exact muhurtham/time. -
Timezone confirmation. - Venue name and complete address. - Verified
Google Maps destination. - Event end time or expected duration (for the
calendar entry). - Approved
invitation wording and family names. - Cultural preferences for
clothing, garlands, ceremony and decorations. - Preferred music, or
approval to select licensed/royalty-free music.

## 7.2 Custom production assets

Create: - Envelope artwork and wax seal. - Scroll/letter artwork. -
Decorative SVG elements. - Typography and visual theme. - Bride and
groom 3D models. - Character rigs and animation clips. - Garden
environment. - Mandapam environment. - Garlands and floral props. -
Petal effects. - Clock/timepiece. - Optional sound effects.

## 7.3 Asset naming

Use descriptive, stable names, for example:

```text
models/bride-groom.glb
models/garden-environment.glb
models/mandapam-environment.glb
images/bride-portrait-01.webp
images/groom-portrait-01.webp
images/couple-portrait-01.webp
images/og-wedding-cover.webp
audio/ambient-music.mp3
```

Do not commit huge source renders or unnecessary duplicate assets to the
production bundle. Keep editable Blender source files in a separate
asset/source location if appropriate.

## 7.4 Licensing

Use only: - Client-provided media with permission. - Original
commissioned assets. - Properly licensed fonts, music, models and
effects.

Do not use copyrighted songs or stock assets without appropriate rights.

---

# 8. Mobile performance and reliability

Performance is a core product requirement, not a final polish task.

## 8.1 Performance strategy

- Mobile-first responsive layout.
- Prioritise the first scene's critical assets.
- Lazy-load later scenes and 3D assets.
- Use responsive image sizes and modern formats.
- Compress GLB assets with Draco or Meshopt where appropriate.
- Use KTX2/Basis texture compression where supported and beneficial.
- Avoid unnecessarily large textures.
- Limit draw calls, material count, lights, shadows and particles.
- Avoid expensive post-processing on mobile.
- Pause hidden scenes and background-tab animation.
- Respect `prefers-reduced-motion`.
- Avoid autoplay audio.
- Provide fallbacks for WebGL failure and low-powered devices.
- Prevent cumulative layout shift by reserving dimensions for images
  and media.
- Avoid shipping all scene assets in the initial JavaScript bundle.

## 8.2 Target experience

The experience should: - Render its first meaningful content quickly on
a typical mobile connection. - Remain usable on mid-range Android
devices. - Avoid freezing or overheating devices. - Avoid long blocking
transitions. - Allow the visitor to skip directly to details. - Keep
essential content available if decorative animation fails.

Do not claim a specific performance score without measuring it.
Establish a baseline with Lighthouse and real-device testing, then
optimise against measured results.

## 8.3 Responsive behaviour

Test at minimum: - Small Android phone viewport. - Typical Android phone
viewport. - iPhone viewport. - Tablet. - Desktop.

Design the animation composition for portrait screens first. Do not
simply scale down a desktop composition.

---

# 9. Accessibility and usability

- All actions must be keyboard accessible.
- Use semantic buttons and links.
- Provide accessible names for icon-only controls.
- Ensure text contrast and readable font sizes.
- Do not communicate essential details through animation or colour
  alone.
- Respect reduced-motion preferences.
- Provide a static/low-motion experience.
- Do not make audio necessary to understand the invitation.
- Keep skip and wedding-details actions visible and understandable.
- Avoid flashing effects and rapid strobing.
- Ensure focus is managed sensibly when scenes change.
- Avoid scroll locking that prevents visitors from reaching details.

---

# 10. SEO, sharing and metadata

Each invitation should have: - Unique page title. - Unique
description. - Dynamic Open Graph title, description and image. -
Appropriate social preview image with couple names. - Canonical URL if a
canonical domain is configured. - Favicon/brand icon. - A readable
fallback page if JavaScript fails.

Example title pattern:
`[Bride Name] & [Groom Name] — Wedding Invitation`

Example description pattern:
`Join us as [Bride Name] and [Groom Name] begin their forever. View their wedding invitation and celebration details.`

Do not expose private client information in metadata beyond what the
couple has approved for sharing.

Test previews using actual WhatsApp/social sharing after deployment.

---

# 11. Deployment and operations

## Initial deployment

- Host as a static site on Vercel unless another static host is
  selected for a concrete reason.
- Configure the custom domain when available.
- Use HTTPS.
- Configure redirects/canonical URLs if needed.
- Keep preview deployments for review.
- Keep environment variables out of source control.
- Add basic error monitoring if the project needs it.
- No database or backend. The release is purely front-end plus static
  assets.

## Future product direction

The architecture should make it possible to add: - More invitation
themes. - More wedding configurations. - Reusable character and
environment assets. - An admin/content editor. - Analytics with consent and privacy consideration. - Other event types
such as birthdays, engagements and anniversaries.

Do not build these future features now unless they are needed for the
first client. Build the foundations so they can be added without
rewriting the experience.

---

# 12. Development phases and deliverables

## Phase 1 --- Project foundation

Deliver: - Next.js App Router project. - TypeScript configuration. -
Styling foundation. - Wedding configuration type/schema. - Dynamic
wedding route. - Basic scene controller. - Mobile-first layout shell. -
Metadata and Open Graph setup.

Exit criteria: - A sample wedding config renders a working route. -
Scene state can be changed and navigation works. - Build and lint/type
checks pass.

## Phase 2 --- Envelope scene

Deliver: - Responsive envelope composition. - Wax seal interaction. -
Flap/card/letter animation. - Names reveal. - Skip/continue behaviour. -
Reduced-motion fallback.

Exit criteria: - Works on touch, mouse and keyboard. - Animation cleanup
is correct. - No layout overflow at mobile widths.

## Phase 3 --- Cinematic storybook

Deliver: - Photo sequence. - Ken Burns-style motion. -
Bride/groom/couple name reveals. - Smooth transitions. - Responsive
focal-point handling. - Skip/continue control.

Exit criteria: - Real photographs display correctly across target
viewports. - The sequence feels cinematic rather than like a gallery. -
Images do not cause layout shift.

## Phase 4 --- 3D character proof of concept

Deliver: - First pass bride and groom models. - Basic rigging. - One or
two test animation clips. - GLB export and browser loading. - Mobile
performance test. - Static fallback.

Exit criteria: - Both characters render correctly. - Animation clips
play without obvious defects. - A representative mid-range Android
device can run the proof of concept acceptably.

**Important gate:** Do not produce the full 3D sequence until this proof
of concept is approved.

## Phase 5 --- Full "Their world" scene

Deliver: - Garden environment. - Meeting sequence. - Connection
sequence. - Garland exchange, if approved. - Togetherness/dance
sequence. - Petal effects. - Camera choreography. - Transition to
mandapam.

Exit criteria: - Character consistency is maintained. - The actions are
understandable. - Performance and fallback behaviour are acceptable.

## Phase 6 --- Mandapam and wedding details

Deliver: - Mandapam environment or optimised layered alternative. -
Garden-to-mandapam transition. - Wedding details. - Maps action. - Add
to Calendar action (.ics + Google Calendar fallback). - Accessible
details layout.

Exit criteria: - All wedding information is accurate and legible. - Maps
link works. - Add to Calendar works on Android, iOS and desktop. - Details are reachable without completing every
animation.

## Phase 7 --- Countdown and ending

Deliver: - Golden final scene. - Clock and countdown. - Petal
animation. - Closing message. - Replay/details navigation. - Post-event
state.

Exit criteria: - Countdown is correct for configured
date/time/timezone. - Post-event state works. - Final scene is
responsive.

## Phase 8 --- Audio, optimisation and release

Deliver: - Audio controls and approved music. - Optional sound
effects. - Lazy loading and asset compression. - Reduced-motion
experience. - WebGL fallback. - Cross-device testing. - Social preview
validation. - Production deployment.

Exit criteria: - No critical errors on target browsers. - No essential
information is inaccessible. - Performance is measured and acceptable. -
Client has approved the final content and visuals.

---

# 13. Testing plan

## Functional tests

- Opening the envelope.
- Skipping scenes.
- Moving between scenes.
- Replay.
- Audio opt-in, mute and pause.
- Wedding details.
- Maps link.
- Add to Calendar: `.ics` opens in Android Chrome, iOS Safari and
  desktop; Google Calendar fallback works; event title, time (with
  timezone), location and reminder are correct; action hidden when the
  date is invalid; behaviour inside the WhatsApp in-app browser.
- Countdown before, during and after the configured event.
- Missing optional content.
- Invalid configuration handling.

## Device/browser tests

- Android Chrome.
- iOS Safari.
- Desktop Chrome.
- Desktop Safari or Firefox where practical.
- WhatsApp in-app browser where practical.

## Visual tests

- Text cropping.
- Character framing.
- Image focal points.
- Scene transitions.
- Safe areas/notches.
- Portrait and landscape handling.
- Reduced-motion rendering.

## Failure tests

- Slow network.
- Image load failure.
- 3D model load failure.
- WebGL unavailable.
- Audio unavailable.
- JavaScript error in a decorative scene.
- Visitor navigates away and returns.

The invitation must degrade gracefully. A failure in the 3D scene must
never make the wedding details inaccessible.

---

# 14. Definition of done

The first invitation is complete when:

- The five agreed scenes exist in the correct order.
- The experience has a coherent royal-fairytale visual identity.
- The envelope interaction works.
- The storybook uses approved real couple photographs.
- The 3D couple is visually consistent and performs the agreed story
  beats, or an approved pre-rendered/hybrid alternative is used.
- The garden-to-mandapam transition works.
- All wedding details are accurate and client-approved.
- The countdown uses the correct date, time and timezone.
- Audio is opt-in and controllable.
- Visitors can skip to wedding details.
- The experience works on target mobile devices.
- Reduced-motion and WebGL fallbacks exist.
- WhatsApp/social metadata is correct.
- No essential information depends on animation or sound.
- The code is structured so another wedding can be configured without
  duplicating the entire application.
- Build, lint and type checks pass.
- The client approves the final experience.

---

# 15. Decisions and open questions

These items must be confirmed before final production. Use sensible
placeholders in development; do not invent answers.

1.  Final couple names and preferred spelling.
2.  Wedding date, exact muhurtham and timezone.
3.  Venue name, address and verified Maps URL.
4.  Approved bride, groom and couple photographs.
5.  Exact visual style of the 3D characters.
6.  Bride/groom clothing and appearance references.
7.  Whether the garland-exchange action accurately reflects the couple's
    desired ceremony portrayal.
8.  Whether the character sequence should be entirely real-time 3D or
    use pre-rendered cinematic clips for selected shots.
9.  Music choice and usage rights.
10. Invitation wording and any Telugu text/translation.
11. Event end time/expected duration and whether a calendar reminder
    should be included.
12. Final brand/domain details for A Little Click of Love.

---

# 16. Instructions to the coding agent

You are implementing a premium, mobile-first, animated wedding
invitation for A Little Click of Love.

Follow these instructions:

1.  Treat this document as the product and implementation specification.
2.  First inspect the existing repository, package manager, conventions
    and installed dependencies before changing files.
3.  If no application exists, scaffold a current stable Next.js App
    Router project with TypeScript.
4.  Do not start by generating all five elaborate scenes. Build the
    application shell, wedding config model and scene controller first.
5.  Implement the scenes in the agreed order: envelope, storybook,
    couple world, mandapam, countdown.
6.  Keep wedding-specific content in configuration, not hardcoded into
    reusable components.
7.  Use GSAP for orchestrated DOM animations and transitions. Clean up
    all timelines and ScrollTriggers correctly.
8.  Use Three.js/React Three Fiber only for the 3D work that benefits
    from real-time rendering. Dynamically load it on the client.
9.  Do not create placeholder 3D characters and present them as final
    client assets. Use clearly labelled temporary assets until approved
    production models are supplied.
10. If final 3D assets are not available, implement a working scene
    shell with an explicit asset interface and fallback so development
    can continue.
11. Never invent wedding details, photographs, cultural rituals, family
    wording or music.
12. Prioritise mobile performance, accessibility, reduced-motion
    behaviour and graceful fallbacks from the beginning.
13. Build a front-end-only static site with static assets. Do not add a
    backend, API routes, database, authentication, admin dashboard, RSVP
    or unnecessary dependencies. Provide "Add to Calendar" (static
    `.ics` + Google Calendar fallback) that works on Android and iOS.
14. Keep components focused and reusable. Avoid a single giant component
    containing the entire experience.
15. Add comments only where they clarify non-obvious animation or
    lifecycle behaviour.
16. After each phase, run the available type checks, lint and build. Fix
    errors before proceeding.
17. Report completed work, files changed, assumptions, remaining asset
    requirements and test results at the end of each phase.
18. If a decision materially changes the product or requires unavailable
    client assets, stop and ask rather than silently inventing a
    solution.

## First task for the coding agent

Begin with **Phase 1 only**: - Inspect the repository. - Set up or
verify Next.js App Router + TypeScript. - Define the wedding
configuration model. - Create the dynamic wedding route. - Create the
experience shell and scene controller. - Add placeholder scene
components for the five scenes. - Add basic navigation/skip-to-details
behaviour. - Add metadata/Open Graph support using placeholder sample
content. - Ensure the project builds and is responsive.

Do not build the full 3D characters or elaborate animations in Phase 1.
The first milestone is a sound, extensible foundation.
