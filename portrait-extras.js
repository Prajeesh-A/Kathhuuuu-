// Romantic layer for the portrait page: a heading and rotating love lines.
// It sits on top of the ASCII portrait and never changes how the portrait
// itself is drawn.
(() => {
  const LINES = [
    'Every character on this screen is a little piece of you.',
    'Your smile is my favourite place in the whole world.',
    'I built this one letter at a time, thinking of you.',
    'You are my today and every one of my tomorrows.',
    'I love you, Kathuuuu. Forever and always. ❤',
  ];
  const LINE_SECONDS = 5.5;

  const top = document.createElement('div');
  top.className = 'love love-top';
  top.innerHTML = '<div class="love-name">I love you so much</div>';

  const bottom = document.createElement('div');
  bottom.className = 'love love-bottom';
  bottom.innerHTML = '<p class="love-line"></p>';

  document.body.append(top, bottom);
  const lineEl = bottom.querySelector('.love-line');

  let lineIndex = 0;
  lineEl.textContent = LINES[0];

  function nextLine() {
    lineEl.classList.add('swap');
    setTimeout(() => {
      lineIndex = (lineIndex + 1) % LINES.length;
      lineEl.textContent = LINES[lineIndex];
      lineEl.classList.remove('swap');
    }, 1100);
  }

  // Wait until the cinematic zoom into her face has finished, then fade in.
  function waitForZoom() {
    const api = window.__WALLPAPER__;
    const zoom = api ? api.getStats().zoomProgress : 1;
    if (zoom >= 0.98) {
      top.classList.add('show');
      setTimeout(() => {
        bottom.classList.add('show');
        setInterval(nextLine, LINE_SECONDS * 1000);
      }, 1400);
      return;
    }
    requestAnimationFrame(waitForZoom);
  }
  requestAnimationFrame(waitForZoom);

  // On phones a finger lifting is the end of the "cursor": let her eyes relax back.
  window.addEventListener('pointerup', (e) => {
    if (e.pointerType !== 'mouse') {
      window.dispatchEvent(new Event('blur'));
    }
  }, { passive: true });
})();
