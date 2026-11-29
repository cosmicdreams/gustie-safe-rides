# Council: City design appearance

Target: every member scores at least **8/10**, without departing from the
Gustavus brand guidelines. Scope: appearance of `web/designs/city` only.
Brief: `brief.md`.

Members: Claude Opus 5.5 (high), Codex GPT-6.2 Sol (high), Gemini 4 Neon (high).

## Round 1 (started 2026-11-25)
Changes before the round: stop circles replaced with fixed-size dots (no
per-stop geofence; riders request from anywhere on campus).

| Member | Score | Status |
|---|---|---|
| Opus 5.5 | 7/10 | done. Top issues: sepia map washes out gold; driver actions cramped/wrap; duplicate progress (sweep bar + pulsing step); "Clear finished" too heavy; meta text .78rem; "#1 1 rider" numerals run together; desktop demo pill floats; sticky gradient cuts text. No brand violations; watch icon clear zone (bar padding). |
| GPT-6.2 Sol | 7/10 | done. Top issues: sticky request button hides "Where to?" / cuts a row; selected pickup not distinct on map; driver utility actions too heavy (Show on map, Clear finished); duplicate progress; disabled label contrast ~2.7:1; demo ring runs off screen on queue. Brand: icon clear zone ~14px vs ~16px; favicon off-palette (#F3B61F/#111). |
| Gemini 4 Neon | 7/10 | done. Top issues: disabled text 2.7:1; sticky CTA gradient slices rows, "Where to?" below fold, grab handle is a false affordance; demo caption too tall, ring overflows; driver card hierarchy + "#1 1 rider"; floating demo pill; progress dashes fail 3:1 + duplicate sweep; map framing ignores header, busy stops lack rim, harsh geofence line; location select too heavy, choice bleed, small tap targets. Brand: icon clear zone (~13.5px vs 16.3px), favicon off-palette. Keep the warm map. |

### Round 1 consensus and decisions
Agreed by 2–3 members (fixing): logo clear zone; favicon colours; remove the
duplicate sweep bar and give progress segments 3:1 contrast; driver card
hierarchy (primary action first, map as a quiet link, 44px targets, separate
the order number); "Clear finished" lighter; disabled-text contrast; sticky
footer solid with a rule; floating demo pill; demo ring clamped to the screen.

Single-member points taken because they are small and on-brand: selected
pickup marked on the map (Sol); meta text sizes (Opus); map framing below the
header, busy-stop rim, softer campus line, quieter location select, smaller
choice bleed, bigger text-link tap targets, tighter demo caption, no grab
handle (Gemini); "Where to?" visible sooner by collapsing pickups to the
chosen stop (Sol, Gemini).

Disagreement: Opus wants a grey map so gold pops; Gemini says keep the warm
map. Decision: keep the warm map and give stops a rich-black rim instead.

## Round 2
Fixes from round 1 applied (list in `brief.md`, "Round 2"). Screens in
`round-2/screens/`.

| Member | Score | Status |
|---|---|---|
| Opus 5.5 | 8/10 | done. Polish: waiting beacon greys the black rim (drop it; static rim suffices); progress segments unlabeled; active driver cards greige (reads disabled) while new ones are cream; first "Where to?" row is the disabled pickup (hide it); too many bold underlined links (use 400 weight); demo caption flush under header; orphan word in .age. No brand violations. |
| GPT-6.2 Sol | 8/10 | done. Remaining: first selectable drop-off still under the sticky button on phone (move demo location menu below); waiting beacon fades the black rim (pulse a separate halo); finished driver cards at 60% opacity drop meta to ~2.8:1; demo ring crosses a cut-off third card (highlight first card). No brand violations. |
| Gemini 4 Neon | 8/10 | done. Polish: demo caption fused to header, zoom control crowded; waiting beacon greys the rim; disabled-row text hierarchy inverted; first drop-off is the disabled pickup; demo ring crosses a cut-off card, faint progress ticks; to-do segments 2.84:1, End shift too heavy, small targets, badge size. No brand violations. |

**Result: target met.** All three members scored 8/10 in round 2.

### After round 2 (no further round)
Applied only the points two or three members shared, plus trivial
consistency fixes; no new scope:
- No waiting pulse on the map; the chosen stop keeps its static heavy rim (all three).
- The rider's pickup is no longer listed under "Where to?" (all three).
- Demo caption and zoom control sit clear of the header (Opus, Gemini).
- Demo ring frames a single complete driver card, not the whole list (Sol, Gemini).
- To-do progress segments 46% black (3:1); disabled-row detail text follows the
  row colour; finished driver cards are white with a hairline instead of 60%
  opacity; "End shift" is outlined like the other quiet actions; no orphan words.
Not taken (taste, single member): progress-step label, swapping driver card
colours, lighter link weight.


# Council: driver view on iPad (target 8/10)
The driver's app runs on an iPad in the van. Brief: `brief-ipad.md`.
Before this round: fixed a stray `}` in `style.css` (left by the rider-round
polish) that had silently dropped the header's styles; the previous demo
video was affected and will be re-recorded.

## iPad round 1
| Member | Score | Status |
|---|---|---|
| Opus 5.5 | 7/10 | done. Button swap at 10 min = costliest mis-tap (keep order, change emphasis); target stop needs a fixed distinct marker (black fill, gold ring); next ride's Accept below the fold (move "Now" into header row, tighten link row); status chip looks like a button (unboxed text); 10-min message too soft (solid 1805 red, white text); night glare from white panel (rich-black panel in driver view); current-card route Verdana not Garamond. No brand violations. |
| GPT-6.2 Sol | 7/10 | done. "Show on map" centres behind the portrait panel; Picked up/No-show swap places at 10 min (mis-tap risk: keep positions); Now card can sit below older requests (put it first); in-van card still shows pickup detail; target stop needs a label. No brand violations. |
| Gemini 4 Neon | 7/10 | done. Wait-over alert too soft and No-show mimics Picked up (use 1805 red); no night mode; "Show on map" behind portrait panel; target marker/label; in-van detail; "Now" row wastes space, portrait cramped; button heights, brown meta on gold, hide empty Clear finished. Keep Garamond route. No brand violations. |

### iPad round 1 decisions
Fixed (2–3 members): buttons keep their places at 10 min, emphasis changes
(No-show red); distinct next-stop marker plus permanent label; "Show on map"
centres in the visible map; in-van detail line shows the drop-off; "Now"
inline, in-hand card first; solid red wait-over message; night mode for the
driver view. Small single-member fixes taken: status as plain text, hide empty
"Clear finished", equal button heights, brown meta on gold, tighter portrait
cards. Not taken: Verdana for the in-hand route (Opus) — Gemini asked to keep
Garamond. Also done at the user's request: slower demo with a countdown slider.

## iPad round 2
| Member | Score | Status |
|---|---|---|
| Opus 5.5 | 8/10 | done. Buttons still shift at 10 min (equal widths, one-height timer, one-line message); target label 0.9 opacity and covers nearby stops (opacity 1, one line); hide queue number on the Now card; wait-over state pushes next Accept off screen (shorter meta, less padding); night: white No-show and zoom control glare; portrait clips the last button row; demo slider competes with step dashes. No brand violations. |
| GPT-6.2 Sol | 8/10 | done. Buttons still shift at 10 min (No-show ~83px left, ~60px down; fix with fixed columns and equal timer height); portrait clips the next cards' buttons (recover ~20px at the heading); night mode gold card and white controls too bright. No brand violations. |
| Gemini 4 Neon | 8/10 | done. Buttons still shift horizontally at 10 min (anchor widths); target label 0.9 opacity, wide banner; night chrome (zoom, attribution, scrollbars, Done badge) still white; portrait clips next buttons; demo slider duplicates gold step bar. No brand violations. |

**Result: target met.** All three members scored 8/10 in iPad round 2.

### After iPad round 2 (no further round)
All three flagged the same safety bug, so it was fixed regardless of the
scores, along with the other points two or three members shared:
- Buttons on the ride in hand split the row evenly in every state; the timer
  line is one height (52px) in both states; the wait-over message fits one
  line ("10 min up. OK to mark no-show."). Measured: Picked up and No-show
  have identical position and size before and after the 10-minute mark.
- Next-stop label: fully opaque, wraps at 220px, slightly smaller on iPad.
- Night: dark zoom control, dimmed map credits, dark scrollbars, dark
  finished-card badges, transparent outlined button on the gold card.
- Portrait: panel 60dvh with tighter heading spacing; next cards' buttons
  show in full.
- Demo countdown: a thin white line under the buttons, so gold stays for
  overall step progress.
Not taken (single member): hide the queue number on the Now card, shorter
meta on the Now card, one-line map label.

_Screenshots from round 1 and iPad round 1 were deleted during cleanup; only the latest round of each council keeps its screens._

# Council: final review, two apps (target 9/10)
Accessibility, usability (rider phone, driver iPad), look and feel, microcopy,
demo page. Brief: `brief-final.md`. Screens: `final-round-1/screens/`.
Before the round: driver cards now numbered in the order served.

## Final round 1
| Member | Score | Status |
|---|---|---|
| Opus 5.5 | 8/10 (a11y 7, rider 8, driver 7, look 8, copy 9, demo 8) | done (code + screenshots; browser was locked). Live regions re-announce every 15s and focus lost on re-render; one-tap Decline/early No-show; map does not re-centre on new target; gold cards glare at night, over-3 same as full in dark; grouped cards push 2nd rider below fold; ride headline is CSS text, focus dropped on submit, no aria-current; target label wraps per word; off campus shows dead drop-off list; drop-off squares read as checkboxes; no "what to look for" cue. No brand violations. |
| GPT-6.2 Sol | 6/10 (a11y 5, rider 7, driver 6, look 8, copy 8, demo 5) | done. Demo overwrites the shared queue (needs its own storage); early No-show one tap (disable until 5 min); queue focus lost on refresh + whole queue live; place in line vs service order can disagree (oldest-first Accept); portrait target hidden under panel; rider count below the fold of sticky button; ride state not a real heading/focus/aria-current; dark focus ring 2.76:1, gold-on-gold link hover; demo unusable at phone width; location-denied copy wrong. Brand: Leaflet attribution link #0078A8. |
| Gemini 4 Neon | 7/10 (a11y 6, rider 8, driver 7, look 8, copy 8, demo 6) | done. 15s refresh drops focus/floods SR; ride status not a heading, no aria-current, no main landmark; one-tap Decline/No-show; dark focus ring <3:1; portrait target hidden + queue-note half width; demo broken on phones, no reduced-motion; pickup toggle checkbox hack, order, sub-44px targets; dark over-seats = full; copy (location denied, "above", Show all (0)). No brand violations. |

### Final round 1 decisions (all applied)
Shared by 2-3 members:
- Driver list is no longer a live region; a hidden status line announces only
  new requests and the end of a wait. Focus is restored to the same control
  after every refresh. Rider status rewrites only when its text changes.
- Rider ride status is a real heading (`#ride-status`), focused on submit and
  on each change; the current step has `aria-current="step"`; `main` landmarks.
- Decline, and No-show before the wait is over, take two taps (same pattern as
  End shift); after 5 minutes No-show stays one tap. Buttons never move.
- The map re-centres the next stop in the visible area when it changes and
  when the iPad rotates.
- Dark mode: gold focus ring; "over 3" seats is a black pill with a gold ring,
  distinct from "full"; no gold-on-gold link hover.
- Demo page works on phones (caption stacks, controls wrap) and starts paused
  under reduced motion.
- Copy: location-denied message says "on campus"; "below" not "above";
  "Show finished rides (n)" instead of "Show all requests (0)".
Single member, small and clearly right:
- Demo uses its own storage (`gsr-demo-*`): it never touches real rides or
  shifts (Sol; verified).
- Place in line counts rides in hand plus earlier waiting requests, matching
  service order (Sol).
- Rider count is a compact "2 riders" pill beside the request button (Sol).
- Pickup "Choose a different stop" is a real disclosure button after the list,
  closes after choosing; 44px targets for text links and zoom (Gemini).
- Off campus hides the drop-off list (Opus). Map label no longer wraps per
  word (Opus). Queue headings span both columns in portrait (Gemini).
- Leaflet attribution link uses Gustavus blue #005695 (Sol, brand).
Not taken: black "now" cards at night (Opus; gold card was a prior council
decision); round drop-off markers (Opus); "look for the Safe Ride sign" copy
(needs confirmation from Safe Rides); disabling No-show until 5 min (Sol;
two-tap chosen instead so drivers can still act early).

## Final round 2
| Member | Score | Status |
|---|---|---|
| Opus 5.5 | 8/10 (a11y 7, rider 8, driver 8, look 9, copy 9, demo 8) | done (own headless Chrome). Submit focus only works with reduced motion; grouped 2nd card below fold; focus lost after card actions; 17 tab stops before form (map, dots); shared service-order function for #n and place in line; armed button grows 4px; first drop-off under sticky footer, sort A-Z, move demo location select; reflow at 320px/200%, body px not rem. No brand violations. |
| GPT-6.2 Sol | 7/10 (a11y 6, rider 7, driver 6, look 8, copy 8, demo 6) | done. Bugs: rider can cancel after boarding (dialog not re-checked); accepting a same-stop request after arrival needs a second At pickup with its own clock; demo replay can no-show the wrong ride. Also: map markers in tab order before the form; queue order bypassable / place in line should read as estimate; next action below the fold; focus lost after Accept, first announcement blank; arrow keys collapse pickup list, keyboard submit focus; dark hover 1.88:1 and armed style lost; iPad scenes tiny in phone demo. No brand violations. |
| Gemini 4 Neon | 8/10 (a11y 7, rider 8, driver 7, look 9, copy 9, demo 8) | done. Arming Decline resized buttons and put Accept under the finger in portrait; dark-mode armed style and link hover lost to specificity. No brand violations. |

### Final round 2 decisions (all applied)
Shared by 2-3 members:
- Armed two-tap buttons keep their size and place: equal columns on every card,
  short label "Tap again" (full phrase in `aria-label` and the announcement).
  Armed style wins in dark mode too (white, red text and border).
- Focus is never lost after a card action: same button, else the same ride's
  first button, else the Requests heading. Focus moves to "At pickup" after Accept.
- The map is out of the tab order (keyboard off, markers not interactive), and
  the map follows the panel in the DOM, so the form comes first.
- One shared service order numbers driver cards and computes place in line.
Single member, clearly right:
- Cancel dialog re-checks the ride on close and closes itself if the rider is
  picked up or the ride ends (Sol).
- Accepting a same-stop request after arrival joins that pickup with the same
  clock; later cards in a group are compact (Sol, Opus).
- Demo replays wait for each ride to change before the next tap (Sol).
- Ride status heading is focused once when the ride appears, then announced
  politely (Opus). Drop-off list A-Z, first choice fully visible; prototype
  location menu moved below the form; body text in rem (Opus).
- Arrow keys browse pickups without closing the list (Sol).
Not taken: "estimate" label on place in line (Sol); shrinking iPad scenes in the
phone demo (Sol; they scale to fit, captions carry the story).

## Final round 3
| Member | Score | Status |
|---|---|---|
| Opus 5.5 | 8/10 (a11y 7, rider 8, driver 9, look 9, copy 9, demo 8) | done. Focus lost after grouped accept; 12 unnamed map-stop tab stops; 200% text overflow; rider not told where to wait; 15 s rebuild resets screen reader; dark 2px shift at 5 min; "requested" on riding cards; demo opens on failure. No brand violations. |
| GPT-6.2 Sol | 8/10 (a11y 7, rider 8, driver 7, look 9, copy 8, demo 8) | done. Clear finished erased rider outcome; queue order skippable; active pickup lost after preview; disclosure focus; 200% text; late joiner inherits expired clock; grouped-accept focus; filter toggle out of reach; location-denied copy; demo frames in tab order. Brand: demo ring .45/.55 s. |
| Gemini 4 Neon | 8/10 (a11y 8, rider 9, driver 8, look 9, copy 9, demo 8) | done. Grouped-accept and Clear finished focus; late joiner clock; 200% text; demo frames before controls, body px; landscape second card clipped; duplicate wait-over announcement; disabled count select looks live; Play on last step, End shift armed cue. No brand violations. |

### Final round 3 decisions (all applied)
Shared by 2-3 members:
- Focus after any card action goes to a visible control: the same button, the
  ride's next step, the stop's next step (grouped cards have none), else the
  Requests heading. Clear finished moves focus to the heading.
- 200% text: the action row wraps (count above the button), stop distance goes
  under the name, the sheet may use 85% of the screen.
- A request made after the car arrived gets its own full 5 minutes (clock
  starts at the later of arrival and request); its card shows its own timer
  and No-show keeps two taps.
- Wait-over announced once per stop.
- Demo frames are inert: Tab goes straight to Back / Play / Next; body text in
  rem; Play hidden on the last step.
- The same-stop filter's way out ("All requests (n)") sits on the "Also
  waiting at …" line; landscape cards a little tighter so the next card's
  buttons are fully visible.
Single member, clearly right:
- Map stops are not focusable (Opus). Leaflet credit without the flag icon.
- Clear finished hides rides on the iPad only; the rider keeps their outcome
  until finished rides are forgotten (Sol).
- Rides are served in order: outside a pickup, only the first request in line
  can be accepted; others say "Next in line: #1 at …" (Sol).
- At pickup and a joining accept re-centre the map on the pickup (Sol).
- Keyboard "Choose a different stop" moves focus to the chosen stop (Sol).
- Location denied: button says "Location needed", pickup note matches (Sol).
- Rider waiting/accepted: "Wait at Chapel Circle: Nobel Drive loop by Christ
  Chapel. Going to …" (Opus).
- Riding cards show only drop-off directions; ages read "9 min ago" (Opus).
- Driver list is not rebuilt when nothing changed (Opus).
- Dark mode: outlined buttons on the gold card use 1px border + inset ring, so
  nothing shifts at 5 minutes (Opus; measured 0px).
- Disabled rider-count menu looks disabled; End shift's armed state is red
  and announced (Gemini).
- Brand motion: demo ring and tap pulse at .3 s ease-in-out (Sol).
Not taken: demo reordering to start on campus (Opus; the script was approved by
Safe Rides); cropping iPad scenes in the phone demo (Sol; captions carry it).

## Final round 4
| Member | Score | Status |
|---|---|---|
| Opus 5.5 | 9/10 (a11y 8, rider 9, driver 9, look 9, copy 9, demo 8) | done. Focus to off-screen finished card; 200% heading scrolled away; sticky bar 39% at 320px; rider map not on pickup; seats scroll away; finished cards repeat details; meta right-aligned on phones; route not a heading. No brand violations. |
| GPT-6.2 Sol | 8/10 (a11y 7, rider 8, driver 8, look 9, copy 8, demo 8) | done. 200% heading scrolled away; late request still one-tap no-show; demo focus into preview; zoom and credit tabbable under sheet; arrival not announced with stop; cancel and End shift drop focus; "All requests (n)" count. Brand: sheet fade .2 s. |
| Gemini 4 Neon | 9/10 (a11y 8, rider 9, driver 9, look 9, copy 9, demo 8) | done. Cancel, End shift and demo step-boundary focus; demo live region wraps controls; progress bar on cancelled ride; dark armed black inner ring; dialog buttons at 200%. No brand violations. |

### Final round 4 decisions (all applied)
Shared by 2-3 members:
- Focus never drops: Cancel ride goes to "Ride ended", End shift to "This
  shift", Back disabled hands focus to Next, Next hidden hands it to "Try the
  rider app". Apps never move focus inside the demo; the demo selects stops
  without focusing them.
- When the ride first shows, the sheet scrolls to the top before the heading
  takes focus (200% text).
Single member, clearly right:
- After Dropped off or Decline, focus goes to the next ride in hand, not a
  finished card. Finished cards show only route and badge (Opus).
- A request made after the car arrived starts its 5 minutes when accepted (Sol).
- Rider: zoom buttons out of the tab order and map credit inert (the sheet can
  cover them); summary is a polite live region; arrival keeps the stop detail
  (Sol). Map centres the pickup when the ride starts (Opus).
- "All requests (n)" counts every waiting request (Sol).
- Requests heading and seats stay in view while the list scrolls (Opus).
- Driver card routes are h2 headings (Opus). Pickup distance left-aligned on
  phones; request bar not sticky on short screens with large text (Opus).
- Cancelled rides hide the progress bar; demo live region is the caption text
  only; dark armed button has a red inner ring; cancel dialog buttons stack at
  large text (Gemini).
- Brand motion: sheet fade at .3 s (Sol).

## Final round 5
| Member | Score | Status |
|---|---|---|
| Opus 5.5 | 9/10 (a11y 9, rider 8, driver 9, look 9, copy 9, demo 8) | done. Rider can't tell which car; 5-min copy drops the stop; no undo on one-tap actions; demo Next mid-step shows wrong device; no rider dark mode; stale hidden status text. No brand violations. |
| GPT-6.2 Sol | 8/10 (a11y 7, rider 9, driver 8, look 9, copy 8, demo 8) | done. Sticky header hides restored focus; grouped card lacks its own wait-over warning; auto-closed dialog drops focus; rider zoom unreachable by keyboard; 5-min copy drops the stop; demo caption too tall at 200% on small phones. No brand violations. |
| Gemini 4 Neon | 8/10 (a11y 8, rider 8, driver 8, look 9, copy 9, demo 9) | done. 85dvh sheet on every phone buries zoom; joined request inherits an expired clock; sticky header obscures focus; dialog stacking rule lost to cascade; disabled Accept washed out. No brand violations. |

### Final round 5 decisions (all applied)
Shared by 2 members:
- Driver panel has top scroll padding for the sticky header, and restored focus
  scrolls into view below it (Sol, Gemini).
- Rider at 5 minutes keeps the stop and landmark: "Your Safe Ride is still at
  Chapel Circle (…) but may leave any moment. Walk out now…" (Sol, Opus).
Single member, clearly right:
- A request accepted at a stop the car is already at starts its own 5 minutes
  on acceptance (Gemini; Sol in round 4).
- Grouped cards show the red wait-over line too (Sol).
- Auto-closed cancel dialog returns focus to the ride heading (Sol).
- Rider sheet is 85% tall only at large text (24em), so the map and zoom stay
  clear; zoom buttons are back in the tab order (Gemini, Sol).
- Arrival copy adds "Tell the driver where you're going", which matches the
  driver's card; demo caption no longer claims the car is easy to spot (Opus).
- Demo hides both devices while it rebuilds after Back/Next (Opus); caption
  scrolls on short phones at large text (Sol).
- Hidden driver status clears 5 s after each announcement (Opus).
- Cancel dialog buttons stack at large text (rule now wins the cascade) and
  disabled Accept uses the rider app's disabled style (Gemini).
Not taken: Undo for one-tap driver actions and a rider night mode (Opus; new
features, out of scope for this pass, listed as follow-ups).

## Final round 6
| Member | Score | Status |
|---|---|---|
| Opus 5.5 | 9/10 (a11y 9, rider 9, driver 8, look 9, copy 9, demo 8) | done. No waiting count once cards fill the panel; place in line can rise; no "keep this page open"; gold cards bright at night; Clear finished reflows the heading row; demo stage blank during rebuild. No brand violations. |
| GPT-6.2 Sol | 8/10 (a11y 7, rider 8, driver 8, look 9, copy 9, demo 8) | done. Grouped card buttons move at 5 min (regression from round 5); collapsing pickups leaves focus off screen; drop-off preview unlabeled; zoom under sheet at 320x640; only one drop-off visible at start; phone demo too small. No brand violations. |
| Gemini 4 Neon | 8/10 (a11y 8, rider 8, driver 8, look 9, copy 9, demo 9) | done. Grouped card jumps 57 px at 5 min; 24em sheet rule fires on 360/375 phones and covers zoom; sticky bar on 320x568; demo frames still in the accessibility tree. No brand violations. |

### Final round 6 decisions (all applied)
Shared by 2 members:
- A shared-clock grouped card shows "5 min up" as a red badge in its header,
  not a new line: buttons measured 0 px movement at 5 minutes (Sol, Gemini).
- Rider sheet only grows past 62% at 19em (large text), and never over the zoom
  buttons (Sol, Gemini). Request bar scrolls with the form below 38em tall.
- Heading row is fixed: "Clear finished" moved under the list (Opus), and a
  one-line "n waiting for a ride" count always sits under Requests (Opus).
Single member, clearly right:
- Demo: "Setting up this step…" while it rebuilds (Opus); device frames
  aria-hidden as well as inert (Gemini).
- Rider: "Keep this page open; it updates on its own." while waiting (Opus);
  shorter location notice so more drop-offs show (Sol).
- "Show on map" labels the previewed stop (Sol); collapsing the pickup list
  keeps its button in view (Sol).
Not taken: dark "Now" cards at night (Opus; the gold card was a prior council
decision); counting stops instead of rides in place in line (Opus; edge case,
noted); a close-up of driver cards in the phone demo (Sol; the video is the
main demo); Undo and rider night mode (round 5 follow-ups).

## Final round 7
| Member | Score | Status |
|---|---|---|
| Opus 5.5 | 9/10 once the night badge is fixed (a11y 9, rider 9, driver 8→9, look 9, copy 9, demo 8) | done. Night "5 min up" badge lost its red (round 6 regression); waiting count says people but counts requests; "drop-/off" hyphen break. No brand violations. |
| GPT-6.2 Sol | 8/10 (a11y 8, rider 8, driver 8, look 9, copy 9, demo 9) | done. Preview can push the next stop off the map; "Where to?" hidden at 375x667; focus drops when Cancel ride hides; false empty state (round 6 regression); zoom focus ring clipped; demo retention copy. No brand violations. |
| Gemini 4 Neon | 8/10 (a11y 8, rider 9, driver 8, look 9, copy 9, demo 9) | done. Night badge (same as Opus); sticky header vs 200% text; 375x667 fold and hyphen; "Nobody else waiting" when idle; disabled Accept at night. No brand violations. |

### Final round 7 decisions (all applied)
- Night "5 min up" badge is red with white text again (Opus, Gemini; verified).
- "n request(s) waiting"; blank when nothing is in hand or waiting (Opus, Gemini).
- "Choose a drop‑off" uses a non-breaking hyphen and tighter padding, one line
  at 375 px; short phones get a slightly taller sheet with tighter gaps, so
  "Where to?" shows above the request bar, still clear of zoom (all three).
- Empty-state selector fixed (Sol). Focus moves to the ride heading when Cancel
  ride is about to hide (Sol). Zoom focus ring drawn inside the pill (Sol).
- "Show on map" for another stop fits it and the next stop together, the
  preview labelled "Preview" (Sol).
- Demo: finished requests leave the queue after 10 minutes; the shift list
  keeps only stops and rider counts until the shift ends (Sol).
- Sticky-header scroll padding in rem, so it scales with text (Gemini).
  Disabled Accept recessed at night (Gemini).

## Final round 8 (last round, Chris's call: record the video after it either way)
| Member | Score | Status |
|---|---|---|
| Opus 5.5 | 9/10 (all dimensions 9) | done. No regressions. Same-stop Accept below the fold; next stop unmarked when idle; "here" state under-emphasised; only first drop-off marked; "Finding your Safe Ride" vs "You're next". Brand nit: night waiting card shade. |
| GPT-6.2 Sol | 8/10 (a11y 8, rider 8, driver 8, look 9, copy 9, demo 9) | done. Warning wraps at 1024 px; drop-off card jumps ahead of an unfinished pickup; first drop-off under the bar at 375x667; ambiguous button names; pickup change can leave the stop off map; stale preview; shift wording. No brand violations. |
| Gemini 4 Neon | 9/10 (a11y 8, rider 9, driver 8, look 9, copy 9, demo 9) | done. Cancel focus guard ran after hiding; 1024 px warning wrap; idle preview unlabelled; demo reduced motion and ArrowLeft. No brand violations. |

### Final round 8 decisions (applied; then the video was recorded)
- Wait-over line keeps the timer's box, so it never rewraps (Sol, Gemini; 0 px at 1024x768 dark).
- Pickups under way list before riders on board; numbering matches (Sol).
- Driver buttons have full accessible names, e.g. "Picked up, #1 Chapel Circle to College View" (Sol).
- Cancel-button focus captured before hiding (Gemini). Preview label shows whenever the preview isn't the next stop, and clears on any action (Gemini, Sol).
- First same-stop Accept scrolls into view when the filter opens (Opus).
- "You're in line" replaces "Finding your Safe Ride" (Opus). Night waiting cards use PMS 7533 brown (Opus).
- Demo: full reduced-motion rule; ArrowLeft does nothing on step 1; shift copy says the list stays on the iPad until the shift ends (Gemini, Sol).

### Result
Final: Opus 9, Gemini 9, GPT-6.2 Sol 8 (Chris chose to record after round 8).
Follow-ups not taken: Undo for one-tap driver actions; rider night mode;
vehicle sign (waiting on Safe Rides); first drop-off fully visible at 375x667;
fit rider and stop when the pickup changes; next-stop marker when idle; gold
"Walk out now" card on arrival; mark every drop-off on board; count stops in
place in line; driver close-ups in the phone demo; dark "Now" cards at night.
