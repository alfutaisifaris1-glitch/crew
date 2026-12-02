/* CREW v3. Plain ES2020, no dependencies. Built from src/app.src.js (mask and voice data are injected). */
(() => {
'use strict';
const VERSION = 'v3';
const MASK = {"lon0":-11.5,"lon1":41.0,"lat0":34.5,"lat1":66.5,"cols":84,"rows":85,"bits":"AAAAAAH/////D+AAAAAAP/////gYAAAAAAH/////wBAAAAAAP//D//wDAAAAAAP/+B//wDAAAAAAf/+B//1hAAAAAA//8D//xxAAAAAA//+H//w/AAAAAB//8H//8fAAAAADf/8P//+fAAAAAL//4f////AAAAAM//w/////AAAAAf//D/////AAAAB///B/////AAAAB//+D/////AAAAH//8B/////AQAAH//8D/////AAAAP//8B/////AAAAP//8B/////AAAAA//8B/////AAAAP//8B/////AAAAH//+D/7///AACAP///IeB///AAAAD///gQBf//AAAAH///ABH///AAIAD+//AP////AAQAH8/+Av////AAQAH4/4Af////ADgADwf4Bj////ATAAAAf4AH////An4AAAf4An////AP4AACP5Bn////AH4AAOP5D/////APwAAOHwD/////ADwAAfPwD/////AF4AAeWAD/////AF8AAM+AD/////Ap8AAPwAD/////B7cAANwAP/////B4eAAEEHP/////P4PAAHcf//////HwPAAP+///////H5fgC/////////H5/gH/////////Hw/4P/////////Hw/4f/////////PD/wf/////////AAPg//////////AA/z//////////ABqH//////////ACgH//////////AAAP//////////AAEf//////////AAD///////////AAz///////////AB////////////AB////////////AAP///////////AAH//////////HAAH////////z8fAAB////////iwPAAB///7////BwfAAB///y////B//AAD///x///+A4/AAD//3wf//8AAPAAD//h4f//8AAHB+j/eB8H//8AADD//+AB+D//4AAAD//+AM+A//4AAAD///AMfAf/4AAAD//+AAPwP/4D8AB//4AAB4P//n/AD//wAcB+fwx///D//gAMA5Po////D//BAMAIPg////H//AAMAMHw////H//gAAAIHgf///D//AAAAIBY////D/+AAAPgHgP///D/8AAADgBgP///APwBz/AgAgHn//AEAf/+AAAABjj/AEB///AAAAAAD/AGz///AAAPABj/AP////AAAAADD/A="};
const VOICES = {"dani":{"duration":11.26,"peaks":[0.87,0.73,0.47,0.65,0.31,0.66,0.93,0.63,0.71,1,0.51,0.33,0.81,0.8,0.8,0.5,0.08,0.08,0.81,0.49,0.73,0.85,0.21,0.08,0.79,0.55,0.89,0.33,0.08,0.83,0.08,0.82,0.8,0.86,0.84,0.46,0.08,0.53,0.85,0.61,0.82,0.51,0.08,0.62,0.77,0.92,0.62,0.08],"src":"audio/invite.mp3"},"lucia":{"duration":11.21,"peaks":[0.82,0.87,0.83,0.87,0.76,0.22,0.08,0.95,1.0,0.6,0.7,0.73,0.86,0.25,0.08,0.63,0.97,0.59,0.72,0.86,0.09,0.08,0.93,0.69,0.92,0.85,0.67,0.08,0.58,0.77,0.87,0.76,0.19,0.12,0.97,0.61,0.81,0.9,0.56,0.32,0.08,0.96,0.61,0.89,0.43,0.68,0.81,0.45],"src":"audio/invite-lucia.mp3"}};   // one voice note per inviter: {dani, lucia}, each {duration, peaks, src}
const TRANSCRIPT ='I’m outside the venue! I know it’s in three weeks! I wanted to be first! Wait, is that normal? I think it’s normal. Wait, I swear I’m normal! Wait, anyways, I’ll see you then!';
const SPOTIFY_CLIENT_ID = 'b3e6c03778b0402d920dd3ee2b1a4d1d';
const SPOTIFY_SCOPES = 'user-top-read user-read-recently-played';
const PREVIEW = /\/next\/(index\.html)?$/.test(location.pathname);   // a preview copy published under /next/

/* ---------- helpers ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[ch]));
const FOLD = {'ø': 'o', 'ł': 'l', 'đ': 'd', 'ß': 'ss', 'æ': 'ae', 'œ': 'oe', 'ı': 'i', 'þ': 'th', 'ð': 'd'};
const norm = s => String(s || '').normalize('NFKD').replace(/\p{M}+/gu, '').toLowerCase().replace(/[øłđßæœıþð]/g, ch => FOLD[ch]).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const pad = n => String(n).padStart(2, '0');
const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const fmtN = n => Number(n).toLocaleString('en-GB');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const fmt = iso => { const d = new Date(iso + 'T12:00:00'), yr = d.getFullYear() === new Date().getFullYear() ? '' : ' ' + d.getFullYear(); return { d: d.getDate(), mon: d.toLocaleString('en-GB', {month: 'short'}).slice(0, 3), yy: yr ? ' ’' + String(d.getFullYear()).slice(2) : '', wd: d.toLocaleString('en-GB', {weekday: 'short'}), long: d.toLocaleDateString('en-GB', {weekday: 'long', day: 'numeric', month: 'long'}), longY: d.toLocaleDateString('en-GB', {weekday: 'long', day: 'numeric', month: 'long'}) + yr, my: d.toLocaleDateString('en-GB', {month: 'long', year: 'numeric'}), mony: d.toLocaleDateString('en-GB', {month: 'short', year: 'numeric'}), before: new Date(d.getTime() - 864e5).toLocaleDateString('en-GB', {weekday: 'long', day: 'numeric', month: 'long'}) }; };
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const mmss = s => `${Math.floor(s / 60)}:${pad(Math.max(0, Math.round(s)) % 60)}`;
const plural = (n, one, many) => `${fmtN(n)} ${n === 1 ? one : many}`;

/* ---------- static data ---------- */
const GENRES = ['Indie', 'Rock', 'Pop', 'Urban & Latin', 'Electronic', 'Hip-hop', 'Jazz', 'Classical', 'Folk & World'];
const COUNTRY = {AD:'Andorra',AL:'Albania',AT:'Austria',BA:'Bosnia and Herzegovina',BE:'Belgium',BG:'Bulgaria',BY:'Belarus',CH:'Switzerland',CY:'Cyprus',CZ:'Czechia',DE:'Germany',DK:'Denmark',EE:'Estonia',ES:'Spain',FI:'Finland',FO:'Faroe Islands',FR:'France',GB:'United Kingdom',GI:'Gibraltar',GR:'Greece',HR:'Croatia',HU:'Hungary',IE:'Ireland',IS:'Iceland',IT:'Italy',LI:'Liechtenstein',LT:'Lithuania',LU:'Luxembourg',LV:'Latvia',MC:'Monaco',MD:'Moldova',ME:'Montenegro',MK:'North Macedonia',MT:'Malta',NL:'Netherlands',NO:'Norway',PL:'Poland',PT:'Portugal',RO:'Romania',RS:'Serbia',RU:'Russia',SE:'Sweden',SI:'Slovenia',SK:'Slovakia',SM:'San Marino',TR:'Türkiye',UA:'Ukraine',XK:'Kosovo'};
const CATALOG = {'Oasis':'Indie','Sam Fender':'Indie','U2':'Rock','Fall Out Boy':'Rock','Olivia Rodrigo':'Pop','Gracie Abrams':'Pop','Charli XCX':'Pop','Take That':'Pop','Stray Kids':'Pop','Noah Kahan':'Folk & World','Arctic Monkeys':'Indie','The Strokes':'Indie','Miss Caffeina':'Indie','Carolina Durante':'Indie','Vetusta Morla':'Indie','Phoebe Bridgers':'Indie','Tame Impala':'Indie','Cupido':'Indie','Editors':'Rock','Muse':'Rock','Foo Fighters':'Rock','The Sheepdogs':'Rock','Queens of the Stone Age':'Rock','Royal Blood':'Rock','Taylor Swift':'Pop','Dua Lipa':'Pop','Amaral':'Pop','Aitana':'Pop','Harry Styles':'Pop','Sabrina Carpenter':'Pop','The Weeknd':'Pop','SZA':'Pop','Billie Eilish':'Pop','Bad Bunny':'Urban & Latin','Rosalía':'Urban & Latin','Bad Gyal':'Urban & Latin','Yung Beef':'Urban & Latin','TINI':'Urban & Latin','Karol G':'Urban & Latin','Quevedo':'Urban & Latin','C. Tangana':'Urban & Latin','Burna Boy':'Urban & Latin','Feid':'Urban & Latin','Fred again..':'Electronic','Peggy Gou':'Electronic','Bicep':'Electronic','Overmono':'Electronic','Disclosure':'Electronic','Kendrick Lamar':'Hip-hop','Travis Scott':'Hip-hop','Kase.O':'Hip-hop','Drake':'Hip-hop','Young Thug':'Hip-hop','Don Toliver':'Hip-hop','Future':'Hip-hop','Kamasi Washington':'Jazz','Gregory Porter':'Jazz','Norah Jones':'Jazz','Snarky Puppy':'Jazz','Ludovico Einaudi':'Classical','Max Richter':'Classical','Yo-Yo Ma':'Classical','Hania Rani':'Classical','Rodrigo y Gabriela':'Folk & World','Silvia Pérez Cruz':'Folk & World','Bon Iver':'Folk & World','Rozalén':'Folk & World'};
const FB = (id, artist, date, venue, genre, sp) => ({id, artist, date, venue, city: 'Madrid', country: 'ES', genre, type: 'concert', source: 'Venue announcements', sp});
const FALLBACK = [FB('sheepdogs', 'The Sheepdogs', '2026-12-06', 'Sala But', 'Rock', '4U33udokhmKATsu8UoqUEN'), FB('caffeina', 'Miss Caffeina', '2026-12-12', 'Sala La Riviera', 'Indie', '1uvhwixGrZkuT2gpQQWgYb'), FB('yungbeef', 'Yung Beef', '2026-12-19', 'Palacio Vistalegre', 'Urban & Latin', '1rTUwYS38LkQTlT2fhikch'), FB('amaral', 'Amaral', '2026-12-28', 'Movistar Arena', 'Pop', '4OkeTQCk0fvX6VBYpOOxDi'), FB('cupido', 'Cupido', '2026-12-29', 'Sala La Riviera', 'Indie', '4cK5uxWRVJ3QOSfaBMX2Ex'), FB('durante', 'Carolina Durante', '2027-01-08', 'Movistar Arena', 'Indie', '2BVE7Pqd8kxv9xEsuvoJoE'), FB('muse', 'Muse', '2027-01-19', 'Movistar Arena', 'Rock', '12Chz98pHFMPJEknJQMWvI'), FB('tini', 'TINI', '2027-01-27', 'Movistar Arena', 'Urban & Latin', '7vXDAI8JwjW531ouMGbfcp'), FB('editors', 'Editors', '2027-01-29', 'Sala La Riviera', 'Rock', '6e9wIFWhBPHLE9bXK8gtBI'), FB('badgyal', 'Bad Gyal', '2027-02-17', 'Movistar Arena', 'Urban & Latin', '4F4pp8NUW08JuXwnoxglpN'), FB('kaseo', 'Kase.O', '2027-02-27', 'Movistar Arena', 'Hip-hop', '7GmXwGXJSsmWTkCyk5Twux')];
const POOL = [['Marta','w','Lisbon'],['Lucas','m','São Paulo'],['Aisha','w','Dubai'],['Tom','m','Manchester'],['Sofía','w','Bogotá'],['Jonah','m','Berlin'],['Léa','w','Paris'],['Omar','m','Cairo'],['Nadia','w','Lagos'],['Kenji','m','Osaka'],['Elena','w','Athens'],['Mateo','m','Buenos Aires'],['Priya','w','Mumbai'],['Noah','m','Toronto'],['Zofia','w','Kraków'],['Liam','m','Dublin'],['Chiara','w','Milan'],['Yusuf','m','Istanbul'],['Ana','w','Porto'],['Felix','m','Vienna'],['Mei','w','Taipei'],['Diego','m','Mexico City'],['Hanna','w','Stockholm'],['Karim','m','Casablanca'],['Julia','w','Warsaw'],['Ben','m','Sydney'],['Camila','w','Santiago'],['Arjun','m','Bengaluru'],['Freya','w','Copenhagen'],['Nico','m','Rotterdam'],['Leila','w','Beirut'],['Pablo','m','Valencia'],['Ines','w','Lyon'],['Sam','m','Chicago'],['Amara','w','Nairobi'],['Jakub','m','Prague'],['Valentina','w','Rome'],['Theo','m','Brussels'],['Sara','w','Helsinki'],['Andrés','m','Lima']];
const MARK = '<svg viewBox="0 0 34 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" class="m1"/><circle cx="22" cy="12" r="9.5" class="m2"/></svg>';
const I_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', I_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';

/* ---------- profile, session, event log ---------- */
const KEY_P = 'crew3-profile', KEY_EV = 'crew3-events', KEY_SES = 'crew3-session', KEY_OAUTH = 'crew-spotify-oauth';
let session = store.get(KEY_SES, null);
const newSession = () => { session = 'T' + Date.now().toString(36); store.set(KEY_SES, session); };
if (!session) newSession();
const blank = () => ({s: session, pc: null, email: '', city: '', adult: false, first: '', artists: [], genres: [], gender: 'any', age: 'any', who: 'anyone', ig: false, registered: false, meet: 'either', match: null, plan: null, review: null, threads: [], invite: null, past: []});
let P = Object.assign(blank(), store.get(KEY_P, null) || {});
const save = () => store.set(KEY_P, P);
const log = (type, extra = {}) => { const ev = store.get(KEY_EV, []); ev.push(Object.assign({type, s: session, v: VERSION, t: Date.now()}, extra)); store.set(KEY_EV, ev); };
/* Results from testers who used the earlier version on this device are carried over once, so the team view keeps them. */
(() => { const old = store.get('crew2-events', null); if (!Array.isArray(old) || !old.length || store.get('crew3-imported', false)) return; const names = {sheepdogs: 'The Sheepdogs', caffeina: 'Miss Caffeina', yungbeef: 'Yung Beef', amaral: 'Amaral', cupido: 'Cupido', durante: 'Carolina Durante', muse: 'Muse', tini: 'TINI', editors: 'Editors', badgyal: 'Bad Gyal', kaseo: 'Kase.O'}; store.set(KEY_EV, [...old.map(e => Object.assign({}, e, {type: e.type === 'calendar' ? 'gigs' : e.type, a: e.a || names[e.c] || e.c})), ...store.get(KEY_EV, [])]); store.set('crew3-imported', true); })();
const once = (type, extra) => { if (!store.get(KEY_EV, []).some(e => e.s === session && e.type === type)) log(type, extra); };

/* ---------- concert data ---------- */
let EVENTS = [], CITIES = {'Madrid|ES': [40.4168, -3.7038]}, SOURCES = [], LOADED = false, FAILED = false, dataP = null;
const BYID = new Map(); let CITYN = new Map(), CCN = new Map(), ARTISTS = new Map(), MONTHS = [];
/* Within a day, touring artists and venue announcements come before city-agenda listings. */
const prom = e => e.sp ? 0 : /open ?data|openagenda|agenda|kulturklik|linztermine|linked events|open api|sitraka|puglia|kulturdaten|brno|ireland/i.test(e.source || '') ? 2 : 1;
function useData(list) {
  const t = todayISO();
  EVENTS = list.filter(e => e && e.id && e.artist && e.date && (e.end || e.date) >= t);
  BYID.clear(); CITYN = new Map(); CCN = new Map(); ARTISTS = new Map(); const ms = new Map();
  const add = (name, g) => { const k = norm(name); if (!k) return; const a = ARTISTS.get(k) || {name, g: 'Other', n: 0}; a.n++; if (a.g === 'Other' && g && g !== 'Other') a.g = g; ARTISTS.set(k, a); };
  for (const e of EVENTS) {
    BYID.set(e.id, e);
    const k = e.city + '|' + e.country; CITYN.set(k, (CITYN.get(k) || 0) + 1); CCN.set(e.country, (CCN.get(e.country) || 0) + 1);
    const m = e.date.slice(0, 7); ms.set(m, (ms.get(m) || 0) + 1);
    e._a = e.titleOnly ? '' : norm(e.artist); e._n = norm(e.artist); e._l = (e.lineup || []).map(norm);
    e._c = norm(e.city + ' ' + (COUNTRY[e.country] || '')); e._v = norm(e.venue); e._t = norm(e.title);
    e._h = norm([e.artist, e.title, e.venue, e.city, COUNTRY[e.country] || '', (e.lineup || []).join(' ')].join(' '));
    if (!e.titleOnly) add(e.artist, e.genre); (e.lineup || []).forEach(n => add(n, e.genre));
  }
  MONTHS = [...ms.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  EVENTS.sort((a, b) => a.date.localeCompare(b.date) || prom(a) - prom(b));
}
useData(FALLBACK);
function loadData() {
  if (dataP) return dataP;
  dataP = (async () => {
    try {
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 20000);
      const r = await fetch('concerts.json', {signal: ctl.signal}); clearTimeout(to);
      if (!r.ok) throw new Error('http');
      const d = await r.json();
      if (!Array.isArray(d.events) || !d.events.length) throw new Error('empty');
      CITIES = Object.assign({}, CITIES, d.cities || {}); SOURCES = d.sources || []; useData(d.events); LOADED = true;
    } catch (e) { FAILED = true; }
    document.dispatchEvent(new Event('crew:data'));
  })();
  return dataP;
}
const pick = e => { const o = {}; for (const k of ['id', 'artist', 'title', 'titleOnly', 'lineup', 'date', 'end', 'time', 'venue', 'city', 'country', 'genre', 'type', 'url', 'source', 'sp']) if (e[k] != null) o[k] = e[k]; return o; };
const place = e => [e.venue, e.city].filter(Boolean).join(', ');
const SLUG = {'Urban & Latin': 'urban', 'Hip-hop': 'hiphop', 'Folk & World': 'folk', Indie: 'indie', Rock: 'rock', Pop: 'pop', Electronic: 'electronic', Jazz: 'jazz', Classical: 'classical'};
const SHOTS = {rock: 5, indie: 5, pop: 5, urban: 5, electronic: 5, hiphop: 5};   // photos per genre; the rest have two
const vari = e => 1 + hash(String(e.id)) % (SHOTS[SLUG[e.genre]] || 2);
const thumb = e => `img/t-${SLUG[e.genre] || 'other'}-${vari(e)}.webp`, photo = e => `img/g-${SLUG[e.genre] || 'other'}-${vari(e)}.webp`;
/* An artist without a Spotify picture gets a stage photo for their genre; `used` keeps two artists in one row from sharing a photo while others are free. */
const stagePic = (a, used) => { const g = SLUG[genreOf(a)] || 'other', n = SHOTS[g] || 2; let k = hash(norm(a.name)) % n; for (let i = 0; used && i < n && used.has(g + k); i++) k = (k + 1) % n; if (used) used.add(g + k); return `img/t-${g}-${k + 1}.webp`; };
const myCity = () => P.city && P.city !== 'Another city' ? P.city : 'Madrid';
const ccOf = city => { for (const k of CITYN.keys()) if (k.startsWith(city + '|')) return k.split('|')[1]; return 'ES'; };

/* ---------- taste ---------- */
const genreOf = a => a.g || CATALOG[a.name] || (ARTISTS.get(norm(a.name)) || {}).g || 'Other';
const tasteGenres = () => [...new Set([...P.genres, ...P.artists.map(genreOf).filter(g => g && g !== 'Other')])];
const hasTaste = () => P.artists.length > 0 || P.genres.length > 0;
const tasteCtx = () => ({mine: new Set(P.artists.map(a => norm(a.name))), genres: new Set(tasteGenres()), on: hasTaste()});
function fit(e, T) {
  if (!T.on) return '';
  if (e._a && T.mine.has(e._a)) return `You listen to ${e.artist}`;
  const i = (e._l || []).findIndex(n => T.mine.has(n)); if (i >= 0) return `${e.lineup[i]} is playing`;
  if (e.genre !== 'Other' && T.genres.has(e.genre)) return `Your taste: ${e.genre}`;
  return '';
}
function addArtist(name, src, link, g, img) {
  name = String(name || '').trim(); if (!name || name.length > 60) return;
  if (P.artists.some(a => norm(a.name) === norm(name))) return;
  const a = {name, src}; if (link && /^https:\/\/open\.spotify\.com\//.test(link)) a.link = link; if (g) a.g = g; if (img && /^https:\/\/i\.scdn\.co\//.test(img)) a.img = img;
  P.artists.push(a); save();
}

/* ---------- rows, cards, ring, avatars ---------- */
/* A row in a list under a month heading shows day and month; anywhere else (o.year) it also shows the year when that is not this year. */
function gigRow(e, T, o = {}) {
  const f = fmt(e.date), ft = o.label !== undefined ? o.label : T ? fit(e, T) : '';
  return `<button class="gig${ft ? ' fit' : ''}" type="button" data-gig="${esc(e.id)}"><span class="dt"><b>${f.d}</b><span>${esc(f.mon + (o.year ? f.yy : ''))}</span></span><span><b>${esc(e.artist)}</b><span>${esc(place(e))}</span>${o.note ? `<span class="why">${esc(o.note)}</span>` : ''}${ft ? `<span class="fits">${esc(ft)}</span>` : ''}</span></button>`;
}
const gigCard = e => { const f = fmt(e.date); return `<button class="card" type="button" data-gig="${esc(e.id)}"><img src="${photo(e)}" alt="" loading="lazy" decoding="async" width="960" height="600"><span class="cb"><span class="when">${esc(f.wd)} ${f.d} ${esc(f.mon)}</span><b>${esc(e.artist)}</b><span>${esc(e.venue || e.city)}</span></span></button>`; };
const ring = (pct, size = 60) => { const r = 26, c = +(2 * Math.PI * r).toFixed(1); return `<span class="ring" style="width:${size}px;height:${size}px" role="img" aria-label="${pct}% taste match"><svg viewBox="0 0 60 60"><circle class="rb" cx="30" cy="30" r="${r}"/><circle class="rf" cx="30" cy="30" r="${r}" style="--c:${c};stroke-dasharray:${c};stroke-dashoffset:${(c * (1 - pct / 100)).toFixed(1)}"/></svg><b>${pct}%</b></span>`; };
const initials = n => String(n).split(/\s+/).map(x => x[0]).join('').slice(0, 2).toUpperCase();
/* Example people have a picture each: a backlit silhouette, never a face. Works for a person ({id}) and for a chat ({pid}). */
const avFile = p => { const id = String(p.pid || p.id || ''), m = /^p(\d{1,2})$/.exec(id); return id === 'dani' ? (p.name === 'Lucía' ? 'lucia' : 'dani') : m && +m[1] < POOL.length ? m[1] : ''; };
const av = p => { const f = avFile(p); return f ? `<span class="av"><img src="img/av-${f}.webp" alt="" width="52" height="52" loading="lazy" decoding="async"></span>` : `<span class="av">${esc(initials(p.name))}</span>`; };
const crewAv = `<span class="av crewav">${MARK}</span>`;

/* ---------- example profiles ---------- */
const catBy = g => Object.keys(CATALOG).filter(a => CATALOG[a] === g);
function daniFor(c) {
  if (P.invite && P.invite.dani && P.invite.cid === c.id) return P.invite.dani;
  const r = rng(hash('dani' + c.id)), mine = P.artists.map(a => a.name).filter(n => norm(n) !== norm(c.artist)).slice(0, 3);
  const arts = [c.titleOnly ? null : c.artist, ...mine, ...catBy(c.genre).filter(a => a !== c.artist), 'Arctic Monkeys', 'Rosalía', 'Kase.O'].filter(Boolean);
  const seen = new Set(), list = arts.filter(a => !seen.has(norm(a)) && seen.add(norm(a))).slice(0, 5);
  const age = P.age === 'any' || P.age === '21-25' ? 23 : +P.age.split('-')[0] + 1, her = P.gender === 'woman';
  return {id: 'dani', name: her ? 'Lucía' : 'Dani', g: her ? 'woman' : 'man', voice: true, vid: her ? 'lucia' : 'dani', age, from: her ? 'Valencia' : 'Seville', artists: list, mutual: 1 + Math.floor(r() * 2)};
}
function crewFor(c) {
  const r = rng(hash(String(c.id)));
  const n = 5 + Math.floor(r() * 10);
  const order = POOL.map((p, i) => [r(), i]).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]);
  const same = catBy(c.genre).filter(a => a !== c.artist), rest = Object.keys(CATALOG).filter(a => CATALOG[a] !== c.genre && a !== c.artist);
  const take = (arr, k, not) => { const a = arr.filter(x => !not.includes(x)), out = []; while (out.length < k && a.length) out.push(a.splice(Math.floor(r() * a.length), 1)[0]); return out; };
  const people = order.map(i => {
    const [name, g, from] = POOL[i]; const arts = [];
    if (!c.titleOnly && r() < .72) arts.push(c.artist);
    arts.push(...take(same.length ? same : rest, 2 + Math.floor(r() * 2), arts));
    arts.push(...take(rest, 5 - arts.length, arts));
    return {id: 'p' + i, name, g: g === 'w' ? 'woman' : 'man', age: 21 + hash('age' + name) % 13, from, artists: arts.slice(0, 5), mutual: r() < .45 ? 0 : 1 + Math.floor(r() * 3)};
  });
  const mine = P.artists.map(a => a.name).filter(x => norm(x) !== norm(c.artist));
  people.slice(0, 3).forEach((p, i) => { const add = mine.slice(i, i + 3 - i), head = !c.titleOnly && (i === 0 || p.artists.includes(c.artist)) ? [c.artist] : [], seen = new Set(); p.artists = [...head, ...add, ...p.artists].filter(a => !seen.has(norm(a)) && seen.add(norm(a))).slice(0, 5); });
  if (P.invite && P.invite.cid === c.id && P.invite.state !== 'declined') people.unshift(daniFor(c));
  return people;
}
function score(m, c) {
  const T = tasteCtx();
  const shared = m.artists.filter(a => T.mine.has(norm(a)));
  const mg = new Set(m.artists.map(a => CATALOG[a] || (ARTISTS.get(norm(a)) || {}).g || 'Other')), uni = new Set([...T.genres, ...mg]);
  const sim = uni.size ? [...T.genres].filter(g => mg.has(g)).length / uni.size : 0;
  const head = m.artists.some(a => norm(a) === norm(c.artist)) ? 1 : 0;
  return {pct: Math.max(12, Math.min(98, Math.round(100 * (.55 * Math.min(1, shared.length / 4) + .30 * sim + .15 * head)))), shared};
}
function matchesFor(c) {
  const [lo, hi] = P.age === 'any' ? [21, 99] : P.age.split('-').map(Number);
  return crewFor(c).filter(m => m.age >= lo && m.age <= hi).filter(m => P.gender === 'any' || m.g === P.gender).filter(m => P.who !== 'mutual' || m.mutual > 0)
    .map(m => Object.assign({m}, score(m, c))).sort((a, b) => b.pct - a.pct || b.m.mutual - a.m.mutual);
}

/* ---------- Europe dot map ---------- */
const merc = lat => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360));
const M0 = merc(MASK.lat0), M1 = merc(MASK.lat1);
const LAND = (() => { const bin = atob(MASK.bits), pts = []; for (let r = 0; r < MASK.rows; r++) for (let c = 0; c < MASK.cols; c++) { const i = r * MASK.cols + c; if (bin.charCodeAt(i >> 3) >> (7 - (i & 7)) & 1) pts.push([(c + .5) / MASK.cols, (r + .5) / MASK.rows]); } return pts; })();
function drawMap(cv, keys) {
  if (!cv) return;
  const w = cv.clientWidth || 320, h = Math.round(w * MASK.rows / MASK.cols), dpr = Math.min(3, window.devicePixelRatio || 1);
  cv.width = w * dpr; cv.height = h * dpr; const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
  g.fillStyle = '#303037'; const r0 = Math.max(.9, w / MASK.cols * .2);
  for (const [x, y] of LAND) { g.beginPath(); g.arc(x * w, y * h, r0, 0, 6.2832); g.fill(); }
  const pts = [];
  if (keys !== false) for (const [k, n] of (keys instanceof Map ? keys : CITYN)) {
    const p = CITIES[k]; if (!p) continue;
    const x = (p[1] - MASK.lon0) / (MASK.lon1 - MASK.lon0), y = (M1 - merc(p[0])) / (M1 - M0);
    if (x < 0 || x > 1 || y < 0 || y > 1) continue;
    pts.push({k, x: x * w, y: y * h, r: Math.min(11, (keys instanceof Map ? 3.5 : 1.8) + Math.sqrt(n) * (keys instanceof Map ? 1.3 : .5))});
  }
  pts.sort((a, b) => b.r - a.r);
  for (const p of pts) { g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.2832); g.fillStyle = 'rgba(255,45,120,.85)'; g.shadowColor = 'rgba(255,45,120,.9)'; g.shadowBlur = p.r > 4.5 ? 14 : 5; g.fill(); }
  g.shadowBlur = 0; cv._pts = pts;
}
function mapTap(cv, cb) {
  cv.addEventListener('click', ev => {
    const b = cv.getBoundingClientRect(), x = ev.clientX - b.left, y = ev.clientY - b.top; let best = null, bd = 1e9;
    for (const p of cv._pts || []) { const d = Math.hypot(p.x - x, p.y - y) - p.r; if (d < bd) { bd = d; best = p; } }
    if (best && bd < 16) cb(best.k);
  });
}

