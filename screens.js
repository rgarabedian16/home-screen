/* Home Screen — lets a screen (Flights, Weather) work inside Display mode.
   Does nothing when the screen is opened on its own.
   Inside Display mode it: sends swipes and arrow keys to Display mode,
   makes the Home / Flights / Weather tabs and Full screen act on Display mode,
   and tells Display mode to wait while a settings box is open. */
(function () {
  if (window.self === window.top) return;
  const send = msg => { try { window.parent.postMessage(Object.assign({ homeScreen: true }, msg), '*'); } catch (e) {} };
  window.HomeScreenEmbedded = true;

  // Tabs and Full screen act on the whole display
  document.addEventListener('click', e => {
    const a = e.target.closest('.tabs a');
    if (a) {
      e.preventDefault();
      const href = a.getAttribute('href') || '';
      send({ go: href.includes('flights') ? 'flights' : href.includes('weather') ? 'weather' : href.includes('sports') ? 'sports' : 'home' });
      return;
    }
    if (e.target.closest('#fsBtn')) {
      e.preventDefault(); e.stopImmediatePropagation();
      send({ fullscreen: true });
    }
  }, true);

  // Swipe left/right (not on the map, which you drag instead)
  let sx = null, sy = null, st = 0;
  document.addEventListener('touchstart', e => {
    if (e.touches.length !== 1 || e.target.closest('.leaflet-container,dialog,input,select')) { sx = null; return; }
    sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now();
  }, { passive: true });
  document.addEventListener('touchend', e => {
    if (sx === null) return;
    const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    sx = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5 && Date.now() - st < 800) send({ swipe: dx < 0 ? 'next' : 'prev' });
  }, { passive: true });

  // Arrow keys (handy when testing on a computer)
  document.addEventListener('keydown', e => {
    if (e.target.closest('input,select,textarea,dialog')) return;
    if (e.key === 'ArrowRight') send({ swipe: 'next' });
    if (e.key === 'ArrowLeft') send({ swipe: 'prev' });
  });

  // Pause rotation while a settings or location box is open
  let busy = false;
  setInterval(() => {
    const now = !!document.querySelector('dialog[open]');
    if (now !== busy) { busy = now; send({ busy }); }
  }, 500);
})();
