// Studio admin: downloads the encrypted files, opens them in the browser with the passphrase, draws the page.
// Nothing readable is stored: only a non-exportable key (if "Stay unlocked" is on), the time of the last visit and view settings.
const $ = s => document.querySelector(s), ITER = 1_000_000, enc = new TextEncoder();
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ls = { get: (k, d) => { try { return JSON.parse(localStorage.getItem('sa.' + k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem('sa.' + k, JSON.stringify(v)); } catch { } } };
let A, B, M, K, V = { per: ls.get('per', 'y'), cur: ls.get('cur', 'USD'), sort: ls.get('sort', 'per'), f: 'all', q: '' }, prev = 0;

// ---------- key and files ----------
const db = () => new Promise((ok, no) => { const r = indexedDB.open('studio-admin', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const store = async (m, f) => { const d = await db(); return new Promise((ok, no) => { const r = f(d.transaction('k', m).objectStore('k')); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); };
async function get(n) { const r = await fetch(`${n}.bin?t=${Math.floor(Date.now() / 60000)}`, { cache: 'no-store' }); if (!r.ok) throw new Error('The data file could not be loaded.'); return new Uint8Array(await r.arrayBuffer()); }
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
const N = n => Number(n).toLocaleString('en-US'), ND = '<b class="none">no data yet</b>';
const money = (u, o = {}) => { if (u == null) return null; const pl = V.cur === 'PLN', v = pl ? u * A.usdpln : u, a = Math.abs(v), t = (a > 0 && a < .005) ? '<0.01' : a.toLocaleString('en-US', a >= 1000 && !o.full ? { maximumFractionDigits: 0 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 }); return pl ? `${t} zł` : `$${t}`; };
const orig = (a, c) => `${c} ${Number(a).toLocaleString('en-US', { minimumFractionDigits: a % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
const G = id => A.games.find(g => g.i === id), ST = { ios: 'App Store', gp: 'Google Play' };
const icon = (g, c = '') => { const u = g.ic || M?.[g.i]?.icon; return u ? `<img class="ic ${c}" src="${esc(u)}" alt="" loading="lazy">` : `<span class="ic ${c}"></span>`; };
const stars = n => `<span class="stars" aria-label="${n} of 5 stars">${'★'.repeat(n)}${'☆'.repeat(5 - n)}</span>`;
const src = k => A.src[k], asOf = k => src(k)?.asOf ? `as of ${ft(src(k).asOf)}` : 'no data yet';

// ---------- periods: 7 and 30 days end yesterday, like in AdMob ----------
const PER = { t: ['Today', 0, 0], y: ['Yesterday', 1, 1], w: ['7 days', 7, 1], m: ['30 days', 30, 1] };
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

// ---------- charts ----------
function chart(id) {
  const n = idx(today()), days = Array.from({ length: 31 }, (_, k) => n - 30 + k), gs = id ? [G(id)] : A.games, W = 620, H = 150, pb = 2, pt = 4;
  const by = i => ({ i, a: known.ad(i) ? gs.reduce((t, g) => t + sumd(g.ad.gp, [i, i]) + sumd(g.ad.ios, [i, i]), 0) : null, b: known.ios(i) || known.gpb(i) ? A.feed.filter(f => (!id || f[0] === id) && paid(f) && bday(f) === i).reduce((t, f) => t + (f[6] || 0), 0) : null });
  const D = days.map(by), max = Math.max(.01, ...D.map(d => (d.a || 0) + (d.b || 0))), y = v => (H - pb - pt) * v / max, w = W / D.length, bw = w - 4;
  const bar = (x, y0, h, c) => { const r = Math.min(3, h); return h <= 0 ? '' : `<path class="${c}" d="M${x} ${y0}v${-(h - r)}q0 ${-r} ${r} ${-r}h${bw - 2 * r}q${r} 0 ${r} ${r}v${h - r}z"/>`; };
  const cols = D.map((d, k) => { const x = k * w + (w - bw) / 2, ya = y(d.a || 0), yb = y(d.b || 0), base = H - pb; const no = d.a == null && d.b == null;
    return `<g class="d" data-x="${((k + .5) / D.length * 100).toFixed(1)}" data-t="${esc(`${fd(dayAt(d.i))}${d.i === n ? ' (today)' : ''}: ${no ? 'no data yet' : `ads ${d.a == null ? 'no data yet' : money(d.a)}, purchases ${d.b == null ? 'no data yet' : money(d.b)}`}`)}"><rect class="hit" x="${k * w}" y="0" width="${w}" height="${base}"/>${no ? `<rect class="gap" x="${x}" y="${base - 4}" width="${bw}" height="4"/>` : bar(x, base, ya, 'a') + bar(x, base - ya - (ya && yb ? 2 : 0), yb, 'b')}</g>`; }).join('');
  const lab = [0, 10, 20, 30].map(k => `<span>${fd(dayAt(days[k]))}</span>`).join('');
  return `<div class="chart"><div class="ax">${money(max)} at most</div><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Revenue per day, last 30 days and today. The table below has the numbers."><line x1="0" x2="${W}" y1="${pt}" y2="${pt}"/><line x1="0" x2="${W}" y1="${H - pb}" y2="${H - pb}"/>${cols}</svg><div class="ax lab">${lab}</div><div class="tip" hidden></div></div>
  <div class="leg"><span><i class="dot a"></i>Ads</span><span><i class="dot b"></i>Purchases</span></div>
  <details><summary>Show as a table</summary><table><thead><tr><th>Day</th><th>Ads</th><th>Purchases</th></tr></thead><tbody>${D.slice().reverse().map(d => `<tr><th>${fd(dayAt(d.i))}</th><td class="num">${d.a == null ? 'no data yet' : money(d.a)}</td><td class="num">${d.b == null ? 'no data yet' : money(d.b)}</td></tr>`).join('')}</tbody></table></details>`;
}
function spark(g) { const n = idx(today()), v = []; for (let i = n - 14; i < n; i++) if (known.ad(i)) v.push(sumd(g.ad.gp, [i, i]) + sumd(g.ad.ios, [i, i])); const m = Math.max(...v); if (v.length < 3 || !(m > 0)) return '<svg class="spark"></svg>'; return `<svg class="spark" viewBox="0 0 64 22" role="img" aria-label="Ad revenue, last 14 days"><path d="M${v.map((x, i) => `${(2 + i * 60 / (v.length - 1)).toFixed(1)} ${(20 - 18 * x / m).toFixed(1)}`).join('L')}"/></svg>`; }

// ---------- pieces ----------
const LBL = { live: 'live', review: 'in review', rejected: 'rejected', draft: 'not sent yet', none: 'waiting', hidden: 'page not visible', unknown: 'unknown' }, CLS = { live: 'live', review: 'review', rejected: 'rejected', hidden: 'review' }, SYM = { live: '✓', review: '…', rejected: '!', hidden: '!' };
const badge = (n, s) => `<span class="st ${CLS[s] || ''}">${SYM[s] ? SYM[s] + ' ' : ''}${n}: ${LBL[s]}</span>`;
const badges = g => `<div class="sts">${badge('Play', g.s.gp)}${g.s.gp === 'live' && g.s.gpNext === 'review' ? badge('Play update', 'review') : ''}${badge('iOS', g.s.ios)}${g.s.ios === 'live' && ['review', 'rejected'].includes(g.s.iosNext) ? badge('iOS update', g.s.iosNext) : ''}</div>`;
const buyLi = f => { const g = G(f[0]); return `<li><a href="#/g/${f[0]}" aria-label="${esc(g.n)}">${icon(g)}</a><div class="m"><a href="#/g/${f[0]}">${esc(g.n)}</a>${f[9] > prev && f[9] ? ' <span class="st live">new</span>' : ''}<div>${esc(f[3])}${f[7] > 1 ? ` × ${f[7]}` : ''}</div><div class="muted">${ST[f[1]]}, ${f[2].length > 10 ? ft(f[2]) + (new Date(f[2]).getFullYear() < new Date().getFullYear() ? ` ${f[2].slice(0, 4)}` : '') : `${fdy(f[2])} (Apple gives no time)`}</div></div><div class="r num"><b>${f[8] === 'Refunded' ? 'refunded' : f[8] === 'Canceled' ? 'canceled' : f[7] < 0 ? 'refunded' : f[4] ? orig(f[4] * f[7], f[5]) : 'free trial'}</b><div class="muted">${paid(f) && f[6] != null ? '≈ ' + money(f[6]) : ''}</div></div></li>`; };
const revLi = r => { const g = G(r[0]); return `<li><a href="#/g/${r[0]}" aria-label="${esc(g.n)}">${icon(g, 's')}</a><div class="m"><a href="#/g/${r[0]}">${esc(g.n)}</a> ${stars(r[2])}<div>${esc(r[4])}</div><div class="muted">${ST[r[1]]}, ${fdy(r[3])}</div></div></li>`; };
const seg = (k, o, v) => `<div class="seg" role="group">${o.map(([a, l]) => `<button data-set="${k}" data-v="${a}" aria-pressed="${a === v}">${l}</button>`).join('')}</div>`;
const li = (g, txt, sub = '') => `<li><a href="#/g/${g.i}" aria-label="${esc(g.n)}">${icon(g, 's')}</a><div class="m"><a href="#/g/${g.i}">${esc(g.n)}</a> ${txt}<div class="muted">${sub}</div></div></li>`;

function hero(R, id) {
  const f = figs(R, id), late = [], c = f.c; if (c.ad[0] < c.ad[1]) late.push(`AdMob${part(c.ad) || ''}`); if (c.ios[0] < c.ios[1]) late.push(`App Store${part(c.ios)}`); if (c.gpb[0] < c.gpb[1]) late.push(`Google Play purchases${part(c.gpb)}`);
  const lim = []; if (f.ad != null && src('admob').hand && R[1] >= idx(A.cov.ad[1])) lim.push(`Ads ${asOf('admob')}.`); if (f.bg != null && src('playOrders').hand && R[1] >= idx(A.cov.gpb)) lim.push(`Google Play purchases ${asOf('playOrders')}.`);
  const rv = Object.entries(A.revN).reduce((t, [i, n]) => +i >= R[0] && +i <= R[1] ? t + n : t, 0), both = f.ii != null || f.ig != null;
  return `<div class="hero"><span class="cap">Total revenue, ${PER[V.per][0].toLowerCase()} (${R[0] === R[1] ? fd(dayAt(R[0])) : `${fd(dayAt(R[0]))} to ${fd(dayAt(R[1]))}`})</span>${f.tot == null ? ND : `<b>${money(f.tot)}</b>`}
  ${late.length ? `<p class="muted">Still missing: ${late.join(', ')}.</p>` : ''}${lim.length ? `<p class="muted">${lim.join(' ')}</p>` : ''}</div>
  <div class="tiles"><div class="tile"><div class="l"><i class="dot a"></i>Ads</div>${f.ad == null ? ND : `<b>${money(f.ad)}</b>`}<div class="muted">AdMob estimate</div></div>
  <div class="tile"><div class="l"><i class="dot b"></i>Purchases</div>${f.buy == null ? ND : `<b>${money(f.buy)}</b>`}<div class="muted">${f.buy == null ? '' : `${f.nb} sold, before store fees and tax${f.bi == null ? '. Google Play only so far' : f.bg == null ? '. App Store only so far' : ''}`}</div></div>
  <div class="tile"><div class="l">Installs</div>${both ? `<b>${N((f.ii || 0) + (f.ig || 0))}</b>` : ND}<div class="muted">App Store ${f.ii == null ? 'no data yet' : N(f.ii) + part(c.ios)}<br>Google Play ${f.ig == null ? 'no data yet' : N(f.ig) + part(c.gpc)}</div></div>
  ${id ? '' : `<div class="tile"><div class="l">New reviews</div><b>${N(rv)}</b><div class="muted">${asOf('ascReviews')}</div></div>`}</div>`;
}

// ---------- pages ----------
function overview() {
  const n = A.feed.filter(f => f[9] > prev && f[9]), ev = A.events.filter(e => Date.parse(e.t) > prev), rv = A.reviews.filter(r => r[6] > prev && r[6]);
  const since = [...n.map(f => li(G(f[0]), `sold <b>${esc(f[3])}</b> for ${orig(f[4] * f[7], f[5])}`, ST[f[1]])), ...ev.map(e => li(G(e.id) || { i: '', n: '' }, esc(e.text), ft(e.t))), ...rv.map(r => li(G(r[0]), `got a review ${stars(r[2])}`, `${ST[r[1]]}, ${fd(r[3])}`))];
  const rev = A.games.filter(g => [g.s.ios, g.s.iosNext, g.s.gp, g.s.gpNext].includes('review')), t28 = A.games.reduce((t, g) => t + (g.gp?.a28 || 0), 0), all = A.acc;
  const buysAll = A.games.reduce((t, g) => t + (g.buy.gp?.[0] || 0) + (g.buy.ios?.[0] || 0), 0), wait = A.games.filter(isWait).length;
  return `<section class="card">${hero(range(V.per))}</section><div class="cols"><div>
  <section class="card"><h2>Revenue per day</h2>${chart()}</section>
  <section class="card"><h2>All time</h2><table><tbody><tr><th>Ads <span class="muted">AdMob, ${asOf('admob')}</span></th><td class="num">${all ? money(all.all) : 'no data yet'}</td></tr><tr><th>Purchases <span class="muted">before store fees and tax</span></th><td class="num">${money(buysAll)}</td></tr><tr><th>Installs <span class="muted">both stores, listed games</span></th><td class="num">${N(A.games.reduce((t, g) => t + (inst(g) || 0), 0))}</td></tr>${t28 ? `<tr><th>Google Play installs, 28 days <span class="muted">Play Console, ${asOf('playConsole')}</span></th><td class="num">${N(t28)}</td></tr>` : ''}</tbody></table></section></div><div>
  <section class="card"><h2>Since your last visit</h2>${since.length ? `<ul class="list">${since.slice(0, 12).join('')}</ul>${since.length > 12 ? `<p class="muted">and ${since.length - 12} more</p>` : ''}` : `<p class="muted">${prev ? `Nothing new since ${ft(prev)}.` : 'This is the first visit on this device. From now on, new purchases, reviews and store changes show up here.'}</p>`}</section>
  <section class="card"><h2>Needs attention</h2>${A.att.length ? `<ul class="list">${A.att.slice(0, 8).map(a => li(G(a[1]), '', `${esc(a[2])}${a[3] ? `, ${asOf(a[3])}` : ''}`)).join('')}</ul>` : '<p class="muted">Nothing rejected, no new bad reviews.</p>'}
  ${Object.values(A.src).filter(s => s.ok === false).map(s => `<p class="muted">⚠ ${esc(s.label)}: the last try failed. The numbers shown are ${s.asOf ? 'from ' + ft(s.asOf) : 'missing'}.</p>`).join('')}
  <p class="muted"><a href="#/games" data-filter="review">${rev.length} in review</a> · <a href="#/games" data-filter="wait">${wait} waiting for a store</a></p></section>
  <section class="card"><h2>Latest purchases</h2><ul class="list">${A.feed.filter(paid).slice(0, 4).map(buyLi).join('')}</ul><a class="back" href="#/purchases">All purchases</a></section></div></div>`;
}
const isWait = g => ['none', 'draft'].includes(g.s.ios) || ['none', 'draft'].includes(g.s.gp), isLive = g => g.s.ios === 'live' || g.s.gp === 'live', isRev = g => [g.s.ios, g.s.iosNext, g.s.gp, g.s.gpNext].includes('review');
const FIL = { all: ['All', () => 1], live: ['Live', isLive], review: ['In review', isRev], wait: ['Waiting', isWait], bad: ['Needs attention', g => A.att.some(a => a[1] === g.i)] };
function gamesList() {
  const R = range(V.per), q = V.q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l'), nz = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l');
  const L = A.games.filter(FIL[V.f][1]).filter(g => !q || nz(g.n + ' ' + g.t + ' ' + g.i).includes(q)).map(g => { const f = figs(R, g.i), all = allOf(g); return { g, f, all, inst: inst(g), ra: rate(g) }; });
  const val = { per: x => x.f.tot, all: x => x.all.tot, inst: x => x.inst, rate: x => x.ra?.[0], buy: x => x.all.n || null }[V.sort];
  L.sort((a, b) => V.sort === 'name' ? a.g.n.localeCompare(b.g.n, 'pl') : (val(b) ?? -1) - (val(a) ?? -1) || (b.all.tot ?? -1) - (a.all.tot ?? -1) || a.g.n.localeCompare(b.g.n, 'pl'));
  return `<p class="muted">${L.length} shown. Sum of ${PER[V.per][0].toLowerCase()} and all-time revenue, ads and purchases together.</p><ul class="games">${L.map(({ g, f, all, inst: n, ra }) => `<li><a href="#/g/${g.i}">${icon(g)}<div><div class="nm">${esc(g.n)}${g.k === 'app' ? ' <span class="muted">(app)</span>' : ''}</div>${badges(g)}</div>
  <div class="x num">${n == null ? '<span class="muted">no data yet</span>' : N(n)}<small class="muted">installs</small></div><div class="x num">${ra ? ra[0].toFixed(1) + ' ★' : '<span class="muted">no ratings</span>'}<small class="muted">${ra ? N(ra[1]) + ' ratings' : ''}</small></div><div class="x num">${all.tot == null ? '<span class="muted">no data yet</span>' : money(all.tot)}<small class="muted">all time</small></div>
  <div class="r num">${!isLive(g) ? '<span class="muted">not live</span>' : f.tot == null || all.tot == null ? '<span class="muted">no data yet</span>' : `<b>${money(f.tot)}</b><small class="muted">${PER[V.per][0].toLowerCase()}</small>`}</div><div class="x">${spark(g)}</div></a></li>`).join('')}</ul>`;
}
const rate = g => { const n = (g.gp?.rn || 0) + (g.ios?.rn || 0); return n ? [((g.gp?.r || 0) * (g.gp?.rn || 0) + (g.ios?.r || 0) * (g.ios?.rn || 0)) / n, n] : null; };
function games() {
  return `<div class="tools"><input id="q" type="search" placeholder="Search games" aria-label="Search games" value="${esc(V.q)}"><select id="sort" aria-label="Sort">${[['per', 'Most earned in this period'], ['all', 'Most earned, all time'], ['inst', 'Most installs'], ['buy', 'Most purchases'], ['rate', 'Best rating'], ['name', 'Name A to Z']].map(([k, l]) => `<option value="${k}"${k === V.sort ? ' selected' : ''}>${l}</option>`).join('')}</select><div class="chips">${Object.entries(FIL).map(([k, [l, f]]) => `<button data-set="f" data-v="${k}" aria-pressed="${k === V.f}">${l} ${A.games.filter(f).length}</button>`).join('')}</div></div><div id="gl">${gamesList()}</div>`;
}
function detail(id) {
  const g = G(id); if (!g) return '<p>Game not found.</p>'; const all = allOf(g), b = B?.games[id], shots = b ? (b.shots.length ? b.shots : M?.[id]?.shots || []) : null, F = A.feed.filter(f => f[0] === id), nd = '<span class="muted">no data yet</span>', dash = '<span class="muted">not in this store</span>';
  const row = (l, p, i) => `<tr><th>${l}</th><td class="num">${p ?? nd}</td><td class="num">${i ?? nd}</td></tr>`, P = g.gp, I = g.ios, pl = g.s.gp === 'live', il = g.s.ios === 'live', never = !pl && !il && !all.tot;
  return `<a class="back" href="#/games">‹ All games</a><section class="card"><div class="dh">${icon(g, 'l')}<div><h1>${esc(g.n)}</h1><p class="muted">${esc(g.t)}</p>${badges(g)}</div></div>
  <div class="links">${pl ? `<a href="https://play.google.com/store/apps/details?id=${encodeURIComponent(P.u)}" target="_blank" rel="noopener noreferrer">Google Play ↗</a>` : ''}${il ? `<a href="https://apps.apple.com/app/id${encodeURIComponent(I.u)}" target="_blank" rel="noopener noreferrer">App Store ↗</a>` : ''}${!pl && !il ? '<span class="muted">Not in a store yet, so there is no link.</span>' : ''}</div>
  ${shots == null ? '<p class="muted">Loading pictures…</p>' : shots.length ? `<div class="shots">${shots.map((s, k) => `<img src="${esc(s)}" alt="Screenshot ${k + 1}" loading="lazy">`).join('')}</div>` : '<p class="muted">No screenshots yet.</p>'}</section>
  ${never ? '' : `<section class="card">${hero(range(V.per), id)}</section>`}<div class="cols"><div>
  ${never ? '' : `<section class="card"><h2>Revenue per day</h2>${chart(id)}</section>`}
  <section class="card"><h2>Numbers by store</h2><table><thead><tr><th></th><th>Google Play</th><th>App Store</th></tr></thead><tbody>
  ${row('Status', LBL[g.s.gp], LBL[g.s.ios])}${row('Live version', pl ? esc(P.v || 'varies') : '–', il ? esc(I.v) : '–')}${I?.nv ? row('Next version', g.s.gpNext === 'review' ? 'in review' : '–', `${esc(I.nv)}, ${LBL[g.s.iosNext]}`) : g.s.gpNext === 'review' ? row('Next version', 'in review', '–') : ''}
  ${row('Installs, all time', pl && P.inst != null ? N(P.inst) : pl ? null : '–', il ? (I.inst == null ? null : N(I.inst)) : '–')}${row('Installs, 28 days', pl ? (P.con ? (P.a28 == null ? 'none shown' : N(P.a28)) : null) : '–', il ? N(sumd(I.d, [idx(today()) - 28, idx(today()) - 1])) : '–')}${row('Active devices, 28 days', pl ? (P.mau == null ? null : N(P.mau)) : '–', il ? null : '–')}
  ${row('Rating', pl ? (P.rn ? `${P.r.toFixed(2)} ★ (${N(P.rn)}, ${esc(P.rc)})` : 'no ratings') : '–', il ? (I.rn ? `${I.r.toFixed(2)} ★ (${N(I.rn)})` : 'no ratings') : '–')}
  ${row('Ads, all time', g.ad.all[0] == null ? (pl ? null : '–') : money(g.ad.all[0]), g.ad.all[1] == null ? (il ? null : '–') : money(g.ad.all[1]))}${row('Purchases, all time', pl ? (g.buy.gp ? `${money(g.buy.gp[0])} (${g.buy.gp[1]})` : 'none') : '–', il ? (g.buy.ios ? `${money(g.buy.ios[0])} (${g.buy.ios[1]})` : 'none') : '–')}${g.buy.ios ? row('Kept after Apple’s fee and tax', '–', money(g.buy.ios[2])) : ''}
  <tr><th>Total earned</th><td colspan="2" class="num"><b>${all.tot == null ? 'no data yet' : money(all.tot, { full: 1 })}</b></td></tr></tbody></table>
  <p class="muted">Ads: AdMob, ${asOf('admob')}. Google Play installs: public counter, ${asOf('playStore')}; 28 days: Play Console, ${asOf(src('playInstalls')?.through ? 'playInstalls' : 'playConsole')}. App Store: Apple reports up to ${fd(src('ascSales').through)}. Purchases are what buyers paid, before store fees and tax.</p></section></div><div>
  <section class="card"><h2>Purchases</h2>${F.length ? `<ul class="list">${F.slice(0, 12).map(buyLi).join('')}</ul>` : '<p class="muted">None in the last 180 days on the App Store, and none ever on Google Play.</p>'}</section>
  <section class="card"><h2>Newest reviews</h2>${!b ? '<p class="muted">Loading…</p>' : b.rev.length ? `<ul class="list">${b.rev.map(r => `<li><div class="m">${stars(r[1])}<div>${r[3] ? `<b>${esc(r[3])}</b> ` : ''}${esc(r[4])}</div><div class="muted">${ST[r[0]]}, ${fdy(r[2])}</div></div></li>`).join('')}</ul>` : '<p class="muted">No written reviews yet.</p>'}</section></div></div>`;
}
function purchases() {
  const m = {}; for (const f of A.feed.filter(paid)) { const k = f[2].slice(0, 7); (m[k] ||= [0, 0]); m[k][0] += f[6] || 0; m[k][1] += f[7]; }
  return `<div class="cols"><section class="card"><h2>Purchases, newest first</h2><ul class="list">${A.feed.slice(0, 80).map(buyLi).join('')}</ul></section><div><section class="card"><h2>How fast they arrive</h2><p>App Store: one report per day, usually in the afternoon of the next day. Read up to ${fdy(src('ascSales').through)}.</p><p class="muted">Google Play: ${src('playOrders').hand ? `read by hand, ${asOf('playOrders')}. ${src('playOrders').wait ? 'Access is granted, Google still has to open its reports. Then new ones appear by themselves.' : 'New ones appear by themselves once automatic access is allowed.'}` : `about once a day, ${asOf('playOrders')}.`}</p></section>
  <section class="card"><h2>Notifications on this device</h2><div id="push">${pushBox()}</div></section>
  <section class="card"><h2>By month</h2><table><thead><tr><th>Month</th><th>Sold</th><th>Paid by buyers</th></tr></thead><tbody>${Object.entries(m).sort().reverse().slice(0, 14).map(([k, v]) => `<tr><th>${new Date(k + '-15').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</th><td class="num">${v[1]}</td><td class="num">${money(v[0])}</td></tr>`).join('')}</tbody></table><p class="muted">App Store purchases are listed one by one for the last 180 days. Older ones are only in the all-time totals.</p></section></div></div>`;
}
function sources() {
  return `<section class="card"><h2>Where the numbers come from</h2><ul class="list">${Object.values(A.src).map(s => `<li><div class="m"><b>${esc(s.label)}</b> <span class="st ${s.ok === false ? 'rejected' : s.hand || s.wait ? 'review' : 'live'}">${s.ok === false ? '! last try failed' : s.wait ? '… waiting for Google' : s.hand ? 'read by hand' : '✓ automatic'}</span><div class="muted">${esc(s.delay)}${s.through ? ` Data up to ${fd(s.through)}.` : ''}</div></div><div class="r muted">${s.asOf && !(s.wait && !s.hand) ? ft(s.asOf) + '<br>' + ago(s.asOf) : 'no data yet'}</div></li>`).join('')}</ul></section>
  <section class="card"><h2>Good to know</h2><p>The collector runs once an hour on the studio Mac, only while the Mac is on and awake. This file was made ${ft(A.built)}.</p><p class="muted">Money is in ${V.cur === 'PLN' ? `Polish zloty, 1 USD = ${A.usdpln.toFixed(4)} zł (today’s rate)` : 'US dollars'}. Purchases in other currencies use the rate of their own day. “7 days” and “30 days” end yesterday, as in AdMob. Days follow Warsaw time for AdMob and Google Play, and California time for Apple.</p><p class="muted">AdMob’s all-time total also holds old apps that are no longer listed here (${money(A.acc ? A.acc.all - A.acc.listed : 0)}). Crashes: no data yet, not built in so far.</p></section>
  <section class="card"><h2>This device</h2><div class="row"><button class="btn sec" data-act="lock">Lock and forget the key</button><button class="btn sec" data-act="reload">Load again</button></div></section>`;
}

// ---------- notifications ----------
function pushBox() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) return `<p class="muted">On an iPhone: open this page in Safari, tap Share, then “Add to Home Screen”. Open it from there and come back to this box.</p>`;
  return `<p class="muted">Get a message when a new purchase shows up in the reports.</p><div class="row"><button class="btn" data-act="push">Turn on</button></div>`;
}
async function push() {
  const el = $('#push'); try {
    if (await Notification.requestPermission() !== 'granted') { el.innerHTML = '<p>Notifications are blocked for this page. Allow them in the settings of this device, then try again.</p>'; return; }
    const r = await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; const key = Uint8Array.from(atob(A.push.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    const s = await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
    el.innerHTML = `<p>One step left. Copy this code, then run the command below in Terminal on the studio Mac. The clipboard is shared between iPhone and Mac.</p><textarea readonly aria-label="Code">${esc(JSON.stringify(s))}</textarea><div class="row"><button class="btn" data-act="copy">Copy the code</button></div><p><code>~/Library/Application\\ Support/StudioAdmin/add-phone</code></p><p class="muted">Treat the code like a password: whoever has it can send messages to this device.</p>`;
  } catch (e) { el.innerHTML = `<p>That did not work: ${esc(e.message)}</p>`; }
}

// ---------- frame ----------
function render(keep) {
  const [, p = '', id] = location.hash.split('/'), t = p === 'g' ? 'games' : p || 'overview', body = p === 'g' ? detail(id) : p === 'games' ? games() : p === 'purchases' ? purchases() : p === 'sources' ? sources() : overview(), y = scrollY;
  $('#app').innerHTML = `<header class="top"><h1>Florek Studio<small>Updated ${ago(A.built)}</small></h1>${seg('cur', [['USD', 'USD'], ['PLN', 'PLN']], V.cur)}</header><div class="bar">${['purchases', 'sources'].includes(p) ? '<span></span>' : seg('per', Object.entries(PER).map(([k, v]) => [k, v[0]]), V.per)}<nav class="tabs" aria-label="Main">${[['overview', '', 'Overview'], ['games', 'games', 'Games'], ['purchases', 'purchases', 'Purchases'], ['sources', 'sources', 'Sources']].map(([k, h, l]) => `<a href="#/${h}"${t === k ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</nav></div>${body}`;
  scrollTo(0, keep ? y : 0);
}
const toast = m => { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, 6000); };
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-set]'), a = e.target.closest('[data-act]')?.dataset.act, f = e.target.closest('[data-filter]'), d = e.target.closest('g.d');
  document.querySelectorAll('.tip').forEach(t => t.hidden = true); document.querySelectorAll('g.d.on').forEach(x => x.classList.remove('on'));
  if (d) tip(d); if (f) V.f = f.dataset.filter;
  if (b) { V[b.dataset.set] = b.dataset.v; if (b.dataset.set !== 'f') ls.set(b.dataset.set, b.dataset.v); render(true); }
  if (a === 'lock') { await store('readwrite', s => s.delete('key')).catch(() => { }); location.hash = ''; location.reload(); } if (a === 'reload') location.reload(); if (a === 'push') push();
  if (a === 'copy') { const t = $('#push textarea'); try { await navigator.clipboard.writeText(t.value); } catch { t.select(); document.execCommand('copy'); } toast('Copied.'); }
});
function tip(d) { const t = d.closest('.chart').querySelector('.tip'); document.querySelectorAll('g.d.on').forEach(x => x.classList.remove('on')); d.classList.add('on'); t.textContent = d.dataset.t; t.hidden = false; const w = t.parentNode.clientWidth, h = t.offsetWidth / 2; t.style.left = Math.min(w - h, Math.max(h, w * d.dataset.x / 100)) + 'px'; }
document.addEventListener('pointerover', e => { const d = e.target.closest?.('g.d'); if (d && e.pointerType === 'mouse') tip(d); });
document.addEventListener('input', e => { if (e.target.id === 'q') { V.q = e.target.value; $('#gl').innerHTML = gamesList(); } if (e.target.id === 'sort') { V.sort = e.target.value; ls.set('sort', V.sort); $('#gl').innerHTML = gamesList(); } });
addEventListener('hashchange', () => A && render());

async function start(k, first) {
  K = k; A = await open('a', first || await get('a'), k);
  const last = ls.get('active', 0), pv = ls.get('prev', 0); prev = Date.now() - last > 30 * 6e4 ? last : pv; ls.set('prev', prev); ls.set('active', Date.now());
  $('#lock').hidden = true; $('#app').hidden = false; render();
  const more = async (n, f) => { try { f(await open(n, await get(n), k)); render(true); } catch { toast('Pictures and reviews could not be loaded. Try “Load again”.'); } }; more('b', x => B = x); more('m', x => M = x);
  setInterval(async () => { if (document.hidden) return; ls.set('active', Date.now()); try { const n = await open('a', await get('a'), k); if (n.built !== A.built) { const c = n.feed.filter(f => f[9] > Date.parse(A.built)).length; A = n; if (!$('#push textarea') && document.activeElement?.id !== 'q') render(true); if (c) toast(`${c} new purchase${c > 1 ? 's' : ''}`); } } catch { } }, 5 * 6e4);
}
const ask = m => { $('#lock').hidden = false; $('#err').textContent = m || ''; };
$('#f').addEventListener('submit', async e => {
  e.preventDefault(); const b = $('#go'); b.disabled = true; b.textContent = 'Opening…'; $('#err').textContent = '';
  try { const u = await get('a'), k = await derive($('#pw').value, u.slice(4, 20)); await open('a', u, k).catch(() => { throw new Error('This passphrase does not open the page.'); }); if ($('#keep').checked) await store('readwrite', s => s.put(k, 'key')).catch(() => { }); $('#pw').value = ''; await start(k, u); }
  catch (x) { ask(x.message); } b.disabled = false; b.textContent = 'Unlock';
});
(async () => { let k; try { k = await store('readonly', s => s.get('key')); } catch { } if (!k) return ask(); try { await start(k); } catch (x) { ask(navigator.onLine ? 'Please enter the passphrase again.' : 'No connection.'); } })();