/* ---------- sheet ---------- */
let sheetEvent = null, lastFocus = null;
function openSheet(id, fromHistory) {
  const e = BYID.get(id) || (P.pc && P.pc.id === id ? P.pc : null); if (!e) return;
  sheetEvent = e; lastFocus = document.activeElement; if (!fromHistory) log('interested', {c: e.id, a: e.artist});
  const f = fmt(e.date), T = tasteCtx();
  $('#sheetImg').src = photo(e);
  $('#sheetFit').textContent = e._a !== undefined ? fit(e, T) : '';
  $('#sheetTitle').textContent = e.artist;
  $('#sheetMeta').textContent = `${e.end ? f.long : f.longY}${e.end ? ' to ' + fmt(e.end).longY : ''}${e.time ? ', ' + e.time : ''} at ${[e.venue, e.city, COUNTRY[e.country]].filter(Boolean).join(', ')}`;
  $('#sheetLineup').textContent = [e.title && e.title !== e.artist ? e.title : '', (e.lineup || []).length ? 'With ' + e.lineup.slice(0, 8).join(', ') : ''].filter(Boolean).join('. ');
  $('#sheetGo').textContent = P.registered ? 'See who’s going' : 'Find a crew';
  const link = $('#sheetLink'); link.hidden = !e.url; if (e.url) { link.href = e.url; link.textContent = /wikipedia\.org/.test(e.url) ? 'Tour dates on Wikipedia' : 'Details and tickets'; }
  const s = $('#sheet'), b = $('#backdrop'); s.hidden = false; b.hidden = false; s.scrollTop = 0;
  requestAnimationFrame(() => { s.classList.add('on'); b.classList.add('on'); $('#sheetGo').focus({preventScroll: true}); });
  if (!fromHistory) { const key = hKeys[hIdx]; hKeys.length = hIdx + 1; hKeys.push(key); hIdx++; try { history.pushState({i: hIdx, sheet: e.id}, ''); } catch (err) {} }
}
/* Closing from the sheet's own controls steps back over its history entry; hideSheet only changes what is on screen. */
function closeSheet() { if (!$('#sheet').hidden && history.state && history.state.sheet) history.back(); else hideSheet(); }
function hideSheet() {
  const s = $('#sheet'), b = $('#backdrop'); if (s.hidden) return;
  s.classList.remove('on'); b.classList.remove('on'); s.style.transform = '';
  setTimeout(() => { s.hidden = true; b.hidden = true; }, 320);
  if (lastFocus && lastFocus.focus) lastFocus.focus({preventScroll: true});
}
/* One concert is active at a time. A night that already has a plan is kept in P.past and comes back if you pick that concert again. */
function switchTo(c) {
  if (P.pc && P.pc.id === c.id) return;
  if (P.pc && P.match && P.plan) P.past.unshift({pc: P.pc, match: P.match, plan: P.plan, review: P.review || null});
  const i = P.past.findIndex(n => n.pc.id === c.id);
  if (i >= 0) { const n = P.past.splice(i, 1)[0]; Object.assign(P, {pc: n.pc, match: n.match, plan: n.plan, review: n.review || null}); }
  else Object.assign(P, {pc: pick(c), match: null, plan: null, review: null});
  crewShown = 6;
}
function choose(e) { switchTo(e); save(); if (P.registered) log('register', {c: e.id, a: e.artist, again: true}); }

