# Gustie Safe Rides — prototype

An unofficial prototype, not affiliated with or approved by Gustavus Adolphus
College. It is for showing the idea to the people who run Safe Rides.

## Try it

- **Start here:** https://cosmicdreams.github.io/gustie-safe-rides/ opens
  links to the rider app, the driver app and the guided demo.
- **Rider app** (phone): `web/designs/city/rider.html`
- **Driver app** (iPad, landscape): `web/designs/city/driver.html`. In Safari,
  Share → Add to Home Screen keeps it one tap away.
- **Demo video:** [`demo/safe-rides-demo.mp4`](demo/safe-rides-demo.mp4), a
  five-minute walk through one shift.

Rides are stored only in the browser, so the rider and driver apps see each
other only when they run in the same browser on one device (two tabs work).
Phones and iPads can't share rides until a small server is added.

`council/` holds the accessibility, usability and brand reviews: the log is
`council/README.md`. Only the final round's screenshots are kept here.

## How it works

Safe Rides runs on the Gustavus campus only. The geofence is the campus
outline: anywhere inside it, a rider can request a ride, choosing any stop as
the pickup (the closest is suggested) and any other stop as the drop-off. The
stops themselves are not geofenced. Off campus, requests are turned off.

Riders and drivers are anonymous: no name, phone number, account or pickup
code. The rider waits at the chosen stop; the driver waits 5 minutes, then the
driver can mark a no-show and move on. While waiting, the rider sees how many
rides are ahead of theirs (active rides requested earlier; the prototype
assumes one Safe Ride car serving rides in order). Finished rides are deleted from the
shared queue after 10 minutes, so there is no ride history. The one exception
is the driver's own shift list: stops, rider counts, times and outcomes for
rides this driver finished, kept only on the driver's device and cleared when
they tap End shift (or after 16 hours). A real server must keep the same rules:
no identity fields, no location sent (only the chosen stop IDs), and no
retained logs.

- `web/designs/city/` — the chosen direction, as **two apps** on one engine
  and one ride queue:
  - `rider.html` — the rider app, for phones. The Android app opens here.
  - `driver.html` — the driver app, for an iPad in the car (landscape: queue
    column beside the map; portrait: map above a two-column queue). Keeps the
    screen awake and goes dark when the iPad is in dark mode. Cars are sedans
    with about 3 rider seats (`seats` in `places.js`, a guideline the driver
    may go past; the app warns but never blocks): once the driver accepts a
    request, the list narrows to other requests at that stop so they can be
    added; one "At pickup" covers the stop, then each request is picked up,
    marked a no-show, or dropped off on its own, in the order the driver chooses. On an iPad, open
    it in Safari and use Add to Home Screen.
  - `demo.html` — the guided demo: both apps at their real sizes, swapping to
    whichever device the step happens on, with captions and a countdown bar.
    `demo-agent.js` runs each step inside its app; `demo.js` holds the script.
  - `index.html` — links to the three.
- `web/index.html` — opens three design directions side by side (City,
  Playground, Gustavus). Each one is in `web/designs/<name>/`, with its own
  markup, CSS and motion, all running the same engine in `web/core/app.js`.
  All three share one ride queue, so you can request in one and drive in another.
- `web/core/places.js` — the campus stops (used for both pickup and drop-off)
  and the campus geofence: one outline merged from OpenStreetMap's college
  grounds, the Arboretum, Chapel View and Arbor View. Coordinates need
  checking on the ground.
- `web/designs/city/index.html?tour` — guided demo of a full ride, the line
  moving up, and a no-show.
- Gustavus direction follows the College brand guide (Jan 2024) and, where the
  guide is silent, gustavus.edu itself. Colour: the guide's primary, extended
  and background palettes and tints of them. Type: the guide's web faces,
  Garamond (EB Garamond, embedded) for headings and Verdana for text (DejaVu
  Sans fills in on devices without Verdana, such as Android). Logo: the
  official G-icon (the guide retired the standalone Three Crowns), unmodified;
  see `web/assets/g-icon.SOURCE.txt`; fonts are shared in `web/core/gustavus-fonts.css`. Buttons, cards, spacing and
  motion copy gustavus.edu: pill buttons that invert on hover, 30px rounded
  cards and fields, a 30px spacing base, .3s ease-in-out fades. The guide asks
  that sub-identities like "Safe Rides" be approved by the Office of Marketing
  and Communication before real use.
- Fonts are free to embed (OFL, or the Bitstream Vera licence for DejaVu), embedded in each design's CSS (so they load from
  file:// too); no Google requests. Leaflet 1.9.4 is vendored.
- `android/` — Kotlin WebView shell that bundles `web/` (one copy of the UI).
  Build with `./gradlew assembleDebug`; the APK lands in
  `app/build/outputs/apk/debug/`. Needs Android 11+.

Not production: there is no server, no Gustavus sign-in, no enforcement of
service hours, and map tiles come from Esri's keyless endpoint.
