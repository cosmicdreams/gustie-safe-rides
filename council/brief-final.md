# Council brief: Gustie Safe Rides, final review (target 9/10)

## What this is
A prototype for Gustavus Adolphus College's student **Safe Rides** service,
built as **two separate apps** on one shared engine and one ride queue:

- **Rider app** (`web/designs/city/rider.html`), for **phones**. A student on
  campus picks a pickup stop (closest is preselected) and a drop-off, sets how
  many riders, and requests. Anonymous: no name, phone, account or code. They
  see their place in line, then the ride's progress. Off campus, requests are off.
- **Driver app** (`web/designs/city/driver.html`), for a **modern iPad mounted in
  a sedan** (not a van). Read at arm's length, tapped between stops, often at
  night. Landscape: queue column beside a map. Portrait: map above, two-column
  queue. Dark panel when the iPad is in dark mode. Screen kept awake.
  - Rides are served in order. Accepting a request starts a pickup at that stop;
    the list then **narrows to other requests at the same stop** ("Also waiting
    at …", each with its normal Accept), with "All requests (n)" beside that heading to leave the
    filter. Requests at other stops can't be accepted until the pickup is done.
  - **Seats:** 3 is a *guideline* (sedan back seat), not a limit. The header
    shows "Seats: 2 of 3", gold at 3, black "5 riders, over 3" past it. A card
    warns when accepting would go over; Accept is never blocked for seats.
  - One **At pickup** covers every accepted request at the stop. Then each
    request has its own **Picked up / No-show**, later **Dropped off**, in any order.
  - The driver waits up to **5 minutes**; at 5 the card shows a solid red
    "5 min up. OK to mark no-show." and No-show turns red. Buttons never move.
  - The next stop gets an inverted map marker (black dot, gold ring) and a label.
  - A private "This shift" list on the iPad, cleared by End shift.
- **Demo** (`web/designs/city/demo.html`): both apps at real size, swapping to the
  device each step happens on, with a caption bar and a countdown slider.

Vocabulary: the service and car are called **"Safe Ride"**, never "van".

## Brand constraint (hard)
Do not recommend anything that departs from the Gustavus brand guidelines,
summarized in `council/brief.md` (colour palette and tints only; Garamond for
headlines and Verdana for text on the web; official G-icon unaltered with clear
space; gustavus.edu-style pill buttons, 30px cards, .3s ease-in-out).

## Score on these dimensions
Give an overall **Score: N/10**. The bar is **9/10**. Also give a 1–10 score for
each dimension so we can see where points are lost:

1. **Accessibility (WCAG 2.2 AA):** contrast (text 4.5:1, large text and UI
   3:1) in light and dark; target size (aim 44px; driver targets larger);
   focus visible and in a sensible order; names/roles/states for assistive tech
   (headings, live regions, buttons vs links, disabled states, dialog); not
   relying on colour alone (red alert, busy stops, seat states); reduced
   motion; text resize/reflow; language and labels.
2. **Usability, rider (phone):** can a first-time student request in seconds?
   Clarity of pickup vs drop-off, off-campus and error states, place-in-line and
   progress, cancel, what to do when the ride arrives, one-handed reach.
3. **Usability, driver (iPad in a car):** glanceability at arm's length,
   tap safety (mis-tap risk on destructive actions), grouped pickup flow and
   its filter, seat guideline, wait timer, drop-off flow, map marker, night mode,
   portrait vs landscape, empty and finished states.
4. **Look and feel:** brand fidelity, visual hierarchy, typography, spacing
   rhythm, consistency between the two apps, motion, polish, map styling.
5. **Content and microcopy:** plain, consistent, "Safe Ride" vocabulary, labels
   that match actions, status names.
6. **Demo page** (lighter weight): does it explain the service clearly?

Out of scope: back end, real GPS accuracy, map tile resolution (free tiles are
1x; production needs a paid tile service), the two older designs
(Playground, Gustavus), the Android wrapper, Marketing's sign-off on the
"Safe Rides" sub-identity (a process step, already noted).

## How to review
Work **read-only**: do not edit, create or delete files, commit, or post. You
may read files, open the pages in a browser (file:// works), emulate devices
(rider 390×844; driver 1180×820 landscape and 820×1180 portrait; dark mode),
use keyboard-only navigation and accessibility tree inspection, and take
screenshots.

Project root: the repository root
- `web/designs/city/rider.html`, `driver.html`, `demo.html`
- `web/designs/city/style.css` (both apps), `demo.css`, `demo.js`, `demo-agent.js`
- `web/core/app.js` (engine: rider form, driver queue, pickup filter, seats,
  timer, map markers), `web/core/places.js` (stops, geofence, seats: 3)
- Screens in `council/final-round-1/screens/`:
  01 rider start, 02 rider waiting (place in line), 03 rider "Your Safe Ride is
  here", 04 rider off campus, 05 driver same-stop filter (landscape),
  06 driver grouped pickup with wait over, 07 driver riders on board,
  08 driver night mode, 09 driver portrait, 10 demo stage.
  Note: screens 06–09 were taken just before a fix that numbers driver cards in
  the order served (they show #1 and #3 for a two-request group; it is now #1, #2).

To set up driver states in the browser, write rides to localStorage key
`gsr-rides-v1` (see `loadRides` in app.js) and call `window.SafeRides.render()`.
The rider app's location menu switches between on-campus and off-campus demo spots.

Lighthouse (snapshot): Accessibility 100 on both apps.

## What to return
1. **Score: N/10** overall, then one line per dimension with its score.
2. Up to 10 findings, most important first. For each: what, where (file:line
   or screen), who it affects and why, and the smallest on-brand fix.
3. Brand guideline violations (separately).
4. What to leave alone.
Only findings that would move a score; no padding.

## Round 2: what changed (round 1: Opus 8, GPT-6.2 Sol 6, Gemini 7)
All fixes are listed under "Final round 1 decisions" in `council/README.md`.
New screens in `council/final-round-2/screens/` (01 rider start with the
rider-count pill, 02 rider waiting with real heading, 04 off campus with no
drop-off list, 05 driver same-stop filter, 08 night with "over 3", 09 portrait
with an armed two-tap No-show and the target visible above the panel,
11 demo on a phone). Round 1 screens remain in `final-round-1/screens/`.
Lighthouse accessibility: 100 on both apps. Re-score from scratch.

## Round 3: what changed (round 2: Opus 8, GPT-6.2 Sol 7, Gemini 8)
All fixes are listed under "Final round 2 decisions" in `council/README.md`.
New screens in `council/final-round-3/screens/` (01 rider start, 02 rider
waiting, 04 off campus, 05 driver same-stop filter, 06 grouped pickup with an
armed "Tap again" No-show, 08 the same at night, 09 portrait, 11 demo on a
phone). The status-heading focus ring appears only for keyboard users, so the
screens show the touch view. Earlier screens remain in `final-round-1/` and
`final-round-2/`. Wait time is now 5 minutes (Safe Rides' request).
Verified: full 19-step demo runs without errors and never touches real rides;
Lighthouse accessibility 100 on both apps. Re-score from scratch.

## Round 4: what changed (round 3: Opus 8, GPT-6.2 Sol 8, Gemini 8)
All fixes are listed under "Final round 3 decisions" in `council/README.md`.
New screens in `council/final-round-4/screens/` (02 rider waiting with "Wait
at", 03 rider at 200% text, 04 off campus with disabled count, 05 same-stop
filter with its toggle on the heading line, 06 grouped pickup armed No-show,
08 night with the wait over, 09 portrait with rides served in order). Earlier
screens remain in `final-round-1/` to `final-round-3/`.
Verified: full 19-step demo runs without errors; Lighthouse accessibility 100
on both apps; no button moves at the 5-minute mark (light and dark).
Re-score from scratch.

## Round 5: what changed (round 4: Opus 9, GPT-6.2 Sol 8, Gemini 9)
All fixes are listed under "Final round 4 decisions" in `council/README.md`.
New screens in `council/final-round-5/screens/` (03 rider "Your Safe Ride is
here" with the stop detail and the map on the pickup, 07 driver list scrolled
with the Requests heading and seats still in view, 08 night with an armed
No-show). Earlier screens remain in `final-round-1/` to `final-round-4/`.
Verified: full 19-step demo runs without errors and keyboard focus stays on the
stage's controls; Lighthouse accessibility 100 on both apps. Re-score from
scratch.

## Round 6: what changed (round 5: Opus 9, GPT-6.2 Sol 8, Gemini 8)
All fixes are listed under "Final round 5 decisions" in `council/README.md`.
New screens in `council/final-round-6/screens/` (01 rider start at 390x844
with the map and zoom clear of the sheet, 06 grouped pickup with the wait over
on both cards). Earlier screens remain in `final-round-1/` to `final-round-5/`.
Known and deliberately out of scope: Undo for one-tap driver actions and a
rider night mode (new features, listed as follow-ups); a vehicle sign (waiting
on Safe Rides). Verified: full demo runs without errors with focus on the
stage controls; Lighthouse accessibility 100 on the rider app. Re-score from
scratch.

## Round 7: what changed (round 6: Opus 9, GPT-6.2 Sol 8, Gemini 8)
All fixes are listed under "Final round 6 decisions" in `council/README.md`.
New screens in `council/final-round-7/screens/` (01 rider start at 375x667
with map and zoom clear, 06 grouped pickup with "5 min up" badges and the
"1 waiting for a ride" line). Earlier screens remain in earlier folders.
Out of scope, listed as follow-ups: Undo for one-tap driver actions, rider night
mode, vehicle sign (waiting on Safe Rides), driver close-ups in the phone demo.
Verified: buttons move 0 px at the 5-minute mark on grouped cards; full demo
runs without errors with focus on the stage controls. Re-score from scratch.

## Round 8: what changed (round 7: Opus 9 once the night badge was fixed, GPT-6.2 Sol 8, Gemini 8)
All fixes are listed under "Final round 7 decisions" in `council/README.md`.
New screens in `council/final-round-8/screens/` (01 rider start at 375x667 with
"Where to?" above the request bar, 08 night grouped pickup with red "5 min up"
badges and "1 request waiting"). Earlier screens remain in earlier folders.
Out of scope, listed as follow-ups: Undo, rider night mode, vehicle sign, phone
demo close-ups, counting stops in place in line. Re-score from scratch.
