// Board helpers: pinch to zoom, physical keyboard, keep the cursor in view.
let board = null, dotnet = null, keyHandler = null;
let pinch = null, ro = null;

export function attachBoard(el, ref) {
  board = el; dotnet = ref;
  // QA helper for two-account tests; only on a local dev server
  if (location.hostname === 'localhost') window.kzQa = (n) => ref.invokeMethodAsync('QaType', n);
  el.addEventListener('touchstart', onStart, { passive: false });
  el.addEventListener('touchmove', onMove, { passive: false });
  el.addEventListener('touchend', onEnd);
  keyHandler = (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key.length === 1 || ['Backspace', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.key)) {
      e.preventDefault();
      dotnet.invokeMethodAsync('Key', e.key);
    }
  };
  window.addEventListener('keydown', keyHandler);
  // refit clue text once fonts are in and whenever the board changes size (rotation, zoom, keyboard)
  let t = null;
  ro = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => fitClues(el), 120); });
  ro.observe(el); const cw = el.querySelector('.cw'); if (cw) ro.observe(cw);
  if (document.fonts) document.fonts.ready.then(() => fitClues(el));
}

export function detachBoard() {
  if (keyHandler) window.removeEventListener('keydown', keyHandler);
  if (ro) ro.disconnect(); ro = null;
  keyHandler = null; board = null; dotnet = null;
}

const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
function zoomNow() { return parseFloat(getComputedStyle(board).getPropertyValue('--zoom')) || 1; }
function onStart(e) { if (e.touches.length === 2) { pinch = { d: dist(e.touches), z: zoomNow() }; e.preventDefault(); } }
function onMove(e) {
  if (!pinch || e.touches.length !== 2) return;
  e.preventDefault();
  const z = Math.min(2.5, Math.max(1, pinch.z * dist(e.touches) / pinch.d));
  board.style.setProperty('--zoom', z.toFixed(2));
  pinch.last = z;
}
function onEnd() { if (pinch && pinch.last && dotnet) dotnet.invokeMethodAsync('Pinch', pinch.last); pinch = null; }

export function scrollToCursor(el) {
  // scroll only the board itself (scrollIntoView also moved the whole screen, so the keyboard could end up over the grid)
  const cur = el && el.querySelector('.cur');
  if (!cur) return;
  const b = el.getBoundingClientRect(), c = cur.getBoundingClientRect(), m = Math.min(24, c.height * 0.6);
  let dx = 0, dy = 0;
  if (c.left - m < b.left) dx = c.left - b.left - m; else if (c.right + m > b.right) dx = c.right - b.right + m;
  if (c.top - m < b.top) dy = c.top - b.top - m; else if (c.bottom + m > b.bottom) dy = c.bottom - b.bottom + m;
  if (dx || dy) el.scrollBy({ left: dx, top: dy, behavior: 'smooth' });
  const kz = el.closest('.kz'); if (kz && kz.scrollTop) kz.scrollTop = 0;
}

// Shrink each clue's text until it fits its cell (long clues on small phones).
export function fitClues(el) {
  if (!el) return;
  el.querySelectorAll('.cell.k span').forEach((s) => {
    s.style.fontSize = '';
    let fs = parseFloat(getComputedStyle(s).fontSize);
    let guard = 30;
    while ((s.scrollHeight > s.clientHeight + 1 || s.scrollWidth > s.clientWidth + 1) && fs > 6.5 && guard-- > 0) {
      fs -= 0.5;
      s.style.fontSize = fs + 'px';
    }
  });
}

// cell size (px) the grid gets at zoom 1 in this board
export function boardCell(el, w, h) {
  if (!el) return 0;
  const r = el.getBoundingClientRect();
  return Math.min((r.width - 6 - w) / w, (r.height - 6 - h) / h);
}
