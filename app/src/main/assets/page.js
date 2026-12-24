// WebView before Chromium 105 has no checkVisibility
if (!Element.prototype.checkVisibility) Element.prototype.checkVisibility = function () {
  if (!this.getClientRects().length || getComputedStyle(this).visibility !== 'visible') return false;
  for (let e = this; e; e = e.parentElement) if (getComputedStyle(e).opacity === '0') return false;
  return true;
};
// Runs before Hotstar's own scripts: smaller pictures, no motion, no background trailers, skip buttons pressed.
(() => {
  if (window.top !== window || window.__js) return;
  window.__js = 1;

  // Motion ends at once instead of never running, so code waiting for an animation's end still goes on
  const css = () => {
    const st = document.createElement('style');
    st.textContent = '*,*::before,*::after{animation-duration:1ms!important;animation-delay:0s!important;animation-iteration-count:1!important;' +
      'transition-duration:1ms!important;transition-delay:0s!important;scroll-behavior:auto!important;backdrop-filter:none!important}' +
      '[data-testid=bbtype-image]:has([data-testid=ad-details]){display:none!important}';   // the advert banner on home
    document.documentElement.appendChild(st);
  };
  document.documentElement ? css() : new MutationObserver((_, o) => { if (document.documentElement) { o.disconnect(); css(); } }).observe(document, { childList: true });
  const mm = window.matchMedia;
  window.matchMedia = function (q) {
    const m = mm.apply(this, arguments);
    if (/prefers-reduced-motion/i.test(q)) Object.defineProperty(m, 'matches', { get: () => /reduce/i.test(q) });
    return m;
  };

  // Hotstar's picture server resizes by URL. A decoded picture costs width x height x 4 bytes, so ask for fewer pixels
  // ponytail: 0.65 and 960 are picked by eye for a sofa distance; raise them if posters look soft
  const small = u => typeof u !== 'string' ? u : u.replace(/(\/image\/upload\/[^\s\/]*?)q_\d+,w_(\d+)/g,
    (_, a, w) => a + 'q_70,w_' + Math.max(120, Math.min(960, Math.round(w * 0.65))));
  window.__small = small;
  for (const C of [HTMLImageElement, HTMLSourceElement]) for (const p of ['src', 'srcset']) {
    const d = Object.getOwnPropertyDescriptor(C.prototype, p);
    if (d) Object.defineProperty(C.prototype, p, { ...d, set(v) { d.set.call(this, small(v)); } });
  }
  const setA = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function (n, v) { return setA.call(this, n, /^(src|srcset|imagesrcset)$/i.test(n) ? small(v) : v); };

  // Only the real player page may play. Trailers behind home and title pages are refused and their buffers dropped
  const watching = () => /\/watch\/?$/.test(location.pathname);
  const play = HTMLMediaElement.prototype.play;
  const stop = v => {
    v.autoplay = false; v.pause();
    if (v.src || v.srcObject) { v.removeAttribute('src'); v.srcObject = null; v.load(); }
  };
  HTMLMediaElement.prototype.play = function () {
    if (watching()) return play.apply(this, arguments);
    stop(this);
    return Promise.reject(new DOMException('Autoplay is off', 'NotAllowedError'));
  };
  document.addEventListener('play', e => { if (!watching()) stop(e.target); }, true);

  // Hotstar's player is Shaka and keeps up to 50 s of video. Our limits are put back after each of its own settings
  // ponytail: 20 s ahead suits home Wi-Fi; raise bufferingGoal if films stop to load
  const LIMITS = { streaming: { bufferingGoal: 20, bufferBehind: 5 } };
  let hs;
  Object.defineProperty(window, 'HSPlayer', {
    configurable: true, enumerable: true, get: () => hs,
    set(v) {
      hs = v;
      const P = v && v.shaka && v.shaka.Player && v.shaka.Player.prototype;
      if (!P || P.__js) return;
      P.__js = 1;
      const { configure, load } = P;
      P.configure = function () { const r = configure.apply(this, arguments); configure.call(this, LIMITS); return r; };
      P.load = function () { window.__shaka = this; configure.call(this, LIMITS); return load.apply(this, arguments); };
    },
  });

  // Press Skip buttons once the site shows and enables them
  const SKIP = /^skip( (ad|ads|intro|recap))?$/i;
  setInterval(() => {
    if (!watching()) return;
    for (const b of document.querySelectorAll('button,[role=button]')) {
      if (!SKIP.test((b.innerText || b.getAttribute('aria-label') || '').trim()) || b.disabled || b.getAttribute('aria-disabled') === 'true') continue;
      if (b.checkVisibility({ opacityProperty: true, visibilityProperty: true })) { b.click(); break; }
    }
  }, 1000);
})();
