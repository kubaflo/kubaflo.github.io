// Reports where the in-content banner slot (.adslot) is, so the app can draw the native banner exactly over it,
// clipped to the scrolling area (never over the header or the tab bar). Hidden while a dialog is open.
(function () {
  let last = '', queued = false;
  function measure() {
    queued = false;
    const s = document.querySelector('.adslot');
    let v = 'none';
    if (s && !document.querySelector('.scrim')) {
      const sc = s.closest('.scroll') || document.body;
      const r = s.getBoundingClientRect(), c = sc.getBoundingClientRect();
      if (r.width > 0) v = [r.left, r.top, r.width, c.top, c.bottom].map(Math.round).join(',');
    }
    // Root cause of the 1.1.0 first-launch error bar: this ran from page load, and on a slow cold first start the call
    // reached .NET before Blazor had attached the page ("Cannot receive IPC messages when no page is attached").
    // Only talk to .NET once the game root (.kz) is rendered, which means the page is attached.
    if (v === last || !window.DotNet || !document.querySelector('.kz')) return;
    last = v;
    const a = v === 'none' ? [0, -1, 0, 0, 0] : v.split(',').map(Number);
    // before Blazor has started, invokeMethodAsync throws synchronously ("No call dispatcher has been set"): try again on the next tick
    try { DotNet.invokeMethodAsync('Krzyzowki.Ui', 'OnBannerRect', ...a).catch(() => { last = ''; }); }
    catch { last = ''; }
  }
  const kick = () => { if (!queued) { queued = true; requestAnimationFrame(measure); } };
  document.addEventListener('scroll', kick, true);
  window.addEventListener('resize', kick);
  new MutationObserver(kick).observe(document.documentElement, { childList: true, subtree: true });
  setInterval(kick, 700);
})();

// Text fields (name, room code, friend code, transfer code): the app's web view does not shrink for the system keyboard,
// so lift the screen by the keyboard height and bring the focused field into view.
(function () {
  const vv = window.visualViewport;
  function lift() {
    const el = document.activeElement, kz = document.querySelector('.kz');
    if (!kz) return;
    const isField = el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA');
    const kb = isField && vv ? Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)) : 0;
    kz.style.paddingBottom = kb > 60 ? kb + 'px' : '';
    if (isField && kb > 60) {
      const sc = el.closest('.scroll');
      if (sc) {
        const r = el.getBoundingClientRect(), c = sc.getBoundingClientRect();
        const target = c.top + (c.height - kb) / 2;
        if (r.bottom > c.bottom - kb - 12 || r.top < c.top) sc.scrollTop += r.top - Math.max(c.top + 12, target - r.height / 2);
      }
      window.scrollTo(0, 0);
    }
  }
  const soon = () => { setTimeout(lift, 60); setTimeout(lift, 400); };
  document.addEventListener('focusin', soon, true);
  document.addEventListener('focusout', soon, true);
  if (vv) vv.addEventListener('resize', soon);
})();
