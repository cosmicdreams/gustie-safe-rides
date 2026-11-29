// Demo helper inside each app (rider.html, driver.html). It is idle unless
// the page is opened by the demo stage (demo.html) with ?demo. The stage owns
// the script and the captions; this helper performs one step at a time in its
// own app, pressing the app's real controls, and reports back when done.
'use strict';

(() => {
  if (!new URLSearchParams(location.search).has('demo')) return;

  const $ = (sel) => document.querySelector(sel);
  const root = document.documentElement;
  const APP = root.dataset.app;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  root.classList.add('in-demo');

  // ---------- Timing ----------
  let token = 0;          // bumped on cancel; stale step code stops
  let fast = false;       // replaying earlier steps silently to rebuild state
  const cancelled = Symbol('cancelled');
  const sleep = (ms) => new Promise((resolve, reject) => {
    const mine = token;
    setTimeout(() => (mine === token ? resolve() : reject(cancelled)), fast ? 120 : ms);
  });
  // Wait for something the app renders (view transitions update the DOM a frame later).
  async function until(find, ms = 4000) {
    const mine = token;
    for (const end = performance.now() + ms; performance.now() < end;) {
      if (mine !== token) throw cancelled;
      const found = find();
      if (found) return found;
      await new Promise((r) => setTimeout(r, 40));
    }
    throw new Error('Demo step could not find its target');
  }

  // ---------- Highlight ring ----------
  const ring = document.createElement('div');
  ring.className = 'tour-focus';
  ring.setAttribute('aria-hidden', 'true');
  ring.hidden = true;
  document.body.append(ring);
  // Follows a getter, not an element: the driver queue re-renders its cards.
  let focusGet = null;
  (function follow() {
    const el = focusGet?.();
    if (el?.isConnected && el.getClientRects().length) {
      const r = el.getBoundingClientRect();
      const box = el.closest('.sheet')?.getBoundingClientRect() ?? { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
      const left = Math.max(r.left - 6, box.left + 4, 6);
      const top = Math.max(r.top - 6, box.top + 4, 6);
      const right = Math.min(r.right + 6, box.right - 4, innerWidth - 6);
      const bottom = Math.min(r.bottom + 6, box.bottom - 4, innerHeight - 6);
      if (right - left > 20 && bottom - top > 20) {
        Object.assign(ring.style, { left: `${left}px`, top: `${top}px`, width: `${right - left}px`, height: `${bottom - top}px` });
        ring.hidden = false;
      } else ring.hidden = true;
    } else ring.hidden = true;
    requestAnimationFrame(follow);
  })();

  async function point(target) {
    focusGet = typeof target === 'function' ? target : () => target;
    const el = focusGet();
    if (!el) return;
    el.scrollIntoView({ block: 'nearest', behavior: fast || reduceMotion.matches ? 'instant' : 'smooth' });
    await sleep(450);
  }
  async function tap(el) {
    await point(el);
    focusGet = () => (el.isConnected ? el : null);
    if (!fast) {
      ring.classList.remove('tapping');
      void ring.offsetWidth;
      ring.classList.add('tapping');
      await sleep(550);
    }
    // A stop is a <label>: clicking it would move focus into this preview, so
    // set its radio directly (the app listens for the form's change event).
    const input = el.matches('label') ? el.querySelector('input') : null;
    if (input) { input.checked = true; input.dispatchEvent(new Event('change', { bubbles: true })); }
    else el.click();
    await sleep(500);
  }
  async function choose(select, value) {
    await point(select);
    select.value = value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await sleep(500);
  }
  // Centre a stop in the part of the map the header and panel leave visible.
  function look(id, zoom = 16) {
    const spot = window.SafeRides.config.pickups.find((p) => p.id === id);
    if (spot) window.SafeRides.showSpot(spot, zoom);
  }

  // ---------- App vocabulary ----------
  const stop = (id) => $(`#dropoff-list .choice[data-id="${id}"]`);
  const card = (pickupId = 'chapel-circle') => [...document.querySelectorAll('#queue .ride-card')]
    .find((c) => c.dataset.pickup === pickupId && !['done', 'cancelled'].includes(c.dataset.status));
  // The first usable button with this label on any open card at the stop
  // (several requests can share a stop once the driver groups a pickup).
  const driverButton = (label, pickupId = 'chapel-circle') => until(() =>
    [...document.querySelectorAll(`#queue .ride-card[data-pickup="${pickupId}"]`)]
      .filter((c) => !['done', 'cancelled'].includes(c.dataset.status))
      .flatMap((c) => [...c.querySelectorAll('.actions button')])
      .find((b) => b.textContent === label && !b.disabled));
  // Press each button in turn, and wait for that ride's card to actually change
  // before the next press, so fast replays can never act on a stale card.
  async function drive(pickupId, ...labels) {
    for (const label of labels) {
      const btn = await driverButton(label, pickupId);
      const rideId = btn.closest('[data-ride]')?.dataset.ride;
      const before = window.SafeRides.loadRides().find((r) => r.id === rideId)?.status;
      await tap(btn);
      await until(() => window.SafeRides.loadRides().find((r) => r.id === rideId)?.status !== before);
      await until(() => !btn.isConnected);
    }
  }
  async function request(dropoffId, riders = '1') {
    await tap(await until(() => stop(dropoffId)));
    await choose($('#rider-count'), riders);
    await tap(await until(() => $('#request-btn:enabled')));
  }

  // Two other students asked first, so the line has something in it.
  function seedOtherRiders() {
    const now = Date.now();
    const ride = (pickupId, dropoffId, count, status, minAgo) => ({
      id: crypto.randomUUID(), pickupId, dropoffId, count, status,
      createdAt: now - minAgo * 60_000, updatedAt: now - minAgo * 60_000,
    });
    return [ride('lund-circle', 'collegeview', 1, 'riding', 6), ride('rundstrom', 'arbor-view', 3, 'waiting', 2)];
  }

  // ---------- Steps, by id (captions live in demo.js) ----------
  const STEPS = {
    rider: {
      'off-campus': async () => { await choose($('#loc-source'), 'demo:2'); await point($('#zone-status')); },
      'on-campus': async () => { await choose($('#loc-source'), 'demo:0'); await point($('#pickup-list')); },
      // The last stop in the list sits just above the rider count and button, so
      // the selection stays on screen; hold on it before moving on.
      'drop-off': async () => {
        const choice = await until(() => stop('sohre-pittman'));
        await tap(choice);
        await point(choice);
        await sleep(1500);
        await choose($('#rider-count'), '2');
        await point($('#request-btn'));
      },
      'request': async () => { await tap(await until(() => $('#request-btn:enabled'))); await point($('.place-card')); },
      'one-ahead': async () => { await point(await until(() => $('.place-card:not([hidden])'))); },
      'on-the-way': async () => { await point($('#ride-steps')); },
      'ride-here': async () => { await point($('#ride-summary')); },
      'forgotten': async () => { await point($('#ride-summary')); },
      'nobody': async () => { await tap(await until(() => $('#new-ride-btn:not([hidden])'))); await request('ic'); await point($('.place-card')); },
      'moved-on': async () => { await point($('#ride-summary')); },
    },
    driver: {
      'in-order': async () => { await point(await until(() => $('#queue li'))); },
      'line-moves': async () => { await drive('lund-circle', 'Dropped off'); await drive('rundstrom', 'Accept'); await point(() => card('rundstrom')); },
      'next-up': async () => {
        await drive('rundstrom', 'At pickup', 'Picked up', 'Dropped off');
        // Meanwhile a second student at Chapel Circle asks for a ride.
        const rides = window.SafeRides.loadRides();
        rides.push({ id: crypto.randomUUID(), pickupId: 'chapel-circle', dropoffId: 'collegeview', count: 1,
          status: 'waiting', createdAt: Date.now(), updatedAt: Date.now() });
        localStorage.setItem('gsr-demo-rides-v1', JSON.stringify(rides));
        window.SafeRides.render();
        await sleep(400);
        await drive('chapel-circle', 'Accept');
        await point(card);
      },
      'same-stop': async () => {
        await point(await until(() => $('#queue .queue-note')));
        await sleep(900);
        const accept = await until(() => [...document.querySelectorAll('#queue .ride-card[data-pickup="chapel-circle"][data-status="waiting"] .actions button')]
          .find((b) => b.textContent === 'Accept'));
        await tap(accept);
        await point(() => $('#seats'));
      },
      'at-pickup': async () => { await drive('chapel-circle', 'At pickup'); await point(() => $('#queue')); },
      // Both requests get in, then each is dropped off in turn.
      'drop-off-done': async () => {
        await drive('chapel-circle', 'Picked up', 'Picked up', 'Dropped off', 'Dropped off');
        await point(() => $('#queue li'));
      },
      'waits': async () => {
        await drive('chapel-circle', 'Accept', 'At pickup');
        const ride = window.SafeRides.loadRides().find((r) => r.status === 'arrived');
        window.SafeRides.updateRide(ride.id, { arrivedAt: Date.now() - 5 * 60_000 });
        await sleep(400);
        await point(() => card()?.querySelector('.warning') ?? card());
      },
      'no-show': async () => { await drive('chapel-circle', 'No-show'); await point(() => $('#queue li[data-status="cancelled"]')); },
      'shift': async () => {
        const shift = await until(() => $('#shift'));
        if (!shift.open) await tap(shift.querySelector('summary'));
        await point(() => $('#shift'));
      },
    },
  }[APP];

  function reset() {
    focusGet = null;
    if (APP === 'rider') {
      localStorage.removeItem('gsr-demo-my-ride');
      localStorage.setItem('gsr-demo-rides-v1', JSON.stringify(seedOtherRiders()));
      localStorage.removeItem('gsr-demo-shift');
      $('#request-form').reset();
    } else {
      $('#shift').open = false;
    }
    window.SafeRides.render();
  }

  // ---------- Messages from the stage ----------
  const reply = (msg) => parent.postMessage({ source: 'saferides-demo', app: APP, ...msg }, '*');
  addEventListener('message', async (e) => {
    const m = e.data;
    if (m?.source !== 'saferides-stage') return;
    if (m.type === 'cancel') { token++; fast = false; focusGet = null; return; }
    if (m.type === 'reset') { token++; fast = false; reset(); reply({ type: 'done', id: m.id }); return; }
    if (m.type === 'idle') { focusGet = null; return; }
    if (m.type === 'hello') { reply({ type: 'ready' }); return; }
    if (m.type === 'run') {
      const mine = ++token;
      fast = Boolean(m.fast);
      try {
        if (m.stop) look(m.stop);
        await STEPS[m.step]?.();
        if (m.stop && !fast) look(m.stop);
        if (mine === token) reply({ type: 'done', id: m.id });
      } catch (err) {
        if (err !== cancelled) { console.error(err); reply({ type: 'done', id: m.id, error: String(err) }); }
      } finally {
        if (mine === token) fast = false;
      }
    }
  });
  reply({ type: 'ready' });
})();
