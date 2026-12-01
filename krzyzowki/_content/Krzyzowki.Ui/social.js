// Firebase bridge for the social layer: sign-in, presence, friends, rankings, league, live rooms.
// Everything lives under /kz in the Realtime Database of project florek-games-3.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js';
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, signInAnonymously, onAuthStateChanged, EmailAuthProvider, linkWithCredential, signInWithEmailAndPassword } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js';
import { getAnalytics, logEvent, setConsent, isSupported } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-analytics.js';
import {
  getDatabase, ref, set, update, get, push, remove, onValue, off, onDisconnect, serverTimestamp, increment,
  runTransaction, query, orderByChild, limitToFirst, limitToLast
} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-database.js';

const config = {
  apiKey: 'AIzaSyCk72PKJPVqz1-vM5YLitx2TMiqUqHaogE',
  authDomain: 'florek-games-3.firebaseapp.com',
  databaseURL: 'https://florek-games-3-default-rtdb.europe-west1.firebasedatabase.app',
  projectId: 'florek-games-3',
  storageBucket: 'florek-games-3.firebasestorage.app',
  messagingSenderId: '244375779241',
  appId: '1:244375779241:web:bde7a16c27276ed61536b8',
  measurementId: 'G-0KWNH2613X'
};

let app, auth, db, an = null, uid = null, net = null, me = {};
const subs = {};
const R = (p) => ref(db, 'kz/' + p);
const J = (v) => JSON.stringify(v ?? null);
function listen(key, r, cb) { stop(key); subs[key] = { r, fn: onValue(r, cb) }; }
function stop(key) { const s = subs[key]; if (s) { s.fn(); delete subs[key]; } }

