// Talk screen: the bottom bar slides away while you scroll down the prices and comes back when you scroll up.
export function watch(scroller, dock) {
  if (!scroller || !dock || scroller._dock) return;
  let last = scroller.scrollTop;
  scroller._dock = () => {
    const y = scroller.scrollTop;
    if (y > last + 8 && y > 60) dock.classList.add('hide');
    else if (y < last - 8 || y <= 0) dock.classList.remove('hide');
    last = y;
  };
  scroller.addEventListener('scroll', scroller._dock, { passive: true });
}
export function show(dock) { dock?.classList.remove('hide'); }
