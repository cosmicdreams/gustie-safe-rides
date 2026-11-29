// Demo stage. Plays one full Safe Rides trip, then a no-show, across the two
// apps: the rider's phone app and the driver's iPad app. Each step runs in the
// app it belongs to (see demo-agent.js), and the stage swaps to that device.
// Both apps share one ride queue, so what one does shows up in the other.
// Back and Next rebuild state by replaying earlier steps quickly.
'use strict';

(() => {
  const $ = (sel) => document.querySelector(sel);

  // ---------- The script ----------
  const scenes = [
    { id: 'off-campus', role: 'rider', title: 'Off campus, nothing to request',
      body: 'This phone is downtown. Safe Rides only runs on the Gustavus campus, so requests are off and the button says why.' },
    { id: 'on-campus', role: 'rider', stop: 'chapel-circle', title: 'Anywhere on campus works',
      body: 'Near Christ Chapel. The closest stop is picked as the pickup, and the rider can choose any other. No need to stand at a stop first.' },
    { id: 'drop-off', role: 'rider', stop: 'chapel-circle', title: 'Pick a drop-off and a head count',
      body: 'Any stop except the pickup. Two friends are riding together.' },
    { id: 'request', role: 'rider', stop: 'chapel-circle', title: 'Request the ride',
      body: 'No name, no phone number, no account, no code. Two rides were already waiting, so the phone shows where this one is in line.' },
    { id: 'in-order', role: 'driver', stop: 'chapel-circle', title: 'The driver’s iPad: rides in order',
      body: 'The request appears on the driver’s iPad. The list is numbered, and each card shows only the stops and how many riders, nothing about who they are.' },
    { id: 'line-moves', role: 'driver', stop: 'lund-circle', title: 'The line moves',
      body: 'The driver drops off ride #1 at College View and accepts the next one, at Rundstrom.' },
    { id: 'one-ahead', role: 'rider', stop: 'chapel-circle', title: 'One ride ahead now',
      body: 'Back on the rider’s phone, the place in line updates on its own.' },
    { id: 'next-up', role: 'driver', stop: 'rundstrom', title: 'Next up: this rider',
      body: 'Ride #2 is picked up and dropped off. Meanwhile a second student at Chapel Circle asks for a ride. The driver accepts our rider’s request.' },
    { id: 'same-stop', role: 'driver', stop: 'chapel-circle', title: 'Same stop? Add them too',
      body: 'Once one Chapel Circle request is accepted, the list narrows to the others waiting there. The second student fits in the last seat, so the driver taps Accept: three riders, three seats.' },
    { id: 'on-the-way', role: 'rider', stop: 'chapel-circle', title: 'Your Safe Ride is on the way',
      body: 'Place in line gives way to the ride’s progress. The rider heads to Chapel Circle.' },
    { id: 'at-pickup', role: 'driver', stop: 'chapel-circle', title: 'At the pickup, the clock starts',
      body: 'One tap of At pickup covers both requests at the stop. The driver waits up to 5 minutes. No calls or texts: there’s no number to call.' },
    { id: 'ride-here', role: 'rider', stop: 'chapel-circle', title: 'Your Safe Ride is here',
      body: 'The rider walks out and tells the driver where they’re going, which matches the driver’s card. There’s nothing to show.' },
    { id: 'drop-off-done', role: 'driver', stop: 'sohre-pittman', title: 'Picked up, then dropped off',
      body: 'Each request is picked up on its own, then each is dropped off: Sohre & Pittman, then College View.' },
    { id: 'forgotten', role: 'rider', stop: 'sohre-pittman', title: 'Done, then forgotten',
      body: 'Finished requests leave the queue after 10 minutes, so there’s no record of who went where. The driver’s shift list stays on the iPad and clears when the shift ends.' },
    { id: 'nobody', role: 'rider', stop: 'chapel-circle', title: 'What if nobody comes out?',
      body: 'A new request from Chapel Circle to the International Center. Nobody else is waiting, so it’s next. This time the rider never walks out.' },
    { id: 'waits', role: 'driver', stop: 'chapel-circle', title: 'The driver waits 5 minutes',
      body: 'Accepted and at the pickup. The demo skips ahead 5 minutes: a red alert says it’s OK to move on, and No-show turns red. The buttons stay where they were.' },
    { id: 'no-show', role: 'driver', stop: 'chapel-circle', title: 'No-show, move on',
      body: 'The driver marks a no-show and heads to the next request. Nobody is contacted.' },
    { id: 'shift', role: 'driver', stop: 'chapel-circle', title: 'Everything this shift',
      body: 'The driver’s own list: four rides, seven riders, one no-show. It stays on the iPad and clears when the shift ends.' },
    { id: 'moved-on', role: 'rider', stop: 'chapel-circle', title: 'The rider is told their Safe Ride moved on',
      body: 'If they still need a ride, they can request again. That’s the whole service.' },
  ];

  // ---------- Devices ----------
  const devices = {
    rider: $('.device[data-app="rider"]'),
    driver: $('.device[data-app="driver"]'),
  };
  const frames = { rider: devices.rider.querySelector('iframe'), driver: devices.driver.querySelector('iframe') };

  // Scale each device to fit the stage (it is drawn at its real pixel size).
  function fit() {
    // Caption height first: it decides how much room the stage has.
    document.documentElement.style.setProperty('--caption-h', `${$('.caption').offsetHeight}px`);
    const stage = $('.stage').getBoundingClientRect();
    for (const el of Object.values(devices)) {
      const w = el.offsetWidth + 40;
      const h = el.offsetHeight + (innerWidth <= 720 ? 40 : 130);  // room for the device label above
      el.style.scale = String(Math.min(1, stage.width / w, stage.height / h));
    }
  }
  addEventListener('resize', fit);
  new ResizeObserver(() => fit()).observe($('.caption'));   // longer captions take more room

  function show(role) {
    for (const [name, el] of Object.entries(devices)) el.classList.toggle('active', name === role);
  }

  // ---------- Talking to the apps ----------
  let seq = 0;
  const waiting = new Map();
  const ready = { rider: false, driver: false };
  let onReady = null;
  addEventListener('message', (e) => {
    const m = e.data;
    if (m?.source !== 'saferides-demo') return;
    if (m.type === 'ready') { ready[m.app] = true; if (ready.rider && ready.driver) onReady?.(); return; }
    if (m.type === 'done') {
      const w = waiting.get(m.id);
      if (w) { waiting.delete(m.id); m.error ? w.reject(new Error(m.error)) : w.resolve(); }
    }
  });
  function send(app, msg) {
    const id = ++seq;
    const done = new Promise((resolve, reject) => waiting.set(id, { resolve, reject }));
    frames[app].contentWindow.postMessage({ source: 'saferides-stage', id, ...msg }, '*');
    return done;
  }
  const post = (app, msg) => frames[app].contentWindow.postMessage({ source: 'saferides-stage', ...msg }, '*');
  // Ask each app if it's ready, in case it loaded before this script listened.
  for (const app of ['rider', 'driver']) {
    frames[app].addEventListener('load', () => post(app, { type: 'hello' }));
    post(app, { type: 'hello' });
  }

  // ---------- Caption ----------
  const stepsEl = $('#steps');
  stepsEl.append(...scenes.map(() => document.createElement('li')));
  const timer = $('#timer');
  let timerAnim = null;
  function countdown(ms) {
    timerAnim?.cancel();
    timer.hidden = !ms;
    if (ms) timerAnim = timer.firstElementChild.animate([{ scale: '0 1' }, { scale: '1 1' }], { duration: ms, easing: 'linear', fill: 'forwards' });
  }
  function caption(i) {
    const s = scenes[i];
    const actor = $('#actor');
    actor.dataset.role = s.role;
    actor.textContent = s.role === 'driver' ? 'Driver’s iPad' : 'Rider’s phone';
    $('#count').textContent = `${i + 1} of ${scenes.length}`;
    $('#step-title').textContent = s.title;
    $('#step-body').textContent = s.body;
    stepsEl.querySelectorAll('li').forEach((li, j) => li.classList.toggle('on', j <= i));
    // A control that disappears under keyboard focus hands focus to its neighbour.
    const had = document.activeElement;
    $('#back').disabled = i === 0;
    $('#next').hidden = i === scenes.length - 1;
    $('#try').hidden = !$('#next').hidden;
    $('#play').hidden = $('#next').hidden;   // nothing left to play on the last step
    if (had?.matches?.('#back:disabled')) $('#next').focus();
    else if (had?.matches?.('#next[hidden], #play[hidden]')) $('#try').focus();
  }

  // ---------- Playback ----------
  let token = 0;
  let current = -1;
  let finished = -1;
  let playing = true;
  let dwell = null;

  function setPlaying(on) {
    playing = on;
    $('#play').textContent = on ? 'Pause' : 'Play';
    clearTimeout(dwell);
    countdown(0);
    if (on && current >= 0 && finished === current) scheduleNext();
  }
  function scheduleNext() {
    clearTimeout(dwell);
    countdown(0);
    if (!playing || current >= scenes.length - 1) return;
    // Unhurried: about 140 words a minute, never under 7 seconds.
    const words = `${scenes[current].title} ${scenes[current].body}`.split(/\s+/).length;
    const ms = Math.max(7000, words * 430);
    countdown(ms);
    dwell = setTimeout(next, ms);
  }
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));

  async function runScene(i) {
    const mine = token;
    current = i;
    countdown(0);
    caption(i);
    const s = scenes[i];
    const swap = !devices[s.role].classList.contains('active');
    show(s.role);
    post(s.role === 'rider' ? 'driver' : 'rider', { type: 'idle' });
    if (swap) await pause(500);   // let the device fade in before it acts
    try {
      await send(s.role, { type: 'run', step: s.id, stop: s.stop });
    } catch (err) {
      console.error(err);
      $('#step-body').textContent += ' (This step didn’t finish; press Back to retry.)';
      return;
    }
    if (mine !== token) return;
    finished = i;
    scheduleNext();
  }

  // Jump anywhere: reset both apps, then replay earlier steps quickly.
  async function goTo(i) {
    i = Math.max(0, Math.min(scenes.length - 1, i));
    const mine = ++token;
    clearTimeout(dwell);
    countdown(0);
    finished = -1;
    current = i;
    caption(i);
    show(null);   // no device while it rebuilds, so the caption never sits over the wrong one
    post('rider', { type: 'cancel' });
    post('driver', { type: 'cancel' });
    try {
      await send('rider', { type: 'reset' });
      await send('driver', { type: 'reset' });
      for (let j = 0; j < i; j++) {
        if (mine !== token) return;
        await send(scenes[j].role, { type: 'run', step: scenes[j].id, stop: scenes[j].stop, fast: true });
      }
    } catch (err) {
      console.error(err);
      $('#step-body').textContent += ' (The demo couldn’t rebuild this step; press Back to retry.)';
      return;
    }
    if (mine === token) runScene(i);
  }
  function next() {
    if (current >= scenes.length - 1) return;
    if (finished === current) { token++; runScene(current + 1); } else goTo(current + 1);
  }

  $('#back').addEventListener('click', () => goTo(current - 1));
  $('#next').addEventListener('click', next);
  $('#play').addEventListener('click', () => setPlaying(!playing));
  addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') next();
    else if (e.key === 'ArrowLeft' && current > 0) goTo(current - 1);
    else if (e.key === ' ' && e.target === document.body) { e.preventDefault(); setPlaying(!playing); }
  });

  // The apps inside the demo use their own storage (gsr-demo-*), so real rides,
  // a rider's request and a driver's shift are never touched. Clear it on leave.
  addEventListener('pagehide', () => {
    for (const k of Object.keys(localStorage)) if (k.startsWith('gsr-demo-')) localStorage.removeItem(k);
  });

  // Start once both apps have loaded. ?paused starts on step 1 without playing.
  onReady = () => {
    onReady = null;
    fit();
    // ?paused, or a reduced-motion setting, starts on step 1 without auto-playing.
    if (new URLSearchParams(location.search).has('paused') || matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(false);
    goTo(0);
  };
  if (ready.rider && ready.driver) onReady();
  window.SafeRidesDemo = { setPlaying, goTo, get current() { return current; }, scenes };
})();
