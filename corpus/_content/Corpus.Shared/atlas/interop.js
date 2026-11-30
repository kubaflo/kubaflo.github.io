// Bridge between Blazor (AtlasService.cs) and the three.js atlas. One atlas per app; the canvas lives in MainLayout.
import { createAtlas } from './atlas.js';
import { translate } from './names-pl.js';

const BASE = '_content/Corpus.Shared/';
let atlas = null, dotnet = null, meta = null;

export async function init(canvas, ref, layers) {
  dotnet = ref;
  meta ??= await (await fetch(BASE + 'models/meta.json')).json();
  atlas = await createAtlas(canvas, {
    base: BASE,
    initialLayers: layers,
    onPick: (p, fromTap) => dotnet.invokeMethodAsync('OnPicked', p?.id ?? null, !!fromTap),
    onProgress: (l, f) => dotnet.invokeMethodAsync('OnProgress', l, f),
  });
  return true;
}

// Every structure with its Polish/Latin name, region and groups. Sent once to .NET.
export async function catalog() {
  meta ??= await (await fetch(BASE + 'models/meta.json')).json();
  return Object.entries(meta).map(([id, m]) => {
    const t = translate(m.en);
    return { id, en: m.en, pl: t.pl, la: t.la, side: t.side, layer: m.layer, region: m.region, groups: m.groups, sex: m.sex ?? null };
  });
}

export const setLayer = (l, on) => atlas?.setLayer(l, on);
export const setSex = s => atlas?.setSex(s);
export const setOpacity = (l, v) => atlas?.setOpacity(l, v);
export const select = id => atlas?.select(id);
export const highlight = id => { if (!atlas) return; atlas.select(id); };
export const hide = id => atlas?.hide(id);
export const isolate = (ids, ghost, alpha) => { atlas?.isolate(ids, ghost, alpha ?? 0.08); if (ids && ids.length > 1) atlas?.focusMany(ids); };
export const showAll = () => atlas?.showAll();
export const reset = () => atlas?.reset();
export const view = side => atlas?.view(side);
export const neighbors = (id, n) => atlas?.neighbors(id, n) ?? [];
export const hiddenCount = () => atlas?.hiddenCount() ?? 0;
export const isIsolated = () => atlas?.isIsolated() ?? false;
// Target fully visible, everything else faint: used by quiz and flashcards.
export const spotlight = id => atlas?.spotlight(id);
export const setInset = px => atlas?.setInset(px);
export const _debug = () => atlas?._debug();
export const focusMany = ids => atlas?.focusMany(ids);

// Small persistent store (localStorage works in BlazorWebView and in the browser).
export function load(key) { try { return localStorage.getItem('corpus.' + key); } catch { return null; } }
export function save(key, value) { try { localStorage.setItem('corpus.' + key, value); } catch { } }
export function blur() { document.activeElement?.blur(); }

// Bicek: one round trip to the assistant proxy. Throws with the HTTP status so .NET can pick a friendly message.
export async function chat(endpoint, body) {
  const r = await fetch(endpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body });
  const text = await r.text();
  if (!r.ok) throw new Error(`HTTP ${r.status} ${text.slice(0, 200)}`);
  return text;
}
export function scrollEnd(el) { if (el) el.scrollTop = el.scrollHeight; }
// Height the Bicek sheet covers at the bottom on phones (0 on wider screens, where it sits at the side).
export function sheetInset(open) {
  if (!open || !matchMedia('(max-width:700px)').matches) return 0;
  const c = document.querySelector('canvas.gl')?.getBoundingClientRect(), sheet = document.querySelector('.bk-side')?.getBoundingClientRect();
  return c && sheet ? Math.max(0, Math.round(c.bottom - sheet.top)) : 0;
}
// Interface and text size from Ustawienia. ui = 0 leaves the automatic size from app.css.
export function applyUi(ui, txt) {
  const r = document.documentElement.style;
  if (ui > 0) r.setProperty('--ui-user', ui); else r.removeProperty('--ui-user');
  r.setProperty('--txt', txt > 0 ? txt : 1);
  window.dispatchEvent(new Event('resize'));
}

// Bicek sheet on phones: drag the header up for full screen, down to shrink or dismiss. The sheet follows the finger.
export function sheetDrag(el) {
  if (!el || el._drag) return;
  el._drag = true;
  const hd = el.querySelector('.hd') ?? el.querySelector('.l');
  if (!hd) return;
  const phone = () => matchMedia('(max-width:700px)').matches;
  const ease = 'transform .32s cubic-bezier(.2,1,.3,1), height .32s cubic-bezier(.2,1,.3,1), max-height .32s cubic-bezier(.2,1,.3,1)';
  let y0 = null, dy = 0, h0 = 0;
  const reset = () => { el.style.transform = ''; el.style.height = ''; el.style.maxHeight = ''; };
  hd.addEventListener('pointerdown', e => {
    if (!phone() || e.target.closest('button')) return;
    y0 = e.clientY; dy = 0; h0 = el.getBoundingClientRect().height;
    el.style.transition = 'none'; el.style.animation = 'none';
    hd.setPointerCapture(e.pointerId);
  });
  hd.addEventListener('pointermove', e => {
    if (y0 === null) return;
    dy = e.clientY - y0;
    if (dy > 0) { el.style.height = h0 + 'px'; el.style.maxHeight = 'none'; el.style.transform = `translateY(${dy}px)`; }
    else { el.style.transform = ''; el.style.maxHeight = 'none'; el.style.height = Math.min(innerHeight - 24, h0 - dy) + 'px'; }
  });
  const end = () => {
    if (y0 === null) return;
    y0 = null; el.style.transition = ease;
    const full = el.hasAttribute('data-full');
    if (dy > 120) {
      if (full && dy < 320) { el.removeAttribute('data-full'); reset(); }
      else { el.style.transform = 'translateY(110%)'; setTimeout(() => el.querySelector('.x')?.click(), 260); }
    } else if (dy < -60) { el.setAttribute('data-full', ''); reset(); }
    else reset();
  };
  hd.addEventListener('pointerup', end);
  hd.addEventListener('pointercancel', end);
}

// Speech to text in the browser (Web Speech API; Safari and Chrome, free).
let speech = null;
export function speechAvailable() { return !!(window.SpeechRecognition || window.webkitSpeechRecognition); }
export function speechStart(ref, lang) {
  const R = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!R) { ref.invokeMethodAsync('OnSpeechEnd', 'unsupported'); return; }
  speech = new R(); speech.lang = lang; speech.interimResults = true; speech.continuous = false;
  speech.onresult = e => { let t = '', fin = false; for (const r of e.results) { t += r[0].transcript; fin = r.isFinal; } ref.invokeMethodAsync('OnSpeech', t, fin); };
  speech.onerror = e => ref.invokeMethodAsync('OnSpeechEnd', e.error || 'error');
  speech.onend = () => ref.invokeMethodAsync('OnSpeechEnd', null);
  speech.start();
}
export function speechStop() { speech?.stop(); }
