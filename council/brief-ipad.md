# Council brief: Gustie Safe Rides, City design, **driver on iPad**

## What changed in the product
Riders use phones. The **driver's app runs on an iPad mounted in the van**.
The City design's driver view has been optimized for that: read at arm's
length, tapped between stops, often at night. The rider view is unchanged
(it already passed this council at 8/10; see `brief.md` and `README.md`).

## What to review
The **visual design of the driver view on iPad** (landscape 1180×820 and
portrait 820×1180), plus a quick check that the phone driver view did not
regress. Score it out of 10. The bar is 8/10.

Hard constraint: **do not recommend anything that departs from the Gustavus
brand guidelines** (summarized in `brief.md`, unchanged). Out of scope:
product features, back end, rider view, the other two designs, the Android
wrapper, and map tile resolution (the free tile service only serves 1x
tiles; production will need a paid tile service).

Work **read-only**: do not edit, create or delete files, commit, or post.
You may open files, run a browser against them, and take screenshots.

## Files
Project root: the repository root
- `web/designs/city/style.css` — the iPad rules are the block headed
  "Driver on an iPad in the van" near the end of the file.
- `web/core/app.js` — `renderDriver()` builds the queue cards; it marks the
  ride in hand (`is-now`), the wait timer (`.timer`), and the van's next stop
  on the map (`is-target`); `keepAwake()` holds a screen wake lock in the
  driver view.
- `web/designs/city/index.html`, `web/designs/city/tour.js` (guided demo).
- Screenshots in `council/ipad-round-1/screens/`:
  01 landscape, ride in hand at pickup; 02 landscape, 10-minute wait over;
  03 landscape, riders in the van (next stop = drop-off); 04 landscape, empty
  queue with shift list open; 05 portrait, ride accepted plus two new;
  06 landscape, guided demo caption; 07 phone driver view (regression check).
  (Screen 04 predates one wording fix: the shift note now says "Kept only on
  this device", not "this phone".)

To view live: open `web/designs/city/index.html#driver` in a browser with
the device emulated as an iPad. `?tour` starts the guided demo.

## Design decisions to judge
- Landscape: a wide queue column (clamp 460–560px) on the left, map on the
  right. Portrait: map on top, queue in a bottom panel, two-column cards.
- The ride in hand is a gold card with a "Now" tag; its main action inverts
  to a black pill with a gold label (72px tall). Other rides keep the cream
  (new) or field (other) cards. Buttons are 60px; text links 44px.
- After the 10-minute wait, the message turns red and **No-show becomes the
  main action** (moves first, black pill); Picked up becomes outlined.
- Riders in the van: the map's target dot moves to the drop-off; the link
  reads "Show drop-off on map".
- Bigger type for arm's-length reading: route 2rem Garamond on the current
  card, 1.15rem elsewhere; meta 1rem; zoom controls 48px.
- Screen wake lock while in the driver view (no visual change).

## What to return
1. **Score: N/10** for the iPad driver design within the brand constraints.
2. Up to 8 findings, most important first: what, where (file:line or
   screenshot), why it matters for a driver in a van, and the smallest
   on-brand fix.
3. Brand guideline violations (separately).
4. What to leave alone.
Be concrete and brief; only findings that would move the score.

## iPad round 2: what changed since round 1
Round 1: Opus 7, GPT-6.2 Sol 7, Gemini 4 Neon 7. Decisions in `README.md`.
Screens now in `council/ipad-round-2/screens/` (01 at pickup, 02 wait over,
03 riders in van, 04 night/dark mode, 05 portrait after "Show on map",
06 guided demo with countdown slider, 07 phone driver).
- **Buttons never move.** At 10 minutes the order stays Picked up, No-show;
  Picked up turns outlined and No-show turns solid 1805 red (white text).
- The 10-minute message is a solid 1805 red block with white text.
- **Next-stop marker:** inverted dot (rich-black fill, thick gold ring) in
  both phases, plus a permanent label ("Pickup"/"Drop-off" in gold over the
  stop name, white on rich black). Touch screens never show hover tooltips.
- "Show on map" centres the stop in the visible map area (portrait and
  landscape); framing tolerates the floating bottom panel.
- In the van, the card's detail line is the drop-off's ("College Ave curb").
- The ride in hand always sits first; "Now" is an inline tag in the card's
  header row (no extra row); only accepted, at-pickup or in-van rides get
  it. Its status is plain text, not a pill. Its two buttons are both 72px.
  Its detail text is 7533 brown on gold.
- "Clear finished" hides when there is nothing to clear.
- Portrait: two-column cards are tighter and their buttons align at the bottom.
- **Night:** with the iPad in dark mode, the driver panel is rich black with
  white text, secondary cards are tints of black, the in-hand card stays gold,
  and the map dims (`prefers-color-scheme: dark`, driver view only).
- Kept: Garamond for the in-hand route (Gemini asked to keep it; Opus asked
  for Verdana).
- Guided demo: slower steps (at least 7s) and a gold countdown slider that
  fills left to right until the next step.
Please re-score from scratch against this brief.