/* ---------- home ---------- */
function renderHome() {
  $('#heroCount').textContent = LOADED ? `${fmtN(EVENTS.length)} concerts in ${CCN.size} countries, through ${fmt(EVENTS[EVENTS.length - 1].date).my}.` : '';
  let city = myCity(), inCity = EVENTS.filter(e => e.city === city);
  if (!inCity.length && LOADED) { city = [...CITYN.entries()].sort((a, b) => b[1] - a[1])[0][0].split('|')[0]; inCity = EVENTS.filter(e => e.city === city); }
  const y = $('#yours'); document.body.classList.toggle('member', !!(P.registered && P.pc));
  const next = allNights().find(n => (n.pc.end || n.pc.date) >= todayISO()), c = next ? next.pc : P.pc;
  if (P.registered && c) y.innerHTML = `<div class="sec-head"><h2>${next ? 'Your next night' : 'Your concert'}</h2></div><div class="yours"><img src="${thumb(c)}" alt="" width="56" height="56"><span><b>${esc(c.artist)}</b><span>${esc(fmt(c.date).longY)}, ${esc(place(c))}</span></span><a class="btn sm" href="#${next ? 'nights' : 'match'}">${next ? 'Open your pass' : 'See who’s going'}</a></div>`; else y.innerHTML = '';
  const gigs = inCity.filter(e => e.sp || ['Rock', 'Indie', 'Pop', 'Urban & Latin', 'Electronic', 'Hip-hop'].includes(e.genre));
  const rail = (gigs.length >= 4 ? gigs : inCity).slice(0, 10);
  $('#nextUp').previousElementSibling.firstElementChild.textContent = `Next up in ${city}`;
  $('#nextUp').innerHTML = rail.length ? rail.map(gigCard).join('') : '<div class="skel" style="flex:1"></div>';
  const top = [...CITYN.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12);
  $('#cityChips').innerHTML = top.map(([k, n]) => `<button class="chip" type="button" data-city="${esc(k)}">${esc(k.split('|')[0])}<small>${fmtN(n)}</small></button>`).join('');
  $('#mapTitle').textContent = LOADED ? `${fmtN(EVENTS.length)} concerts across Europe` : 'Concerts across Europe';
  drawMap($('#homeMap'));
  $('#ringDemo').innerHTML = `<div class="person">${av({id: 'p0', name: 'Marta'})}<span><b>Marta, ${21 + hash('ageMarta') % 13}</b><br><span class="sub">Example profile</span></span>${ring(92)}<span class="more">You both play Editors, Arctic Monkeys and The Strokes</span></div>`;
  $('#credits').innerHTML = SOURCES.length ? '<ul>' + SOURCES.map(s => `<li>${s.url ? `<a class="cred" href="${esc(s.url)}" target="_blank" rel="noopener">` : '<span class="cred">'}<b>${esc(s.name)}</b><span>${esc(s.note || '')}</span>${s.url ? '</a>' : '</span>'}</li>`).join('') + '</ul><p class="fine">Dates can change. Check the venue before you buy.</p>' : '<p>Venue announcements in Madrid.</p>';
}
let heroT = null;
/* Search compares whole words from their start, so “muse” finds Muse and Sex Museum but not Amuse.
   nameRank: how well the act, the festival or someone on the line-up matches (0 is the name itself, 1 starts with it, 2 a later word starts with it, 9 no match).
   rank adds the place: 3 city or country, 4 venue or tour title, 5 every word found somewhere. */
const wb = (h, q) => (' ' + h).includes(' ' + q);
const exactly = (e, q) => e._a === q || e._l.includes(q);
const nameRank = (e, q) => e._n === q || e._l.includes(q) ? 0 : e._n.startsWith(q) || e._l.some(n => n.startsWith(q)) ? 1 : wb(e._n, q) || e._l.some(n => wb(n, q)) ? 2 : 9;
const searchText = t => { const raw = String(t || '').trim(); return raw.length >= 2 ? raw : ''; };
function rank(e, q) {
  if (q.length < 2) return q && (e._n === q || e._l.includes(q)) ? 0 : 9;   // one letter or none: only a name that is exactly that
  const r = nameRank(e, q); if (r < 9) return r;
  if (wb(e._c, q)) return 3;
  if (wb(e._v, q) || wb(e._t, q)) return 4;
  return q.includes(' ') && q.split(' ').every(w => wb(e._h, w)) ? 5 : 9;
}
/* When a search matched someone further down the bill, or the tour title, the row says so. */
function why(e, q) {
  if (e._n === q || wb(e._n, q)) return '';
  const i = e._l.findIndex(n => n === q || wb(n, q)); if (i >= 0) return 'With ' + e.lineup[i];
  return e.title && e.title !== e.artist && !wb(e._c, q) && !wb(e._v, q) && wb(e._t, q) ? e.title : '';
}
function heroSearch() {
  const raw = searchText($('#heroSearch').value), q = norm(raw), box = $('#heroResults');
  if (!raw) { box.innerHTML = ''; return; }
  const city = myCity(), cc = ccOf(city), near = e => e.city === city ? 0 : e.country === cc ? 1 : 2;   // best match first, then closest to you, then soonest
  const hits = EVENTS.map(e => [rank(e, q), e]).filter(x => x[0] < 9);
  hits.sort((a, b) => a[0] - b[0] || near(a[1]) - near(b[1]) || a[1].date.localeCompare(b[1].date));
  box.innerHTML = hits.length ? hits.slice(0, 4).map(x => gigRow(x[1], null, {year: true, note: why(x[1], q)})).join('') + (hits.length > 4 ? `<p><a class="link" href="#gigs" data-q="${esc(raw)}">See all ${fmtN(hits.length)} concerts</a></p>` : '')
    : `<p>${!LOADED && !FAILED ? 'Looking through the concerts…' : `No concerts for “${esc(raw)}” in our list yet. They may not have dates in Europe announced.`} <a class="link" href="#gigs">Browse all concerts</a></p>`;
}
function resetHero() { const hs = $('#heroSearch'); if (!hs.value && !$('#heroResults').innerHTML) return; hs.value = ''; $('#heroResults').innerHTML = ''; $('#heroClear').hidden = true; $('.hero').classList.remove('searching'); }

/* ---------- gigs ---------- */
const F = {cc: 'ES', city: 'Madrid', month: '', genre: 'All', q: '', qMode: '', mine: false, n: 30};
/* Starting a search widens the list to all of Europe (and remembers where you were); clearing it brings your city back.
   mode: '' anything typed (names, places, venues), 'exact' one artist's concerts. */
