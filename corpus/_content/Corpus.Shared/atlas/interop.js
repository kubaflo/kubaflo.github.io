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
