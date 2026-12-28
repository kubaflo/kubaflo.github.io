// Studio admin: downloads the encrypted files, opens them in the browser with the passphrase, draws the page.
// Offline the service worker answers with the last encrypted files. Nothing readable is stored: only a non-exportable key (if "Stay unlocked" is on), the time of the last visit and view settings.
const $ = s => document.querySelector(s), ITER = 1_000_000, enc = new TextEncoder();
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ls = { get: (k, d) => { try { return JSON.parse(localStorage.getItem('sa.' + k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem('sa.' + k, JSON.stringify(v)); } catch { } } };
let A, B, M, K, offline = false, V = { per: ['y', 'w', 'm'].includes(ls.get('per', 'y')) ? ls.get('per', 'y') : 'y', cur: ls.get('cur', 'USD'), sort: ls.get('sort2', 'y'), f: 'all', q: '', ws: 'all', wf: 'all', wn: '', wq: '' }, prev = 0, page = '', last = '#/';

// ---------- key and files ----------
const db = () => new Promise((ok, no) => { const r = indexedDB.open('studio-admin', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const store = async (m, f) => { const d = await db(); return new Promise((ok, no) => { const r = f(d.transaction('k', m).objectStore('k')); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); };
async function get(n) { const r = await fetch(`${n}.bin?t=${Math.floor(Date.now() / 60000)}`, { cache: 'no-store' }); if (!r.ok) throw new Error('The data file could not be loaded.'); if (n === 'a') offline = !!r.headers.get('x-from-cache');
  // the first start after an update is not served by the worker yet: keep the encrypted file for a start without internet
  if (window.caches && !navigator.serviceWorker?.controller) { const c = r.clone(); caches.open('studio-admin-v5').then(k => k.put(new URL(`${n}.bin`, location.href).href, c)).catch(() => { }); }
  return new Uint8Array(await r.arrayBuffer()); }
async function derive(pw, salt) { const m = await crypto.subtle.importKey('raw', enc.encode(pw.replace(/[\s-]/g, '').toUpperCase()), 'PBKDF2', false, ['deriveKey']); return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITER }, m, { name: 'AES-GCM', length: 256 }, false, ['decrypt']); }
async function open(n, u, k) {
  const p = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(20, 32), additionalData: enc.encode(n) }, k, u.slice(32)));
  const z = p.slice(4, 4 + new DataView(p.buffer).getUint32(0)); return JSON.parse(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
}

// ---------- small helpers ----------
const DAY = 864e5, today = () => new Intl.DateTimeFormat('en-CA', { timeZone: A.tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const idx = d => Math.round((Date.parse(d) - Date.parse(A.d0)) / DAY), dayAt = i => new Date(Date.parse(A.d0) + i * DAY);
const fd = d => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: String(d).length > 10 ? A.tz : 'UTC' });
const fdy = d => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: String(d).length > 10 ? A.tz : 'UTC' });
const ft = d => fd(d) + ', ' + new Date(d).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: A.tz });
const ago = t => { const m = Math.max(0, (Date.now() - Date.parse(t)) / 6e4); return m < 2 ? 'just now' : m < 60 ? `${Math.round(m)} min ago` : m < 48 * 60 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`; };
const N = n => Number(n).toLocaleString('en-US'), ND = '<b class="none">no data yet</b>', nd = '<span class="nd">no data yet</span>';
const money = (u, o = {}) => { if (u == null) return null; const pl = V.cur === 'PLN', v = pl ? u * A.usdpln : u, a = Math.abs(v), t = (a > 0 && a < .005) ? '<0.01' : a.toLocaleString('en-US', a >= 1000 && !o.full ? { maximumFractionDigits: 0 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 }); return pl ? `${t} zł` : `$${t}`; };
const orig = (a, c) => `${c} ${Number(a).toLocaleString('en-US', { minimumFractionDigits: a % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
const G = id => A.games.find(g => g.i === id), ST = { ios: 'App Store', gp: 'Google Play' };
const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }, on = h => 1.05 / (lum(h) + .05) >= 4.5 ? '#ffffff' : '#111111';
const icon = (g, c = 'i36') => { const u = g.ic || M?.[g.i]?.icon; return u ? `<img class="ic ${c}" src="${esc(u)}" alt="" loading="lazy">` : `<span class="ic ${c}"></span>`; };
const stars = n => `<span class="stars" aria-label="${n} of 5 stars">${'★'.repeat(n)}${'☆'.repeat(5 - n)}</span>`;
const src = k => A.src[k], asOf = k => src(k)?.asOf ? `as of ${ft(src(k).asOf)}` : 'no data yet';

// ---------- periods: 7 and 30 days end yesterday, like in AdMob ----------
const PER = { t: ['Today', 0, 0], b: ['Day before', 2, 2], y: ['Yesterday', 1, 1], w: ['7 days', 7, 1], m: ['30 days', 30, 1] };
const range = p => { const n = idx(today()), [, a, b] = PER[p]; return [n - a, n - b]; };
const known = { ad: i => A.cov.ad && i >= idx(A.cov.ad[0]) && i <= idx(A.cov.ad[1]), ios: i => A.cov.ios.includes(i), gpb: i => A.cov.gpb && i <= idx(A.cov.gpb), gpc: i => A.cov.gpc.includes(i) };
const cover = (k, [a, b]) => { let n = 0; for (let i = a; i <= b; i++) if (known[k](i)) n++; return [n, b - a + 1]; };
const sumd = (arr, [a, b]) => arr.reduce((t, [i, v]) => i >= a && i <= b ? t + v : t, 0);
const bday = f => idx(f[2].length > 10 ? new Intl.DateTimeFormat('en-CA', { timeZone: A.tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(f[2])) : f[2]);
const paid = f => f[4] > 0 && f[8] !== 'Canceled' && f[8] !== 'Refunded';
function figs(R, id) {
  const gs = id ? [G(id)] : A.games, F = A.feed.filter(f => (!id || f[0] === id) && paid(f)), o = {};
  const c = { ad: cover('ad', R), ios: cover('ios', R), gpb: cover('gpb', R), gpc: cover('gpc', R) }, inR = f => { const i = bday(f); return i >= R[0] && i <= R[1]; };
  o.ad = c.ad[0] ? gs.reduce((t, g) => t + sumd(g.ad.gp, R) + sumd(g.ad.ios, R), 0) : null;
  o.bi = c.ios[0] ? F.filter(f => f[1] === 'ios' && inR(f)).reduce((t, f) => t + (f[6] || 0), 0) : null;
  o.bg = c.gpb[0] ? F.filter(f => f[1] === 'gp' && inR(f)).reduce((t, f) => t + (f[6] || 0), 0) : null;
  o.nb = F.filter(inR).reduce((t, f) => t + f[7], 0); o.buy = o.bi == null && o.bg == null ? null : (o.bi || 0) + (o.bg || 0);
  o.ii = c.ios[0] ? gs.reduce((t, g) => t + (g.ios ? sumd(g.ios.d, R) : 0), 0) : null; o.ig = c.gpc[0] ? gs.reduce((t, g) => t + (g.gp ? sumd(g.gp.d, R) : 0), 0) : null;
  o.tot = o.ad == null && o.buy == null ? null : (o.ad || 0) + (o.buy || 0); o.c = c; return o;
}
const part = ([n, t]) => n === t ? '' : n ? ` (${n} of ${t} days)` : '';
const allOf = g => { const a = g.ad.all.filter(x => x != null), b = [g.buy.gp, g.buy.ios].filter(Boolean); return { ad: a.length ? a.reduce((x, y) => x + y, 0) : null, buy: b.reduce((t, x) => t + x[0], 0), n: b.reduce((t, x) => t + x[1], 0), get tot() { return this.ad == null && !b.length ? null : (this.ad || 0) + this.buy; } }; };
const inst = g => { const a = [g.gp?.inst, g.ios?.inst].filter(x => x != null); return a.length ? a.reduce((x, y) => x + y, 0) : null; };

// ---------- charts: 30 full days and today, paler because it is still running ----------
function chart(id) {
  const n = idx(today()), days = Array.from({ length: 31 }, (_, k) => n - 30 + k), gs = id ? [G(id)] : A.games, W = 620, H = 96, w = W / 31;
  const D = days.map(i => ({ i, a: known.ad(i) ? gs.reduce((t, g) => t + sumd(g.ad.gp, [i, i]) + sumd(g.ad.ios, [i, i]), 0) : null, b: known.ios(i) || known.gpb(i) ? A.feed.filter(f => (!id || f[0] === id) && paid(f) && bday(f) === i).reduce((t, f) => t + (f[6] || 0), 0) : null }));
  const max = Math.max(.01, ...D.map(d => (d.a || 0) + (d.b || 0))), y = v => (H - 3) * v / max, no = v => v == null ? 'no data yet' : money(v);
  const cols = D.map((d, k) => { const x = k * w + 2, bw = w - 4, a = y(d.a || 0), b = y(d.b || 0), miss = d.a == null && d.b == null; return `<g class="d${d.i === n ? ' td' : ''}" data-x="${((k + .5) / 31 * 100).toFixed(1)}" data-t="${esc(`${fd(dayAt(d.i))}${d.i === n ? ' so far' : ''}: ${miss ? 'no data yet' : `ads ${no(d.a)}, purchases ${no(d.b)}`}`)}"><rect class="hit" x="${k * w}" y="0" width="${w}" height="${H}"/>${miss ? `<rect class="gap" x="${x}" y="${H - 5}" width="${bw}" height="5"/>` : `<rect class="a" x="${x}" y="${H - a}" width="${bw}" height="${a}"/>${b ? `<rect class="b" x="${x}" y="${H - a - b - (a ? 2 : 0)}" width="${bw}" height="${b}"/>` : ''}`}</g>`; }).join('');
  return `<div class="chart"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Revenue per day, 30 days and today. The table below has the numbers.">${cols}</svg><div class="tipbox" hidden></div><div class="lab"><span>${fd(dayAt(days[0]))}</span><span>most: ${money(max)}</span><span>today</span></div></div>
  <div class="leg"><span><i></i>Ads</span><span><i class="b"></i>Purchases</span><span><i class="td"></i>Today so far</span></div>
  <details><summary>Show as a table</summary><table class="num"><thead><tr><th>Day</th><th>Ads</th><th>Purchases</th></tr></thead><tbody>${D.slice().reverse().map(d => `<tr><th>${fd(dayAt(d.i))}</th><td>${no(d.a)}</td><td>${no(d.b)}</td></tr>`).join('')}</tbody></table></details>`;
}
function spark(g) { const n = idx(today()), v = []; for (let i = n - 14; i < n; i++) if (known.ad(i)) v.push(sumd(g.ad.gp, [i, i]) + sumd(g.ad.ios, [i, i])); const m = Math.max(...v); return v.length < 3 || !(m > 0) ? '' : `<svg width="64" height="22" viewBox="0 0 64 22" role="img" aria-label="Ads, last 14 days"><path d="M${v.map((x, i) => `${(2 + i * 60 / (v.length - 1)).toFixed(1)} ${(19 - 16 * x / m).toFixed(1)}`).join('L')}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/></svg>`; }

// ---------- pieces ----------
const LBL = { live: 'live', review: 'in review', rejected: 'rejected', draft: 'not sent yet', none: 'waiting', hidden: 'page not visible', unknown: 'unknown' }, CLS = { live: 'good', review: 'wait', rejected: 'bad', hidden: 'bad' };
const tag = (n, s) => `<span class="tag ${CLS[s] || ''}">${n} ${LBL[s]}</span>`;
const tags = g => `<div class="tags">${tag('Android', g.s.gp)}${g.s.gp === 'live' && g.s.gpNext === 'review' ? tag('Android update', 'review') : ''}${tag('iOS', g.s.ios)}${g.s.ios === 'live' && ['review', 'rejected'].includes(g.s.iosNext) ? tag('iOS update', g.s.iosNext) : ''}</div>`;
const isWait = g => ['none', 'draft'].includes(g.s.ios) || ['none', 'draft'].includes(g.s.gp), isLive = g => g.s.ios === 'live' || g.s.gp === 'live', isRev = g => [g.s.ios, g.s.iosNext, g.s.gp, g.s.gpNext].includes('review'), isBad = g => A.att.some(a => a[1] === g.i);
const one = g => { const b = [g.s.ios, g.s.iosNext, g.s.gp].includes('rejected'); return b ? tag('', 'rejected') : !isLive(g) ? `<span class="tag ${isRev(g) ? 'wait' : ''}">${isRev(g) ? 'in review' : 'waiting'}</span>` : g.s.gp === 'live' && g.s.ios === 'live' ? (isRev(g) ? '<span class="tag wait">update in review</span>' : '<span class="tag good">both live</span>') : `<span class="tag wait">${g.s.gp === 'live' ? 'Android' : 'iOS'} only</span>`; };
const rate = g => { const n = (g.gp?.rn || 0) + (g.ios?.rn || 0); return n ? [((g.gp?.r || 0) * (g.gp?.rn || 0) + (g.ios?.r || 0) * (g.ios?.rn || 0)) / n, n] : null; };
const when = f => f[2].length > 10 ? ft(f[2]) + (f[2].slice(0, 4) < today().slice(0, 4) ? ' ' + f[2].slice(0, 4) : '') : `${fdy(f[2])}, no time given`;
const buyRow = f => { const g = G(f[0]); return `<a class="row" href="#/g/${f[0]}">${icon(g)}<span><b>${esc(g.n)}</b>${f[9] > prev && f[9] ? ' <span class="tag good">new</span>' : ''}<br><span class="sm mut">${esc(f[3])}${f[7] > 1 ? ` × ${f[7]}` : ''}, ${ST[f[1]]}, ${when(f)}</span></span><span class="p num">${f[8] === 'Canceled' ? 'canceled' : f[8] === 'Refunded' || f[7] < 0 ? 'refunded' : f[4] ? orig(f[4] * f[7], f[5]) : 'free trial'}${paid(f) && f[6] != null ? `<small>≈ ${money(f[6])}</small>` : ''}</span></a>`; };
const revRow = r => { const g = G(r[0]); return `<a class="row" href="#/g/${r[0]}">${icon(g)}<span><b>${esc(g.n)}</b> ${stars(r[2])}<br><span class="sm">${esc(r[4])}</span><br><span class="sm mut">${ST[r[1]]}, ${fdy(r[3])}</span></span></a>`; };
const line = (g, h, sub) => `<a class="row" href="#/g/${g.i}">${icon(g)}<span><b>${esc(g.n)}</b><br><span class="sm">${h}</span>${sub ? `<br><span class="sm mut">${sub}</span>` : ''}</span></a>`;
const change = (a, b, w) => a == null || !(b > 0) ? '' : `${a >= b ? '+' : '−'}${Math.abs(Math.round((a / b - 1) * 100))}% ${w}`;

// ---------- Claude's analysis ----------
const SURE = { data: 'Backed by the numbers', likely: 'Likely', guess: 'A guess' };
const age = s => { const d = Math.round((Date.parse(today()) - Date.parse(s.since)) / DAY); return d <= 0 ? 'New today' : d === 1 ? 'Since yesterday' : `Open for ${d} days`; };
const tipRow = (s, full) => { const g = s.game && G(s.game), a = g ? `a class="tip" href="#/g/${s.game}"` : 'div class="tip"'; return `<li><${a}>${g ? icon(g, 'i40') : '<span class="studio i40">All</span>'}<span><strong>${esc(s.title)}</strong>${g ? `<span class="s">${esc(g.n)}</span>` : ''}<span class="w">${esc(s.why)}</span>${full ? `<span class="n">${esc(s.next)}</span>${s.again ? `<span class="w">${esc(s.again)}</span>` : ''}` : ''}<span class="s">${SURE[s.sure] || ''}. ${age(s)}.</span></span></${g ? 'a' : 'div'}></li>`; };
const aiWhen = a => `${a.day === today() ? 'Written today' : `Written on ${fd(a.day)}`}, ${new Date(a.made).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: A.tz })}. Ads up to ${esc(a.ads_up_to)}, App Store up to ${esc(a.app_store_up_to)}.`;
const late = a => a.day < today() && Date.now() - Date.parse(a.made) > 27 * 36e5 ? '<p class="sm"><b>Today’s analysis is missing.</b> This is the last one.</p>' : '';
const noAi = '<p>The first analysis arrives tomorrow at 7:30.</p>';
const backList = a => a.back?.length ? `<h2>What happened to earlier tips</h2>${a.back.map(b => `<p><b>${esc(b.title)}:</b> ${{ done: 'done', open: 'still open', dropped: 'dropped', unclear: 'not clear if done' }[b.status] || ''}, ${{ helped: 'it helped', 'no effect yet': 'no effect yet', 'too early': 'too early to say', unknown: 'effect unknown' }[b.effect] || ''}. ${esc(b.text)}</p>`).join('')}` : '';

// ---------- the games table ----------
const SORT = { y: ['Yesterday', x => x.y], m: ['30 days', x => x.m], all: ['All time', x => x.all.tot], inst: ['Installs', x => x.inst], rate: ['Rating', x => x.ra?.[0]], buy: ['Purchases', x => x.all.n || null], name: ['Name', null] };
const FIL = { all: ['All', () => 1], live: ['Live', isLive], review: ['In review', isRev], wait: ['Waiting', isWait], bad: ['Needs attention', isBad] };
const nz = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l');
function table(top) {
  const Y = range('y'), Mo = range('m'), q = nz(V.q), s = SORT[V.sort] ? V.sort : 'y';
  const L = A.games.filter(top ? () => 1 : FIL[V.f][1]).filter(g => top || !q || nz(`${g.n} ${g.t} ${g.i}`).includes(q)).map(g => { const all = allOf(g), lv = isLive(g) && (all.tot != null || !(g.ad.all[0] == null && g.ad.all[1] == null)); return { g, all, y: lv ? figs(Y, g.i).tot : null, m: lv ? figs(Mo, g.i).tot : null, inst: inst(g), ra: rate(g) }; });
  L.sort((a, b) => s === 'name' ? a.g.n.localeCompare(b.g.n, 'pl') : (SORT[s][1](b) ?? -1) - (SORT[s][1](a) ?? -1) || (b.all.tot ?? -1) - (a.all.tot ?? -1) || a.g.n.localeCompare(b.g.n, 'pl'));
  const mx = Math.max(.01, ...L.map(x => x.y || 0)), sh = top ? L.slice(0, top) : L, act = ['y', 'name'].includes(s) ? 'm' : s, c = k => `x${act === k ? ' act' : ''}`, h = (k, l) => `<th class="${k === 'y' ? '' : c(k)}"${s === k ? ' aria-sort="descending"' : ''}><button data-sort="${k}" aria-pressed="${s === k}">${l}</button></th>`, d = '<span class="nd">–</span>';
  if (!L.length) return '<p>No game matches.</p>';
  return `<table class="num"><thead><tr><th><button data-sort="name" aria-pressed="${s === 'name'}">Game</button></th>${h('y', 'Yesterday')}<th class="x"></th>${h('m', '30 days')}${h('all', 'All time')}${h('inst', 'Installs')}${h('rate', 'Rating')}${act === 'buy' ? h('buy', 'Purchases') : ''}<th class="x">14 days</th><th class="x">Stores</th></tr></thead><tbody>${sh.map(x => `<tr><td><a class="gn" href="#/g/${x.g.i}">${icon(x.g, 'i34')}<span>${esc(x.g.n)}</span></a></td><td>${x.y == null ? d : money(x.y)}</td><td class="x"><i class="bar" data-w="${Math.round((x.y || 0) / mx * 56)}"></i></td><td class="${c('m')}">${x.m == null ? d : money(x.m)}</td><td class="${c('all')}">${x.all.tot == null ? d : money(x.all.tot)}</td><td class="${c('inst')}">${x.inst == null ? d : N(x.inst)}</td><td class="${c('rate')}">${x.ra ? x.ra[0].toFixed(1) : d}</td>${act === 'buy' ? `<td class="${c('buy')}">${x.all.n || 0}</td>` : ''}<td class="x">${spark(x.g)}</td><td class="x">${one(x.g)}</td></tr>`).join('')}</tbody></table><p class="sm mut">${top ? '' : `${L.length} shown. `}– means no data yet. Installs are all time, both stores.</p>`;
}

// ---------- pages ----------
function overview() {
  const p = V.per, R = range(p), f = figs(R), n = idx(today()), t = figs([n, n]), day = p === 'y', miss = [], c = f.c;
  if (c.ad[0] < c.ad[1]) miss.push(`AdMob${part(c.ad)}`); if (c.ios[0] < c.ios[1]) miss.push(`App Store purchases${part(c.ios)}`); if (c.gpb[0] < c.gpb[1]) miss.push(`Google Play purchases${part(c.gpb)}`);
  const ad = r => cover('ad', r)[0] === r[1] - r[0] + 1 ? A.games.reduce((s, g) => s + sumd(g.ad.gp, r) + sumd(g.ad.ios, r), 0) : null, w = p === 'w' ? 7 : 30, prv = [R[0] - w, R[1] - w], a7 = ad([R[0] - 7, R[0] - 1]);
  const cmp = day ? [change(f.ad, ad(range('b')), 'on the day before'), change(f.ad, a7 == null ? null : a7 / 7, 'on the 7-day average')].filter(Boolean) : p === 'w' ? [change(f.ad, ad(prv), 'on the 7 days before')].filter(Boolean) : [];
  const li = A.cov.ios.at(-1), iosDay = day && f.ii == null && li != null, ii = iosDay ? A.games.reduce((s, g) => s + (g.ios ? sumd(g.ios.d, [li, li]) : 0), 0) : f.ii, inA = ii == null && f.ig == null ? null : (ii || 0) + (f.ig || 0), a28 = A.games.reduce((s, g) => s + (g.gp?.a28 || 0), 0);
  const rv = Object.entries(A.revN).reduce((s, [i, v]) => +i >= (day ? n - 7 : R[0]) && +i <= n ? s + v : s, 0), a = A.ai;
  const isNew = A.feed.filter(x => x[9] > prev && x[9]), ev = A.events.filter(e => Date.parse(e.t) > prev && G(e.id)), nr = A.reviews.filter(r => r[6] > prev && r[6]);
  const since = [...isNew.map(x => line(G(x[0]), `Sold ${esc(x[3])}, ${orig(x[4] * x[7], x[5])}`, ST[x[1]])), ...ev.map(e => line(G(e.id), esc(e.text), ft(e.t))), ...nr.map(r => line(G(r[0]), `New review ${stars(r[2])}`, ST[r[1]]))];
  const fail = Object.values(A.src).filter(s => s.ok === false), wait = A.games.filter(isWait).length, rev = A.games.filter(isRev).length;
  return `<div class="wrap two"><div class="coll"><div class="half o1"><section class="t tot block o1"><div class="seg" role="group" aria-label="Period">${['y', 'w', 'm'].map(k => `<button data-set="per" data-v="${k}" aria-pressed="${k === p}">${PER[k][0]}</button>`).join('')}</div><div class="sub">${day ? `Yesterday, ${dayAt(R[0]).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' })}` : `${fd(dayAt(R[0]))} to ${fd(dayAt(R[1]))}`}</div><div class="big num${f.tot == null ? ' none' : ''}">${f.tot == null ? 'no data yet' : money(f.tot)}</div>
  ${cmp.length ? `<p class="sub">Ads ${cmp.join(', ')}</p>` : ''}${miss.length ? `<p class="sub">Still missing: ${miss.join(', ')}</p>` : ''}
  <p class="now num">${t.tot == null ? 'Today: no data yet' : `Today so far ${money(t.tot)}`} <span>${t.ad != null ? `ads at ${new Date(src('admob').asOf).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: A.tz })}` : ''}</span></p>${chart()}</section>
  <div class="kp o3"><section class="t">${f.ad == null ? ND : `<b class="num">${money(f.ad)}</b>`}<span>Ads, AdMob estimate</span></section><section class="t">${f.buy == null ? ND : `<b class="num">${money(f.buy)}</b>`}<span>Purchases, ${f.buy == null ? '' : `${f.nb} sold`}${f.buy != null && f.bi == null ? ', Google Play only so far' : f.buy != null && f.bg == null ? ', App Store only so far' : ''}${src('playOrders').hand ? `. Play read ${ft(src('playOrders').asOf)}` : ''}</span></section>
  <section class="t">${inA == null ? ND : `<b class="num">${N(inA)}</b>`}<span>Installs, ${iosDay ? `App Store on ${fd(dayAt(li))}` : `App Store${f.ii == null ? ' no data yet' : part(c.ios)}`}${f.ig != null ? ` and Google Play${part(c.gpc)}` : a28 ? `. Google Play: ${N(a28)} in 28 days` : ''}</span></section><section class="t"><b class="num">${N(rv)}</b><span>New reviews${day ? ', 7 days' : ''}</span></section></div></div>
  <section class="t o6"><h2>Games</h2><div id="gl">${table(15)}</div><a class="more" href="#/games">All ${A.games.length} games, search and filters</a></section></div>
  <div class="colr"><section class="t ai o2"><h2>Claude’s analysis</h2>${a ? `${late(a)}<p class="lead">${esc(a.headline)}</p><ol>${a.suggestions.map(s => tipRow(s)).join('')}</ol><p class="sm mut">${aiWhen(a)}</p><a class="more" href="#/tips">Read the whole analysis</a>` : noAi}</section>
  <section class="t o4"><h2>Needs attention</h2>${A.att.slice(0, 8).map(x => line(G(x[1]), esc(x[2]), x[3] ? asOf(x[3]) : '')).join('') || '<p>Nothing rejected, no new bad reviews.</p>'}${fail.map(s => `<p class="sm"><b>${esc(s.label)}:</b> the last try failed. Shown: ${s.asOf ? ft(s.asOf) : 'nothing yet'}.</p>`).join('')}<p class="sm"><a class="more" href="#/games" data-filter="review">${rev} in review</a> &nbsp; <a class="more" href="#/games" data-filter="wait">${wait} waiting for a store</a></p></section>
  <section class="t o5"><h2>Since your last visit</h2>${since.slice(0, 8).join('') || `<p>${prev ? `Nothing new since ${ft(prev)}.` : 'First visit on this device. New purchases, reviews and store changes will show up here.'}</p>`}${since.length > 8 ? `<p class="sm mut">and ${since.length - 8} more</p>` : ''}</section>
  <section class="t o7"><h2>Purchases</h2>${A.feed.filter(paid).slice(0, 5).map(buyRow).join('') || '<p>None yet.</p>'}<a class="more" href="#/purchases">All purchases</a></section></div></div>`;
}
function tips() {
  const a = A.ai; if (!a) return `<div class="wrap"><section class="t"><h2>Claude’s analysis</h2>${noAi}</section></div>`;
  return `<div class="wrap two"><div class="coll"><section class="t block tot big2 read o1">${late(a)}<h1>${esc(a.headline)}</h1>${a.summary.map(p => `<p>${esc(p)}</p>`).join('')}<p class="sub">${aiWhen(a)}</p></section><section class="t ai o2"><h2>What to do next</h2><ol>${a.suggestions.map(s => tipRow(s, 1)).join('')}</ol></section></div>
  <div class="colr"><section class="t o3">${backList(a) || '<h2>What happened to earlier tips</h2><p>Nothing yet. From tomorrow on, Claude looks back at the tips here.</p>'}</section>${a.missing?.length ? `<section class="t o4"><h2>Missing or old data</h2>${a.missing.map(m => `<p>${esc(m)}</p>`).join('')}</section>` : ''}
  <section class="t o5"><h2>Earlier days</h2>${B?.ai?.length ? B.ai.map(d => `<details><summary>${fd(d.day)}: ${esc(d.headline)}</summary>${d.summary.map(p => `<p class="sm">${esc(p)}</p>`).join('')}${d.suggestions.map(s => `<p class="sm"><b>${esc(s.title)}</b> ${esc(s.next)}</p>`).join('')}</details>`).join('') : '<p>This is the first one.</p>'}<p class="sm mut">Claude writes this every morning from the numbers of this page. Every number is checked against the data. Reasons are its own reading and can be wrong.</p></section></div></div>`;
}
const games = () => `<div class="wrap"><section class="t"><h2>Games</h2><div class="tools"><input id="q" type="search" placeholder="Search games" aria-label="Search games" value="${esc(V.q)}"><select id="sort" aria-label="Sort">${Object.entries(SORT).map(([k, [l]]) => `<option value="${k}"${k === V.sort ? ' selected' : ''}>Sort: ${l}</option>`).join('')}</select><div class="chips">${Object.entries(FIL).map(([k, [l, f]]) => `<button data-set="f" data-v="${k}" aria-pressed="${k === V.f}">${l} ${A.games.filter(f).length}</button>`).join('')}</div></div><div id="gl">${table()}</div></section></div>`;
function purchases() {
  const m = {}; for (const f of A.feed.filter(paid)) { const k = f[2].slice(0, 7); (m[k] ||= [0, 0]); m[k][0] += f[6] || 0; m[k][1] += f[7]; }
  return `<div class="wrap two"><div class="coll"><section class="t o1"><h2>Purchases, newest first</h2>${A.feed.slice(0, V.more ? 150 : 12).map(buyRow).join('')}${!V.more && A.feed.length > 12 ? `<button class="more" data-set="more" data-v="1">Show all ${A.feed.length}</button>` : ''}</section></div><div class="colr"><section class="t o3"><h2>How fast they arrive</h2><p>App Store: one report per day, usually in the afternoon of the next day. Read up to ${fdy(src('ascSales').through)}.</p><p>Google Play: ${src('playOrders').hand ? `read by hand, ${asOf('playOrders')}. ${src('playOrders').wait ? 'Access is granted, Google still has to open its reports. Then new ones appear by themselves.' : ''}` : `about once a day, ${asOf('playOrders')}.`}</p></section>
  <section class="t o2"><h2>Messages on this device</h2><div id="push">${pushBox()}</div></section><section class="t o4"><h2>By month</h2><table class="num"><thead><tr><th>Month</th><th>Sold</th><th>Paid by buyers</th></tr></thead><tbody>${Object.entries(m).sort().reverse().slice(0, 14).map(([k, v]) => `<tr><th>${new Date(k + '-15').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</th><td>${v[1]}</td><td>${money(v[0])}</td></tr>`).join('')}</tbody></table><p class="sm mut">App Store purchases are listed one by one for the last 180 days. Older ones are only in the all-time totals.</p></section>
  <section class="t o5"><h2>Newest reviews</h2>${A.reviews.slice(0, 10).map(revRow).join('')}</section></div></div>`;
}
function sources() {
  const all = A.acc, bu = A.games.reduce((t, g) => t + (g.buy.gp?.[0] || 0) + (g.buy.ios?.[0] || 0), 0);
  return `<div class="wrap two"><div class="coll"><section class="t o1"><h2>Where the numbers come from</h2>${Object.values(A.src).map(s => `<div class="row"><span></span><span><b>${esc(s.label)}</b><br><span class="tag ${s.ok === false ? 'bad' : s.hand || s.wait ? 'wait' : 'good'}">${s.ok === false ? 'last try failed' : s.wait ? 'waiting for Google' : s.hand ? 'read by hand' : 'automatic'}</span><br><span class="sm">${esc(s.delay)}${s.through ? ` Data up to ${fd(s.through)}.` : ''}</span></span><span class="p"><small>${s.asOf && !(s.wait && !s.hand) ? ft(s.asOf) + '<br>' + ago(s.asOf) : 'no data yet'}</small></span></div>`).join('')}</section></div>
  <div class="colr"><section class="t o2"><h2>All time</h2><table class="num"><tbody><tr><th>Ads, AdMob</th><td>${all ? money(all.all) : nd}</td></tr><tr><th>Purchases, before store fees and tax</th><td>${money(bu)}</td></tr><tr><th>Installs, listed games</th><td>${N(A.games.reduce((t, g) => t + (inst(g) || 0), 0))}</td></tr></tbody></table></section>
  <section class="t o3"><h2>This device</h2><div class="acts"><button class="btn sec small" data-set="cur" data-v="${V.cur === 'USD' ? 'PLN' : 'USD'}">Show in ${V.cur === 'USD' ? 'zloty' : 'dollars'}</button><button class="btn sec small" data-act="auto">Light or dark like the device</button><button class="btn sec small" data-act="reload">Load again</button><button class="btn sec small" data-act="lock">Lock and forget the key</button></div></section>
  <section class="t o4"><h2>Good to know</h2><p>The collector runs once an hour on the studio Mac, only while the Mac is on and awake. This file was made ${ft(A.built)}.</p><p>Money is in ${V.cur === 'PLN' ? `Polish zloty, 1 USD is ${A.usdpln.toFixed(4)} zł today` : 'US dollars'}. Purchases in other currencies use the rate of their own day. “7 days” and “30 days” end yesterday, as in AdMob. Days follow Warsaw time for AdMob and Google Play, and California time for Apple.</p><p>AdMob’s all-time total also holds old apps that are no longer listed (${money(all ? all.all - all.listed : 0)}). Crashes: no data yet, not built in so far.</p></section></div></div>`;
}

// ---------- where: every game in the stores and on the game websites ----------
const WST = { live: ['Live', 'good'], review: ['In review', 'wait'], draft: ['Draft', ''], refused: ['Refused', 'bad'], paused: ['Paused', 'wait'], preparing: ['Preparing', ''], waiting: ['Waiting for Google’s limit', 'wait'], unknown: ['Unknown', ''], none: ['Not added', 'no'] };
const wl = s => WST[s] || [String(s), ''], safe = u => /^https:\/\//.test(u || '') ? esc(u) : '', low = s => s[0].toLowerCase() + s.slice(1);
const cellOf = (g, i) => A.where.games[g.i]?.[i] || { s: 'none' }, needOf = g => A.where.sites.map(s => [s, cellOf(g, s.i).need]).filter(x => x[1]);
const wHit = (c, f) => f === 'all' || (f === 'update' ? !!c.up : c.s === f);
function wList() {
  const q = nz(V.wq), S = A.where.sites; return A.games.filter(g => (!q || nz(`${g.n} ${g.t} ${g.i}`).includes(q)) && (V.wn !== '1' || needOf(g).length) && S.some(s => (V.ws === 'all' || V.ws === s.i) && wHit(cellOf(g, s.i), V.wf))).sort((a, b) => a.n.localeCompare(b.n, 'pl'));
}
function wCell(g, s) {
  const c = cellOf(g, s.i), [l, k] = wl(c.s), pub = c.s === 'live' && safe(c.u), href = pub || (c.s === 'none' ? '' : safe(c.c)), meta = [c.v && 'v' + esc(c.v), c.t && `${fdy(c.t)}${c.b ? ' or earlier' : ''}`].filter(Boolean).join(', ');
  return `<div class="wc"><span class="wn">${esc(s.n)}</span><div class="wv">${c.s === 'none' ? `<span class="nd">${l}</span>` : `<span class="tag ${k}">${esc(l)}</span>`}${meta ? `<span class="sm mut wm">${meta}</span>` : ''}${c.up ? `<span class="sm wm">Update ${c.up[1] ? 'v' + esc(c.up[1]) + ' ' : ''}${low(esc(wl(c.up[0])[0]))}</span>` : ''}${c.need ? `<span class="sm wm"><b>Needs you:</b> ${esc(c.need)}</span>` : ''}${c.n ? `<details><summary>${c.s === 'refused' ? 'Why?' : 'More'}</summary><p class="sm">${esc(c.n)}${c.t ? '' : ' Date of the answer: not known.'}</p></details>` : ''}</div>${href ? `<a class="wo" href="${href}" target="_blank" rel="noopener noreferrer" aria-label="${pub ? 'Open the public page' : 'Open the console'}: ${esc(g.n)}, ${esc(s.n)}">${pub ? 'Page' : 'Console'}</a>` : ''}</div>`;
}
const wTable = () => { const L = wList(), S = A.where.sites; return `<p class="sm mut wcount" role="status">${L.length} of ${A.games.length} shown${V.ws !== 'all' || V.wf !== 'all' || V.wn === '1' || V.wq ? '. <button class="more" data-act="wclear">Show all</button>' : ''}</p>${L.length ? `<div class="wt" data-n="${S.length}"><div class="wg wh" aria-hidden="true"><span>Game</span>${S.map(s => `<span>${esc(s.n)}</span>`).join('')}</div>${L.map(g => `<article class="wg"><h3><a class="gn" href="#/g/${g.i}">${icon(g)}<span>${esc(g.n)}</span></a></h3>${S.map(s => wCell(g, s)).join('')}</article>`).join('')}</div>` : '<p>No game matches.</p>'}`; };
function where() {
  if (!A.where) return '<div class="wrap"><section class="t"><h2>Where each game is</h2><p>This list arrives with the next update from the studio Mac.</p></section></div>';
  const S = A.where.sites, cnt = (s, f) => A.games.filter(g => wHit(cellOf(g, s.i), f)).length, need = A.games.filter(g => needOf(g).length), sn = S.filter(s => s.need), C = ['live', 'review', 'draft', 'refused'], opt = (v, l, cur) => `<option value="${v}"${v === cur ? ' selected' : ''}>${esc(l)}</option>`;
  const used = Object.keys(WST).filter(f => S.some(s => cnt(s, f)));
  return `<div class="wrap"><section class="t"><h2>Where each game is</h2><table class="num wtot"><thead><tr><th>Site</th><th>Live</th><th>In review</th><th>Draft</th><th>Refused</th></tr></thead><tbody>${S.map(s => { const rest = [...['paused', 'preparing', 'waiting', 'unknown', 'none'].map(f => [cnt(s, f), low(WST[f][0])]), [cnt(s, 'update'), 'with an update on its way']].filter(x => x[0]).map(x => x.join(' ')); return `<tr><th>${safe(s.c) ? `<a href="${safe(s.c)}" target="_blank" rel="noopener noreferrer">${esc(s.n)}</a>` : esc(s.n)}</th>${C.map(f => { const n = cnt(s, f); return `<td>${n ? `<button data-w="${s.i}" data-wf="${f}" aria-label="${esc(s.n)}, ${WST[f][0]}: ${n}. Show them">${n}</button>` : '0'}</td>`; }).join('')}</tr><tr class="wr"><td colspan="5">${esc(rest.join(', '))}${s.note ? `${rest.length ? '. ' : ''}${esc(s.note)}` : ''}</td></tr>`; }).join('')}</tbody></table>
  <p class="sm mut">App Store and Google Play update by themselves${src('playConsole')?.hand ? `, except Google’s review states: read by hand, ${asOf('playConsole')}` : ''}. The websites are not automatic: ${A.where.upd ? `the list was last changed by hand on ${ft(A.where.upd)}` : 'no list yet'}.</p></section>
  ${need.length || sn.length ? `<section class="t"><h2>Needs you</h2>${sn.map(s => `<p><b>${esc(s.n)}:</b> ${esc(s.need)} ${safe(s.c) ? `<a class="more" href="${safe(s.c)}" target="_blank" rel="noopener noreferrer">Open ${esc(s.n)}</a>` : ''}</p>`).join('')}${need.map(g => needOf(g).map(([s, n]) => `<a class="row" ${safe(cellOf(g, s.i).c) ? `href="${safe(cellOf(g, s.i).c)}" target="_blank" rel="noopener noreferrer"` : `href="#/g/${g.i}"`}>${icon(g)}<span><b>${esc(g.n)}</b><br><span class="sm">${esc(n)}</span></span><span class="p sm">Open ${esc(s.n)}</span></a>`).join('')).join('')}</section>` : ''}
  <section class="t" id="wgames"><h2>Games</h2><div class="tools wtools"><input id="wq" type="search" placeholder="Search games" aria-label="Search games" value="${esc(V.wq)}"><select id="ws" aria-label="Site">${opt('all', 'All sites', V.ws)}${S.map(s => opt(s.i, s.n, V.ws)).join('')}</select><select id="wf" aria-label="Status">${opt('all', 'Any status', V.wf)}${opt('update', 'Update on its way', V.wf)}${used.map(f => opt(f, WST[f][0], V.wf)).join('')}</select><div class="chips"><button data-act="wneed" aria-pressed="${V.wn === '1'}">Needs you ${need.length}</button></div></div><div id="wl">${wTable()}</div></section></div>`;
}

// ---------- one game ----------
function detail(id) {
  const g = G(id), all = allOf(g), b = B?.games[id], shots = b ? (b.shots.length ? b.shots : M?.[id]?.shots || []) : null, F = A.feed.filter(f => f[0] === id), P = g.gp, I = g.ios, pl = g.s.gp === 'live', il = g.s.ios === 'live', never = !pl && !il && !all.tot, y = never ? null : figs(range('y'), id), mo = never ? null : figs(range('m'), id), ra = rate(g), T = (A.ai?.suggestions || []).filter(s => s.game === id), has = all.tot != null;
  const row = (l, p, i) => `<tr><th>${l}</th><td>${p ?? nd}</td><td>${i ?? nd}</td></tr>`, box = (v, l) => `<div>${v == null ? ND : `<b class="num">${v}</b>`}<span>${l}</span></div>`;
  return `<div class="h" data-c="${g.c}"><button class="closebtn" data-close>Close</button><div>${icon(g, 'i64')}<h1>${esc(g.n)}</h1></div><p>${esc(g.t)}${g.k === 'app' ? ' (an app, not a game)' : ''}</p></div><div class="b">
  ${tags(g)}${pl || il ? `<div class="links">${pl ? `<a class="btn" href="https://play.google.com/store/apps/details?id=${encodeURIComponent(P.u)}" target="_blank" rel="noopener noreferrer">Google Play</a>` : ''}${il ? `<a class="btn" href="https://apps.apple.com/app/id${encodeURIComponent(I.u)}" target="_blank" rel="noopener noreferrer">App Store</a>` : ''}</div>` : '<p>Not in a store yet, so there is no link and there are no numbers.</p>'}
  ${never ? '' : `<div class="dl">${box(has ? money(y.tot) : null, 'Yesterday')}${box(has ? money(mo.tot) : null, '30 days')}${box(has ? money(all.tot) : null, 'All time')}${box(inst(g) == null ? null : N(inst(g)), 'Installs, all time')}${box(ra ? `${ra[0].toFixed(1)} ★` : 'none', ra ? `${N(ra[1])} ratings` : 'ratings yet')}${box(N(all.n), 'Purchases, all time')}</div>`}
  ${T.length ? `<section class="ai"><h2>Claude’s tip</h2>${T.map(s => `<p><b>${esc(s.title)}</b></p><p>${esc(s.why)}</p><p><b>Next:</b> ${esc(s.next)}</p><p class="sm mut">${SURE[s.sure]}. ${age(s)}.</p>`).join('')}</section>` : ''}
  ${shots == null ? '<p>Loading pictures…</p>' : shots.length ? `<div class="shots">${shots.map((s, k) => `<img src="${esc(s)}" alt="Screenshot ${k + 1}" loading="lazy">`).join('')}</div>` : '<p>No screenshots yet.</p>'}
  ${never ? '' : `<section><h2>Revenue per day</h2>${chart(id)}</section>`}
  <section><h2>By store</h2><table class="num"><thead><tr><th></th><th>Google Play</th><th>App Store</th></tr></thead><tbody>${row('Status', LBL[g.s.gp], LBL[g.s.ios])}${row('Live version', pl ? esc(P.v || 'varies') : '–', il ? esc(I.v) : '–')}${I?.nv || g.s.gpNext === 'review' ? row('Next version', g.s.gpNext === 'review' ? 'in review' : '–', I?.nv ? `${esc(I.nv)}, ${LBL[g.s.iosNext]}` : '–') : ''}
  ${row('Installs, all time', pl ? (P.inst != null ? N(P.inst) : null) : '–', il ? (I.inst == null ? null : N(I.inst)) : '–')}${row('Installs, 28 days', pl ? (P.con ? (P.a28 == null ? 'none shown' : N(P.a28)) : null) : '–', il ? N(sumd(I.d, [idx(today()) - 28, idx(today()) - 1])) : '–')}${row('Active devices, 28 days', pl ? (P.mau == null ? null : N(P.mau)) : '–', il ? null : '–')}
  ${row('Rating', pl ? (P.rn ? `${P.r.toFixed(2)} (${N(P.rn)}, ${esc(P.rc)})` : 'none yet') : '–', il ? (I.rn ? `${I.r.toFixed(2)} (${N(I.rn)})` : 'none yet') : '–')}${row('Ads, all time', g.ad.all[0] == null ? (pl ? null : '–') : money(g.ad.all[0]), g.ad.all[1] == null ? (il ? null : '–') : money(g.ad.all[1]))}${row('Purchases, all time', pl ? (g.buy.gp ? `${money(g.buy.gp[0])} (${g.buy.gp[1]})` : 'none') : '–', il ? (g.buy.ios ? `${money(g.buy.ios[0])} (${g.buy.ios[1]})` : 'none') : '–')}${g.buy.ios ? row('Kept after Apple’s fee and tax', '–', money(g.buy.ios[2])) : ''}</tbody></table>
  <p class="sm mut">Ads: AdMob, ${asOf('admob')}. Google Play installs: public counter, ${asOf('playStore')}. 28 days and active devices: Play Console${src('playConsole').hand ? ', read by hand' : ''}, ${asOf('playConsole')}. App Store: Apple’s reports up to ${fd(src('ascSales').through)}. Purchases are what buyers paid, before store fees and tax.</p></section>
  ${never ? '' : `<section><h2>Purchases</h2>${F.length ? F.slice(0, 12).map(buyRow).join('') : '<p>None in the last 180 days on the App Store, and none found on Google Play.</p>'}</section><section><h2>Newest reviews</h2>${!b ? '<p>Loading…</p>' : b.rev.length ? b.rev.map(r => `<div class="row"><span></span><span>${stars(r[1])} ${r[3] ? `<b>${esc(r[3])}</b>` : ''}<br>${esc(r[4])}<br><span class="sm mut">${ST[r[0]]}, ${fdy(r[2])}</span></span></div>`).join('') : '<p>No written reviews yet.</p>'}</section>`}</div>`;
}

// ---------- notifications ----------
function pushBox() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) return `<p class="sm">On an iPhone: open this page in Safari, tap Share, then “Add to Home Screen”. Open it from there and come back to this box.</p>`;
  return `<p class="sm">Get a message when a new purchase shows up in the reports.</p><div class="acts"><button class="btn" data-act="push">Turn on</button></div>`;
}
async function push() {
  const el = $('#push'); try {
    if (await Notification.requestPermission() !== 'granted') { el.innerHTML = '<p>Notifications are blocked for this page. Allow them in the settings of this device, then try again.</p>'; return; }
    const r = await Promise.race([navigator.serviceWorker.ready, new Promise((_, no) => setTimeout(() => no(new Error('this browser does not allow it. On an iPhone, use the page from the Home Screen.')), 8000))]); const key = Uint8Array.from(atob(A.push.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    const s = await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
    el.innerHTML = `<p>One step left. Copy this code, then run the command below in Terminal on the studio Mac. The clipboard is shared between iPhone and Mac.</p><textarea readonly aria-label="Code">${esc(JSON.stringify(s))}</textarea><div class="acts"><button class="btn" data-act="copy">Copy the code</button></div><p><code>~/Library/Application\\ Support/StudioAdmin/add-phone</code></p><p class="sm">Treat the code like a password: whoever has it can send messages to this device.</p>`;
  } catch (e) { el.innerHTML = `<p>That did not work: ${esc(e.message)}</p>`; }
}

// ---------- frame ----------
const PAGES = { '': ['Overview', overview], tips: ['Tips', tips], games: ['Games', games], where: ['Where', where], purchases: ['Purchases', purchases], sources: ['Sources', sources] };
// colors and widths are set here, because the page's security policy forbids inline styles
function paint(r) { r.querySelectorAll('[data-c]').forEach(e => { e.style.backgroundColor = e.dataset.c; e.style.color = on(e.dataset.c); }); r.querySelectorAll('.wt').forEach(e => e.style.setProperty('--n', e.dataset.n)); r.querySelectorAll('i[data-w]').forEach(e => { e.style.width = e.dataset.w + 'px'; }); }
const links = (list, cur) => list.map(k => `<a href="#/${k}"${k === cur ? ' aria-current="page"' : ''}>${PAGES[k][0]}</a>`).join('');
function render(keep) {
  const [, p = '', id] = location.hash.split('/'), g = p === 'g' && G(id); if (!g) { page = PAGES[p] ? p : ''; last = '#/' + page; }
  const y = scrollY, hand = Object.values(A.src).filter(s => s.hand || s.wait).length, bad = Object.values(A.src).filter(s => s.ok === false).length, dark = document.documentElement.classList.contains('dark');
  if (!g || !$('#app').firstChild || keep) {
    $('#app').innerHTML = `<nav class="top" aria-label="Main"><a class="brand" href="#/"><img class="logo" src="logo.svg" width="34" height="34" alt="">Studio admin</a><div class="links">${links(['', 'tips', 'games', 'where', 'purchases', 'sources'], page)}</div><div class="right"><button class="small" data-set="cur" data-v="${V.cur === 'USD' ? 'PLN' : 'USD'}" aria-label="Currency: ${V.cur}. Switch">${V.cur}</button><button class="small" data-act="theme">${dark ? 'Light' : 'Dark'}</button></div></nav>${offline ? `<p class="off">No connection. These are the numbers of ${ft(A.built)}.</p>` : ''}
    <div class="fresh"><span>Updated ${ago(A.built)}</span><a href="#/sources">${bad ? `${bad} source${bad > 1 ? 's' : ''} failed` : hand ? `${hand} source${hand > 1 ? 's' : ''} by hand or waiting` : 'All sources automatic'}</a></div>${PAGES[page][1]()}<nav class="tabs" aria-label="Pages">${links(['', 'tips', 'games', 'where', 'purchases'], page)}</nav>`; paint($('#app')); if (!g) scrollTo(0, keep ? y : 0);
  }
  const d = $('#g'), was = !d.hidden, sy = d.scrollTop; if (g) { d.innerHTML = detail(id); paint(d); } d.hidden = $('#shade').hidden = !g; document.body.classList.toggle('open', !!g); $('#app').inert = !!g;
  if (g) { d.scrollTop = keep && was ? sy : 0; if (!keep || !was) d.querySelector('.closebtn').focus({ preventScroll: true }); }
}
const close = () => { if (!$('#g').hidden) location.hash = last; };
const toast = m => { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, 6000); };
const wdraw = () => { const t = $('#wl'); if (t) { t.innerHTML = wTable(); paint(t); } for (const k of ['ws', 'wf']) if ($('#' + k)) $('#' + k).value = V[k]; $('[data-act=wneed]')?.setAttribute('aria-pressed', V.wn === '1'); };
const redraw = () => { const t = $('#gl'); t.innerHTML = table(page === '' ? 15 : 0); paint(t); };
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-set]'), a = e.target.closest('[data-act]')?.dataset.act, f = e.target.closest('[data-filter]'), d = e.target.closest('g.d'), s = e.target.closest('[data-sort]');
  document.querySelectorAll('.tipbox').forEach(t => t.hidden = true); document.querySelectorAll('g.on').forEach(x => x.classList.remove('on')); if (d) tip(d); if (f) V.f = f.dataset.filter; if (e.target.closest('[data-close]')) close();
  if (s) { V.sort = s.dataset.sort; ls.set('sort2', V.sort); redraw(); if ($('#sort')) $('#sort').value = V.sort; $(`[data-sort=${V.sort}]`)?.focus(); }
  if (b) { V[b.dataset.set] = b.dataset.v; if (!['f', 'more'].includes(b.dataset.set)) ls.set(b.dataset.set, b.dataset.v); render(true); }
  const w = e.target.closest('button[data-w]'); if (w) { Object.assign(V, { ws: w.dataset.w, wf: w.dataset.wf, wn: '', wq: '' }); $('#wq').value = ''; wdraw(); $('#wgames').scrollIntoView(); }
  if (a === 'wneed') { V.wn = V.wn === '1' ? '' : '1'; wdraw(); } if (a === 'wclear') { Object.assign(V, { ws: 'all', wf: 'all', wn: '', wq: '' }); $('#wq').value = ''; wdraw(); }
  if (a === 'theme') { const k = document.documentElement.classList.toggle('dark'); ls.set('theme', k ? 'dark' : 'light'); $('meta[name=theme-color]').content = k ? '#111111' : '#ffffff'; render(true); }
  if (a === 'auto') { localStorage.removeItem('sa.theme'); location.reload(); }
  if (a === 'lock') { await store('readwrite', s => s.delete('key')).catch(() => { }); for (const k of await caches?.keys?.() || []) if (k.startsWith('studio-admin-')) { const c = await caches.open(k); for (const r of await c.keys()) if (r.url.endsWith('.bin')) await c.delete(r); } location.hash = ''; location.reload(); } if (a === 'reload') location.reload(); if (a === 'push') push();
  if (a === 'copy') { const t = $('#push textarea'); try { await navigator.clipboard.writeText(t.value); } catch { t.select(); document.execCommand('copy'); } toast('Copied.'); }
});
function tip(d) { const t = d.closest('.chart').querySelector('.tipbox'); document.querySelectorAll('g.on').forEach(x => x.classList.remove('on')); d.classList.add('on'); t.textContent = d.dataset.t; t.hidden = false; const w = t.parentNode.clientWidth, h = t.offsetWidth / 2; t.style.left = Math.min(w - h, Math.max(h, w * d.dataset.x / 100)) + 'px'; }
document.addEventListener('pointerover', e => { const d = e.target.closest?.('g.d'); if (d && e.pointerType === 'mouse') tip(d); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
document.addEventListener('input', e => { if (e.target.id === 'q') { V.q = e.target.value; redraw(); } if (e.target.id === 'wq') { V.wq = e.target.value; wdraw(); } if (['ws', 'wf'].includes(e.target.id)) { V[e.target.id] = e.target.value; wdraw(); } if (e.target.id === 'sort') { V.sort = e.target.value; ls.set('sort2', V.sort); redraw(); } });
addEventListener('hashchange', () => A && render());

async function start(k, first) {
  K = k; A = await open('a', first || await get('a'), k);
  const la = ls.get('active', 0), pv = ls.get('prev', 0); prev = Date.now() - la > 30 * 6e4 ? la : pv; ls.set('prev', prev); ls.set('active', Date.now());
  $('#lock').hidden = true; $('#app').hidden = false; render();
  const more = async (n, f) => { try { f(await open(n, await get(n), k)); render(true); } catch { if (!offline) toast('Pictures and reviews could not be loaded. Try again later.'); } }; more('b', x => B = x); more('m', x => M = x);
}
async function refresh() {
  if (document.hidden || !A) return; ls.set('active', Date.now()); const was = offline;
  try { const n = await open('a', await get('a'), K); if (n.built !== A.built || was !== offline) { const c = n.feed.filter(f => f[9] > Date.parse(A.built)).length; A = n; if (!$('#push textarea') && !['q', 'wq'].includes(document.activeElement?.id)) render(true); if (c) toast(`${c} new purchase${c > 1 ? 's' : ''}`); } } catch { }
}
setInterval(refresh, 5 * 6e4); addEventListener('online', refresh); document.addEventListener('visibilitychange', refresh);
const ask = m => { $('#lock').hidden = false; $('#err').textContent = m || ''; };
$('#f').addEventListener('submit', async e => {
  e.preventDefault(); const b = $('#go'); b.disabled = true; b.textContent = 'Opening…'; $('#err').textContent = '';
  try { const u = await get('a'), k = await derive($('#pw').value, u.slice(4, 20)); await open('a', u, k).catch(() => { throw new Error('This passphrase does not open the page.'); }); if ($('#keep').checked) await store('readwrite', s => s.put(k, 'key')).catch(() => { }); $('#pw').value = ''; await start(k, u); }
  catch (x) { ask(x.message); } b.disabled = false; b.textContent = 'Unlock';
});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => r.update()).catch(() => { });
(async () => { let k; try { k = await store('readonly', s => s.get('key')); } catch { } if (!k) return ask(); try { await start(k); } catch (x) { ask(navigator.onLine ? 'Please enter the passphrase again.' : 'No connection, and nothing is saved on this device yet.'); } })();
