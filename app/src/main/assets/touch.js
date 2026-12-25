// Phones: fits Hotstar's desktop site to a small screen and to fingers
(() => {
  if (window.top !== window || window.__touch) return;
  window.__touch = 1;

  // Menu at the bottom, banner and rows over the full width
  const css = `@media (max-width:600px){
    html,body,#page-container{overflow-x:clip!important}
    [data-testid$=-nav-id]{top:auto!important;bottom:0!important;width:100%!important;height:56px!important;z-index:50}
    [data-testid=sideNav]{position:static!important;width:100%!important;max-width:none!important;height:56px!important;background:#0f1014!important;opacity:1!important}
    [data-testid=sideNav] nav{flex-direction:row!important;justify-content:space-around;width:100%!important;padding:0!important}
    [data-testid=sideNav] nav>*,[data-testid=sideNav] nav a{width:auto!important}
    [data-testid=sideNav] nav button{margin:0!important}
    [data-testid$=-logo-id]{display:none!important}
    [data-testid^=dt-]{margin-left:0!important}
    [data-testid=lt-tray-id]{margin-left:0!important}
    #page-container:has([data-testid$=-nav-id]){padding-bottom:80px!important}
    [data-testid=masthead-container]>div,[data-testid=masthead-container]>div>[data-testid=action]>div,[data-testid=masthead-container]>div>[data-testid=action]>a>div{margin-left:0!important;min-height:320px!important}
    [data-testid=masthead-container] [data-testid=autoplay-trailer-image-container]{padding-left:0!important;height:231px!important}
    [data-testid=masthead-container] div:has(>[data-testid=masthead-container-content-info-container]){padding-left:16px!important}
    .carousel-indicator{display:none!important}
    [data-testid=explore-template-container]{padding-left:0!important}
    [data-testid=grid]{grid-template-columns:repeat(3,minmax(0,1fr))!important}
    div:has(>[data-testid=profile-wrapper-id]),div:has(>div>[data-testid=profile-wrapper-id]){flex-wrap:wrap;row-gap:32px;justify-content:center;width:100%!important;max-width:100vw!important;margin:0!important}
    div:has(>div>[data-testid=help-settings]){flex-wrap:wrap!important;padding:0 16px}
    div:has(>[data-testid=help-settings]){width:100%!important;gap:12px}
    div:has(>[data-testid=help-settings])>div{flex:1 1 0;min-width:0;padding:0!important}
    div:has(>[data-testid=help-settings]) button{width:100%!important;height:48px!important;padding:0 8px!important;white-space:nowrap}
    div:has(>div>[data-testid=edit-profile-button]){padding:0 16px}
    div:has(>[data-testid=edit-profile-button]){left:auto!important;right:0!important}
    [data-testid=lt-content-id]{padding:0!important;height:auto!important;overflow:visible!important}
    div:has(>div>div>[data-testid=left-section-button]){display:block!important;height:auto!important}
    div:has(>div>div>[data-testid=left-section-button])>div{width:100%!important;max-width:none!important;min-width:0!important;height:auto!important;max-height:none!important;margin:0!important;padding:16px 16px 0!important;overflow:visible!important}
    div:has(>div>div>[data-testid=left-section-button])>div>div{width:100%!important;margin:0 0 16px!important;max-width:none!important;height:auto!important;padding:0!important;overflow:visible!important}
    div:has(>[data-testid=left-section-button]){margin:16px 0 0!important}
    div:has(>div>[data-testid=left-section-button])>div>div button{width:100%!important;min-width:0!important}
    div:has(>div>[data-testid=left-section-button])>div>div button>div:last-child{flex:1;width:auto!important;min-width:0}
    div:has(>div>div>[data-testid=device-manager-log-out-btn]){padding:20px 0!important}
    div:has(>div>[data-testid=device-manager-log-out-btn]){flex:1!important;width:auto!important;min-width:0!important}
    div:has(>div>[data-testid=device-manager-log-out-btn])>div:first-child{flex:1!important;width:auto!important;min-width:0!important}
    [data-testid=lt-tray-id] div:has(>div>[data-testid=add-profile-button]){display:flex!important;overflow-x:auto;zoom:.76;width:100%!important;padding-right:0!important}
    [data-testid=lt-tray-id] div:has(>div>[data-testid=add-profile-button])>div{flex:none}
  }`;
  const add = () => document.documentElement.appendChild(Object.assign(document.createElement('style'), { textContent: css }));
  document.documentElement ? add() : new MutationObserver((_, o) => { if (document.documentElement) { o.disconnect(); add(); } }).observe(document, { childList: true });

  // Rows: fewer and so bigger cards, and they roll with the finger instead of by groups of four
  setInterval(() => {
    if (innerWidth > 600) return;
    for (const e of document.querySelectorAll('[data-testid=tray-container] .swiper-container')) {
      const s = e.swiper;
      if (!s || s.__phone) continue;
      s.__phone = 1;
      Object.assign(s.params, { slidesPerView: s.params.slidesPerView > 4.8 ? 3.2 : 2.2, slidesPerGroup: 1, freeMode: true, breakpoints: undefined });
      s.update();
    }
  }, 300);

  // The desktop player takes every tap as a mouse click, which pauses. The tap that brings up the buttons does only that
  let hidden = false;
  addEventListener('pointerdown', () => {
    const m = document.querySelector('[data-testid=player-menu]');
    hidden = /\/watch\/?$/.test(location.pathname) && !!m && !m.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  }, true);
  addEventListener('click', e => { if (hidden && e.isTrusted) { hidden = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  // Quality and Audio open under a mouse and close on a click, and a finger sends both: keep only the click. The menu would unfold
  addEventListener('mouseenter', e => { if (e.isTrusted && e.target.closest?.('[data-testid=player-menu],[data-testid=sideNav]')) e.stopImmediatePropagation(); }, true);
})();
