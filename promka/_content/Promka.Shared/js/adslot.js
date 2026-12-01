// Phone app: a real AdMob ad is a native view on top of the web page. This keeps it over the "Reklama" card:
// every frame the card moves (scroll, resize, the talk bar sliding), it reports where the card is and which part
// of the screen it may draw in (the scrolling area, minus the talk bar), so the ad never covers the menus.
export function track(el, dotnet) {
  if (!el || el._untrack) return;
  const scroller = el.closest('.scr') ?? document.scrollingElement;
  const screen = el.closest('.screen');
  let raf = 0, last = '';
  const send = () => {
    raf = 0;
    const r = el.getBoundingClientRect(), s = scroller.getBoundingClientRect();
    let bottom = s.bottom;
    const dock = screen?.querySelector('.talkdock');
    if (dock && !dock.classList.contains('hide')) bottom = Math.min(bottom, dock.getBoundingClientRect().top);
    const args = [r.x, r.y, r.width, r.height, s.x, s.y, s.width, Math.max(0, bottom - s.y)];
    const key = args.map(v => Math.round(v)).join(',');
    if (key === last) return;   // nothing moved
    last = key;
    dotnet.invokeMethodAsync('Moved', ...args);
  };
  const on = () => { if (!raf) raf = requestAnimationFrame(send); };
  scroller.addEventListener('scroll', on, { passive: true });
  window.addEventListener('resize', on);
  screen?.addEventListener('transitionend', on);
  const ro = new ResizeObserver(on); ro.observe(el); ro.observe(scroller);
  // Content above the card can change height (deals loading, answers arriving) without the card itself resizing.
  const tick = setInterval(on, 300);
  send();
  el._untrack = () => {
    scroller.removeEventListener('scroll', on); window.removeEventListener('resize', on);
    screen?.removeEventListener('transitionend', on); ro.disconnect(); clearInterval(tick); if (raf) cancelAnimationFrame(raf);
  };
}
export function untrack(el) { el?._untrack?.(); if (el) el._untrack = null; }
