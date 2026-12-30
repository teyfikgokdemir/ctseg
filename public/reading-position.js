/* Essential, per-tab navigation state: no cookies, analytics or network requests. */
(() => {
  const historyKey = 'ctsegReadingPosition';
  const transferKey = 'ctseg:reading-position:v1';
  const nav = performance.getEntriesByType('navigation')[0];
  const isReload = nav?.type === 'reload';
  const normalizedPath = (path) => path.replace(/\/+$/, '') || '/';
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const maxScroll = () => Math.max(0, document.documentElement.scrollHeight - innerHeight);
  const headerOffset = () => {
    const header = document.querySelector('header');
    return header && ['sticky','fixed'].includes(getComputedStyle(header).position)
      ? Math.min(header.getBoundingClientRect().height + 8, innerHeight / 3) : 8;
  };
  const sections = () => [...document.querySelectorAll('main > section, main > article, main > div > section, footer')]
    .filter(el => el.getBoundingClientRect().height > 0);
  const safeToken = (token) => typeof token === 'string' && /^[a-zA-Z][a-zA-Z0-9_-]{0,95}$/.test(token);
  const signature = (el) => [...el.classList]
    .filter(token => safeToken(token) && !['section','container','prose','active','is-open','open'].includes(token))
    .sort().join(' ');
  const capture = () => {
    const y = Math.max(0, scrollY);
    const offset = headerOffset();
    const candidates = sections();
    const element = candidates.find(el => {
      const b = el.getBoundingClientRect();
      return b.top <= offset && b.bottom > offset;
    });
    let anchor = null;
    if (element) {
      const bounds = element.getBoundingClientRect();
      const key = signature(element);
      anchor = {
        id: safeToken(element.id) ? element.id : '',
        key,
        occurrence: candidates.filter(el => signature(el) === key).indexOf(element),
        fraction: clamp((offset - bounds.top) / Math.max(1, bounds.height), 0, 1)
      };
    }
    return { y, width:innerWidth, ratio:clamp(y / Math.max(1, maxScroll()), 0, 1), anchor };
  };
  const valid = (value) => value && Number.isFinite(value.y) && value.y >= 0 &&
    Number.isFinite(value.ratio) && Number.isFinite(value.width);
  let timer;
  let restoring = false;
  const save = () => {
    if (restoring) return;
    try {
      const old = history.state;
      if (old !== null && (typeof old !== 'object' || Array.isArray(old))) return;
      history.replaceState({ ...(old || {}), [historyKey]:capture() }, '');
    } catch {}
  };
  const queue = () => {
    clearTimeout(timer);
    timer = setTimeout(save, 160);
  };
  const localizedLink = 'a[data-locale-option],a[data-footer-locale],a[data-trade-locale],.he-lang a[hreflang]';
  // A long language dropdown or a mobile menu may itself move the document
  // as the browser scrolls the chosen option into view. Save the actual reading
  // position when the menu is opened, not that incidental menu scroll.
  let menuPosition = null;
  const menuOpeners = '[data-language-toggle],[data-menu-toggle],[data-trade-menu-toggle]';
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const clicked = event.target instanceof Element ? event.target : null;
    const opener = clicked?.closest(menuOpeners);
    if (opener) {
      menuPosition = opener.getAttribute('aria-expanded') === 'true' ? null : { opener, position:capture() };
      return;
    }
    const link = clicked?.closest(localizedLink);
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const target = new URL(link.href, location.href);
    if (target.origin !== location.origin || target.hash || target.search) return;
    const menuLink = link.matches('[data-locale-option],[data-trade-locale]') && !link.matches('[data-footer-locale]');
    const position = menuLink && menuPosition?.opener.isConnected &&
      menuPosition.opener.getAttribute('aria-expanded') === 'true' ? menuPosition.position : capture();
    menuPosition = null;
    try {
      sessionStorage.setItem(transferKey, JSON.stringify({
        target:normalizedPath(target.pathname), expires:Date.now() + 30000, position
      }));
    } catch {}
  }, true);
  let saved = null;
  let translated = false;
  try {
    const raw = sessionStorage.getItem(transferKey);
    sessionStorage.removeItem(transferKey);
    const transfer = raw ? JSON.parse(raw) : null;
    if (nav?.type === 'navigate' && !location.hash && !location.search &&
        transfer?.target === normalizedPath(location.pathname) && transfer.expires > Date.now() && valid(transfer.position)) {
      saved = transfer.position;
      translated = true;
    }
  } catch {}
  if (!saved && isReload && valid(history.state?.[historyKey])) saved = history.state[historyKey];
  const destination = (position) => {
    if (!translated && Math.abs(position.width - innerWidth) < 2) return position.y;
    if (position.y < 2) return 0;
    if (position.ratio >= .998) return maxScroll();
    const candidates = sections();
    const anchor = position.anchor;
    if (anchor && Number.isFinite(anchor.fraction)) {
      const idMatch = safeToken(anchor.id) && candidates.find(el => el.id === anchor.id);
      const match = idMatch || (anchor.key && candidates.filter(el => signature(el) === anchor.key)[anchor.occurrence]);
      if (match) {
        const bounds = match.getBoundingClientRect();
        return scrollY + bounds.top + clamp(anchor.fraction,0,1)*bounds.height - headerOffset();
      }
    }
    return position.ratio * maxScroll();
  };
  if (saved) {
    restoring = true;
    const previous = history.scrollRestoration;
    try { history.scrollRestoration = 'manual'; } catch {}
    let stopped = false;
    const apply = () => {
      if (stopped) return;
      const value = Math.round(clamp(destination(saved),0,maxScroll()));
      if (Math.abs(scrollY-value) > 1) window.scrollTo({top:value,behavior:'instant'});
    };
    const stop = () => {
      if (stopped) return;
      stopped = true;
      restoring = false;
      try { history.scrollRestoration = previous || 'auto'; } catch {}
      for (const type of ['wheel','touchstart','pointerdown','keydown']) window.removeEventListener(type,stop,true);
      save();
    };
    for (const type of ['wheel','touchstart','pointerdown','keydown']) window.addEventListener(type,stop,{capture:true,passive:true});
    apply();
    requestAnimationFrame(() => requestAnimationFrame(apply));
    window.addEventListener('load',apply,{once:true});
    document.fonts?.ready.then(apply).catch(()=>{});
    // A short settling period handles layout changes without fighting the visitor.
    setTimeout(() => { apply(); stop(); }, 1200);
    window.addEventListener('pagehide',stop,{once:true});
  }
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('pagehide',() => { clearTimeout(timer); save(); });
  document.addEventListener('visibilitychange',() => { if (document.visibilityState === 'hidden') save(); });
})();
