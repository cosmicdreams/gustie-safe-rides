// Gustie Safe Rides prototype. Plain browser JavaScript, no jQuery, no build.
// The ride queue lives in localStorage so a rider tab and a driver tab on the
// same device stay in sync through the `storage` event. A real deployment
// replaces loadRides/saveRides with a server and Gustavus sign-in.
'use strict';

(() => {
  const C = window.SAFE_RIDES_CONFIG;
  // The guided demo (?demo) keeps its own copy of everything, so watching it
  // never touches real rides, a rider's request or a driver's shift.
  const NS = new URLSearchParams(location.search).has('demo') ? 'gsr-demo-' : 'gsr-';
  const STORE_KEY = `${NS}rides-v1`;
  const MY_RIDE_KEY = `${NS}my-ride`;
  const SOURCE_KEY = `${NS}location-source`;
  const ACTIVE = ['waiting', 'accepted', 'arrived', 'riding'];
  const STEPS = ['waiting', 'accepted', 'arrived', 'riding', 'done'];
  const MAX_GPS_SLACK_M = 40;     // forgive this much GPS error at the campus edge
  const MAX_USABLE_ACCURACY_M = 150;
  const WAIT_MIN = 5;           // the driver waits this long at pickup, then moves on
  const KEEP_FINISHED_MIN = 10;     // finished rides are deleted after this; no ride history
  const SHIFT_KEY = `${NS}shift`;     // the driver's own log for this shift, on the driver's phone only
  const SHIFT_MAX_HOURS = 16;       // a shift nobody ended is dropped after this

  const $ = (sel) => document.querySelector(sel);
  // One engine, two apps: a page may hold the rider screens, the driver screens,
  // or (older single-page designs) both. Each part only sets itself up if present.
  const HAS_RIDER = Boolean($('#rider-view'));
  const HAS_DRIVER = Boolean($('#driver-view'));
  const byId = (list, id) => list.find((x) => x.id === id);

  // Tiny DOM builder: text is always set as text, never parsed as HTML.
  function h(tag, props = {}, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (typeof v === 'boolean') el[k] = v;
      else el.setAttribute(k, v);
    }
    el.append(...kids.flat().filter((k) => k != null && k !== false));
    return el;
  }

  // ---------- Geometry ----------
  function distanceM(a, b) {
    const rad = (d) => (d * Math.PI) / 180;
    const dLat = rad(b.lat - a.lat);
    const dLon = rad(b.lon - a.lon);
    const s = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
    return 2 * 6371000 * Math.asin(Math.sqrt(s));
  }

  function inPolygon(p, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [yi, xi] = poly[i];
      const [yj, xj] = poly[j];
      if ((yi > p.lat) !== (yj > p.lat) && p.lon < ((xj - xi) * (p.lat - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  function formatDistance(m) {
    const ft = m * 3.281;
    if (ft < 1000) return `${Math.max(50, Math.round(ft / 50) * 50)} ft`;
    return `${(m / 1609.34).toFixed(1)} mi`;
  }
  const walkMinutes = (m) => Math.max(1, Math.round(m / 80));

  // Metres from p to the nearest edge of an outline (flat-earth maths is fine at campus scale).
  function distanceToRingM(p, ring) {
    const kx = 111320 * Math.cos((p.lat * Math.PI) / 180);
    const ky = 110540;
    let best = Infinity;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const ax = (ring[j][1] - p.lon) * kx, ay = (ring[j][0] - p.lat) * ky;
      const dx = (ring[i][1] - ring[j][1]) * kx, dy = (ring[i][0] - ring[j][0]) * ky;
      const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1)));
      best = Math.min(best, Math.hypot(ax + t * dx, ay + t * dy));
    }
    return best;
  }

  // On campus = inside any service-area outline, or within GPS error of one.
  function onCampus(pos) {
    if (C.serviceArea.some((ring) => inPolygon(pos, ring))) return true;
    const slack = Math.min(pos.accuracy || 0, MAX_GPS_SLACK_M);
    return slack > 0 && C.serviceArea.some((ring) => distanceToRingM(pos, ring) <= slack);
  }

  // The geofence decision. Everything else in the UI follows from this.
  // Only the campus is fenced: on campus, a rider may choose any pickup stop.
  function evaluate(pos) {
    if (!pos) return { state: 'unknown' };
    if (!onCampus(pos)) return { state: 'outside' };
    if (pos.accuracy > MAX_USABLE_ACCURACY_M) return { state: 'imprecise' };
    const ranked = C.pickups
      .map((p) => ({ p, d: distanceM(pos, p) }))
      .sort((a, b) => a.d - b.d);
    return { state: 'on-campus', nearest: ranked[0], ranked };
  }

  // ---------- Ride store ----------
  // Privacy: finished rides are forgotten after a few minutes, so there is no
  // log of who went where. A real server must follow the same rule.
  function loadRides() {
    let rides;
    try { rides = JSON.parse(localStorage.getItem(STORE_KEY)) ?? []; } catch { rides = []; }
    const cutoff = Date.now() - KEEP_FINISHED_MIN * 60_000;
    return rides.filter((r) => byId(C.pickups, r.pickupId) && byId(C.dropoffs, r.dropoffId)   // drop rides for stops that no longer exist
      && (ACTIVE.includes(r.status) || r.updatedAt > cutoff));
  }
  function saveRides(rides) {
    localStorage.setItem(STORE_KEY, JSON.stringify(rides));
    transition(render);
  }
  function updateRide(id, patch) {
    saveRides(loadRides().map((r) => (r.id === id ? { ...r, ...patch, updatedAt: Date.now() } : r)));
  }
  const myRide = () => byId(loadRides(), localStorage.getItem(MY_RIDE_KEY));
  // The order the driver serves rides, shared by both apps: rides in hand, then
  // requests waiting at the stop being picked up (they join that pickup), then
  // the rest of the line by request time. The driver's #n and the rider's place
  // in line both come from this, so they always agree.
  function serviceOrder(rides) {
    const held = ['accepted', 'arrived', 'riding'];
    const byTime = (a, b) => a.createdAt - b.createdAt;
    // In hand: the pickup under way first (until everyone there is in), then riders on board.
    const inHand = rides.filter((r) => held.includes(r.status))
      .sort((a, b) => ((a.status === 'riding') - (b.status === 'riding')) || byTime(a, b));
    const stop = inHand.find((r) => r.status !== 'riding')?.pickupId;
    const waiting = rides.filter((r) => r.status === 'waiting').sort(byTime);
    return [...inHand, ...waiting.filter((r) => r.pickupId === stop), ...waiting.filter((r) => r.pickupId !== stop)];
  }
  const ridesAhead = (ride, rides = loadRides()) => Math.max(0, serviceOrder(rides).findIndex((r) => r.id === ride.id));
  const newId = () => crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;

  window.addEventListener('storage', (e) => { if ([STORE_KEY, MY_RIDE_KEY, SHIFT_KEY].includes(e.key)) transition(render); });

  // ---------- Theme ----------
  // Each design sets its map colours as CSS custom properties.
  const root = document.documentElement;
  // Focus moves for keyboard and screen-reader users. Inside the demo stage the
  // apps are inert previews, so they never take focus from the stage's controls.
  // scroll: bring it into view (the driver's list scrolls under a sticky header).
  const moveFocus = (el, scroll = false) => { if (!root.classList.contains('in-demo')) el?.focus({ preventScroll: !scroll }); };
  const token = (name, fallback) => getComputedStyle(root).getPropertyValue(name).trim() || fallback;
  const T = {
    line: token('--map-line', '#111'),
    campus: token('--map-campus', '#b07f00'),   // service-area tint
    pickup: token('--map-pickup', '#b07f00'),
    pickupFill: token('--map-pickup-fill', '#f3b61f'),
    busy: token('--map-busy', '#a8221b'),
    busyFill: token('--map-busy-fill', '#ff6b5e'),
    drop: token('--map-drop', '#111'),
    dropRing: token('--map-drop-ring', '#fff'),
    you: token('--map-you', '#1a73e8'),
  };
  const PICKUP_STYLE = { color: T.pickup, fillColor: T.pickupFill, weight: 2.5 };
  // The driver's next stop: inverted (dark fill, gold ring) so it differs from every other dot.
  const TARGET_STYLE = { color: T.dropRing, fillColor: T.drop, weight: 5 };
  const BUSY_STYLE = { color: T.busy, fillColor: T.busyFill, weight: 3 };

  // Status changes animate with the View Transitions API where supported.
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  function transition(update) {
    if (!document.startViewTransition || reduceMotion.matches) update();
    else document.startViewTransition(update).ready.catch(() => {});   // a newer update may skip this one
  }

  // ---------- Map ----------
  // The map is visual context; the stop lists are the real controls. Keep the
  // map and its dots out of the keyboard's way (the zoom buttons stay reachable).
  const map = L.map('map', { zoomControl: false, keyboard: false });
  $('#map').removeAttribute('tabindex');
  map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
  L.control.zoom({ position: 'topright' }).addTo(map);
  // Keyless Esri street tiles work from file://, a web host and the Android
  // app alike. Production needs a tile account (Esri, MapTiler, Stadia, ...).
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 19,
    attribution: 'Tiles &copy; Esri &mdash; Esri, HERE, Garmin, &copy; OpenStreetMap contributors',
  }).addTo(map);
  // On the phone the sheet covers the map credit (it stays readable on the
  // driver's iPad); Leaflet rebuilds it, so it's inert rather than tabindex -1.
  if (root.dataset.app === 'rider') map.attributionControl.getContainer().inert = true;

  // The service area is the campus: outline it, and tint it so it reads as "where Safe Rides runs".
  for (const ring of C.serviceArea) {
    L.polygon(ring, {
      color: T.line, weight: 2, dashArray: '6 6', fillColor: T.campus, fillOpacity: 0.06, interactive: false,
    }).addTo(map);
  }

  const pickupLayers = new Map(C.pickups.map((p) => [
    p.id,
    // A fixed-size dot marks each stop. It is not a zone: riders can request from anywhere on campus.
    L.circleMarker([p.lat, p.lon], { radius: 8, ...PICKUP_STYLE, fillOpacity: 1, className: 'stop', interactive: false }).addTo(map),
  ]));
  // Stops that are also pickups already have a circle; mark only drop-off-only stops.
  const pickupIds = new Set(C.pickups.map((p) => p.id));
  const dropoffLayers = new Map(C.dropoffs.filter((d) => !pickupIds.has(d.id)).map((d) => [
    d.id,
    L.circleMarker([d.lat, d.lon], { radius: 6, color: T.dropRing, weight: 2, fillColor: T.drop, fillOpacity: 1, className: 'dropoff-dot', interactive: false }).addTo(map),
  ]));

  const allSpots = [...C.pickups, ...C.dropoffs].map((s) => [s.lat, s.lon]);

  // Designs that float the panel over the map: shift the view so what we
  // centre on lands in the part of the map that's still visible.
  function frame(show) {
    show();
    const panel = document.querySelector('.sheet:not([hidden])');
    if (!panel) return;
    const m = $('#map').getBoundingClientRect();
    const p = panel.getBoundingClientRect();
    // A header floating over the map (City) hides its top strip too.
    const head = document.querySelector('.top')?.getBoundingClientRect();
    const hidden = head ? Math.max(0, Math.min(head.bottom, m.bottom) - m.top) : 0;
    const coversWidth = p.width >= m.width * 0.8;   // a bottom sheet, edge to edge or nearly
    if (coversWidth && p.top > m.top && p.bottom >= m.bottom - 40) {   // allow a floating bottom panel
      map.panBy([0, (m.bottom - p.top - hidden) / 2], { animate: false });
    } else if (p.left <= m.left + 40 && p.right < m.right && p.top < m.bottom && p.bottom > m.top && p.right > m.left) {
      map.panBy([-(p.right - m.left) / 2, -hidden / 2], { animate: false });
    }
  }
  frame(() => map.fitBounds(L.latLngBounds(allSpots), { padding: [24, 24] }));
  // Fit several stops inside the part of the map the header and panel leave visible.
  function fitVisible(points) {
    const m = $('#map').getBoundingClientRect();
    const p = document.querySelector('.sheet:not([hidden])')?.getBoundingClientRect();
    const head = document.querySelector('.top')?.getBoundingClientRect();
    const top = (head ? Math.max(0, head.bottom - m.top) : 0) + 48;
    const bottomSheet = p && p.width >= m.width * 0.8;
    map.fitBounds(L.latLngBounds(points), {
      paddingTopLeft: [p && !bottomSheet ? p.right - m.left + 48 : 48, top],
      paddingBottomRight: [48, p && bottomSheet ? m.bottom - p.top + 48 : 48],
      maxZoom: 17, animate: false,
    });
  }

  const youMarker = L.marker([0, 0], {
    icon: L.divIcon({ className: '', html: '<div class="you-dot"></div>', iconSize: [18, 18], iconAnchor: [9, 9] }),
    keyboard: false,
    interactive: false,
  });
  const accuracyCircle = L.circle([0, 0], { radius: 1, color: T.you, weight: 1, fillOpacity: 0.12, interactive: false });

  // Leaflet must re-measure when the grid layout changes size.
  new ResizeObserver(() => map.invalidateSize()).observe($('#map'));

  // ---------- Location ----------
  let position = null;   // { lat, lon, accuracy }
  let locationError = null;
  let watchId = null;
  let recenterNext = true;

  const sourceSelect = $('#loc-source');
  if (HAS_RIDER) {
    C.demoSpots.forEach((s, i) => sourceSelect.append(h('option', { value: `demo:${i}` }, `Demo: ${s.label}`)));
    sourceSelect.append(h('option', { value: 'tap' }, 'Demo: tap the map to place yourself'));
  }

  function setPosition(pos) {
    position = pos;
    locationError = null;
    if (pos) {
      youMarker.setLatLng([pos.lat, pos.lon]);
      accuracyCircle.setLatLng([pos.lat, pos.lon]).setRadius(pos.accuracy || 1);
      if (recenterNext) {
        recenterNext = false;
        if (onCampus(pos)) frame(() => map.setView([pos.lat, pos.lon], 15, { animate: false }));
        else frame(() => map.fitBounds(L.latLngBounds([...allSpots, [pos.lat, pos.lon]]), { padding: [24, 24], animate: false }));
      }
    }
    render();
  }

  function useSource(value) {
    localStorage.setItem(SOURCE_KEY, value);
    sourceSelect.value = value;
    recenterNext = true;
    if (watchId != null) { navigator.geolocation.clearWatch(watchId); watchId = null; }

    if (value === 'gps') {
      position = null;
      if (!('geolocation' in navigator)) {
        locationError = 'This browser can’t share location. Use a demo location to try the prototype.';
        render();
        return;
      }
      render();
      watchId = navigator.geolocation.watchPosition(
        (p) => setPosition({ lat: p.coords.latitude, lon: p.coords.longitude, accuracy: p.coords.accuracy }),
        (err) => {
          locationError = err.code === err.PERMISSION_DENIED
            ? 'Location permission is off. Safe Rides uses it only to confirm you’re on campus. Turn it on in Settings, then reopen this page.'
            : 'Couldn’t get a GPS fix. Step outside or wait a moment.';
          render();
        },
        { enableHighAccuracy: true, maximumAge: 10_000, timeout: 20_000 },
      );
    } else if (value.startsWith('demo:')) {
      setPosition({ ...C.demoSpots[Number(value.slice(5))] });
    } else if (value === 'tap' && !position) {
      render();
    }
  }

  sourceSelect?.addEventListener('change', () => useSource(sourceSelect.value));
  if (HAS_RIDER) map.on('click', (e) => {
    if (role() !== 'rider' || sourceSelect.value === 'gps') return;
    sourceSelect.value = 'tap';
    localStorage.setItem(SOURCE_KEY, 'tap');
    setPosition({ lat: e.latlng.lat, lon: e.latlng.lng, accuracy: 10 });
  });

  // ---------- Rider view ----------
  const form = $('#request-form');
  let pickupPicked = false;   // true once the rider chooses a pickup by hand
  if (HAS_RIDER) $('#hours-note').textContent = C.hoursNote;

  function buildChoices(container, name, spots) {
    return spots.map((spot) => {
      const input = h('input', { type: 'radio', name, value: spot.id });
      const meta = h('span', { class: 'meta' });
      const label = h('label', { class: 'choice', 'data-id': spot.id },
        input,
        h('span', { class: 'icon', 'aria-hidden': 'true' }),
        h('span', {}, h('span', { class: 'name' }, spot.name), h('span', { class: 'detail' }, spot.detail)),
        meta);
      container.append(label);
      return { spot, label, input, meta };
    });
  }
  const pickupChoices = HAS_RIDER ? buildChoices($('#pickup-list'), 'pickup', C.pickups) : [];
  // Drop-offs A–Z: easier to scan than campus order.
  const dropoffChoices = HAS_RIDER
    ? buildChoices($('#dropoff-list'), 'dropoff', [...C.dropoffs].sort((a, b) => a.name.localeCompare(b.name))) : [];

  const checked = (choices) => choices.find((c) => c.input.checked && !c.input.disabled);

  // A disabled button says what's missing instead of just going grey.
  function updateRequestButton(zone) {
    const btn = $('#request-btn');
    btn.dataset.label ??= btn.textContent;
    const ok = zone.state === 'on-campus' && !locationError;
    const pickup = checked(pickupChoices);
    const dropoff = checked(dropoffChoices);
    btn.disabled = !(ok && pickup && dropoff);
    btn.textContent = !ok ? (locationError ? 'Location needed' : zone.state === 'outside' ? 'Safe Rides is campus only' : 'Waiting for your location')
      : !pickup ? 'Choose your pickup stop'
      : !dropoff ? 'Choose a drop‑off' : btn.dataset.label;
  }

  function zoneMessage(zone) {
    if (locationError) return ['error', 'Location unavailable', `${locationError} Pick a demo location below to try the prototype.`];
    switch (zone.state) {
      case 'unknown':
        return ['unknown', sourceSelect.value === 'tap' ? 'Tap the map to place yourself' : 'Finding your location…',
          'Your location never leaves this device in the prototype.'];
      case 'outside':
        return ['outside', 'You’re off campus', 'Safe Rides only runs on the Gustavus campus. Requests are turned off here.'];
      case 'imprecise':
        return ['error', 'GPS is too fuzzy right now', `Your phone reports ±${Math.round(position.accuracy)} m. Step outside or wait for a better fix.`];
      default: {
        const { p, d } = zone.nearest;
        return ['on-campus', 'You’re on campus',
          `Closest stop: ${p.name}, about ${walkMinutes(d)} min walk. Or pick any stop.`];
      }
    }
  }

  const RIDE_HEADLINE = {
    waiting: 'You’re in line', accepted: 'Your Safe Ride is on the way', arrived: 'Your Safe Ride is here',
    riding: 'On your way', done: 'You’re there', cancelled: 'Ride ended',
  };

  function renderRider() {
    const zone = evaluate(position);
    const ride = myRide();
    const [state, title, body] = zoneMessage(zone);
    const status = $('#zone-status');
    status.dataset.state = state;
    // Rewrite only on change: it's a live region, and unchanged text shouldn't be re-announced.
    if (status.dataset.text !== title + body) {
      status.dataset.text = title + body;
      status.replaceChildren(h('strong', {}, title), h('span', {}, body));
    }

    const hasRide = Boolean(ride);
    form.hidden = hasRide;
    $('#active-ride').hidden = !hasRide;

    if (!hasRide) {
      // Update the radios in place so focus and keyboard navigation survive GPS updates.
      const ok = zone.state === 'on-campus' && !locationError;
      const rank = new Map((zone.ranked ?? []).map((r, i) => [r.p.id, i]));
      const distances = new Map((zone.ranked ?? []).map((r) => [r.p.id, r.d]));
      // Suggest the closest stop until the rider picks one themselves.
      if (ok && !pickupPicked) {
        pickupChoices.find((c) => c.spot.id === zone.nearest.p.id).input.checked = true;
      }
      for (const { spot, label, input, meta } of pickupChoices) {
        const d = distances.get(spot.id);
        input.disabled = !ok;
        label.classList.toggle('nearest', rank.get(spot.id) === 0);
        label.classList.toggle('near', rank.get(spot.id) < 3);   // designs may show only the closest few
        meta.textContent = d == null ? '' : rank.get(spot.id) === 0 ? `Closest, ${formatDistance(d)}` : formatDistance(d);
      }
      // Closest stops first. Reorder the DOM (not just the visuals) so keyboard order matches,
      // but never while the rider is using the list.
      const list = $('#pickup-list');
      if (zone.ranked && !list.contains(document.activeElement)) {
        const sorted = [...pickupChoices].sort((x, y) => rank.get(x.spot.id) - rank.get(y.spot.id));
        if (sorted.some((c, i) => list.children[i] !== c.label)) list.append(...sorted.map((c) => c.label));
      }
      const pickupId = checked(pickupChoices)?.spot.id;
      // Drop-off can be any stop except the pickup.
      for (const { spot, label, input, meta } of dropoffChoices) {
        const isPickup = spot.id === pickupId;
        input.disabled = !ok || isPickup;
        if (isPickup) input.checked = false;
        label.classList.toggle('here', isPickup);
        meta.textContent = isPickup ? 'Your pickup' : '';
      }
      $('#rider-count').disabled = !ok;
      const off = $('#pickup-off');
      if (off) {
        off.hidden = ok;
        off.textContent = locationError ? 'Pickups open once your location is on.' : 'Pickups open when you’re on campus.';
      }
      updateRequestButton(zone);
      return;
    }

    const pickup = byId(C.pickups, ride.pickupId);
    const dropoff = byId(C.dropoffs, ride.dropoffId);
    const idx = STEPS.indexOf(ride.status);
    $('#ride-steps').hidden = ride.status === 'cancelled';   // a closed ride has no progress to show
    for (const li of document.querySelectorAll('#ride-steps li')) {
      const i = STEPS.indexOf(li.dataset.step);
      const done = ride.status === 'done' || (idx >= 0 && i < idx);
      const current = ride.status !== 'done' && i === idx;
      li.classList.toggle('done', done);
      li.classList.toggle('current', current);
      if (current) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      li.dataset.state = done ? 'done' : current ? 'current' : 'todo';
    }
    // The ride's status is a real heading. When it changes, focus moves to it so
    // screen readers announce it and keyboard users land on the new state.
    const heading = $('#ride-status');
    const headline = RIDE_HEADLINE[ride.status] ?? 'Your ride';
    // Later status changes are spoken by the heading's live region; focus moves
    // only once, when the ride first appears (the form that had focus is now hidden).
    if (heading && heading.textContent !== headline) heading.textContent = headline;
    if (heading && heading.dataset.shown !== ride.id) {
      heading.dataset.shown = ride.id;
      $('#rider-view').scrollTop = 0;   // the form may have been scrolled (large text)
      frame(() => map.setView([pickup.lat, pickup.lon], 16, { animate: false }));   // show where to wait
      if (!document.activeElement || document.activeElement === document.body || form.contains(document.activeElement)) {
        requestAnimationFrame(() => moveFocus(heading));
      }
    }

    const finished = ride.status === 'done' || ride.status === 'cancelled';
    const ahead = ridesAhead(ride);
    const place = $('#queue-place');
    place.dataset.ahead = ahead;
    const placeText = ahead === 0 ? 'You’re next' : `${ahead} ride${ahead > 1 ? 's' : ''} ahead of you`;
    if (place.textContent !== placeText) place.textContent = placeText;   // live region: change only
    $('.place-card').hidden = ride.status !== 'waiting';
    let summary = `${pickup.name} → ${dropoff.name} · ${ride.count} rider${ride.count > 1 ? 's' : ''}`;
    if (ride.status === 'waiting' || ride.status === 'accepted') {
      summary = `Wait at ${pickup.name}: ${pickup.detail}. Going to ${dropoff.name}, ${ride.count} rider${ride.count > 1 ? 's' : ''}. Keep this page open; it updates on its own.`;
    }
    if (ride.status === 'arrived') {
      const left = Math.max(0, WAIT_MIN - minutesSince(ride.arrivedAt));
      summary = left > 0
        ? `Your Safe Ride is at ${pickup.name} (${pickup.detail}) now. Walk out to it — it waits about ${left} more min. Tell the driver where you’re going.`
        : `Your Safe Ride is still at ${pickup.name} (${pickup.detail}) but may leave any moment. Walk out now and tell the driver where you’re going.`;
    } else if (ride.status === 'cancelled') {
      summary = ride.by === 'driver'
        ? (ride.noShow
          ? `Your Safe Ride waited at ${pickup.name} and moved on. Request again if you still need a ride.`
          : 'Safe Rides couldn’t take this ride. Request again later.')
        : 'Ride cancelled.';
    } else if (ride.status === 'done') {
      summary = `Dropped off at ${dropoff.name}. Get home safe, Gustie.`;
    }
    if ($('#ride-summary').textContent !== summary) $('#ride-summary').textContent = summary;   // live region: change only

    const wasOnCancel = document.activeElement === $('#cancel-btn');   // hiding it would blur it first
    $('#cancel-btn').hidden = finished || ride.status === 'riding';
    // If the driver picks the rider up while the cancel dialog is open, close it.
    const dlg = $('#confirm-cancel');
    if (wasOnCancel && (finished || ride.status === 'riding')) {
      requestAnimationFrame(() => moveFocus($('#ride-status')));   // Cancel ride is about to hide
    }
    if (dlg?.open && (finished || ride.status === 'riding')) {
      dlg.close('keep');
      requestAnimationFrame(() => moveFocus($('#ride-status')));   // the dialog's focus would otherwise drop
    }
    $('#new-ride-btn').hidden = !finished;
  }

  if (HAS_RIDER) {
    form.addEventListener('change', (e) => {
      // A tap picks a stop and closes the list; arrow keys only browse, so it stays open.
      if (e.isTrusted && e.target.name === 'pickup') { pickupPicked = true; if (!arrowBrowsing) setPickupsOpen(false); }
      render();
    });
    let arrowBrowsing = false;
    $('#pickup-list').addEventListener('keydown', (e) => {
      if (e.key.startsWith('Arrow')) { arrowBrowsing = true; setTimeout(() => { arrowBrowsing = false; }, 0); }
    });
    // "Choose a different stop" opens the full pickup list; choosing one closes it.
    const pickupToggle = $('#all-pickups');
    function setPickupsOpen(open) {
      if (!pickupToggle) return;
      pickupToggle.setAttribute('aria-expanded', String(open));
      pickupToggle.textContent = open ? 'Show fewer stops' : 'Choose a different stop';
      $('#pickup-set').classList.toggle('open', open);
    }
    pickupToggle?.addEventListener('click', (e) => {
      const open = pickupToggle.getAttribute('aria-expanded') !== 'true';
      setPickupsOpen(open);
      // From the keyboard, go straight to the list that just opened (the chosen stop).
      if (open && e.detail === 0) ($('#pickup-list input:checked') ?? $('#pickup-list input:enabled'))?.focus();
      if (!open) pickupToggle.scrollIntoView({ block: 'nearest' });   // the list above it just shrank
    });
    form.addEventListener('reset', () => { pickupPicked = false; setPickupsOpen(false); setTimeout(renderRider); });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const zone = evaluate(position);
      // Re-check the geofence at submit time; the button state alone isn't trusted.
      if (zone.state !== 'on-campus' || locationError) { renderRider(); return; }
      const pickupId = form.elements.pickup.value;
      const dropoffId = form.elements.dropoff.value;
      if (!byId(C.pickups, pickupId) || !byId(C.dropoffs, dropoffId) || dropoffId === pickupId) return;

      const ride = {
        id: newId(),
        count: Number(form.elements.count.value),
        pickupId,
        dropoffId,
        status: 'waiting',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      localStorage.setItem(MY_RIDE_KEY, ride.id);
      saveRides([...loadRides(), ride]);
    });

    const cancelDialog = $('#confirm-cancel');
    $('#cancel-btn').addEventListener('click', () => {
      cancelDialog.returnValue = '';   // Escape must not reuse a previous answer
      cancelDialog.showModal();
    });
    cancelDialog.addEventListener('close', () => {
      const ride = myRide();
      // Re-check: the driver may have picked the rider up while the dialog was open.
      if (cancelDialog.returnValue === 'cancel' && ride && ['waiting', 'accepted', 'arrived'].includes(ride.status)) {
        updateRide(ride.id, { status: 'cancelled', by: 'rider' });
        requestAnimationFrame(() => moveFocus($('#ride-status')));
      }
    });
    $('#new-ride-btn').addEventListener('click', () => {
      localStorage.removeItem(MY_RIDE_KEY);
      form.reset();
      render();
      // Back to the start: focus the location notice so the next step is clear.
      requestAnimationFrame(() => moveFocus($('#zone-status')));
    });
  }

  // ---------- Driver shift log ----------
  // What this driver did this shift: stops, rider counts, times and outcome.
  // No identity, never shared, cleared when the driver ends the shift.
  function loadShift() {
    let shift;
    try { shift = JSON.parse(localStorage.getItem(SHIFT_KEY)); } catch { shift = null; }
    if (!shift || Date.now() - shift.startedAt > SHIFT_MAX_HOURS * 3_600_000) return null;
    return shift;
  }
  function logToShift(ride, outcome) {
    const shift = loadShift() ?? { startedAt: Date.now(), rides: [] };
    shift.rides.push({ pickupId: ride.pickupId, dropoffId: ride.dropoffId, count: ride.count, outcome, at: Date.now() });
    localStorage.setItem(SHIFT_KEY, JSON.stringify(shift));
  }
  const clock = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' });
  const OUTCOME = { done: 'Dropped off', 'no-show': 'No-show', declined: 'Declined' };

  function renderShift() {
    const list = $('#shift-list');
    if (!list) return;
    const shift = loadShift();
    const rides = shift?.rides ?? [];
    const done = rides.filter((r) => r.outcome === 'done');
    const riders = done.reduce((n, r) => n + r.count, 0);
    const noShows = rides.filter((r) => r.outcome === 'no-show').length;
    const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
    $('#shift-summary').textContent = shift
      ? `${plural(done.length, 'ride')}, ${plural(riders, 'rider')}${noShows ? `, ${plural(noShows, 'no-show')}` : ''}. Started ${clock.format(shift.startedAt)}.`
      : 'No rides yet.';
    list.replaceChildren(...rides.slice().reverse().map((r) => {
      const p = byId(C.pickups, r.pickupId);
      const d = byId(C.dropoffs, r.dropoffId);
      return h('li', { class: 'shift-ride', 'data-outcome': r.outcome },
        h('time', { datetime: new Date(r.at).toISOString() }, clock.format(r.at)),
        h('span', { class: 'shift-route' }, `${p?.name ?? 'Unknown stop'} → ${d?.name ?? 'Unknown stop'}`),
        h('span', { class: 'shift-meta' }, `${plural(r.count, 'rider')}, ${OUTCOME[r.outcome]}`));
    }));
    $('#end-shift-btn').hidden = !shift;
  }

  // Ending a shift takes two taps, so a stray tap can't wipe the list.
  let endArmed = null;
  $('#end-shift-btn')?.addEventListener('click', (e) => {
    const btn = e.currentTarget;
    btn.dataset.label ??= btn.textContent;
    if (!endArmed) {
      btn.textContent = 'Tap again to clear this shift';
      btn.classList.add('armed');
      announce('Tap again to clear this shift.');
      endArmed = setTimeout(() => { endArmed = null; btn.textContent = btn.dataset.label; btn.classList.remove('armed'); }, 4000);
      return;
    }
    clearTimeout(endArmed);
    endArmed = null;
    btn.textContent = btn.dataset.label;
    btn.classList.remove('armed');
    localStorage.removeItem(SHIFT_KEY);
    moveFocus($('#shift > summary'));
    transition(render);
  });

  // ---------- Driver view ----------
  const minutesSince = (t) => Math.floor((Date.now() - t) / 60000);
  const ago = (t) => {
    const min = minutesSince(t);
    return min < 1 ? 'just now' : `${min} min ago`;
  };
  const LABEL = { waiting: 'New', accepted: 'Accepted', arrived: 'At pickup', riding: 'On board', done: 'Done', cancelled: 'Cancelled' };
  const NEXT = {
    waiting: [['Accept', 'accepted', 'primary'], ['Decline', 'cancelled', 'ghost']],
    accepted: [['At pickup', 'arrived', 'primary']],
    arrived: [['Picked up', 'riding', 'primary'], ['No-show', 'cancelled', 'ghost']],
    riding: [['Dropped off', 'done', 'primary']],
  };

  const waitedOut = (r) => r.status === 'arrived' && minutesSince(r.arrivedAt) >= WAIT_MIN;

  // Rides the driver has taken on: heading to the pickup, at it, or in the car.
  const IN_HAND = ['accepted', 'arrived', 'riding'];
  const SEATS = C.seats ?? 3;     // a sedan's back seat: a guideline the driver may go past
  let showAll = false;            // the driver opened "Show all requests" during a pickup
  let filterStop = null;          // the stop that filter belongs to
  let lastTarget = null;          // re-centre the map when the next stop changes
  // Cancelling actions take two taps (like End shift): the first arms the button.
  let armed = null;               // { key, until }
  let armTimer = null;
  // Short spoken updates for screen readers, instead of re-reading the whole list.
  const seen = new Map();         // ride id -> last status announced
  let queueReady = false;
  let seenWaitOver = new Set();
  function announce(text) {
    const el = $('#driver-announce');
    if (!el || !text) return;
    el.textContent = '';
    requestAnimationFrame(() => { el.textContent = text; });
    // Clear it again, so nobody browsing later finds a stale "Tap again".
    clearTimeout(announce.timer);
    announce.timer = setTimeout(() => { if (el.textContent === text) el.textContent = ''; }, 5000);
  }

  // "Clear finished" hides finished rides on this iPad only, so a rider still sees
  // how their ride ended until finished rides are forgotten.
  const CLEARED_KEY = `${NS}driver-cleared`;
  const cleared = () => new Set(JSON.parse(localStorage.getItem(CLEARED_KEY) ?? '[]'));
  let lastQueueHTML = null;
  function renderDriver() {
    const hidden = cleared();
    const rides = loadRides().filter((r) => ACTIVE.includes(r.status) || !hidden.has(r.id)).sort((a, b) =>
      (ACTIVE.includes(b.status) - ACTIVE.includes(a.status)) || a.createdAt - b.createdAt);
    const inHand = rides.filter((r) => IN_HAND.includes(r.status));
    // Number rides in the order the driver will serve them: rides in hand first, then the line.
    const order = new Map(serviceOrder(rides).map((r, i) => [r.id, i + 1]));
    const seatsUsed = inHand.reduce((n, r) => n + r.count, 0);
    const seatsLeft = SEATS - seatsUsed;
    // Picking up: the stop of the first ride not yet in the car. While it lasts,
    // the list narrows to other requests at that same stop, so the driver can
    // add them to the pickup with their normal Accept button.
    const pickupStop = inHand.find((r) => r.status !== 'riding')?.pickupId ?? null;
    const filterOpened = pickupStop && pickupStop !== filterStop;
    if (pickupStop !== filterStop) { filterStop = pickupStop; showAll = false; }
    const waiting = rides.filter((r) => r.status === 'waiting');
    // Rides are served in order: with no pickup under way, the first request in line is next.
    const firstInLine = serviceOrder(rides).find((r) => r.status === 'waiting');
    const sameStop = pickupStop ? waiting.filter((r) => r.pickupId === pickupStop) : [];
    const others = pickupStop ? waiting.filter((r) => r.pickupId !== pickupStop) : waiting;
    const finished = rides.filter((r) => !ACTIVE.includes(r.status));
    const stopName = (id) => byId(C.pickups, id)?.name ?? 'this stop';
    // Where the driver is heading: the pickup stop, else the first drop-off.
    const target = pickupStop ? { id: pickupStop, kind: 'Pickup' }
      : inHand[0] ? { id: inHand[0].dropoffId, kind: 'Drop-off' } : null;
    const targetId = target?.id ?? null;
    const firstAccepted = inHand.find((r) => r.status === 'accepted' && r.pickupId === pickupStop);
    // Stops where the driver is already waiting, and since when.
    const arrivedAt = new Map();
    for (const r of inHand) if (r.status === 'arrived' && !arrivedAt.has(r.pickupId)) arrivedAt.set(r.pickupId, r.arrivedAt);
    // In a group at one stop, later cards drop what repeats on the first card.
    const firstAtStop = new Map();
    for (const r of inHand) if (r.status !== 'riding' && !firstAtStop.has(r.pickupId)) firstAtStop.set(r.pickupId, r.id);

    const count = $('#waiting-count');
    if (count) {
      // Requests, not riders (the seat pill counts riders). Blank, but one line tall, when idle.
      count.textContent = waiting.length ? `${waiting.length} request${waiting.length > 1 ? 's' : ''} waiting`
        : inHand.length ? 'Nobody else waiting' : '\u00a0';
      count.dataset.any = String(waiting.length > 0);
    }
    const seatsEl = $('#seats');
    if (seatsEl) {
      seatsEl.textContent = seatsUsed > SEATS ? `${seatsUsed} riders, over ${SEATS}` : `Seats: ${seatsUsed} of ${SEATS}`;
      seatsEl.dataset.full = String(seatsLeft <= 0);
      seatsEl.dataset.over = String(seatsLeft < 0);
    }

    // One "At pickup" for the stop: every accepted request there arrives together.
    function arriveAll(stopId) {
      const now = Date.now();
      saveRides(loadRides().map((x) => (x.status === 'accepted' && x.pickupId === stopId
        ? { ...x, status: 'arrived', arrivedAt: now, updatedAt: now } : x)));
    }

    function card(r) {
      const p = byId(C.pickups, r.pickupId);
      const d = byId(C.dropoffs, r.dropoffId);
      const goTo = r.status === 'riding' ? d : p;
      const held = IN_HAND.includes(r.status);
      // Why an Accept can't be used right now, if it can't.
      const blocked = r.status !== 'waiting' ? null
        : pickupStop ? (r.pickupId !== pickupStop ? `Finish the ${stopName(pickupStop)} pickup first.` : null)
        : firstInLine && r.id !== firstInLine.id ? `Next in line: #${order.get(firstInLine.id)} at ${stopName(firstInLine.pickupId)}.` : null;
      // Seats are a guideline: say when accepting would go past it, but don't stop the driver.
      const overSeats = r.status === 'waiting' && !blocked && r.count > seatsLeft
        ? `${seatsUsed + r.count} riders, over the ${SEATS}-seat guideline.` : null;
      let next = NEXT[r.status] ?? [];
      let note = null;
      if (r.status === 'accepted' && firstAccepted && r !== firstAccepted) {
        next = [];   // the stop's one "At pickup" lives on the first card
        note = `Arrives with #${order.get(firstAccepted.id)} at ${p.name}.`;
      }
      const grouped = held && r.status !== 'riding' && firstAtStop.get(r.pickupId) !== r.id;
      const ownClock = grouped && r.status === 'arrived' && r.arrivedAt !== arrivedAt.get(r.pickupId);
      return h('li', { class: `ride-card${held ? ' is-now' : ''}${grouped ? ' grouped' : ''}${ownClock ? ' own-clock' : ''}`, 'data-status': r.status, 'data-pickup': r.pickupId, 'data-ride': r.id },
        h('header', {},
          held ? h('span', { class: 'now-tag' }, 'Now') : null,
          h('span', { class: 'who' },
            order.has(r.id) ? h('span', { class: 'order' }, `#${order.get(r.id)}`) : null,
            `${r.count} rider${r.count > 1 ? 's' : ''}`),
          waitedOut(r) ? h('span', { class: 'badge over' }, `${WAIT_MIN} min up`) : h('span', { class: 'badge' }, LABEL[r.status])),
        h('h2', { class: 'route' }, `${p.name} → ${d.name}`),
        // Directions for where the driver is going next: the drop-off once riders are in.
        ACTIVE.includes(r.status)
          ? h('div', { class: 'age' }, r.status === 'riding' ? goTo.detail : `${goTo.detail} · ${ago(r.createdAt)}`) : null,
        r.status === 'arrived'
          ? h('p', { class: minutesSince(r.arrivedAt) >= WAIT_MIN ? 'timer warning' : 'timer' },
            minutesSince(r.arrivedAt) >= WAIT_MIN
              ? `${WAIT_MIN} min up. OK to mark no‑show.`
              : `Waiting at pickup: ${minutesSince(r.arrivedAt)} of ${WAIT_MIN} min`)
          : null,
        note || blocked || overSeats ? h('p', { class: 'card-note' }, note || blocked || overSeats) : null,
        // The next step leads; "Show on map" is a quiet link at the end.
        h('div', { class: 'actions' },
          ...next.map(([label, status, cls]) => {
            const key = `${r.id}:${label}`;
            // Decline, and No-show before the wait is over, cancel a student's ride:
            // they take a second tap within 4 seconds. Nothing moves.
            const guarded = status === 'cancelled' && !waitedOut(r);
            const isArmed = guarded && armed?.key === key && armed.until > Date.now();
            return h('button', {
              type: 'button',
              'data-key': key,
              // Buttons never move. Once the wait is over, only the emphasis changes:
              // No-show turns red and Picked up goes quiet, so a habitual tap can't mis-fire.
              class: `${waitedOut(r) ? (status === 'cancelled' ? 'danger' : 'ghost') : cls} small${isArmed ? ' armed' : ''}`,
              disabled: status === 'accepted' && Boolean(blocked),
              'aria-label': isArmed ? (label === 'Decline' ? 'Tap again to decline' : 'Tap again to mark no-show')
                : `${label}, #${order.get(r.id)} ${p.name} to ${d.name}`,
              onclick: () => {
                if (guarded && !isArmed) {
                  armed = { key, until: Date.now() + 4000 };
                  clearTimeout(armTimer);
                  armTimer = setTimeout(() => { armed = null; transition(render); }, 4000);
                  transition(render);
                  announce(`Tap again to ${label === 'Decline' ? 'decline' : 'mark a no-show'}.`);
                  return;
                }
                armed = null;
                previewLabel.remove();   // the preview may belong to the ride that just changed
                if (status === 'arrived') { lastTarget = undefined; arriveAll(r.pickupId); return; }
                if (status === 'done') logToShift(r, 'done');
                if (status === 'cancelled') logToShift(r, r.status === 'arrived' ? 'no-show' : 'declined');
                // Accepting a request at a stop the driver is already waiting at
                // joins that pickup: same arrival time, one clock for the stop.
                // A request made after the car arrived gets its own full wait, from now.
                const joinAt = status === 'accepted' && arrivedAt.get(r.pickupId);
                if (status === 'arrived' || joinAt) lastTarget = undefined;   // re-centre the pickup
                updateRide(r.id, {
                  status: joinAt ? 'arrived' : status,
                  ...(joinAt && { arrivedAt: Date.now() }),
                  ...(status === 'cancelled' && { by: 'driver', noShow: r.status === 'arrived' }),
                });
              },
            }, isArmed ? 'Tap again' : label);
          }),
          !ACTIVE.includes(r.status) ? null : h('button', { type: 'button', class: 'ghost link small', 'data-key': `${r.id}:map`,
            onclick: () => {
              // Label the previewed stop, so it isn't just another dot.
              previewLabel.setLatLng([goTo.lat, goTo.lon]).setContent(h('span', {}, h('small', {}, 'Preview'), goTo.name));
              const next = targetId && goTo.id !== targetId ? byId(C.pickups, targetId) ?? byId(C.dropoffs, targetId) : null;
              if (next) {
                // Keep the next stop in view beside the preview, both labelled.
                previewLabel.addTo(map);
                fitVisible([[goTo.lat, goTo.lon], [next.lat, next.lon]]);
              } else {
                if (goTo.id !== targetId) previewLabel.addTo(map); else previewLabel.remove();
                frame(() => map.setView([goTo.lat, goTo.lon], 17, { animate: false }));
              }
            } },
            r.status === 'riding' ? 'Show drop-off on map' : 'Show on map')));
    }

    const items = [...inHand].sort((a, b) => order.get(a.id) - order.get(b.id)).map(card);
    if (pickupStop) {
      // The way out of the filter sits on the same line as its heading, above the cards.
      const toggle = others.length || finished.length
        ? h('button', { type: 'button', class: 'link-button', 'data-key': 'show-all', 'aria-expanded': String(showAll),
          onclick: () => { showAll = !showAll; transition(render); } },
        showAll ? `Show only ${stopName(pickupStop)}`
          : others.length ? `All requests (${waiting.length})` : `Finished rides (${finished.length})`)
        : null;
      if (sameStop.length || toggle) {
        items.push(h('li', { class: 'queue-note' }, sameStop.length ? h('span', {}, `Also waiting at ${stopName(pickupStop)}`) : null, toggle));
      }
      items.push(...sameStop.map(card));
      if (showAll) items.push(...others.map(card), ...finished.map(card));
    } else {
      items.push(...others.map(card), ...finished.map(card));
    }
    // Rebuilding the list would drop keyboard focus; put it back on the same control.
    const active = document.activeElement;
    const inQueue = $('#queue').contains(active);
    const focusKey = inQueue ? active?.dataset.key : null;
    const focusRide = inQueue ? active?.closest('[data-ride]')?.dataset.ride : null;
    // Nothing changed (the 15-second refresh): leave the list alone, so a
    // screen reader keeps its place.
    const html = items.map((li) => li.outerHTML).join('');
    if (html !== lastQueueHTML) {
      lastQueueHTML = html;
      $('#queue').replaceChildren(...items);
      if (inQueue) {
        // Same control if it still exists; else the same ride's next step; else
        // the next step at its stop (a grouped card has none); else the heading.
        const usable = (sel) => [...document.querySelectorAll(sel)].find((b) => !b.disabled && b.checkVisibility());
        const stop = focusRide && byId(rides, focusRide)?.pickupId;
        const again = (focusKey && usable(`#queue [data-key="${CSS.escape(focusKey)}"]`))
          || (focusRide && ACTIVE.includes(byId(rides, focusRide)?.status) && usable(`#queue [data-ride="${CSS.escape(focusRide)}"] button`))
          || (stop && usable(`#queue .ride-card.is-now[data-pickup="${CSS.escape(stop)}"] button`))
          || usable('#queue .ride-card.is-now button')
          || $('#driver-title');
        moveFocus(again, true);
      }
    }

    // A pickup just started with others waiting at the same stop: bring the
    // first one's Accept into view (the gold card can push it below the fold).
    if (filterOpened && sameStop.length) {
      requestAnimationFrame(() => $(`#queue [data-ride="${CSS.escape(sameStop[0].id)}"] .actions`)?.scrollIntoView({ block: 'nearest' }));
    }

    // Announce only real changes: a new request, the end of a wait.
    const news = [];
    const wasReady = queueReady;
    for (const r of rides) {
      if (queueReady && r.status === 'waiting' && !seen.has(r.id)) news.push(`New request at ${stopName(r.pickupId)}, ${r.count} rider${r.count > 1 ? 's' : ''}.`);
      seen.set(r.id, r.status);
    }
    queueReady = true;   // rides already there when the app opened aren't "new"
    const waitOver = new Set(rides.filter(waitedOut).map((r) => r.id));
    for (const id of waitOver) if (wasReady && !seenWaitOver.has(id)) news.push(`${WAIT_MIN} minutes up at ${stopName(byId(rides, id).pickupId)}. OK to mark no-show.`);
    seenWaitOver = waitOver;
    if (news.length) announce([...new Set(news)].join(' '));

    // When the next stop changes, bring it into the part of the map that's showing.
    if (targetId !== lastTarget) {
      lastTarget = targetId;
      previewLabel.remove();   // a new next stop replaces any preview
      if (target) {
        const stop = byId(C.pickups, target.id);
        frame(() => map.setView([stop.lat, stop.lon], Math.max(map.getZoom(), 15), { animate: false }));
      }
    }

    // Highlight stops with riders waiting.
    const busy = new Set(rides.filter((r) => ['waiting', 'accepted', 'arrived'].includes(r.status)).map((r) => r.pickupId));
    for (const [id, layer] of pickupLayers) {
      layer.setStyle(id === targetId ? TARGET_STYLE : busy.has(id) ? BUSY_STYLE : PICKUP_STYLE);
      layer.setRadius(id === targetId ? 13 : busy.has(id) ? 10 : 8);
      layer.getElement()?.classList.toggle('is-busy', busy.has(id));
      layer.getElement()?.classList.toggle('is-target', id === targetId);
      layer.getElement()?.classList.remove('is-mine');
      if (id === targetId) layer.bringToFront();
    }
    // A permanent label on the next stop: touch screens never show hover tooltips.
    if (target) {
      const stop = byId(C.pickups, target.id);
      targetLabel.setLatLng([stop.lat, stop.lon])
        .setContent(h('span', {}, h('small', {}, target.kind), stop.name));
      if (!map.hasLayer(targetLabel)) targetLabel.addTo(map);
    } else targetLabel.remove();
  }
  const targetLabel = L.tooltip({ permanent: true, direction: 'top', offset: [0, -16], className: 'target-label', interactive: false, opacity: 1 });
  const previewLabel = L.tooltip({ permanent: true, direction: 'top', offset: [0, -12], className: 'target-label', interactive: false, opacity: 1 });

  $('#clear-btn')?.addEventListener('click', () => {
    // Every finished ride still stored (older ones are already forgotten).
    const ids = loadRides().filter((r) => !ACTIVE.includes(r.status)).map((r) => r.id);
    localStorage.setItem(CLEARED_KEY, JSON.stringify(ids));
    moveFocus($('#driver-title'));
    transition(render);
  });

  // ---------- Keep the driver's screen on ----------
  // The driver's iPad is mounted in the car; the screen shouldn't sleep mid-shift.
  let wakeLock = null;
  async function keepAwake(on) {
    try {
      if (on && !wakeLock && 'wakeLock' in navigator && document.visibilityState === 'visible') {
        wakeLock = await navigator.wakeLock.request('screen');
        wakeLock.addEventListener('release', () => { wakeLock = null; });
      } else if (!on && wakeLock) {
        await wakeLock.release();
        wakeLock = null;
      }
    } catch { wakeLock = null; }   // not supported or not allowed: carry on
  }
  document.addEventListener('visibilitychange', () => keepAwake(role() === 'driver'));

  // ---------- Routing ----------
  // A separate app says which it is (<html data-app>); older single-page designs use the hash.
  const role = () => root.dataset.app ?? (location.hash === '#driver' ? 'driver' : 'rider');

  function render() {
    const r = role();
    for (const a of document.querySelectorAll('.role a')) {
      if (a.dataset.role === r) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
    if (HAS_RIDER) $('#rider-view').hidden = r !== 'rider';
    if (HAS_DRIVER) $('#driver-view').hidden = r !== 'driver';
    const showYou = r === 'rider' && position;
    for (const layer of [youMarker, accuracyCircle]) {
      if (showYou) layer.addTo(map); else layer.remove();
    }
    if (r === 'rider') {
      renderRider();
      const ride = myRide();
      const live = ride && ['waiting', 'accepted', 'arrived'].includes(ride.status);
      // Mark the rider's pickup on the map: the one they're choosing, or the one they're waiting at.
      const mine = live ? ride.pickupId : !ride ? form.elements.pickup.value : null;
      for (const [id, layer] of pickupLayers) {
        layer.setStyle(PICKUP_STYLE);
        layer.setRadius(id === mine ? 11 : 8);
        layer.getElement()?.classList.remove('is-busy');
        layer.getElement()?.classList.toggle('is-mine', id === mine);
        layer.getElement()?.classList.remove('is-target');
        targetLabel.remove();
        if (id === mine) layer.bringToFront();
      }
    } else {
      renderDriver();
      renderShift();
    }

    // Expose state to CSS (data-role, data-zone, data-ride on <html>) and to
    // design scripts (a 'saferides:status' event when the rider's ride changes).
    const ride = myRide();
    const rideStatus = ride?.status ?? 'none';
    root.dataset.role = r;
    keepAwake(r === 'driver');
    if (HAS_RIDER) root.dataset.zone = $('#zone-status').dataset.state;
    if (root.dataset.ride !== rideStatus) {
      const from = root.dataset.ride ?? 'none';
      root.dataset.ride = rideStatus;
      document.dispatchEvent(new CustomEvent('saferides:status', { detail: { from, to: rideStatus } }));
    }
  }

  window.addEventListener('hashchange', () => transition(render));

  // Hooks for the guided demo (designs/city/demo-agent.js). Not used by the app itself.
  window.SafeRides = {
    map, config: C, loadRides, updateRide, myRide, render: () => transition(render),
    showSpot: (spot, zoom = 16) => frame(() => map.setView([spot.lat, spot.lon], zoom, { animate: false })),
  };
  setInterval(render, 15_000);
  // Rotating the iPad changes which part of the map is visible: re-centre the next stop.
  matchMedia('(orientation: portrait)').addEventListener('change', () => { lastTarget = undefined; setTimeout(render, 300); });   // wait timers and auto-forgetting finished rides

  // Default: real GPS inside the Android app (?app=1); a demo spot in a
  // browser, so the page works for people who aren't on campus.
  const inApp = new URLSearchParams(location.search).has('app');
  if (HAS_RIDER) {
    const savedSource = localStorage.getItem(SOURCE_KEY);
    const validSource = savedSource && [...sourceSelect.options].some((o) => o.value === savedSource);
    useSource(validSource ? savedSource : inApp ? 'gps' : 'demo:0');
  } else render();
})();
