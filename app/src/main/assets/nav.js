// TV remote for Hotstar's desktop site. Arrows move a ring, OK opens, Left past the first card reaches the side menu.
// In the player: OK play/pause, left/right 10 s, up/down reach the player's own buttons, Back leaves them.
(() => {
  if (window.top !== window || window.__nav) return;
  window.__nav = 1;
  // Hotstar's cards are plain boxes; data-testid=action is the part that takes the click
  const SEL = '[data-testid=action],a[href],button,input,textarea,select,[role=button],[role=tab],[role=option],[role=menuitem]';
  const DIRS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
  let cur = null, lastMain = null, path = '', controlsAt = 0;
  let row = null;               // the card in a carousel by number: Hotstar reuses 15 slots for a whole row, so an element is no address
  let dlg = null, behind = null, lastBox = null, hovered = null;
  let auto = false;             // the ring was placed by us and no key pressed since: it may still move to Watch

  const ring = document.createElement('div');
  ring.style.cssText = 'position:fixed;z-index:2147483647;pointer-events:none;box-sizing:border-box;border:3px solid #fff;border-radius:8px;display:none';
  const box = e => e.getBoundingClientRect();
  const side = e => !!e.closest('[data-testid=sideNav],aside');
  const typing = e => !!e && (e.tagName === 'TEXTAREA' || (e.tagName === 'INPUT' && !/^(checkbox|radio|button|submit)$/.test(e.type)));
  const video = () => /\/watch\/?$/.test(location.pathname) && [...document.querySelectorAll('video')].sort((a, b) => b.videoWidth * b.clientWidth - a.videoWidth * a.clientWidth)[0];
  const seen = e => e.isConnected && box(e).width > 0 && e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  // The remote drives the player's buttons only while they are on screen; the first 700 ms are for them to appear
  const inControls = () => controlsAt > 0 && (Date.now() - controlsAt < 700 || !!(cur && seen(cur)));
  // A title opened from a row is drawn over the page (modalOverlay) without saying it is a dialog
  // An open Quality or Audio list sits inside its own button, so it counts as a pop-up too
  const menu = () => [...document.querySelectorAll('[data-testid=player-menu]')].find(m => m.querySelector('button'));
  const dialog = () => [...document.querySelectorAll('[role=dialog],[aria-modal=true],[data-testid=modalOverlay]'), menu()].filter(Boolean)
    .filter(d => box(d).width > 100 && d.checkVisibility({ opacityProperty: true, visibilityProperty: true })).pop() || null;

  // ---- Carousels (Swiper, some with recycled slots) ----
  const swiperOf = e => { const c = e.closest('.swiper-slide') && e.closest('.swiper,.swiper-container'); return c && c.swiper && c.swiper.slidesGrid && e.closest('.swiper-slide').querySelector(SEL) === e ? c.swiper : null; };   // one card per slide: the big banner's slides hold buttons
  const slides = sw => [...sw.el.querySelectorAll('.swiper-slide')].filter(x => x.closest('.swiper,.swiper-container') === sw.el);
  function number(sw, slide) {      // from where it stands: slot order means nothing
    const x = box(slide).left - box(sw.el).left - sw.translate, g = sw.slidesGrid;
    let best = 0;
    for (let i = 1; i < g.length; i++) if (Math.abs(g[i] - x) < Math.abs(g[best] - x)) best = i;
    return best;
  }
  const cardAt = (sw, i) => { const sl = slides(sw).find(x => box(x).width && number(sw, x) === i); return sl && sl.querySelector(SEL); };
  const inRow = (sw, e) => { const r = box(e), c = box(sw.el); return r.left >= c.left - 4 && r.right <= Math.min(c.right, innerWidth) + 4; };
  let wait = 0;
  function toCard(sw, i) {
    row = { sw, i };
    clearInterval(wait);
    let e = cardAt(sw, i);
    if (e && inRow(sw, e)) return show(e);
    sw.slideTo(i, 0);
    let tries = 0;                  // the slots are filled a moment later
    const look = () => { e = cardAt(sw, i); if ((e && inRow(sw, e)) || ++tries > 20) { clearInterval(wait); if (e) show(e); wait = 0; } };
    wait = setInterval(look, 40); look();
  }

  function hover(e) {               // the side menu shows its names only under a mouse
    if (hovered === e) return;
    const tell = (el, type) => el.dispatchEvent(new MouseEvent(type, { bubbles: true }));   // the menu listens higher up
    if (e) tell(e, 'mouseenter');
    else if (hovered.isConnected) tell(hovered, 'mouseleave');
    hovered = e;
    for (const t of [30, 120, 300]) setTimeout(draw, t);
  }

  function draw() {
    if (row && row.sw.el && row.sw.el.isConnected) { const e = cardAt(row.sw, row.i); if (e) cur = e; }
    const r = cur && cur.isConnected && box(cur);
    if (!r || !r.width || (video() && !inControls() && !dialog())) { ring.style.display = 'none'; return; }
    lastBox = r;
    if (!ring.isConnected) document.documentElement.appendChild(ring);
    const s = side(cur), l = s ? 12 : r.left - 4, w = s ? Math.max(r.right - 8, 84) - 12 : r.width + 8;
    Object.assign(ring.style, { display: 'block', left: l + 'px', top: (s ? r.top + 2 : r.top - 4) + 'px', width: w + 'px', height: (s ? r.height - 4 : r.height + 8) + 'px',
      borderRadius: s ? '24px' : '8px', background: s ? 'rgba(255,255,255,.18)' : 'none' });
  }

  function targets() {
    const all = [...(dialog() || document).querySelectorAll(SEL)].filter(e => { const r = box(e); return r.width * r.height < innerWidth * innerHeight * 0.8; });
    const set = new Set(all), out = [], open = menu(), under = open && dialog() === open ? box(open).bottom - 8 : -Infinity;   // a list's own heading is no choice
    for (const e of all) {
      const r = box(e);
      if (r.width < 16 || r.height < 16 || e.disabled || r.top < under) continue;
      if (e.querySelector('[aria-label="Current position"]') || e.getAttribute('aria-label') === 'Current position') continue;   // seek bar: OK would jump to its middle
      if (e.querySelector('[data-testid=tray-header-composite-wrapper]')) continue;   // a row's heading: an extra press on every row
      let p = e.parentElement;
      while (p && !set.has(p)) p = p.parentElement;
      if (p) continue;                                               // the outer one is the target
      if (e.tagName === 'BUTTON' && e.closest('[data-testid=lt-tray-id]') && !e.closest('.swiper-slide') &&
        !(e.innerText || e.getAttribute('aria-label') || '').trim()) continue;   // a row's scroll arrow, for mice
      if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      out.push([e, r]);
    }
    return out;
  }

  function show(e) {
    const sw = swiperOf(e);
    row = sw ? { sw, i: number(sw, e.closest('.swiper-slide')) } : null;
    if (sw && !inRow(sw, e) && !wait) return toCard(sw, row.i);
    clearInterval(wait); wait = 0;
    cur = e;
    if (!side(e)) lastMain = e;
    hover(side(e) ? e : null);
    const r = box(e);
    if (!side(e) && (r.top < 60 || r.bottom > innerHeight - 60)) e.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
    if (typing(e)) e.focus({ preventScroll: true });
    else if (typing(document.activeElement)) document.activeElement.blur();
    draw();
  }

  function pick(dir, list, f) {
    const horiz = dir === 'left' || dir === 'right';
    let near = Infinity, hits = [];
    for (const [e, r] of list) {
      if (e === cur) continue;
      const gap = { left: f.left - r.right, right: r.left - f.right, up: f.top - r.bottom, down: r.top - f.bottom }[dir];
      if (gap < -12) continue;
      if (horiz && Math.min(r.bottom, f.bottom) - Math.max(r.top, f.top) < Math.min(r.height, f.height) * 0.4) continue;   // same row only
      hits.push([e, r, gap]);
      near = Math.min(near, gap);
    }
    // The nearest row, then the card in it closest to straight above or below
    const mid = f.left + f.width / 2;
    const off = r => horiz ? 0 : Math.max(0, r.left - mid, mid - r.right);
    hits = hits.filter(h => h[2] <= near + 40).sort((a, b) => horiz ? a[2] - b[2] : off(a[1]) - off(b[1]));
    return hits[0] && hits[0][0];
  }

  // "Who is watching?": the ring starts on the profile chosen last, and at launch it is chosen again without asking
  const PROFILE = '[data-testid=profile-wrapper-id] [role=button]', who = e => e.innerText.trim(), LAST = '__lastProfile';
  const profile = l => { const p = l.filter(([e]) => e.matches(PROFILE)); return p.find(([e]) => who(e) === localStorage[LAST]) || p[0]; };
  addEventListener('click', e => { const p = e.target.closest && e.target.closest(PROFILE); if (p) localStorage[LAST] = who(p); }, true);
  function repick() {      // a key pressed since launch means the user came here to switch
    const p = !sessionStorage.__key && localStorage[LAST] && [...document.querySelectorAll(PROFILE)].find(e => who(e) === localStorage[LAST]);
    if (p) { sessionStorage.__key = 1; press(p); }
  }
  const main = l => profile(l) || l.find(([e]) => /^(watch|play|resume|continue|subscribe)/i.test((e.innerText || '').trim()));
  const onScreen = () => targets().filter(([e, r]) => !side(e) && r.bottom > 0 && r.top < innerHeight && r.left >= 0 && r.left < innerWidth);
  function first() {
    const list = onScreen();
    const best = list.find(([e]) => typing(e)) || main(list) || list.find(([e]) => (e.innerText || '').trim()) || (dlg ? null : list[0]);
    if (best) { show(best[0]); auto = true; }
  }

  // The thing under the ring went away: the nearest one left, or a new page's first
  let lost = 0;
  function recover(patient) {
    const list = path === location.pathname && lastBox ? targets().filter(([e, r]) => !side(e) && r.bottom > 0 && r.top < innerHeight) : [];
    const d = r => Math.hypot(r.left - lastBox.left, r.top - lastBox.top);
    list.sort((a, b) => d(a[1]) - d(b[1]));
    // The banner's button is gone for a moment each time it turns: wait for it before going elsewhere
    if (patient && list.length && d(list[0][1]) > 60 && ++lost < 5) return;
    lost = 0; path = location.pathname; row = null;
    if (!list.length) return first();
    const was = auto; show(list[0][0]); auto = was;
  }

  // A pop-up takes the ring when it opens, and gives it back to the same card when it closes
  function sync() {
    const d = dialog();
    if (d === dlg) return;
    if (d && !dlg) behind = { cur, row };
    dlg = d; cur = row = null; path = location.pathname; lastBox = null;
    clearInterval(wait); wait = 0; hover(null);
    if (!d && behind) {
      const b = behind; behind = null;
      if (b.row && b.row.sw.el && b.row.sw.el.isConnected && box(b.row.sw.el).width) return toCard(b.row.sw, b.row.i);
      if (b.cur && b.cur.isConnected && box(b.cur).width) return show(b.cur);
    }
    first();
  }

  function move(dir) {
    if ((dir === 'left' || dir === 'right') && row && row.sw.el && row.sw.el.isConnected) {   // within a row: by number, also while it still scrolls
      const i = row.i + (dir === 'right' ? 1 : -1), n = row.sw.slidesGrid.length;
      if (i >= n) return;
      if (i >= 0) return toCard(row.sw, i);
    }
    if (!cur || !cur.isConnected || !box(cur).width) return recover();
    const all = targets(), f = box(cur), inSide = side(cur);
    if (inSide && dir === 'right') { const m = lastMain; return m && m.isConnected && box(m).width && box(m).bottom > 0 && box(m).top < innerHeight ? show(m) : first(); }
    const same = all.filter(([e]) => side(e) === inSide);
    let next = pick(dir, same, f);
    if (!next && dir === 'left' && !inSide) {
      const menu = all.filter(([e]) => side(e));
      next = (menu.find(([e]) => new URL(e.href || location.href).pathname === location.pathname) || menu[0] || [])[0];
    }
    if (next) return show(next);
    if (!inSide && (dir === 'up' || dir === 'down')) {   // rows below load as the page nears them
      (dlg || window).scrollBy({ top: (dir === 'up' ? -0.6 : 0.6) * innerHeight, behavior: 'instant' });
      setTimeout(draw, 50);
    }
  }

  function press(e) {
    const r = box(e), x = r.left + r.width / 2, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y);
    (hit && e.contains(hit) ? hit : e).dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, clientX: x, clientY: y }));
    for (const t of [60, 200, 500]) setTimeout(() => { sync(); draw(); }, t);   // a list or pop-up it opened gets the ring at once
  }

  function wake(v) {   // the player shows its buttons when a mouse moves
    const r = box(v), at = { bubbles: true, clientX: r.width / 2 + Math.random() * 20, clientY: r.height / 2 };
    const on = document.elementFromPoint(at.clientX, at.clientY) || v;
    on.dispatchEvent(new PointerEvent('pointermove', at)); on.dispatchEvent(new MouseEvent('mousemove', at));
  }

  function player(key, v) {
    const jump = s => { v.currentTime = Math.max(0, v.currentTime + s); wake(v); };
    if (key === 'Enter' || key === 'MediaPlayPause') { v.paused ? v.play() : v.pause(); wake(v); }
    else if (key === 'MediaPlay') v.play();
    else if (key === 'MediaPause' || key === 'MediaStop') v.pause();
    else if (key === 'ArrowLeft' || key === 'MediaRewind') jump(-10);
    else if (key === 'ArrowRight' || key === 'MediaFastForward') jump(10);
    else if (key === 'ArrowUp' || key === 'ArrowDown') {
      wake(v); controlsAt = Date.now(); cur = null;
      setTimeout(() => {         // Up: the top bar with Quality and Audio. Down: the bottom row
        const l = targets().sort((a, b) => a[1].top - b[1].top), edge = key === 'ArrowUp' ? l[0] : l[l.length - 1];
        const line = l.filter(([, r]) => edge && Math.abs(r.top + r.height / 2 - edge[1].top - edge[1].height / 2) < 30).sort((a, b) => a[1].left - b[1].left);
        if (line[0]) show(line[0][0]);
      }, 300);
    } else return false;
    return true;
  }

  addEventListener('keydown', e => {
    sync(); auto = false; sessionStorage.__key = 1;
    const v = video(), dir = DIRS[e.key], done = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (v && !dialog() && (!inControls() || e.key.startsWith('Media'))) { if (player(e.key, v)) done(); return; }
    if (v) { controlsAt = Date.now(); wake(v); }
    if (dir) {
      if (typing(document.activeElement) && (dir === 'left' || dir === 'right') && document.activeElement.value) return;
      done(); move(dir);
    } else if (e.key === 'Enter') {
      if (typing(cur) && document.activeElement === cur) return;     // the TV keyboard's own key
      done();
      if (cur && cur.isConnected) press(cur); else first();
    }
  }, true);

  // Back, asked by the app first: a pop-up closes, then the player's buttons go away
  window.__fpBack = () => {
    auto = false;
    const d = dialog();
    if (d && d === menu()) { d.click(); controlsAt = Date.now(); return true; }
    if (d) {
      const x = [...d.querySelectorAll('button,[role=button]')].find(b => /close|not now|cancel|later/i.test((b.getAttribute('aria-label') || '') + b.innerText));
      if (x) x.click();             // a title over the page has none: going back closes it
      return !!x;
    }
    if (video() && inControls()) { controlsAt = 0; draw(); return true; }
    // On a page of the side menu Back goes to the menu first, as on YouTube's TV app; Back in the menu leaves
    const here = !video() && !(cur && side(cur)) && [...document.querySelectorAll('[data-testid=sideNav] a')].find(a => a.pathname === location.pathname);
    if (here) { show(here.closest('[data-testid=action]') || here); return true; }
    return false;
  };

  addEventListener('scroll', draw, { passive: true, capture: true });
  // A box the site itself put the caret in (login number, OTP) is where the user is
  addEventListener('focusin', e => { if (typing(e.target) && box(e.target).width) { cur = lastMain = e.target; row = null; draw(); } }, true);
  setInterval(() => {
    const a = document.activeElement;
    if (typing(a) && cur !== a && box(a).width) { cur = lastMain = a; row = null; }
    sync(); repick();
    if (!wait && (!cur || !cur.isConnected || !box(cur).width) && !(video() && !dlg) && document.body) recover(true);
    if (auto && !(main([[cur]]))) { const m = main(onScreen()); if (m) { show(m[0]); auto = true; } }
    draw();
  }, 400);
  // Hotstar hides its buttons after 3 s, too soon to look and choose from a sofa: hold them for 8 s after each key
  setInterval(() => { const v = video(); if (v && controlsAt && Date.now() - controlsAt < 5500) wake(v); }, 1000);
  setInterval(() => { if (controlsAt && video()) { if (!inControls() && !dialog()) controlsAt = 0; draw(); } }, 80);   // the ring leaves with the buttons
  addEventListener('popstate', () => { for (const t of [50, 150, 300]) setTimeout(() => { sync(); draw(); }, t); });
})();