function setQuery(text, mode) {
  const had = !!searchText(F.q), has = !!searchText(text);
  if (has && !had) { F.prev = {cc: F.cc, city: F.city}; F.cc = ''; F.city = ''; }
  if (!has && had && F.prev) { F.cc = F.prev.cc; F.city = F.prev.city; F.prev = null; }
  F.q = text; F.qMode = has ? mode || '' : ''; F.n = 30;
  if (F.qMode === 'exact') F.qExact = norm(text); else if (!String(text).trim()) F.qExact = '';   // editing the field and coming back to the same artist keeps the artist's own list
}
function inScope(anyMonth) {
  const T = tasteCtx(), raw = searchText(F.q), q = norm(raw), m = !raw ? null : !q ? () => false : F.qMode === 'exact' ? e => exactly(e, q) : e => rank(e, q) < 9;
  return e => (!m || m(e)) && (!F.cc || e.country === F.cc) && (!F.city || e.city === F.city) && (anyMonth || !F.month || e.date.startsWith(F.month)) && (F.genre === 'All' || e.genre === F.genre) && (!F.mine || fit(e, T));
}
/* Browsing is in date order. A search puts the best match first (the list is already in date order, and sort keeps that within a rank). */
function gigList() {
  const list = EVENTS.filter(inScope(false)), q = norm(searchText(F.q));
  if (!q || F.qMode === 'exact') return list;
  const r = new Map(list.map(e => [e, rank(e, q)]));
  return list.sort((a, b) => r.get(a) - r.get(b));
}
function renderFilters() {
  const opt = (v, t, sel) => `<option value="${esc(v)}"${sel ? ' selected' : ''}>${esc(t)}</option>`;
  $('#fCountry').innerHTML = opt('', 'All of Europe', !F.cc) + [...CCN.entries()].sort((a, b) => b[1] - a[1]).map(([cc, n]) => opt(cc, `${COUNTRY[cc] || cc} (${fmtN(n)})`, F.cc === cc)).join('');
  const cities = [...CITYN.entries()].filter(([k]) => !F.cc || k.endsWith('|' + F.cc)).sort((a, b) => b[1] - a[1]).slice(0, 80);
  $('#fCity').innerHTML = opt('', F.cc ? 'All cities' : 'Any city', !F.city) + cities.map(([k, n]) => opt(k, `${k.split('|')[0]} (${fmtN(n)})`, F.city === k.split('|')[0] && (!F.cc || k.endsWith('|' + F.cc)))).join('');
  const ms = new Map(), ok = inScope(true); for (const e of EVENTS) if (ok(e)) { const m = e.date.slice(0, 7); ms.set(m, (ms.get(m) || 0) + 1); }
  $('#fMonth').innerHTML = opt('', 'Any month', !F.month) + MONTHS.filter(([m]) => ms.has(m) || m === F.month).map(([m]) => opt(m, `${fmt(m + '-01').mony} (${fmtN(ms.get(m) || 0)})`, F.month === m)).join('');
  const present = new Set(EVENTS.map(e => e.genre));
  $('#genreChips').innerHTML = (hasTaste() ? `<button class="chip" type="button" data-mine aria-pressed="${F.mine}">For you</button>` : '') + ['All', ...GENRES.filter(g => present.has(g))].map(g => `<button class="chip" type="button" data-genre="${esc(g)}" aria-pressed="${F.genre === g}">${esc(g)}</button>`).join('');
}
function renderGigs() {
  renderFilters();
  if ($('#fQ').value !== F.q) $('#fQ').value = F.q;
  $('#fClear').hidden = !F.q;
  const list = gigList(), T = tasteCtx(), box = $('#gigList'), more = $('#gigMore'), empty = $('#gigEmpty');
  const raw = searchText(F.q), spot = F.city || COUNTRY[F.cc] || '', where = (spot ? 'in ' + spot : raw ? 'across Europe' : 'in Europe') + (F.month ? ' in ' + fmt(F.month + '-01').my : '');
  const head = !raw ? `${plural(list.length, 'concert', 'concerts')} ${where}` : F.qMode === 'exact' ? `${fmtN(list.length)} ${raw} ${list.length === 1 ? 'concert' : 'concerts'} ${where}` : `${plural(list.length, 'concert', 'concerts')} for “${raw}” ${where}`;
  $('#gCount').textContent = !LOADED && !FAILED ? 'Loading concerts across Europe…' : head;
  $('#gNote').hidden = !FAILED;
  let html = '', last = '';
  const q = norm(raw), searching = !!raw;   // search results are ranked, not grouped by month, so each row carries its own year
  for (const e of list.slice(0, F.n)) { const m = e.date.slice(0, 7); if (!searching && m !== last) { html += `<h2 class="month">${esc(fmt(e.date).my)}</h2>`; last = m; } html += gigRow(e, T, {year: searching, note: searching ? why(e, q) : ''}); }
  if (!LOADED && !FAILED) html += '<div class="skel"></div><div class="skel"></div><div class="skel"></div>';
  box.innerHTML = html;
  more.hidden = list.length <= F.n; more.textContent = `Show more concerts (${fmtN(list.length - F.n)} left)`;
  empty.hidden = list.length > 0 || (!LOADED && !FAILED);
  if (!empty.hidden) {
    const elsewhere = raw && q && (F.cc || F.city || F.month || F.genre !== 'All' || F.mine) ? EVENTS.filter(F.qMode === 'exact' ? e => exactly(e, q) : e => rank(e, q) < 9).length : 0;
    empty.innerHTML = FAILED ? `<h3>No concerts match</h3><p>The full list didn’t load, so only Madrid is searched. Try again above.</p><div class="row"><button class="btn sm ghost" type="button" data-clear>Clear filters</button></div>`
      : elsewhere ? `<h3>None with these filters</h3><p>“${esc(raw)}” has ${plural(elsewhere, 'concert', 'concerts')} across Europe, but none ${esc([spot ? 'in ' + spot : '', F.month ? 'in ' + fmt(F.month + '-01').my : '', F.genre !== 'All' ? 'under ' + F.genre : '', F.mine ? 'that fit your taste' : ''].filter(Boolean).join(' '))}.</p><div class="row"><button class="btn sm" type="button" data-widen>${elsewhere === 1 ? 'Show it' : 'Show all ' + fmtN(elsewhere)}</button><button class="btn sm ghost" type="button" data-clearq>Clear search</button></div>`
      : raw ? `<h3>No concerts match</h3><p>No concerts for “${esc(raw)}” in our list yet. Check the spelling; they may not have dates in Europe announced.</p><div class="row"><button class="btn sm ghost" type="button" data-clearq>Clear search</button></div>`
      : `<h3>No concerts match</h3><p>Nothing for these filters. Try another month, city or genre.</p><div class="row"><button class="btn sm ghost" type="button" data-clear>Clear filters</button></div>`;
  }
}

/* ---------- for you ---------- */
function myGigs() {
  const T = tasteCtx(), city = myCity(), cc = ccOf(city), mine = [], more = [], on = new Set(), ks = new Map();
  for (const e of EVENTS) {
    const k = e._l.filter(n => T.mine.has(n)); if (e._a && T.mine.has(e._a) && !k.includes(e._a)) k.unshift(e._a);   // every artist of yours on this bill
    if (k.length) { mine.push(e); ks.set(e, k); k.forEach(x => on.add(x)); } else if (e.city === city && e.genre !== 'Other' && T.genres.has(e.genre)) more.push(e);
  }
  const near = e => e.city === city ? 0 : e.country === cc ? 1 : 2;
  mine.sort((a, b) => near(a) - near(b) || a.date.localeCompare(b.date));
  const keys = new Map(); mine.forEach(e => { const k = e.city + '|' + e.country; keys.set(k, (keys.get(k) || 0) + 1); });
  const names = new Map(P.artists.map(a => [norm(a.name), a.name])), by = new Map();   // one group per artist: their nearest concert and how many there are
  for (const e of mine) for (const k of ks.get(e)) { const g = by.get(k) || {key: k, first: e, n: 0, name: names.get(k) || e.artist}; g.n++; by.set(k, g); }
  return {mine, groups: [...by.values()], more: more.slice(0, 12), on, city, cc, keys, inCountry: mine.filter(e => e.country === cc).length};
}
function renderForYou() {
  const box = $('#fyBody');
  if (!hasTaste()) {
    box.innerHTML = `<h1 class="screen-title">For you</h1><div class="empty photo"><img src="img/crowd.webp" alt="" width="1080" height="1350" loading="lazy"><div><h3>See which of your artists are on tour</h3><p>Connect your Spotify or pick a few artists. We’ll check every concert in Europe and build your tour map.</p><div class="row"><a class="btn glow wide" href="#music">Add my music</a></div></div></div>`;
    return;
  }
  const r = myGigs(), T = tasteCtx(), n = P.artists.length;
  const one = n === 1 ? P.artists[0].name : '';
  const sum = !n ? `Here’s what fits your taste in ${r.city}.` : r.on.size ? `${one || `${r.on.size} of your ${n} artists`} ${one || r.on.size === 1 ? 'has' : 'have'} concerts in Europe in the next 12 months.${r.inCountry ? ` ${r.inCountry === 1 ? 'One of those concerts is' : fmtN(r.inCountry) + ' of those concerts are'} in ${COUNTRY[r.cc] || r.cc}.` : ''}` : one ? `${one} has no concerts in our list yet.` : `None of your ${n} artists have concerts in our list yet.`;
  const usedPics = new Set(), avs = P.artists.slice(0, 12).map(a => `<figure class="${r.on.has(norm(a.name)) ? 'tour' : ''}"><img src="${a.img ? esc(a.img) : stagePic(a, usedPics)}" alt="" loading="lazy" width="60" height="60"><figcaption>${esc(a.name)}</figcaption></figure>`).join('');
  box.innerHTML = `<h1 class="screen-title">Your tour map</h1><p class="summary">${esc(sum)}</p>${avs ? `<div class="avs">${avs}</div>` : ''}
    ${r.mine.length ? `<div class="mapbox" style="margin-top:18px"><canvas id="fyMap" role="img" aria-label="Map of Europe showing the cities where your artists play"></canvas></div><div class="sec-head"><h2>Your artists on tour</h2></div><div id="fyTour">${r.groups.map(g => gigRow(g.first, T, {year: true, label: g.first._a === g.key ? `You listen to ${g.first.artist}` : `${g.name} is playing`}) + (g.n > 1 ? `<a class="link more" href="#gigs" data-q="${esc(g.name)}" data-exact>All ${fmtN(g.n)} ${esc(g.name)} concerts</a>` : '')).join('')}</div>` : ''}
    ${r.more.length ? `<div class="sec-head"><h2>More in your taste in ${esc(r.city)}</h2></div>${r.more.map(e => gigRow(e, T, {year: true})).join('')}` : ''}
    ${!r.mine.length && !r.more.length ? `<div class="empty"><h3>Nothing yet</h3><p>${!LOADED && !FAILED ? 'Still loading concerts…' : 'Add a few more artists, or browse everything.'}</p><div class="row"><a class="btn sm ghost" href="#gigs">Browse concerts</a></div></div>` : ''}
    <div class="row"><a class="btn sm ghost" href="#music">Edit my music</a></div>`;
  const cv = $('#fyMap'); if (cv) { drawMap(cv, r.keys); mapTap(cv, k => { const [c, cc] = k.split('|'); Object.assign(F, {cc, city: c, q: '', qMode: '', prev: null, mine: true, n: 30}); go('gigs'); }); }
}

/* ---------- messages ---------- */
const thread = id => P.threads.find(t => t.id === id);
/* Every night with a confirmed plan, soonest first: the active one and those kept in P.past. */
const isOver = c => (c.end || c.date) < todayISO();
const allNights = () => [...(P.plan && P.match && P.pc ? [{pc: P.pc, match: P.match, plan: P.plan, review: P.review || null, live: true}] : []), ...P.past].sort((a, b) => a.pc.date.localeCompare(b.pc.date));
const tidOf = (m, cid) => m.id === 'dani' && thread('dani') ? 'dani' : 'm-' + cid + '-' + m.id;
const threadIdFor = m => tidOf(m, P.pc ? P.pc.id : 'x');
const unread = () => P.threads.reduce((a, t) => a + (t.unread || 0), 0);
function badge(pulse) { const n = unread(); $$('[data-badge]').forEach(b => { b.hidden = !n; b.textContent = n; b.classList.toggle('pulse', !!pulse); }); }
function lastLine(t) {
  const m = [...t.msgs].reverse().find(x => x.who !== 'sys') || t.msgs[t.msgs.length - 1], st = t.kind === 'invite' && P.invite ? P.invite.state : '';
  if (m.type === 'invite') return st === 'declined' ? 'You passed on this one' : st === 'accepted' ? `You’re going to ${t.artist} together` : `Invited you to ${t.artist}`;
  return m.type === 'voice' ? 'Voice note' : (m.who === 'me' ? 'You: ' : '') + m.t;
}
const ago = ts => { const s = (Date.now() - ts) / 1000; return s < 90 ? 'now' : s < 3600 ? Math.round(s / 60) + ' min' : s < 86400 ? Math.round(s / 3600) + ' h' : new Date(ts).toLocaleDateString('en-GB', {day: 'numeric', month: 'short'}); };
function renderInbox() {
  const list = [...P.threads].sort((a, b) => b.ts - a.ts);
  $('#inbox').innerHTML = list.length ? list.map(t => `<button class="thread${t.unread ? ' unread' : ''}" type="button" data-thread="${esc(t.id)}">${t.kind === 'crew' ? crewAv : av(t)}<span><b>${esc(t.name)}</b><span>${esc(lastLine(t))}</span></span><span class="meta"><time>${ago(t.ts)}</time>${t.unread ? '<i class="dot"></i>' : ''}</span></button>`).join('')
    : `<div class="empty"><h3>No messages yet</h3><p>Pick a concert and sign up. Your crew can reach you here.</p><div class="row"><a class="btn sm" href="#gigs">Find a concert</a></div></div>`;
}
const audio = $('#audio');
let curV = VOICES.dani;   // the recording loaded in the player
function msgHTML(m, t) {
  if (m.type === 'voice') { const V = VOICES[m.v] || VOICES.dani; return `<div class="voice"><button class="play" type="button" aria-label="Play voice note from ${esc(t.name)}">${I_PLAY}</button><span class="bars" aria-hidden="true">${V.peaks.map(p => `<i style="height:${Math.round(5 + p * 27)}px"></i>`).join('')}</span><time>${mmss(V.duration)}</time></div><details class="transcript"><summary>Transcript</summary>${esc(TRANSCRIPT)}</details>`; }
  if (m.type === 'invite') {
    const c = P.invite && P.invite.c, st = P.invite && P.invite.state; if (!c) return '';
    const f = fmt(c.date);
    return `<div class="invite"><img src="${photo(c)}" alt="" loading="lazy" width="960" height="600"><div class="ib"><div class="it"><span><b>${esc(t.name)} invited you to ${esc(c.artist)}</b><span>${esc(f.longY)}</span><span>${esc(place(c))}</span></span>${ring(m.pct)}</div>${st === 'sent' ? '<div class="row"><button class="btn sm" type="button" data-inv="accept">Accept</button><button class="btn sm ghost" type="button" data-inv="decline">Not this time</button></div>' : `<p class="state">${st === 'accepted' ? 'You’re going together.' : 'You passed on this one.'}</p>`}</div></div>`;
  }
  return `<div class="msg ${m.who}">${esc(m.t)}</div>`;
}
function renderThread(id) {
  const t = thread(id); if (!t) return;
  $('#barTitle').innerHTML = `${t.kind === 'crew' ? crewAv : av(t)}<span>${esc(t.name)}</span>`; $('#threadH').textContent = t.kind === 'crew' ? 'Messages from CREW' : 'Chat with ' + t.name;
  $('#threadBody').innerHTML = t.msgs.map(m => msgHTML(m, t)).join('');
  { const vm = t.msgs.find(m => m.type === 'voice'); if (vm) { curV = VOICES[vm.v] || VOICES.dani; if (!audio.src.endsWith(curV.src)) audio.src = curV.src; } }
  if (t.unread) { t.unread = 0; save(); badge(); }
  const st = t.kind === 'invite' && P.invite ? P.invite.state : '';
  const canChat = t.kind === 'match' || st === 'accepted';
  const said = t.msgs.some(m => m.who === 'me');
  $('#compose').hidden = !canChat;
  const note = $('#threadNote'); note.hidden = canChat;
  note.textContent = t.kind === 'crew' ? 'Updates from CREW arrive here. Replies are off.' : st === 'sent' ? `Accept the invite to reply to ${t.name}.` : ''; if (st === 'declined') note.hidden = true;
  $('#openers').innerHTML = canChat && !said ? [t.artist.length > 28 ? 'First time at one of their concerts?' : `First time seeing ${t.artist} live?`, 'Shall we grab a drink before?', 'Which song are you hoping they play?'].map(x => `<button type="button" data-op="${esc(x)}">${esc(x)}</button>`).join('') : '';
  const n = nightOf(t), act = $('#threadAction'), ready = canChat && (said || t.kind === 'invite'), other = !!n && n.match.id !== t.pid;
  act.hidden = (!ready || other) && st !== 'declined'; act.textContent = st === 'declined' ? 'See other concerts' : n ? 'See your pass' : 'Plan the night'; act.classList.toggle('ghost', !!n || st === 'declined'); act.classList.toggle('glow', !n && st !== 'declined');
  if (ready && other) { note.hidden = false; note.textContent = `You’re going to ${t.artist} with ${n.match.name}.`; }
  requestAnimationFrame(() => { $('#main').style.paddingBottom = ($('#v-thread .actions').offsetHeight + 14) + 'px'; window.scrollTo(0, document.body.scrollHeight); });
}
/* The planned night a thread belongs to, if there is one: the active night or one kept in P.past. */
const nightOf = t => (P.pc && P.match && P.plan && P.pc.id === t.cid ? {pc: P.pc, match: P.match, plan: P.plan} : P.past.find(n => n.pc.id === t.cid)) || null;
/* Planning starts from a chat: its concert becomes the active one and its person the one you plan with. */
function activate(t) {
  const c = t.c || BYID.get(t.cid) || (P.invite && P.invite.cid === t.cid ? P.invite.c : null); if (!c) return false;
  const person = t.p || (() => { const m = t.pid === 'dani' ? daniFor(c) : crewFor(c).find(x => x.id === t.pid); return m ? Object.assign({}, m, {pct: score(m, c).pct}) : null; })(); if (!person) return false;
  const n = nightOf(t); if (n && n.match.id !== t.pid) return false;
  switchTo(c); if (!P.match || P.match.id !== t.pid) { P.match = person; P.plan = null; P.review = null; }
  save(); return true;
}
const REPLIES = t => [`Hey! Yes, finally someone else who wants to see ${t.artist.length > 28 ? 'this one' : t.artist}.`, 'I moved here in September and nobody I know listens to them.', P.meet === 'at' ? 'Happy to just meet at the concert.' : `Want to grab something before? There are a few bars near ${t.venue || 'the venue'}.`, 'Perfect. Let’s confirm the plan so it’s settled.'];
const DANI = () => ['I’ve been here since Tuesday. It’s going great.', P.invite && P.invite.timed === false ? 'I brought snacks. A lot of snacks.' : 'I brought snacks. For three weeks.', 'Left side, near the speaker. I’ve tested every spot.', 'Okay. Confirm the plan and put it in your calendar. I’ll be here.'];
function send(text) {
  const t = thread(curParam); text = String(text || '').trim(); if (!t || !text) return;
  t.msgs.push({who: 'me', t: text}); t.ts = Date.now(); save(); log('msg'); renderThread(t.id);
  const n = t.msgs.filter(m => m.who === 'me').length, list = t.kind === 'invite' ? DANI() : REPLIES(t), going = nightOf(t);
  const reply = n === list.length && going ? (going.match.id === t.pid ? 'All set. See you there.' : 'No problem. See you down the front, then.') : list[n - 1];
  if (n > list.length) return;
  $('#threadBody').insertAdjacentHTML('beforeend', `<div class="msg them typing" role="status" aria-label="${esc(t.name)} is typing"><i></i><i></i><i></i></div>`); window.scrollTo(0, document.body.scrollHeight);
  setTimeout(() => { t.msgs.push({who: 'them', t: reply}); t.ts = Date.now(); save(); if (cur === 'thread' && curParam === t.id) renderThread(t.id); else { t.unread = (t.unread || 0) + 1; save(); badge(true); } }, 1100);
}
let bannerT = null;
function banner(avHTML, title, text, href) {
  const b = $('#banner'); b.innerHTML = `${avHTML}<span><b>${esc(title)}</b><span>${esc(text)}</span></span>`; b.dataset.href = href; b.hidden = false;
  $('#live').textContent = `New message from ${title}. ${text}`;
  requestAnimationFrame(() => b.classList.add('on')); clearTimeout(bannerT); bannerT = setTimeout(hideBanner, 5200);
}
function hideBanner() { const b = $('#banner'); b.classList.remove('on'); setTimeout(() => { b.hidden = true; }, 450); }
function deliverWelcome() {
  if (thread('crew')) return;
  P.threads.push({id: 'crew', kind: 'crew', name: 'CREW', ts: Date.now(), unread: 1, msgs: [{who: 'them', t: `Welcome to CREW${P.first ? ', ' + P.first : ''}. Thank you for registering.`}, {who: 'them', t: 'Here’s how it works: pick a concert, see who’s going, say hi, and agree where to meet.'}, {who: 'them', t: 'Two rules: meet in public, and tell a friend your plans. We’ll check ID before your first real meet-up.'}, {who: 'them', t: 'CREW is in early access. Your profile stays on this phone, and the people you meet here are example profiles for now. See you down the front.'}]});
  save(); log('msg_welcome'); badge(true); banner(crewAv, 'CREW', 'Welcome to CREW. Thank you for registering.', 'thread/crew');
}
function scheduleInvite() { if (P.invite) return; P.invite = {state: 'pending', due: Date.now() + (window.CREW_FAST ? 2600 : 14000)}; save(); armInvite(); }
function armInvite() { if (P.invite && P.invite.state === 'pending') setTimeout(deliverInvite, Math.max(500, P.invite.due - Date.now())); }
/* The voice note says the concert is in three weeks, so the invite goes to one that is (18 to 24 days out): your own pick if it falls in
   that window, else the best fit in your city, then your country, then the nearest good fit anywhere in Europe. If nothing at all is in the
   window (only possible when the full list did not load), the invite is written instead and does not mention three weeks. */
