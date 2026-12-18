// Each menu is a native disclosure. Keep the same links accessible without JS.
(() => {
  'use strict';
  const header = document.querySelector('.jv-head');
  if (!header) return;
  const items = [...header.querySelectorAll('details')];
  function close(except) {
    for (const item of items) if (item !== except) item.open = false;
  }
  header.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const open = items.find(item => item.open);
    if (open) { close(); open.querySelector('summary').focus(); }
  });
  document.addEventListener('click', e => close(e.target.closest('a') ? null : e.target.closest('.jv-head details')));
  document.addEventListener('focusin', e => close(e.target.closest('.jv-head details')));
  matchMedia('(max-width:965px)').addEventListener('change', () => close());

  const skip = document.querySelector('.jv-skip');
  if (skip) skip.addEventListener('click', e => {
    const page = document.querySelector('main.page.on');
    if (page) {
      e.preventDefault();
      page.tabIndex = -1;
      page.focus({preventScroll:true});
      page.scrollIntoView();
    }
  });
  // Shared guides and policies have one canonical URL. Carry only the market,
  // without cookies, saved form data or location-based redirects.
  const shared = header.dataset.shared === 'true';
  const market = new URLSearchParams(location.search).get('market');
  const uk = shared ? market === 'uk' : header.dataset.market === 'uk';
  if (shared && uk) {
    document.querySelectorAll('a[data-local]').forEach(a => {
      a.setAttribute('href', a.getAttribute('href').replace(/^\/us\//, '/'));
    });
    header.querySelector('.jv-market span').textContent = 'UK';
    header.querySelector('.jv-market summary').setAttribute('aria-label','Change region, United Kingdom');
    header.querySelectorAll('[data-edition]').forEach(a => {
      if (a.dataset.edition === 'uk') a.setAttribute('aria-current','true');
      else a.removeAttribute('aria-current');
    });
  }
  if (uk) {
    for (const a of document.querySelectorAll('a[href^="/guides/"],a[href^="/terms/"],a[href^="/privacy/"]')) {
      if (a.hasAttribute('data-edition')) continue;
      const url = new URL(a.href);
      url.searchParams.set('market','uk');
      a.href = url.href;
    }
  }
  // Preserve only non-personal choices on the corresponding regional page.
  if (!shared) {
    document.querySelectorAll('a[data-edition],a.switch[hreflang]').forEach(a => {
      const dest = new URL(a.href), from = new URLSearchParams(location.search);
      for (const key of ['interest','days','pace','focus','guide']) {
        for (const v of from.getAll(key)) {
          if (/^[a-z0-9-]{1,85}$/.test(v)) dest.searchParams.append(key,v);
        }
      }
      a.href = dest.href;
    });
  }
})();
