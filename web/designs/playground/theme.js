// Playground extras: the mascot drives off when a van accepts, confetti at drop-off.
'use strict';

(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const COLORS = ['#ffd23f', '#6c4cf1', '#2ed8a3', '#ff6f61', '#00a3ff'];

  function confetti() {
    for (let i = 0; i < 70; i++) {
      const piece = document.createElement('span');
      piece.className = 'confetti';
      piece.style.background = COLORS[i % COLORS.length];
      piece.style.insetInlineStart = `${Math.random() * 100}vw`;
      document.body.append(piece);
      const drift = (Math.random() - 0.5) * 240;
      piece.animate(
        [
          { transform: 'translate(0, 0) rotate(0deg)' },
          { transform: `translate(${drift}px, 105vh) rotate(${Math.random() * 900}deg)` },
        ],
        { duration: 1800 + Math.random() * 1400, delay: Math.random() * 300, easing: 'cubic-bezier(.2,.6,.4,1)' },
      ).finished.then(() => piece.remove());
    }
  }

  document.addEventListener('saferides:status', ({ detail }) => {
    if (reduce.matches || detail.from === 'none' && detail.to !== 'waiting') return;
    if (detail.to === 'accepted') {
      document.documentElement.classList.remove('go');
      void document.documentElement.offsetWidth;   // restart the animation
      document.documentElement.classList.add('go');
    }
    if (detail.to === 'done') confetti();
  });
})();