const km = (a, b) => { const R = Math.PI / 180, x = (b[1] - a[1]) * R * Math.cos((a[0] + b[0]) * R / 2), y = (b[0] - a[0]) * R; return Math.hypot(x, y) * 6371; };
function inviteConcert() {
  const T = tasteCtx(), city = myCity(), cc = ccOf(city), day = 864e5, now = Date.now();
  const iso = n => { const x = new Date(now + n * day); return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`; };
  const lo = iso(18), hi = iso(24), mid = now + 21 * day, inWin = e => !e.end && e.date >= lo && e.date <= hi;
  if (inWin(P.pc)) return {c: P.pc, timed: true};
  const val = e => (e._a && T.mine.has(e._a) ? 8 : 0) + (e.genre !== 'Other' && T.genres.has(e.genre) ? 4 : 0) + (2 - prom(e)) * 3 - Math.abs(new Date(e.date + 'T12:00:00') - mid) / day / 10;
  const pool = EVENTS.filter(e => !e.titleOnly && inWin(e)), best = (f, v = val) => pool.filter(f).sort((a, b) => v(b) - v(a))[0];
  const here = CITIES[city + '|' + cc], far = e => { const p = CITIES[e.city + '|' + e.country]; return here && p ? km(here, p) : 2500; };
  const c = best(e => e.city === city) || best(e => e.country === cc) || best(() => true, e => val(e) - Math.floor(far(e) / 250) * 100);
  return c ? {c, timed: true} : {c: P.pc, timed: false};
}
async function deliverInvite() {
  if (!P.invite || P.invite.state !== 'pending' || !P.pc) return;
  await loadData();
  if (!P.invite || P.invite.state !== 'pending' || !P.pc) return;
  const found = inviteConcert(), c = pick(found.c), dani = daniFor(c), spoken = found.timed && !!VOICES[dani.vid];
  const pct = score(dani, c).pct;
  const opening = spoken ? [{who: 'them', type: 'voice', v: dani.vid}] : [{who: 'them', t: 'I’m outside the venue!'}, {who: 'them', t: found.timed ? 'I know it’s in three weeks. I wanted to be first.' : 'I know it’s early. I wanted to be first.'}, {who: 'them', t: 'Is that normal? I think it’s normal.'}];
  if (c.city && c.city !== myCity()) opening.push({who: 'them', t: `It’s in ${c.city}. I’ve already checked the trains.`});
  P.invite = {state: 'sent', cid: c.id, c, dani, timed: found.timed};
  P.threads.push({id: 'dani', kind: 'invite', pid: 'dani', name: dani.name, cid: c.id, artist: c.artist, venue: c.venue || '', c, p: Object.assign({}, dani, {pct}), ts: Date.now(), unread: 1, msgs: [{who: 'sys', t: `Preview: ${dani.name} is an example profile. Real invites start when CREW opens in your city.`}, ...opening, {who: 'them', type: 'invite', pct}]});
  save(); log('invite_received', {c: c.id, a: c.artist}); badge(true);
  if (cur === 'messages') renderInbox();
  if (cur === 'match') renderMatch();
  banner(av(dani), dani.name, spoken ? 'Sent you a voice note' : 'Invited you to a concert', 'thread/dani');
}
function answerInvite(yes) {
  const t = thread('dani'); if (!t || !P.invite || P.invite.state !== 'sent') return;
  const c = P.invite.c;
  if (yes) {
    P.invite.state = 'accepted';
    t.msgs.push({who: 'sys', t: `You accepted ${t.name}’s invite.`}); log('invite_accept', {c: c.id, a: c.artist});
    setTimeout(() => { t.msgs.push({who: 'them', t: 'Perfect. I’m still outside the venue. I’ll save your spot.'}); t.ts = Date.now(); save(); if (cur === 'thread' && curParam === 'dani') renderThread('dani'); }, 1000);
  } else { P.invite.state = 'declined'; t.msgs.push({who: 'sys', t: `${t.name} will be fine. Probably.`}); log('invite_decline', {c: c.id}); }
  t.ts = Date.now(); save(); audio.pause(); renderThread('dani');
}
function voiceUI() {
  const v = $('.voice'); if (!v) return;
  const playing = !audio.paused && !audio.ended, ratio = audio.currentTime / (audio.duration || curV.duration);
  $('.play', v).innerHTML = playing ? I_PAUSE : I_PLAY; $('.play', v).setAttribute('aria-label', (playing ? 'Pause voice note' : 'Play voice note') + ' from ' + ((thread(curParam) || {}).name || ''));
  const bars = $$('.bars i', v); bars.forEach((b, i) => b.classList.toggle('on', audio.currentTime > 0 && i / bars.length < ratio));
  $('time', v).textContent = mmss(audio.currentTime > 0 ? Math.max(0, (audio.duration || curV.duration) - audio.currentTime) : curV.duration);
}
['play', 'pause', 'timeupdate'].forEach(ev => audio.addEventListener(ev, voiceUI));
audio.addEventListener('ended', () => { audio.currentTime = 0; voiceUI(); });

/* ---------- join flow ---------- */
const inFlow = () => !!(P.pc && P.email && !P.registered);
function renderJoin() {
  $('#joinCrumb').textContent = `${P.pc.artist}, ${fmt(P.pc.date).longY}`;
  const top = [...CITYN.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k]) => k.split('|')[0]);
  const cities = [...new Set([P.pc.city, 'Madrid', 'Barcelona', ...top])];
  $('#cityIn').innerHTML = '<option value="">Choose your city</option>' + cities.map(c => `<option>${esc(c)}</option>`).join('') + '<option>Another city</option>';
  $('#email').value = P.email; $('#cityIn').value = P.city || ''; $('#adult').checked = P.adult;
}
$('#joinForm').addEventListener('submit', e => {
  e.preventDefault();
  const email = $('#email').value.trim(), city = $('#cityIn').value, adult = $('#adult').checked, ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  const checks = [[ok, '#email', '#eEmail', 'Enter an email like name@example.com'], [!!city, '#cityIn', '#eCity', 'Choose your city'], [adult, '#adult', '#eAdult', 'You need to be 21 or older to join']];
  for (const [good, input, err, msg] of checks) { $(err).textContent = good ? '' : msg; $(input).setAttribute('aria-invalid', String(!good)); }
  const bad = checks.find(x => !x[0]); if (bad) { $(bad[1]).focus(); log('form_error'); return; }
  Object.assign(P, {email, city, adult}); save(); go('music');
});
for (const [input, err, evName] of [['#email', '#eEmail', 'input'], ['#cityIn', '#eCity', 'change'], ['#adult', '#eAdult', 'change']]) $(input).addEventListener(evName, () => { $(err).textContent = ''; $(input).removeAttribute('aria-invalid'); });
let spotNote = null;
function renderMusic() {
  const flow = inFlow();
  $('#musicProg').hidden = !flow; $('#musicNext').textContent = flow ? 'Continue' : 'See my tour map';
  $('#picked').innerHTML = P.artists.map((a, i) => `<span class="pill${a.src === 'spotify' ? ' sp' : ''}">${esc(a.name)}<button type="button" data-rm="${i}" aria-label="Remove ${esc(a.name)}">×</button></span>`).join('');
  $('#tasteGenres').innerHTML = GENRES.map(g => `<button class="chip" type="button" data-tg="${esc(g)}" aria-pressed="${P.genres.includes(g)}">${esc(g)}</button>`).join('');
  renderSugg(); if (hasTaste()) $('#eTaste').textContent = '';
  { const on = P.artists.some(a => a.src === 'spotify'), b = $('#spotBtn'); b.textContent = on ? 'Connected' : 'Connect'; b.disabled = on; b.classList.toggle('ghost', on); }
  const st = $('#spotStatus'); st.innerHTML = spotNote ? esc(spotNote.text) + (spotNote.map ? ' <a class="link" href="#foryou">See my tour map</a>' : '') : ''; st.classList.toggle('ok', !!(spotNote && spotNote.ok));
}
function renderSugg() {
  const q = norm($('#artistIn').value), have = new Set(P.artists.map(a => norm(a.name)));
  let names;
  if (q) { const pool = new Map(); for (const [k, a] of ARTISTS) if (k.includes(q) && !have.has(k)) pool.set(k, {name: a.name, n: a.n, known: 0});
    for (const name of Object.keys(CATALOG)) { const k = norm(name); if (!k.includes(q) || have.has(k)) continue; if (pool.has(k)) pool.get(k).known = 1; else pool.set(k, {name, n: 0, known: 1}); }
    names = [...pool.entries()].sort((a, b) => (a[0].startsWith(q) ? 0 : 1) - (b[0].startsWith(q) ? 0 : 1) || b[1].known - a[1].known || b[1].n - a[1].n).slice(0, 8).map(x => x[1].name); }
  else { const cat = Object.keys(CATALOG).filter(n => !have.has(norm(n))), n = x => (ARTISTS.get(norm(x)) || {n: 0}).n; names = [...cat.filter(x => n(x)).sort((a, b) => n(b) - n(a)), ...cat.filter(x => !n(x))].slice(0, 8); }
  const raw = $('#artistIn').value.trim();
  const extra = q && !names.some(n => norm(n) === q) && !have.has(q) ? `<button type="button" data-add="${esc(raw)}">Add “${esc(raw)}”</button>` : '';
  $('#sugg').innerHTML = names.map(n => `<button type="button" data-add="${esc(n)}">+ ${esc(n)}</button>`).join('') + extra;
  if (!q && names[0] && (ARTISTS.get(norm(names[0])) || {}).n) $('#artistIn').placeholder = 'Type an artist, e.g. ' + names[0];
}
$('#artistIn').addEventListener('input', renderSugg);
$('#artistIn').addEventListener('keydown', e => { if (e.key !== 'Enter') return; e.preventDefault(); const v = $('#artistIn').value.trim(); if (!v) return; const hit = ARTISTS.get(norm(v)); addArtist(hit ? hit.name : v, 'picked'); $('#artistIn').value = ''; renderMusic(); });
$('#musicNext').addEventListener('click', async () => {
  if (!hasTaste()) { $('#eTaste').textContent = 'Pick at least one artist or genre, or connect Spotify'; log('form_error', {step: 'music'}); return; }
  $('#eTaste').textContent = '';
  log('taste', {spotify: P.artists.filter(a => a.src === 'spotify').length, picked: P.artists.filter(a => a.src === 'picked').length, genres: P.genres.length});
  if (inFlow()) { go('people'); return; }
  await runLoader(null); go('foryou');
});
const GENDER = [['any', 'No preference'], ['woman', 'Women'], ['man', 'Men']];
function renderPeople() {
  $('#genderPref').innerHTML = GENDER.map(([v, l]) => `<button class="chip" type="button" data-gp="${v}" aria-pressed="${P.gender === v}">${l}</button>`).join('');
  $('#agePref').value = P.age; $(`input[name=who][value=${P.who === 'mutual' ? 'mutual' : 'anyone'}]`).checked = true; $('#ig').checked = P.ig;
}
$('#finish').addEventListener('click', () => {
  P.age = $('#agePref').value; P.who = $('input[name=who]:checked').value; P.ig = $('#ig').checked; P.registered = true; save();
  log('register', {c: P.pc.id, a: P.pc.artist, who: P.who, ig: P.ig, gender: P.gender, age: P.age});
  go('done'); setTimeout(deliverWelcome, 900); scheduleInvite();
});
function renderDone() {
  const taste = P.artists.slice(0, 3).map(a => a.name).join(', ') || tasteGenres().join(', ');
  $('#doneText').textContent = `Your taste is saved (${taste}). Next, see who’s going to ${P.pc.artist} on ${fmt(P.pc.date).longY}. In early access the people you’ll see are example profiles.`;
}

/* ---------- match, plan, nights, review ---------- */
let crewShown = 6;
const MEET = [['before', 'Before'], ['at', 'At the concert'], ['either', 'Either']];
function renderMatch() {
  const c = P.pc, f = fmt(c.date), all = matchesFor(c), list = all.slice(0, crewShown);
  $('#matchHead').innerHTML = `<img src="${photo(c)}" alt="" width="960" height="600"><div class="ph"><h1>${all.length ? 'Your crew for ' + esc(c.artist) : 'No crew yet'}</h1><p>${esc(f.longY)}, ${esc(place(c))}</p></div>`;
  $('#meetPref').innerHTML = MEET.map(([v, l]) => `<button class="chip" type="button" data-meet="${v}" aria-pressed="${P.meet === v}">${l}</button>`).join('');
  once('match_view', {c: c.id, n: all.length});
  $('#matches').innerHTML = list.map((x, i) => `<div class="person">${av(x.m)}<span><b>${esc(x.m.name)}, ${x.m.age}</b><br><span class="sub">${x.m.from === c.city ? 'Lives in ' + esc(c.city) : 'From ' + esc(x.m.from) + ', new in ' + esc(c.city)}</span></span>${ring(x.pct)}<span class="more">${x.shared.length ? 'You both play ' + esc(x.shared.slice(0, 3).join(', ')) : 'Plays ' + esc(x.m.artists.slice(0, 3).join(', '))}</span><span class="mut${x.m.mutual ? '' : ' none'}" style="grid-column:1/-1">${x.m.mutual ? 'Example: ' + plural(x.m.mutual, 'mutual friend', 'mutual friends') : 'Example: no mutual friends'}${x.m.id === 'dani' && P.invite ? ', invited you' : ''}</span><button class="btn sm${i ? ' ghost' : ''}" type="button" data-hi="${esc(x.m.id)}" data-pct="${x.pct}">${x.m.id === 'dani' && P.invite && P.invite.state === 'sent' ? `Open ${esc(x.m.name)}’s invite` : (thread(tidOf(x.m, c.id)) ? 'Message ' : 'Say hi to ') + esc(x.m.name)}</button></div>`).join('');
  $('#moreCrew').hidden = all.length <= crewShown;
  const none = $('#noMatch'); none.hidden = all.length > 0;
  if (!all.length) none.innerHTML = `<h3>Nobody fits yet</h3><p>Nobody going to ${esc(c.artist)} fits your preferences yet.</p><div class="row"><a class="btn sm" href="#people">Widen my preferences</a><a class="btn sm ghost" href="#gigs">Try another concert</a></div>`;
}
function sayHi(id, pct) {
  const c = P.pc, m = crewFor(c).find(x => x.id === id); if (!m) return;
  if (id === 'dani' && P.invite && P.invite.state === 'sent') { go('thread/dani'); return; }
  const tid = threadIdFor(m);
  if (!thread(tid)) { P.threads.push({id: tid, kind: 'match', pid: m.id, name: m.name, cid: c.id, artist: c.artist, venue: c.venue || '', c: pick(c), p: Object.assign({}, m, {pct}), ts: Date.now(), unread: 0, msgs: [{who: 'sys', t: `Preview chat: ${m.name} is an example profile. Real matches start when CREW opens in your city.`}, {who: 'sys', t: 'Be kind, meet in public, and tell a friend your plans.'}]}); log('chat_start', {m: id, pct, meet: P.meet}); }
  save(); go('thread/' + tid);
}
function passHTML(n) {
  const c = n.pc, f = fmt(c.date), m = n.match;
  return `<div class="pass"><img src="${photo(c)}" alt="" loading="lazy" width="960" height="600"><div class="pb"><span class="when">${esc(c.end ? f.long + ' to ' + fmt(c.end).longY : f.longY)}${c.time && !c.end ? ', ' + esc(c.time) : ''}</span><h3>${esc(c.artist)}</h3><div class="fold"></div><dl class="kv"><div><dt>Venue</dt><dd>${esc(place(c))}</dd></div><div><dt>With</dt><dd>${esc(m.name)}, ${m.pct}% match</dd></div><div><dt>Meet</dt><dd>${esc(n.plan.point)}</dd></div><div><dt>When</dt><dd>${esc(n.plan.time)}</dd></div></dl></div></div>`;
}
/* The reminder is real: a calendar file for the night, with an alert the day before, that the phone's own calendar opens. */
const icsText = v => String(v || '').replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');
const timed = c => !c.end && /^\d{1,2}:\d{2}/.test(c.time || '');
/* The alert a night can still have: the day before; failing that, two hours before a concert with a start time; none once both have passed. */
function alertFor(c) {
  const soon = Date.now() + 5 * 6e4;
  if (timed(c)) { const tm = /^(\d{1,2}):(\d{2})/.exec(c.time), start = new Date(`${c.date}T${pad(+tm[1])}:${tm[2]}:00`).getTime(); return start - 864e5 > soon ? {trigger: '-P1D', text: 'an alert the day before', lead: 'Tomorrow: '} : start - 72e5 > soon ? {trigger: '-PT2H', text: 'an alert two hours before', lead: 'Tonight: '} : null; }
  return new Date(c.date + 'T12:00:00').getTime() - 864e5 > soon ? {trigger: '-PT12H', text: 'an alert the day before', lead: 'Tomorrow: '} : null;   // noon the day before
}
function icsFor(n) {
  const c = n.pc, m = n.match, ymd = d => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`, hm = d => `${pad(d.getHours())}${pad(d.getMinutes())}00`;
  const tm = /^(\d{1,2}):(\d{2})/.exec(c.time || ''), allDay = !timed(c), al = alertFor(c);
  let start, end;
  if (allDay) { const a = new Date(c.date + 'T12:00:00'), b = new Date((c.end || c.date) + 'T12:00:00'); b.setDate(b.getDate() + 1); start = ';VALUE=DATE:' + ymd(a); end = ';VALUE=DATE:' + ymd(b); }
  else { const a = new Date(`${c.date}T${pad(+tm[1])}:${tm[2]}:00`), b = new Date(a.getTime() + 3 * 36e5); start = `:${ymd(a)}T${hm(a)}`; end = `:${ymd(b)}T${hm(b)}`; }
  const title = `${c.artist} with ${m.name}`, lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//CREW//Concert crew//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
    `UID:crew-${String(c.id).replace(/[^A-Za-z0-9]/g, '')}-${session}@crew`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')}`, `DTSTART${start}`, `DTEND${end}`,
    `SUMMARY:${icsText(title)}`, `LOCATION:${icsText([c.venue, c.city, COUNTRY[c.country]].filter(Boolean).join(', '))}`,
    `DESCRIPTION:${icsText(`Meet ${m.name}: ${n.plan.point}, ${n.plan.time.charAt(0).toLowerCase() + n.plan.time.slice(1)}.\nMeet in public and tell a friend your plans.\nPlanned with CREW.`)}`,
    ...(al ? ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsText(al.lead + title)}`, `TRIGGER:${al.trigger}`, 'END:VALARM'] : []), 'END:VEVENT', 'END:VCALENDAR'];
  const enc = new TextEncoder(), fold = l => { const out = []; let cur = ''; for (const ch of l) { if (enc.encode(cur + ch).length > 73) { out.push(cur); cur = ' ' + ch; } else cur += ch; } out.push(cur); return out.join('\r\n'); };   // at most 75 bytes a line
  return lines.map(fold).join('\r\n') + '\r\n';
}
function addToCalendar(cid, btn) {
  const n = allNights().find(x => x.pc.id === cid); if (!n) return;
  const url = URL.createObjectURL(new Blob([icsFor(n)], {type: 'text/calendar;charset=utf-8'})), a = document.createElement('a');
  a.href = url; a.download = `crew-${norm(n.pc.artist).replace(/ /g, '-').slice(0, 40) || 'concert'}.ics`; a.rel = 'noopener'; a.hidden = true;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
  log('calendar_add', {c: cid});
  const row = btn && btn.closest('.row'), note = row ? row.nextElementSibling : $('#pass .calnote'), al = alertFor(n.pc);
  if (note && note.classList.contains('calnote')) note.textContent = 'Open the file to save the night in your calendar.' + (al ? ` You’ll get ${al.text}.` : '');
}
const calBtn = n => `<button class="btn sm ghost" type="button" data-cal="${esc(n.pc.id)}">Add to calendar</button>`;
function renderPlan() {
  const c = P.pc, m = P.match;
  $('#planCrumb').textContent = `${c.artist} with ${m.name}, ${fmt(c.date).longY}`; $('#planTitle').textContent = P.plan ? 'It’s a plan' : 'Plan the night';
  $('#planForm').hidden = !!P.plan; $('#confirmPlan').hidden = !!P.plan; $('#toNights').hidden = !P.plan; $('#planCal').hidden = !P.plan; $('#planCal').dataset.cal = c.id; $('#reminder').hidden = !P.plan;
  $('#planStatus').textContent = P.plan ? `${m.name} confirmed too. You’re going together.` : ''; $('#planStatus').classList.toggle('ok', !!P.plan);
  if (!P.plan) return;
  { const al = alertFor(c); $('#pass').innerHTML = passHTML({pc: P.pc, match: P.match, plan: P.plan}) + `<p class="fine calnote">Add it to your phone’s calendar${al ? ' and you’ll get ' + al.text : ''}.</p>`; }
  $('#warmNote').textContent = `Play ${c.artist} on the way and send it to ${m.name}.`;
  const mineA = P.artists.find(a => norm(a.name) === norm(c.artist)), sp = c.sp || (mineA && mineA.link && (mineA.link.match(/artist\/([A-Za-z0-9]{22})/) || [])[1]);
  $('#warmup').innerHTML = sp && !c.titleOnly ? `<iframe title="${esc(c.artist)} on Spotify" src="https://open.spotify.com/embed/artist/${esc(sp)}?theme=0" height="152" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>` : `<a class="btn sm ghost" href="https://open.spotify.com/search/${encodeURIComponent(c.artist)}" target="_blank" rel="noopener">Listen on Spotify</a>`;
}
$('#confirmPlan').addEventListener('click', () => {
  const m = P.match, st = $('#planStatus'), btn = $('#confirmPlan'), plan = {point: $('#meetPoint').value, time: $('#meetTime').value};
  btn.disabled = true; st.classList.remove('ok'); st.textContent = `Waiting for ${m.name} to confirm…`;
  setTimeout(() => { P.plan = plan; save(); btn.disabled = false; log('plan_confirm', {c: P.pc.id, a: P.pc.artist}); if (cur === 'plan') renderPlan(); }, 1100);
});
function renderNights() {
  const box = $('#nightsBody'), nights = allNights();
  if (!nights.length) { box.innerHTML = `<div class="empty"><h3>No nights planned yet</h3><p>Pick a concert, find your crew and confirm a plan. Your pass will be here.</p><div class="row"><a class="btn sm" href="#gigs">Find a concert</a></div></div>`; return; }
  box.innerHTML = nights.map(n => {
    const over = isOver(n.pc), done = n.review && !n.review.trial, link = '#review/' + encodeURIComponent(n.pc.id);
    const review = done ? '<p class="status ok wide">Review saved. Thank you.</p>' : `<a class="btn sm ghost${over ? '' : ' wide'}" href="${esc(link)}">${over ? 'How was the night?' : n.review ? 'Try the review again' : 'Try the review'}</a>`;
    return passHTML(n) + `<div class="row duo"><a class="btn sm" href="#thread/${esc(tidOf(n.match, n.pc.id))}">Message ${esc(n.match.name)}</a>${over ? '' : calBtn(n)}${review}</div><p class="fine calnote"></p>`;
  }).join('');
}
const rv = {went: null, comfort: null, music: null, again: null};
const revNight = () => { const all = allNights(); return all.find(n => n.pc.id === curParam) || all.find(n => n.live) || null; };
let rvFor = null;
function renderReview() {
  const n = revNight();
  if (rvFor !== n.pc.id) { Object.assign(rv, {went: null, comfort: null, music: null, again: null}); $('#rText').value = ''; $('#eReview').textContent = ''; rvFor = n.pc.id; }   // answers belong to one night
  $('#revCrumb').textContent = `${n.pc.artist} with ${n.match.name}`;
  $('#revNote').hidden = isOver(n.pc);
  const chip = (id, key, opts) => { $(id).innerHTML = opts.map(([v, l]) => `<button class="chip" type="button" data-rk="${key}" data-rv="${v}" aria-pressed="${String(rv[key]) === String(v)}">${l}</button>`).join(''); };
  chip('#rWent', 'went', [['yes', 'Yes'], ['no', 'No']]); chip('#rAgain', 'again', [['yes', 'Yes'], ['maybe', 'Maybe'], ['no', 'No']]);
  chip('#rComfort', 'comfort', [1, 2, 3, 4, 5].map(n => [n, n])); chip('#rMusic', 'music', [1, 2, 3, 4, 5].map(n => [n, n]));
}
let lastReview = null;
$('#sendReview').addEventListener('click', () => {
  const n = revNight(); if (!n) return;
  if (!rv.went || !rv.comfort || !rv.music || !rv.again) { $('#eReview').textContent = 'Answer the four questions to save your review'; return; }
  const trial = !isOver(n.pc), review = Object.assign({}, rv, {text: $('#rText').value.trim(), trial});
  $('#eReview').textContent = ''; if (n.live) P.review = review; else n.review = review; save();
  log('review', {went: rv.went, comfort: +rv.comfort, music: +rv.music, again: rv.again, trial});
  lastReview = {trial, artist: n.pc.artist};
  rvFor = null; go('thanks');
});
function renderThanks() {
  const t = lastReview && lastReview.trial;
  $('#thanksTitle').textContent = t ? 'Practice review saved' : 'Thank you';
  $('#thanksText').textContent = t ? `That was a try-out. The real review opens the morning after ${lastReview.artist}.` : 'Your review is saved with this night.';
}

/* ---------- Spotify: each visitor signs in with their own account (Authorization Code with PKCE, no server) ---------- */
const redirectUri = () => location.origin + location.pathname.replace(/index\.html$/, '');
const b64url = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const randomString = n => { const a = new Uint8Array(n); crypto.getRandomValues(a); return b64url(a).slice(0, n); };
const GENRE_RULES = [[/latin|reggaet|urbano|dembow|flamenco|cumbia|bachata|salsa|afrobeat|afroswing|afropop|amapiano|dancehall|corrido/, 'Urban & Latin'], [/hip hop|hip-hop|rap|trap|drill|grime/, 'Hip-hop'], [/jazz|bebop|swing/, 'Jazz'], [/classical|orchestra|opera|baroque/, 'Classical'], [/house|techno|electro|edm|dance|drum and bass|dubstep|uk garage|trance/, 'Electronic'], [/folk|americana|singer-songwriter|country|celtic/, 'Folk & World'], [/indie|alternative|shoegaze|dream pop|bedroom|post-punk|new wave/, 'Indie'], [/rock|metal|punk|grunge|blues/, 'Rock'], [/pop|r&b|soul/, 'Pop']];
const mapGenre = list => { for (const g of list || []) { const t = String(g).toLowerCase(); for (const [re, name] of GENRE_RULES) if (re.test(t)) return name; } return ''; };
async function connectSpotify() {
  log('spotify_tap');
  if (PREVIEW) { spotNote = {text: 'Spotify sign-in is switched on for the main link only. On this preview, pick a few artists below.'}; renderMusic(); return; }
  try {
    const verifier = randomString(64), challenge = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))), state = randomString(16);
    save(); localStorage.setItem(KEY_OAUTH, JSON.stringify({verifier, state, t: Date.now()}));
    location.assign('https://accounts.spotify.com/authorize?' + new URLSearchParams({response_type: 'code', client_id: SPOTIFY_CLIENT_ID, scope: SPOTIFY_SCOPES, redirect_uri: redirectUri(), code_challenge_method: 'S256', code_challenge: challenge, state}));
  } catch (e) { spotNote = {text: 'This browser can’t connect Spotify. Pick a few artists below instead.'}; renderMusic(); log('spotify_fail', {code: 'browser'}); }
}
function spotifyReturn() {
  const qs = new URLSearchParams(location.search);
  if (!qs.has('code') && !qs.has('error')) return null;
  let saved = null; try { saved = JSON.parse(localStorage.getItem(KEY_OAUTH) || 'null'); localStorage.removeItem(KEY_OAUTH); } catch (e) {}
  history.replaceState(null, '', location.pathname + '#music');
  if (qs.get('error')) { spotNote = {text: qs.get('error') === 'access_denied' ? 'Spotify wasn’t connected. No problem: pick a few artists below.' : 'Spotify didn’t connect this time. Pick a few artists below, or try again.'}; log('spotify_fail', {code: qs.get('error')}); return null; }
  if (!saved || qs.get('state') !== saved.state || Date.now() - saved.t > 15 * 60e3) { spotNote = {text: 'That Spotify sign-in expired. Tap Connect to try again.'}; log('spotify_fail', {code: 'state'}); return null; }
  return {code: qs.get('code'), verifier: saved.verifier};
}
async function readSpotify(code, verifier) {
  try {
    const r = await fetch('https://accounts.spotify.com/api/token', {method: 'POST', headers: {'Content-Type': 'application/x-www-form-urlencoded'}, body: new URLSearchParams({grant_type: 'authorization_code', code, redirect_uri: redirectUri(), client_id: SPOTIFY_CLIENT_ID, code_verifier: verifier})});
    if (!r.ok) throw {code: 'token_' + r.status};
    const token = (await r.json()).access_token;
    const api = async path => { const res = await fetch('https://api.spotify.com/v1' + path, {headers: {Authorization: 'Bearer ' + token}}); if (!res.ok) throw {code: 'api_' + res.status}; return res.json(); };
    const found = new Map();
    const take = a => { if (a && a.name && !found.has(a.name.toLowerCase())) found.set(a.name.toLowerCase(), {name: a.name, link: (a.external_urls || {}).spotify || '', g: mapGenre(a.genres), img: ((a.images || []).slice(-1)[0] || {}).url || ''}); };
    for (const range of ['medium_term', 'short_term', 'long_term']) { if (found.size >= 8) break; ((await api('/me/top/artists?limit=10&time_range=' + range)).items || []).forEach(take); }
    if (found.size < 3) ((await api('/me/player/recently-played?limit=50')).items || []).forEach(it => take(it && it.track && it.track.artists && it.track.artists[0]));
    try { P.first = String((await api('/me')).display_name || '').trim().split(/\s+/)[0] || P.first; } catch (e) {}
    const top = [...found.values()].slice(0, 8);
    if (!top.length) { spotNote = {text: 'Spotify is connected, but there’s no listening history yet. Pick a few artists below.'}; log('spotify_fail', {code: 'empty'}); return {ok: false}; }
    top.forEach(a => addArtist(a.name, 'spotify', a.link, a.g, a.img));
    top.forEach(a => { if (a.g && !P.genres.includes(a.g)) P.genres.push(a.g); });
    save(); spotNote = {ok: true, map: true, text: `${P.first ? 'Hi ' + P.first + '. ' : ''}We added the ${plural(top.length, 'artist', 'artists')} you play most on Spotify.`};
    log('spotify_ok', {n: top.length}); return {ok: true};
  } catch (e) {
    const c = (e && e.code) || 'network';
    spotNote = {text: c === 'api_403' ? 'Spotify connections are invite-only while CREW is in early access, and this account isn’t on the list yet. Pick a few artists below: it takes 20 seconds.' : c === 'api_429' ? 'Spotify is busy right now. Pick a few artists below, or try again in a minute.' : 'Spotify didn’t answer this time. Pick a few artists below, or try again.'};
    log('spotify_fail', {code: c}); return {ok: false};
  }
}
$('#spotBtn').addEventListener('click', connectSpotify);

/* ---------- gig-map loading sequence: every step shown is real work ---------- */
async function runLoader(sp) {
  const L = $('#loader'), ul = $('#loaderSteps'), box = $('.mapbox', L);
  const labels = [...(sp ? ['Reading your top artists on Spotify'] : []), 'Checking concerts across Europe', 'Finding your artists on tour'];
  ul.innerHTML = labels.map(s => `<li><i></i><span>${s}</span></li>`).join(''); $('#loaderTitle').textContent = 'Building your tour map'; box.classList.add('scan');
  L.hidden = false; drawMap($('#loaderMap'), false);
  const li = [...ul.children]; let i = 0;
  const step = async work => { li[i].classList.add('on'); const t0 = performance.now(); let res; try { res = await work(li[i]); } catch (e) { res = {ok: false}; } const wait = 650 - (performance.now() - t0); if (wait > 0) await sleep(wait); li[i].classList.remove('on'); li[i].classList.add('done'); i++; return res; };
  if (sp) { const r = await step(() => sp); if (!r || !r.ok) { L.hidden = true; return false; } }
  await step(async el => { await loadData(); el.lastChild.textContent = `Checked ${fmtN(EVENTS.length)} concerts in ${plural(CCN.size, 'country', 'countries')}`; });
  const res = await step(async () => myGigs());
  box.classList.remove('scan'); drawMap($('#loaderMap'), res.keys.size ? res.keys : false);
  $('#loaderTitle').textContent = res.on.size ? `${plural(res.on.size, 'of your artists is', 'of your artists are')} on tour` : 'Your tour map is ready';
  await sleep(1100); L.hidden = true; return true;
}

/* ---------- team view ---------- */
function stats() {
  const ev = store.get(KEY_EV, []), ses = (type, f) => new Set(ev.filter(e => e.type === type && (!f || f(e))).map(e => e.s)).size;
  const reviews = ev.filter(e => e.type === 'review'), avg = k => reviews.length ? (reviews.reduce((a, r) => a + (+r[k] || 0), 0) / reviews.length).toFixed(1) : '–';
  const per = new Map(); ev.forEach(e => { if (e.type !== 'interested' && e.type !== 'register') return; const o = per.get(e.c) || {a: e.a || e.c, taps: 0, regs: new Set()}; if (e.type === 'interested') o.taps++; else o.regs.add(e.s); per.set(e.c, o); });
  return {visits: ses('visit'), gigs: ses('gigs'), int: ses('interested'), reg: ses('register', e => !e.again), spotTap: ses('spotify_tap'), spotOk: ses('spotify_ok'), taste: ses('taste'), mutual: ses('register', e => e.who === 'mutual'), match: ses('match_view'), chat: ses('chat_start'), welcome: ses('msg_welcome'), invite: ses('invite_received'), voice: ses('voice_play'), accept: ses('invite_accept'), decline: ses('invite_decline'), plan: ses('plan_confirm'), cal: ses('calendar_add'), review: ses('review'), comfort: avg('comfort'), music: avg('music'), errors: ev.filter(e => e.type === 'form_error').length, per: [...per.values()].sort((a, b) => b.regs.size - a.regs.size || b.taps - a.taps)};
}
const ROWS = s => [['Opened the app', s.visits], ['Opened the concert list', s.gigs], ['Tapped a concert', s.int], ['Registered with a concert', s.reg], ['Tapped Connect Spotify', s.spotTap], ['Spotify import worked', s.spotOk], ['Added their taste', s.taste], ['Chose mutual friends only', s.mutual], ['Saw their matches', s.match], ['Started a chat', s.chat], ['Got the welcome message', s.welcome], ['Got the invite', s.invite], ['Played the voice note', s.voice], ['Accepted the invite', s.accept], ['Declined the invite', s.decline], ['Confirmed plans', s.plan], ['Added the night to their calendar', s.cal], ['Reviewed the night', s.review]];
function renderTeam() {
  const s = stats(), base = Math.max(s.visits, 1), pc = n => Math.round(n / base * 100);
  $('#funnel').innerHTML = ROWS(s).map(([l, n]) => `<div class="fr"><span>${l}</span><span class="v">${n} (${pc(n)}%)</span><span class="bx"><i style="width:${Math.min(100, pc(n))}%"></i></span></div>`).join('');
  const earlier = new Set(store.get(KEY_EV, []).filter(e => e.v && e.v !== VERSION).map(e => e.s)).size;
  $('#teamNote').textContent = earlier ? `Includes ${plural(earlier, 'visitor', 'visitors')} from the earlier version of the app.` : '';
  $('#conv').textContent = pc(s.reg) + '%'; $('#spotKpi').textContent = `${s.spotTap} of ${s.visits}`; $('#comfortKpi').textContent = s.comfort === '–' ? '–' : s.comfort + ' / 5';
  $('#perConcert').innerHTML = s.per.length ? s.per.map(x => `<tr><td>${esc(x.a)}</td><td>${x.taps}</td><td>${x.regs.size}</td></tr>`).join('') : '<tr><td colspan="3">No taps yet.</td></tr>';
}
$('#newTester').addEventListener('click', () => { newSession(); P = blank(); save(); spotNote = null; badge(); go('home'); });
$('#copy').addEventListener('click', async () => {
  const s = stats(), txt = `CREW ${VERSION} early-access results\n` + ROWS(s).map(([l, n]) => `${l}: ${n}`).join('\n') + `\nAverage comfort: ${s.comfort}, average music match: ${s.music}\nForm errors: ${s.errors}\nPer concert: ${s.per.map(x => `${x.a} ${x.taps} taps/${x.regs.size} sign-ups`).join('; ')}`;
  try { await navigator.clipboard.writeText(txt); $('#teamMsg').textContent = 'Results copied.'; } catch (e) { $('#teamMsg').textContent = txt; }
});
let armed = false;
$('#reset').addEventListener('click', () => {
  if (!armed) { armed = true; $('#reset').textContent = 'Tap again to delete all results'; setTimeout(() => { armed = false; $('#reset').textContent = 'Reset results'; }, 4000); return; }
  store.set(KEY_EV, []); newSession(); P = blank(); save(); armed = false; $('#reset').textContent = 'Reset results'; $('#teamMsg').textContent = 'Results cleared.'; badge(); renderTeam();
});

/* ---------- routing ---------- */
const TABS = ['home', 'gigs', 'foryou', 'messages', 'nights'];
const ORDER = ['join', 'music', 'people', 'done', 'match', 'thread', 'plan', 'review', 'thanks', 'team'];
let cur = null, curParam = '', pendingScroll = null;
const hKeys = []; let hIdx = -1, replacing = false;   // what each entry of this tab's history shows, and where we are in it
const go = h => { if (location.hash === '#' + h) route(); else location.hash = h; };
function guard(n, p) {
  if (n === 'calendar') n = 'gigs';
  if (!/^[a-z]+$/.test(n) || !document.getElementById('v-' + n)) return ['home', ''];
  if (['join', 'people', 'done', 'match'].includes(n) && !P.pc) return ['gigs', ''];
  if (n === 'people' && !P.email) return ['join', ''];
  if (['done', 'match'].includes(n) && !P.registered) return [P.email ? 'people' : 'join', ''];
  if (n === 'thread' && !thread(p)) return ['messages', ''];
  if (n === 'plan' && !(P.pc && P.match)) return [P.pc && P.registered ? 'match' : 'gigs', ''];
  if (n === 'review' && !allNights().some(x => p ? x.pc.id === p : x.live)) return ['nights', ''];
  return [n, p];
}
const parent = () => ({join: 'gigs', music: inFlow() ? 'join' : 'foryou', people: 'music', done: 'gigs', match: 'gigs', thread: ['match', 'nights', 'messages'].includes(hKeys[hIdx - 1]) ? hKeys[hIdx - 1] : 'messages', plan: P.match && thread(threadIdFor(P.match)) ? 'thread/' + threadIdFor(P.match) : 'match', review: 'nights', thanks: 'nights', team: 'home'}[cur] || 'home');
const RENDER = {home: renderHome, gigs: () => { once('gigs'); renderGigs(); }, foryou: renderForYou, messages: renderInbox, nights: renderNights, join: renderJoin, music: renderMusic, people: renderPeople, done: renderDone, match: renderMatch, thread: () => renderThread(curParam), plan: renderPlan, review: renderReview, thanks: renderThanks, team: renderTeam};
function route() {
  const raw = (location.hash || '#home').slice(1), [n0, ...rest] = raw.split('?')[0].split('/');
  let param = ''; try { param = decodeURIComponent(rest.join('/')); } catch (e) {}
  const [n, p] = guard(n0, param);
  const want = n + (p ? '/' + p : ''), st = history.state && typeof history.state.i === 'number' ? history.state.i : null;
  let i; if (replacing) { i = Math.max(0, hIdx); replacing = false; } else if (st === null) { i = hIdx + 1; hKeys.length = i; } else i = st;
  hKeys[i] = want; hIdx = i; try { sessionStorage.setItem('crew3-hist', JSON.stringify(hKeys.slice(0, 80))); } catch (e) {}
  if (st !== i || want !== raw) { try { history.replaceState({i}, '', want !== raw ? '#' + want : location.href); } catch (e) {} }
  const depth = x => TABS.includes(x) ? 0 : 1 + ORDER.indexOf(x), same = cur === n && curParam === p;
  const anim = cur === null || same ? '' : depth(n) > depth(cur) ? 'push' : depth(n) < depth(cur) ? 'pop' : 'fade';
  if (cur === 'thread' && n !== 'thread') audio.pause();
  if (cur === 'home' && n !== 'home') resetHero();
  if (n !== 'thread') $('#main').style.paddingBottom = '';
  const first = cur === null;
  $$('.view').forEach(v => v.classList.remove('on', 'push', 'pop', 'fade'));
  const v = $('#v-' + n); v.classList.add('on'); if (anim) v.classList.add(anim);
  cur = n; curParam = p;
  { const sh = history.state && history.state.sheet; if (!sh) hideSheet(); else if ($('#sheet').hidden) openSheet(sh, true); }
  const pushed = !TABS.includes(n);
  document.body.classList.toggle('pushed', pushed); document.body.classList.toggle('chatting', n === 'thread');
  $('#back').hidden = !pushed; $('#barTitle').textContent = v.dataset.title || '';   // a chat sets its own (name and picture) when it renders
  $$('[data-tab]').forEach(a => { const on = a.dataset.tab === n; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  document.title = (v.dataset.title && n !== 'home' ? v.dataset.title + ' | ' : '') + 'CREW | Find your concert crew';
  if (n === 'home' || n === 'gigs') once('visit');
  (RENDER[n] || (() => {}))();
  /* Keyboard and screen-reader users land on the new screen's heading instead of being left at the top of the page. */
  if (!first && !same && !(history.state && history.state.sheet)) { const h = $('h1', v) || v; h.setAttribute('tabindex', '-1'); h.focus({preventScroll: true}); }
  if (pendingScroll) { const t = document.getElementById(pendingScroll); pendingScroll = null; if (t) { t.scrollIntoView(); return; } }
  if (!same && n !== 'thread') window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
$('#back').addEventListener('click', () => { const p = parent(); if (hIdx > 0 && hKeys[hIdx - 1] === p) history.back(); else { replacing = true; setTimeout(() => { replacing = false; }, 600); location.replace('#' + p); } });
$('#threadAction').addEventListener('click', e => { e.preventDefault(); const t = thread(curParam); if (!t) return; if (t.kind === 'invite' && P.invite && P.invite.state === 'declined') go('gigs'); else if (nightOf(t)) go('nights'); else if (activate(t)) go('plan'); });
document.addEventListener('crew:data', () => { if (['home', 'gigs', 'foryou'].includes(cur)) RENDER[cur](); if (cur === 'home' && $('#heroSearch').value) heroSearch(); });
/* Android: let the keyboard resize the page so fixed bars stay above it (Safari does not know this key, so it is set here, not in the HTML). */
if (/Android/i.test(navigator.userAgent)) { const vp = $('meta[name=viewport]'); if (vp) vp.content += ', interactive-widget=resizes-content'; }
/* iOS keeps fixed bars behind the keyboard: lift the bottom action bar by the keyboard height. */
if (window.visualViewport) { const vv = window.visualViewport, lift = () => { const kb = window.innerHeight - vv.height - vv.offsetTop; document.documentElement.style.setProperty('--kb', (kb > 80 ? Math.round(kb) : 0) + 'px'); }; vv.addEventListener('resize', lift); vv.addEventListener('scroll', lift); }
let rT = null; window.addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => { if (cur === 'home') drawMap($('#homeMap')); if (cur === 'foryou') renderForYou(); }, 200); });

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const sc = e.target.closest('[data-scroll]'); if (sc) pendingScroll = sc.dataset.scroll;
  const sb = e.target.closest('.search'); if (sb && !e.target.closest('input,button')) $('input', sb).focus();
  const ql = e.target.closest('[data-q]'); if (ql) { setQuery(''); setQuery(ql.dataset.q, 'exact' in ql.dataset ? 'exact' : ''); return; }
  const t = e.target.closest('button'); if (!t) return;
  const d = t.dataset;
  if (d.gig) openSheet(d.gig);
  else if (d.city) { const [c, cc] = d.city.split('|'); Object.assign(F, {cc, city: c, q: '', qMode: '', prev: null, mine: false, n: 30}); go('gigs'); }
  else if (d.genre) { F.genre = d.genre; F.n = 30; log('filter', {g: F.genre}); renderGigs(); }
  else if ('mine' in d) { F.mine = !F.mine; F.n = 30; renderGigs(); }
  else if ('widen' in d) { Object.assign(F, {cc: '', city: '', month: '', genre: 'All', mine: false, prev: null, n: 30}); renderGigs(); chipsHome(); }
  else if ('clearq' in d) { $('#fQ').value = ''; setQuery(''); renderGigs(); chipsHome(); }
  else if ('clear' in d) { Object.assign(F, {cc: '', city: '', month: '', genre: 'All', q: '', qMode: '', prev: null, mine: false, n: 30}); renderGigs(); chipsHome(); }
  else if (t.id === 'gigMore') { F.n += 30; renderGigs(); }
  else if (d.add) { addArtist(d.add, 'picked'); $('#artistIn').value = ''; renderMusic(); }
  else if (d.rm) { P.artists.splice(+d.rm, 1); save(); renderMusic(); }
  else if (d.tg) { P.genres = P.genres.includes(d.tg) ? P.genres.filter(x => x !== d.tg) : [...P.genres, d.tg]; save(); renderMusic(); }
  else if (d.gp) { P.gender = d.gp; save(); renderPeople(); }
  else if (d.meet) { P.meet = d.meet; save(); renderMatch(); }
  else if (d.hi) sayHi(d.hi, +d.pct);
  else if (t.id === 'moreCrew') { crewShown += 6; renderMatch(); }
  else if (d.thread) go('thread/' + d.thread);
  else if (d.op) send(d.op);
  else if (d.inv) answerInvite(d.inv === 'accept');
  else if (d.cal) addToCalendar(d.cal, t);
  else if (t.classList.contains('play')) { if (audio.paused) { audio.play().catch(() => {}); once('voice_play'); } else audio.pause(); }
  else if (d.rk) { rv[d.rk] = d.rv; if (rv.went && rv.comfort && rv.music && rv.again) $('#eReview').textContent = ''; renderReview(); }
  else if (t.id === 'sheetClose') closeSheet();
  else if (t.id === 'banner') { hideBanner(); go(t.dataset.href); }
});
$('#sheetGo').addEventListener('click', e => { e.preventDefault(); if (!sheetEvent) return; choose(sheetEvent); hideSheet(); const to = P.registered ? 'match' : 'join';
  /* The next screen takes the sheet's place in the history. Safari keeps the entry's state when only the hash is replaced, so the sheet marker is cleared first: otherwise coming back to that screen would reopen the sheet. */
  if (history.state && history.state.sheet) { try { history.replaceState({i: history.state.i}, ''); } catch (err) {} replacing = true; setTimeout(() => { replacing = false; }, 600); location.replace('#' + to); } else go(to); });
window.addEventListener('popstate', ev => { const s = ev.state || {}; if (typeof s.i === 'number') hIdx = s.i; if (!s.sheet) hideSheet(); else if ($('#sheet').hidden) openSheet(s.sheet, true); });
$('#backdrop').addEventListener('click', closeSheet);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeSheet();
  if (e.key === 'Tab' && !$('#sheet').hidden) { const f = $$('a[href]:not([hidden]),button:not([hidden])', $('#sheet')); if (!f.length) return; const first = f[0], last = f[f.length - 1]; if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } }
});
{ const s = $('#sheet'); let y0 = null; s.addEventListener('touchstart', e => { y0 = s.scrollTop <= 0 ? e.touches[0].clientY : null; }, {passive: true}); s.addEventListener('touchmove', e => { if (y0 === null) return; const dy = e.touches[0].clientY - y0; if (dy > 0) s.style.transform = `translateY(${dy}px)`; }, {passive: true}); s.addEventListener('touchend', e => { if (y0 === null) return; const dy = e.changedTouches[0].clientY - y0; y0 = null; if (dy > 90) closeSheet(); else s.style.transform = ''; }); }
$('#skip').addEventListener('click', () => { const v = $('.view.on'), h = (v && $('h1', v)) || v || $('#main'); h.setAttribute('tabindex', '-1'); h.focus(); });
$('#compose').addEventListener('submit', e => { e.preventDefault(); send($('#msgIn').value); $('#msgIn').value = ''; });
$('#msgIn').addEventListener('focus', () => setTimeout(() => window.scrollTo(0, document.body.scrollHeight), 300));
{ const hero = $('.hero'), hs = $('#heroSearch'), hc = $('#heroClear');
  const mode = () => { hero.classList.toggle('searching', document.activeElement === hs || hs.value.trim().length > 0); hc.hidden = !hs.value; };
  hs.addEventListener('focus', () => { mode(); loadData(); window.scrollTo(0, 0); });
  hs.addEventListener('blur', () => setTimeout(mode, 180));
  hs.addEventListener('input', () => { mode(); clearTimeout(heroT); heroT = setTimeout(heroSearch, 120); });
  hc.addEventListener('click', () => { hs.value = ''; heroSearch(); hs.blur(); mode(); }); }
$('#fQ').addEventListener('input', () => { clearTimeout(heroT); heroT = setTimeout(() => { { const v = $('#fQ').value.trim(); setQuery(v, F.qExact && norm(v) === F.qExact ? 'exact' : ''); } const pos = document.activeElement === $('#fQ'); renderGigs(); if (pos) $('#fQ').focus(); }, 160); });
const chipsHome = () => { const row = $('#v-gigs .chips.scroll'); if (row) row.scrollLeft = 0; };
$('#fClear').addEventListener('click', () => { $('#fQ').value = ''; setQuery(''); renderGigs(); $('#fQ').focus(); });
$('#gRetry').addEventListener('click', () => { dataP = null; FAILED = false; renderGigs(); loadData(); });
$('#fCountry').addEventListener('change', e => { F.cc = e.target.value; F.city = ''; F.prev = null; F.n = 30; renderGigs(); });
$('#fCity').addEventListener('change', e => { const [c, cc] = e.target.value.split('|'); F.city = c || ''; if (cc) F.cc = cc; F.prev = null; F.n = 30; renderGigs(); });
$('#fMonth').addEventListener('change', e => { F.month = e.target.value; F.n = 30; renderGigs(); });
mapTap($('#homeMap'), k => { const [c, cc] = k.split('|'); Object.assign(F, {cc, city: c, q: '', qMode: '', prev: null, mine: false, n: 30}); go('gigs'); });

/* ---------- start ---------- */
const ret = spotifyReturn();
if (history.state && history.state.sheet) { try { history.replaceState({i: history.state.i}, ''); } catch (e) {} }
if (history.state && typeof history.state.i === 'number') { try { const h = JSON.parse(sessionStorage.getItem('crew3-hist') || '[]'); if (Array.isArray(h)) hKeys.push(...h); } catch (e) {} }
badge(); route();
if (ret) runLoader(readSpotify(ret.code, ret.verifier)).then(() => { if (inFlow() || !spotNote || !spotNote.ok) { if (cur === 'music') renderMusic(); } else go('foryou'); });
(window.requestIdleCallback || (f => setTimeout(f, 60)))(() => loadData());
armInvite();
if (P.registered && !thread('crew')) setTimeout(deliverWelcome, 900);
if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.CREW_TEST) window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
})();
