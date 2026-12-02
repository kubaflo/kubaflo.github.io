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
    if (v === last || !window.DotNet) return;
    last = v;
    const a = v === 'none' ? [0, -1, 0, 0, 0] : v.split(',').map(Number);
    DotNet.invokeMethodAsync('Krzyzowki.Ui', 'OnBannerRect', ...a).catch(() => { last = ''; });
  }
  const kick = () => { if (!queued) { queued = true; requestAnimationFrame(measure); } };
  document.addEventListener('scroll', kick, true);
  window.addEventListener('resize', kick);
  new MutationObserver(kick).observe(document.documentElement, { childList: true, subtree: true });
  setInterval(kick, 700);
})();
