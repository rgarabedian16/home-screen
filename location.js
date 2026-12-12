/* Home Screen — shared location.
   One location for every screen (Home, Flights, Weather), saved in this browser.
   Any button with  data-location  opens the "Change location" box.
   Any element with data-location-name shows the current place name. */
(function () {
  const KEY = 'overhead-cfg';
  const DEF = { lat: 38.8977, lon: -77.0365, place: '', auto: '' };

  function read() {
    let c = {};
    try { c = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
    return Object.assign({}, DEF, c);
  }
  function write(patch) {
    const c = Object.assign(read(), patch);
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
    return c;
  }
  function nameOf(c) {
    if (c.place || c.auto) return c.place || c.auto;
    if (Math.abs(c.lat - DEF.lat) < 0.01 && Math.abs(c.lon - DEF.lon) < 0.01) return 'Washington, DC';
    return (+c.lat).toFixed(3) + ', ' + (+c.lon).toFixed(3);
  }
  async function nearby(lat, lon) {
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=14&lat=${lat}&lon=${lon}`, { headers: { 'Accept': 'application/json' } });
      const a = (await r.json()).address || {};
      const near = a.neighbourhood || a.suburb || a.quarter || a.hamlet || a.village || '';
      const town = a.city || a.town || a.county || '';
      return [near, town].filter(Boolean).filter((v, i, x) => x.indexOf(v) === i).join(', ');
    } catch (e) { return ''; }
  }
  const esc = v => String(v ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  const css = `
.hl-dlg{border:1px solid var(--line,#1f3a33);border-radius:18px;background:var(--panel,#122420);color:var(--ink,#eef4f1);padding:22px;width:min(480px,94vw);font:16px/1.4 Barlow,system-ui,sans-serif}
.hl-dlg::backdrop{background:rgb(0 0 0/.55)}
.hl-dlg h2{margin:0 0 4px;font:700 26px "Barlow Condensed",sans-serif}
.hl-sub{margin:0 0 16px;color:var(--mute,#8fa89f);font-size:14px}
.hl-f{display:grid;gap:6px;margin-bottom:14px}
.hl-f label{font-weight:600;font-size:15px}
.hl-row{display:flex;gap:8px}
.hl-two{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.hl-dlg input{font:inherit;color:inherit;min-height:44px;padding:0 12px;border-radius:10px;border:1px solid var(--line,#1f3a33);background:var(--bg,#0c1916);width:100%;min-width:0}
.hl-btn{font:inherit;color:inherit;min-height:44px;padding:0 16px;border-radius:10px;border:1px solid var(--line,#1f3a33);background:var(--panel,#122420);cursor:pointer;font-weight:600;white-space:nowrap}
.hl-btn.pri{background:var(--acc,var(--blip,#5fd38a));color:var(--bg,#0c1916);border-color:transparent}
.hl-dlg input:focus-visible,.hl-btn:focus-visible,.hl-res button:focus-visible{outline:3px solid var(--acc,var(--blip,#5fd38a));outline-offset:2px}
.hl-res{display:grid;gap:6px;margin:-4px 0 14px}
.hl-res:empty{display:none}
.hl-res button{font:inherit;color:inherit;text-align:left;padding:10px 12px;border-radius:10px;border:1px solid var(--line,#1f3a33);background:var(--bg,#0c1916);cursor:pointer}
.hl-res button b{display:block;font-weight:600}
.hl-res button span{font-size:13px;color:var(--mute,#8fa89f)}
.hl-res button.on{border-color:var(--acc,var(--blip,#5fd38a))}
.hl-hint{font-size:13px;color:var(--mute,#8fa89f)}
.hl-or{display:flex;align-items:center;gap:10px;margin:4px 0 12px;color:var(--mute,#8fa89f);font-size:13px}
.hl-or::before,.hl-or::after{content:"";flex:1;height:1px;background:var(--line,#1f3a33)}
.hl-acts{display:flex;justify-content:flex-end;gap:10px;margin-top:6px}
[data-location]{cursor:pointer}`;

  let dlg;
  function build() {
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    dlg = document.createElement('dialog');
    dlg.className = 'hl-dlg';
    dlg.innerHTML = `
<form method="dialog" id="hlForm">
 <h2>Location</h2>
 <p class="hl-sub">Used by every screen: Flights and Weather.</p>
 <div class="hl-f"><label for="hlQ">Search for a place</label>
  <div class="hl-row"><input id="hlQ" placeholder="Address, city or ZIP code" autocomplete="off"><button class="hl-btn" type="button" id="hlGo">Search</button></div>
 </div>
 <div class="hl-res" id="hlRes"></div>
 <div class="hl-or">or</div>
 <div class="hl-f"><button class="hl-btn" type="button" id="hlGeo">Use this device's location</button></div>
 <div class="hl-two">
  <div class="hl-f"><label for="hlLat">Latitude</label><input id="hlLat" inputmode="decimal"></div>
  <div class="hl-f"><label for="hlLon">Longitude</label><input id="hlLon" inputmode="decimal"></div>
 </div>
 <div class="hl-f"><label for="hlName">Name it</label><input id="hlName" maxlength="40" placeholder="e.g. Home"><span class="hl-hint">Shown at the top of each screen. Leave blank to use the neighborhood name.</span></div>
 <p class="hl-hint" id="hlMsg" aria-live="polite"></p>
 <div class="hl-acts"><button class="hl-btn" type="button" id="hlCancel">Cancel</button><button class="hl-btn pri" type="submit">Save</button></div>
</form>`;
    document.body.appendChild(dlg);
    const $ = id => dlg.querySelector('#' + id);
    const msg = t => { $('hlMsg').textContent = t || ''; };

    async function search() {
      const q = $('hlQ').value.trim();
      if (!q) return;
      msg('Searching…'); $('hlRes').innerHTML = '';
      try {
        const r = await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=5&q=' + encodeURIComponent(q), { headers: { 'Accept': 'application/json' } });
        const list = await r.json();
        if (!list.length) { msg('Nothing found. Try adding the city or state.'); return; }
        msg('Pick one:');
        $('hlRes').innerHTML = list.map((p, i) => {
          const a = p.address || {};
          const short = p.name || a.neighbourhood || a.suburb || a.city || a.town || a.village || p.display_name.split(',')[0];
          return `<button type="button" data-i="${i}"><b>${esc(short)}</b><span>${esc(p.display_name)}</span></button>`;
        }).join('');
        $('hlRes').querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
          const p = list[+b.dataset.i];
          $('hlRes').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
          $('hlLat').value = (+p.lat).toFixed(4);
          $('hlLon').value = (+p.lon).toFixed(4);
          if (!$('hlName').dataset.typed) $('hlName').value = b.querySelector('b').textContent;
          msg('Got it. Press Save.');
        }));
      } catch (e) { msg('Couldn’t search right now. You can type coordinates instead.'); }
    }
    $('hlGo').addEventListener('click', search);
    $('hlQ').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); search(); } });
    $('hlName').addEventListener('input', () => { $('hlName').dataset.typed = '1'; });
    $('hlGeo').addEventListener('click', () => {
      if (!navigator.geolocation) { msg('This browser can’t share its location. Search or type coordinates instead.'); return; }
      msg('Finding you…');
      navigator.geolocation.getCurrentPosition(pos => {
        $('hlLat').value = pos.coords.latitude.toFixed(4);
        $('hlLon').value = pos.coords.longitude.toFixed(4);
        msg('Got it. Press Save.');
      }, () => msg('Location was blocked. Search or type coordinates instead.'), { timeout: 10000 });
    });
    $('hlCancel').addEventListener('click', () => dlg.close());
    $('hlForm').addEventListener('submit', async e => {
      e.preventDefault();
      const lat = parseFloat($('hlLat').value), lon = parseFloat($('hlLon').value);
      if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180) || isNaN(lat) || isNaN(lon)) { msg('Those coordinates don’t look right.'); return; }
      const c = read();
      const moved = lat !== +c.lat || lon !== +c.lon;
      const place = $('hlName').value.trim().slice(0, 40);
      let auto = moved ? '' : c.auto;
      if (!place && !auto) { msg('Saving…'); auto = await nearby(lat, lon); }
      write({ lat, lon, place, auto });
      dlg.close();
      if (window.self !== window.top) { try { window.parent.postMessage({ homeScreen: true, locationChanged: true }, '*'); return; } catch (err) {} }
      location.reload();
    });
  }

  function open() {
    if (!dlg) build();
    const c = read();
    const $ = id => dlg.querySelector('#' + id);
    $('hlQ').value = ''; $('hlRes').innerHTML = ''; $('hlName').dataset.typed = '';
    $('hlLat').value = (+c.lat).toFixed(4); $('hlLon').value = (+c.lon).toFixed(4);
    $('hlName').value = c.place || '';
    $('hlMsg').textContent = '';
    dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', '');
    setTimeout(() => $('hlQ').focus(), 50);
  }

  function paint() {
    const n = nameOf(read());
    document.querySelectorAll('[data-location-name]').forEach(el => { el.textContent = n; });
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-location]');
    if (b) { e.preventDefault(); open(); }
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paint); else paint();

  window.HomeLocation = { get: read, open, name: () => nameOf(read()) };
})();
