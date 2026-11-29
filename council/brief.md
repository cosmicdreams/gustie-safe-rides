# Council brief: Gustie Safe Rides, City design (Gustavus edition)

## What to review
The **visual design and appearance** of one prototype screen set: the City
design of a ride-request web app for Gustavus Adolphus College's student
Safe Rides service. Score it out of 10 for design quality. The bar is 8/10.

Hard constraint: **do not recommend anything that departs from the Gustavus
brand guidelines** (summarized below). Recommendations that would break them
are out of scope. Also out of scope: product features, back end, the other two
designs (Playground, Gustavus), and the Android wrapper. Keep findings to
appearance: typography, colour, spacing, hierarchy, components, motion, layout,
legibility, accessibility of the visual design, and brand fidelity.

Work **read-only**: do not edit, create or delete files, commit, or post
anything. You may open files, run a browser against them, and take screenshots.

## Files
Project root: the repository root
- `web/designs/city/index.html` — markup (open it directly: file:// works)
- `web/designs/city/style.css` — all styling for this design
- `web/designs/city/tour.js` — guided demo (caption card + highlight ring)
- `web/core/app.js` — shared engine; builds lists, driver cards, map markers
- `web/core/gustavus-fonts.css` — embedded EB Garamond + DejaVu Sans
- `web/assets/g-icon.png` — official Gustavus G-icon, unmodified
- Screenshots (phone 390×844 @2x, desktop 1280×860): `council/round-2/screens/`
  (round 1 images, before the fixes, are in `council/round-1/screens/`)
  01 rider request, 02 rider waiting (place in line), 03 driver queue,
  04 driver shift list, 05 off campus, 06 guided demo caption, 07 desktop.

To view live: open `web/designs/city/index.html#rider` (rider) or `#driver`.
`?tour` starts the guided demo. The location menu in the rider sheet switches
between demo locations (on campus / off campus).

## Product in one paragraph
Students on campus request an anonymous ride (no name, phone or code) from a
campus stop to another stop. They see their place in line. A driver sees a
numbered queue, accepts, arrives, waits up to 10 minutes, then drops off or
marks a no-show, and has a private list of this shift's rides. Map-first
layout: full-screen map, floating header, a bottom sheet (phone) or left panel
(desktop). Stops are fixed-size gold dots; there is no per-stop geofence.

## Gustavus brand guidelines (source: gustavus.edu/marketing/files/styleguide.pdf, Jan 2024)
- **Colour.** Primary: PMS 7406 gold #FFCF00, rich black #000005, white.
  Extended: 723 #D4891C, 7533 #4B3900, 1805 #BF311A, 7476, 7491 #788E1E,
  647 #005695, 7449 #49182D. Background/field colours: #FFECBC, #D4DB90,
  #C1D4E3, #EDE7DD. "Screens, or tints, of these colors" are permitted.
  Metallic 872 is restricted.
- **Type.** General: Trajan (headlines, titles), ITC Galliard (body), Gotham
  (sans). For **websites and web applications** the guide specifies
  **Garamond** in place of Trajan/Galliard and **Verdana** in place of Gotham.
  This build uses EB Garamond (embedded) and Verdana (system), with DejaVu Sans
  only where Verdana is missing.
- **Logo.** Use approved artwork only; never modify, stretch, rotate, crop,
  recolour or redraw; keep the G-icon's bounding box; use primary-palette
  colours only; keep a clear zone (tight applications: at least half the
  height of the "G"). The standalone Three Crowns mark is retired; the G-icon
  replaces it. Sub-identities (like "Safe Rides") should be coordinated with
  Marketing.
- **Not covered by the guide** (spacing, components, motion) follow
  gustavus.edu: pill buttons (radius 60px, bold, gold primary that inverts to
  black on hover; black secondary that turns gold), 30px rounded cards and
  fields, 30px spacing base, transitions of .3s ease-in-out.

## What to return
1. **Score: N/10** (design quality within the brand constraints).
2. Up to 8 findings, most important first. For each: what is wrong, where
   (file:line or screenshot), why it matters, and the smallest fix that stays
   on-brand.
3. Anything that currently **violates** the brand guidelines (separately).
4. What you would leave alone.
Be concrete and brief. No rewrites of the whole design.

## Round 2: what changed since round 1
Round 1 scores: Opus 7, GPT-6.2 Sol 7, Gemini 4 Neon 7. Decisions are in
`council/README.md`. Changes made:
- Logo clear zone: G-icon 36px (34px under 380px wide), bar padding 12px top
  and bottom, 18px left. Measured clearance around the G is about 20px; the
  half-G minimum is about 13.5px.
- Favicon and web manifest moved to #000005 / #FFCF00.
- Waiting screen: the sweep bar is gone; five progress segments now meet 3:1
  (to-do 40% black tint, done 7533 brown, current gold with a brown rim). No pulse.
- Driver cards: next step first and full-width-ish (gold); Decline/No-show
  beside it (outlined); "Show on map" is a quiet underlined link last; buttons
  are at least 44px tall; the queue number is a small black Verdana badge.
- "Clear finished" is an outlined pill, not solid black.
- Disabled text: `--faint` is now 62% black (about 5.4:1 on the field colour);
  the disabled request button uses the muted text colour and a hairline border;
  disabled checkboxes have a 30% black border.
- Sticky request footer is solid white with a hairline rule (no fade).
- Pickup list collapses to the chosen stop ("Choose a different stop"
  expands it), so "Where to?" shows above the fold on a 390×844 phone.
- The demo link moved from a floating pill into the rider sheet as a text
  link ("New here? Watch the demo"); the desktop panel moved up to 92px and
  gets 30px padding.
- Phone sheet: no grab handle (it isn't draggable); tighter gaps.
- Meta and fine text are at least .85rem / .8rem.
- Map: the chosen pickup is larger with a heavier rich-black rim; all stops
  have a rich-black rim; busy stops (driver) are red with a black rim; the
  campus outline is 7533 brown; the map frames below the floating header.
  The warm map tint is kept (Gemini asked to keep it; Opus asked for grey).
- Demo: caption is tighter on phones; the highlight ring is clamped to the
  visible sheet and screen; "Exit demo" and "Choose a different stop" have
  larger tap targets.
- Location menu (prototype chrome) is quieter: field colour, hairline border.

Lighthouse: Accessibility 100, Best Practices 100 (desktop snapshot).
Please re-score from scratch against the same brief.