export async function init(dotnet, profileJson) {
  net = dotnet;
  me = JSON.parse(profileJson || '{}');
  app = initializeApp(config);
  // no popup/redirect resolver: it loads a hidden firebaseapp.com iframe, which the phone apps would open in the browser
  auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
  db = getDatabase(app);
  // reuse the saved account (anonymous or restored with a transfer code); create one only on the first visit
  uid = await new Promise((resolve, reject) => {
    const un = onAuthStateChanged(auth, (u) => {
      un();
      if (u) resolve(u.uid);
      else signInAnonymously(auth).then((c) => resolve(c.user.uid)).catch(reject);
    });
  });
  // analytics without cookies (no consent banner needed); our own daily counters live in /kz/act
  try {
    if (await isSupported()) {
      setConsent({ analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
      an = getAnalytics(app);
    }
  } catch { }
  // presence: one node per online player, removed by the server when the connection drops
  onValue(ref(db, '.info/connected'), async (s) => {
    if (s.val() !== true) return;
    const p = R('presence/' + uid);
    await onDisconnect(p).remove();
    await set(p, { at: serverTimestamp(), name: me.name || '', av: me.av || '', room: me.room || '' });
    if (me.room) { // back after a connection blip: mark ourselves present in the room again
      const on = R(`rooms/${me.room}/players/${uid}/on`);
      await onDisconnect(on).set(false); set(on, true).catch(() => { });
    }
  });
  listen('presence', R('presence'), (s) => net.invokeMethodAsync('OnPresence', J(s.val())));
  listen('inbox', R('inbox/' + uid), (s) => net.invokeMethodAsync('OnInbox', J(s.val())));
  listen('friends', R('friends/' + uid), (s) => net.invokeMethodAsync('OnFriends', J(s.val())));
  return uid;
}

export async function saveProfile(json) {
  const p = JSON.parse(json);
  me = { ...me, ...p };
  await update(R('users/' + uid), { ...p, at: serverTimestamp() });
  await update(R('presence/' + uid), { name: me.name || '', av: me.av || '', room: me.room || '' });
}

export async function claimCode(code) {
  try { await set(R('codes/' + code), uid); return true; } catch { return false; }
}
export async function findCode(code) { const s = await get(R('codes/' + code)); return s.val(); }
export async function getUsers(uidsJson) {
  const ids = JSON.parse(uidsJson); const out = {};
  await Promise.all(ids.map(async (id) => { const s = await get(R('users/' + id)); if (s.exists()) out[id] = s.val(); }));
  return J(out);
}
export async function addFriend(other) {
  await set(R('friends/' + uid + '/' + other), true);
  await set(R('friends/' + other + '/' + uid), true);
}
export async function send(to, json) { await push(R('inbox/' + to), { ...JSON.parse(json), from: uid, at: serverTimestamp() }); }
export async function clearInbox(key) { await remove(R('inbox/' + uid + '/' + key)); }

// ---- daily ranking ----
export async function submitDaily(day, t, name, av) {
  try { await set(R('daily/' + day + '/' + uid), { t, name, av, at: serverTimestamp() }); } catch { }
}
export async function dailyTop(day, n) {
  const s = await get(query(R('daily/' + day), orderByChild('t'), limitToFirst(n)));
  const out = []; s.forEach((c) => { out.push({ uid: c.key, ...c.val() }); });
  return J(out);
}
export async function dailyCount(day) { const s = await get(R('daily/' + day)); return s.exists() ? Object.keys(s.val()).length : 0; }

// ---- weekly league (groups of 30 per tier) ----
export async function joinLeague(week, tier) {
  const res = await runTransaction(R('leagueMeta/' + week + '/t' + tier), (n) => (n || 0) + 1);
  return Math.floor((res.snapshot.val() - 1) / 30);
}
export async function setLeagueXp(week, tier, group, xp, name, av) {
  await set(R(`league/${week}/t${tier}/g${group}/${uid}`), { xp, name, av });
}
export async function leagueTable(week, tier, group) {
  const s = await get(query(R(`league/${week}/t${tier}/g${group}`), orderByChild('xp'), limitToLast(30)));
  const out = []; s.forEach((c) => { out.push({ uid: c.key, ...c.val() }); });
  return J(out.reverse());
}

// ---- live rooms ----
export async function createRoom(code, json) {
  const room = JSON.parse(json);
  room.created = serverTimestamp();
  await set(R('rooms/' + code), room);
}
export async function roomExists(code) { const s = await get(R('rooms/' + code + '/state')); return s.exists(); }
export async function joinRoom(code, playerJson) {
  const p = JSON.parse(playerJson);
  await update(R(`rooms/${code}/players/${uid}`), { ...p, on: true });
  await onDisconnect(R(`rooms/${code}/players/${uid}/on`)).set(false);
  me.room = code; update(R('presence/' + uid), { room: code });
  listen('room', R('rooms/' + code), (s) => net.invokeMethodAsync('OnRoom', J(s.val())));
}
export async function leaveRoom(code) {
  stop('room');
  me.room = ''; update(R('presence/' + uid), { room: '' });
  try { await update(R(`rooms/${code}/players/${uid}`), { on: false }); } catch { }
}
export async function roomUpdate(code, json) { await update(R('rooms/' + code), JSON.parse(json)); }
export async function setCell(code, key, ch) {
  await set(R(`rooms/${code}/cells/${key}`), ch === ' ' ? null : { ch, by: uid });
}
export async function setMe(code, json) { await update(R(`rooms/${code}/players/${uid}`), JSON.parse(json)); }
export async function say(code, text) { await set(R(`rooms/${code}/say/${uid}`), { t: text, at: Date.now() }); }
export async function finishRoom(code, json) {
  // first finisher wins: only set the result if nobody did yet
  await runTransaction(R(`rooms/${code}/result`), (cur) => cur || { ...JSON.parse(json), by: uid });
}

// ---- quick duel with a random player ----
export async function enterQueue(lvl, newCode) {
  const s = await get(query(R('queue'), orderByChild('at'), limitToFirst(20)));
  const now = Date.now(); const cands = [];
  s.forEach((c) => { const v = c.val(); if (c.key !== uid && !v.match && now - v.at < 90000) cands.push(c.key); });
  for (const other of cands) {
    // the first run may see null from the local cache: return null so the server answers with the real value
    const res = await runTransaction(R('queue/' + other), (cur) => {
      if (cur === null) return null;
      if (cur.match) return; // already taken: abort
      return { ...cur, match: newCode };
    });
    if (res.committed && res.snapshot.val()?.match === newCode) return J({ code: newCode, host: true, other });
  }
  await set(R('queue/' + uid), { at: now, lvl });
  onDisconnect(R('queue/' + uid)).remove();
  listen('queue', R('queue/' + uid + '/match'), (m) => {
    if (m.val()) { stop('queue'); remove(R('queue/' + uid)); net.invokeMethodAsync('OnMatch', m.val()); }
  });
  return J({ code: null });
}
export async function leaveQueue() { stop('queue'); try { await remove(R('queue/' + uid)); } catch { } }

export function copy(text) { try { navigator.clipboard.writeText(text); return true; } catch { return false; } }
export function share(title, text, url) {
  if (navigator.share) { navigator.share({ title, text, url }).catch(() => { }); return 'share'; }
  try { navigator.clipboard.writeText(url); return 'copy'; } catch { return 'none'; }
}
export function roomFromUrl() { return new URLSearchParams(location.search).get('pokoj'); }
export function clearUrl() { history.replaceState(null, '', location.pathname); }

// ---- transfer code: a hidden email/password login attached to the anonymous account ----
// code = 12 chars: the first 6 name the login, the last 6 are its password. Same account (uid) on the new device.
const XDOMAIN = '@przenies.krzyzowki';
export async function linkTransfer(id, secret) {
  try {
    const cred = EmailAuthProvider.credential(id.toLowerCase() + XDOMAIN, secret + '-kz');
    await linkWithCredential(auth.currentUser, cred);
    return 'ok';
  } catch (e) { return (e && e.code) || 'error'; }
}
export function hasTransfer() { return !!(auth.currentUser && auth.currentUser.providerData.some((p) => p.providerId === 'password')); }
export async function backup(json) { await set(R('saves/' + uid), { data: json, at: serverTimestamp() }); }
export async function restoreTransfer(id, secret) {
  try {
    const res = await signInWithEmailAndPassword(auth, id.toLowerCase() + XDOMAIN, secret + '-kz');
    uid = res.user.uid;
    const s = await get(R('saves/' + uid));
    return J({ ok: true, data: s.exists() ? s.val().data : null });
  } catch (e) { return J({ ok: false, error: (e && e.code) || 'error' }); }
}

// ---- analytics: per-player daily activity counters (/kz/act/{day}/{uid}) + Google Analytics event ----
export function track(ev, day) {
  if (!uid) return;
  update(R(`act/${day}/${uid}`), { [ev]: increment(1), at: serverTimestamp() }).catch(() => { });
  try { if (an) logEvent(an, ev); } catch { }
}
