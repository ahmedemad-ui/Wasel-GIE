// 0.1.45: the start screen, Legacy (past participants), the Import, and who sees what.
// Loaded before app.js; everything here runs only after the app starts. The data bridge checks every rule again on Google's side.
const LG_BASE = [['AI', 'aiiot', 'EG', 'Egypt AI & IoT', 'Graduation projects, STEM schools and startups, season by season.'], ['UW', 'spna', 'EG', 'Underwater Robotics', 'Students who built and piloted their own underwater robots.'], ['GR', 'gr', 'EG', 'Ground Robotics', 'Teams that built ground robots for Minesweepers and Metal Monsters.'], ['FN', 'fanni', 'EG', 'Fanni Mobtaker', 'Technical and applied technology school students with their own inventions.'], ['AFC', 'afc', 'AE', 'Arab FinTech Challenge', 'Fintech startups and university teams from across the Arab world.'], ['DT', 'dt', 'EG', 'Deep Tech Geeks', ''], ['WA', 'spwa', 'AE', 'SeaPerch West Asia', 'School teams from the UAE and the Gulf, since 2021.'], ['UAI', 'uaeaiiot', 'AE', 'UAE AI & IoT', 'Schools, universities and startups from every emirate, since 2022.'], ['HACK', 'hack', 'AE', 'UAE Hackathon', ''], ['NASA', 'nasa', 'AE', 'NASA Space Apps UAE', 'Hackathon teams from Dubai, Sharjah, Al Ain and Muscat, since 2024.'], ['SAFE', 'safe', 'AE', 'Safe AI Cup', '']];
let LPROJ_ = null;
Object.defineProperty(window, 'LPROJ', { get() {
  if (LPROJ_) return LPROJ_; LPROJ_ = LG_BASE.map(([lg, b, c, name, desc]) => { const q = ALL_PROJECTS.find((x) => x.id === b); const id = 'lg-' + lg; const p = { ...q, id, base: b, lg, c, name, desc: desc || q.hint, tab: 'legacy:' + lg, legacy: null, pack: null, judges: false }; if (lg === 'UW') Object.assign(p, { logo: 'assets/logos/uwr.png', edition: '', guide: null, hint: 'Students build and pilot their own underwater robots, then compete in the pool.', stats: [] }); PCOLOR[id] = lg === 'FN' ? '#A8761F' : PCOLOR[b]; A.icons[id] = A.icons[b]; LOGO_WH[id] = lg === 'UW' ? [1200, 341] : LOGO_WH[b]; return p; });
  return LPROJ_;
} });
// The small mark of a program: the symbol of its own logo on a white tile, clear at any size.
const mark = (p, n = 34) => `<span class="pmk" style="width:${n}px;height:${n}px"><img src="assets/marks/${p.lg}.png" alt="" draggable="false"></span>`;
const lgp = (code) => window.LPROJ.find((p) => p.lg === code);
const GROUPS = [['L', 'Legacy', ''], ['P', 'Potential participants', 'participant'], ['S', 'Potential partners', 'sponsor'], ['J', 'Potential judges', 'judge']];
// One line under every card: who these people are and why we write to them.
const GROUP_D = { L: 'They joined us in past editions. We stay in touch, and invite them to join again.', P: 'They have not taken part with us yet. We invite them to join the next edition.', S: 'Companies and organizations we invite to become partners and support our projects.', J: 'Professors and industry experts we invite to judge our projects.' };
const SIDE_SEC = { sponsor: 'S', participant: 'P', judge: 'J' };
const NRT = 'Not recorded';
function legState() { return { me: null, owner: false, access: null, rows: {}, stamp: {}, sent: {}, stats: {}, n: {}, options: {}, uploads: [], ver: 0, page: '', f: {}, sel: new Set(), pageN: 150, dash: 'All', df: {}, ready: null }; }
function legReset() { S.lg = legState(); LGM.clear(); }
const LGM = new Map(); // people of each program, kept until its rows change
const sees = (k) => (isOloUser() ? k !== 'L' : !S.lg.me || S.lg.me[k] !== false) && !(k === 'L' && S.lg.ready === false);
const homeView = () => (isOloUser() ? 'country' : 'start');

// ---------- data ----------
async function legAccess() {
  if (isOloUser() || !W.legacy) return;
  try { const r = await W.legacy({ action: 'accessGet' }); const was = JSON.stringify(S.lg.me); S.lg.me = r.me; S.lg.owner = r.owner; if (r.access) S.lg.access = r.access; if (was !== JSON.stringify(r.me)) { S.lg.changed = true; if (!r.me.L) { if (W.legCopyForget) W.legCopyForget().catch(() => {}); S.lg.live = {}; S.lg.rows = {}; S.lg.sent = {}; LGM.clear(); S.lg.ver++; } } } catch (e) { if (/Unknown action/.test(e.message)) S.lg.ready = false; else if (/NOT_SIGNED_IN/.test(e.message)) throw e; }
}
// The light sync: counts, uploads, and the Legacy people we wrote to. Returns true when something changed.
async function legRefresh(strict) {
  if (isOloUser() || !W.legacy || !S.lg.me || !S.lg.me.L) { const c = S.lg.changed; S.lg.changed = false; return !!c; }
  try {
    const r = await W.legacy({ action: 'legacySync' }); S.lg.ready = true; const sig = JSON.stringify([r.sent, r.uploads, r.n, r.stamp, r.options]); const diff = sig !== S.lg.sig || S.lg.changed; S.lg.sig = sig; S.lg.changed = false;
    const waiting = new Set(S.lg.uploads.filter((u) => u.state === 'waiting').map((u) => u.id)); const first = !S.lg.synced; const mine = Object.fromEntries(S.lg.uploads.map((u) => [u.id, u.state]));
    Object.assign(S.lg, { sent: r.sent, stats: r.stats, n: r.n, options: r.options || {}, uploads: r.uploads || [], synced: true, stampNow: r.stamp }); WNORM.setOptions(S.lg.options); if (diff) { LGM.clear(); IDX = null; S.lg.ver++; }
    if (S.lg.owner) { const fresh = S.lg.uploads.filter((u) => u.state === 'waiting' && u.by.toLowerCase() !== OWNER_EMAIL && !waiting.has(u.id)); if (fresh.length) { const u = fresh[fresh.length - 1]; const t = fresh.length === 1 ? `${shortName(u.by)} uploaded "${u.file}": ${u.n} rows, ${pctOf(u)} passed every check.` : `${fresh.length} Legacy sheets are waiting for your approval.`; W.notify({ title: 'Wasel: approval needed', body: t }).catch(() => {}); if (!first) toast(t, 8000); } }
    else if (!first) for (const u of S.lg.uploads) if (mine[u.id] && mine[u.id] !== u.state && ['approved', 'partly', 'returned'].includes(u.state)) { const t = u.state === 'returned' ? `"${u.file}" was sent back with a note. See Legacy > Uploads.` : `"${u.file}" was approved: ${u.added} people added.`; toast(t, 8000); W.notify({ title: 'Wasel: your Legacy sheet', body: t }).catch(() => {}); }
    for (const c of Object.keys(S.lg.rows)) if ((r.stamp[c] || 0) !== (S.lg.stamp[c] || 0)) await legLoad(c);
    setTimeout(legWarm, 1500); return diff;
  } catch (e) { if (/LEGACY_NOT_READY|Unknown action/.test(e.message)) { S.lg.ready = false; return true; } if (/Access denied/.test(e.message)) { S.lg.me = { ...S.lg.me, L: false }; if (W.legCopyForget) W.legCopyForget().catch(() => {}); S.lg.rows = {}; S.lg.live = {}; LGM.clear(); return true; } if (strict) throw e; return false; }
}
const pctOf = (u) => (u.n ? `${Math.floor((u.ok / u.n) * 1000) / 10}%` : '0%');
// Rows of one program, straight from the sheet. The copy on this computer is renewed with them.
async function legLoad(c) {
  const H = S.lg.h || (S.lg.h = {}); let r = await W.legacy({ action: 'legacyLoad', p: c, gz: true, have: S.lg.rows[c] ? H[c] || '' : '' }); if (r.same) r = { ...r, rows: S.lg.rows[c] }; H[c] = r.h || '';
  const same0 = S.lg.rows[c] && (r.rows === S.lg.rows[c] || JSON.stringify(S.lg.rows[c]) === JSON.stringify(r.rows)); S.lg.stamp[c] = r.stamp || 0; (S.lg.live || (S.lg.live = {}))[c] = true;
  if (!same0) { S.lg.rows[c] = r.rows; LGM.delete('lg-' + c); IDX = null; S.lg.ver++; }
  if (r.rows.length > 1) { const st = S.lg.stats[c], s = { ...legCount(c), stamp: r.stamp || 0 }; const same = st && Object.keys(s).every((k) => st[k] === s[k]); S.lg.stats[c] = s; if (S.lg.owner && !same) W.legacy({ action: 'legacyStats', p: c, stats: s }).catch(() => {}); }
  if (W.legCopySet) W.legCopySet({ p: c, data: { rows: r.rows, h: H[c], stamp: r.stamp || 0, n: S.lg.n[c] || 0, at: Date.now() } }).catch(() => {}); return !same0;
}
const legLoaded = (p) => !!S.lg.rows[p.lg];
const LGB = {};
const legCode = (p) => (typeof p === 'string' ? p : p.lg);
// Fresh rows: needed before anything is sent, imported or approved.
async function legFresh(p) { const c = legCode(p); if (S.lg.rows[c] && S.lg.live && S.lg.live[c]) return; if (!LGB[c]) LGB[c] = legLoad(c).finally(() => { delete LGB[c]; }); return LGB[c]; }
// Rows to look at: the copy on this computer opens at once, then it is compared with the sheet in the background.
async function legEnsure(p) {
  const c = legCode(p); if (S.lg.rows[c]) return; let k = null; try { k = W.legCopyGet ? await W.legCopyGet(c) : null; } catch {} if (S.lg.rows[c]) return;
  if (!k || !Array.isArray(k.rows) || !k.rows.length) { await legQuick(true); if (S.lg.rows[c]) { legBack([c]); return; } return legFresh(c); }
  S.lg.rows[c] = k.rows; (S.lg.h || (S.lg.h = {}))[c] = k.h || ''; S.lg.stamp[c] = k.stamp || 0; LGM.delete('lg-' + c); IDX = null; S.lg.ver++;
  legBack([c]);
}
// 0.1.51: a computer with no copy yet asks for every program at once, packed, the moment someone signs in. It does not wait for a page to be opened.
function legQuick(now) {
  const lg = S.lg; if (lg.quick) return lg.quick; if (!W.legacy || isOloUser()) return Promise.resolve();
  return (lg.quick = (async () => {
    try { if (!now && W.legCopyGet && await W.legCopyGet('AFC')) return; const r = await W.legacy({ action: 'legacyAll' }); if (lg !== S.lg || !r) return;
      for (const c of Object.keys(r)) { const z = r[c]; if (!z || !Array.isArray(z.rows) || z.rows.length < 2 || lg.rows[c]) continue; lg.rows[c] = z.rows; (lg.h || (lg.h = {}))[c] = z.h; lg.stamp[c] = z.stamp || 0; LGM.delete('lg-' + c); IDX = null; lg.ver++; if (W.legCopySet) W.legCopySet({ p: c, data: { rows: z.rows, h: z.h, stamp: z.stamp || 0, n: z.rows.length - 1, at: Date.now() } }).catch(() => {}); }
    } catch {} // an older bridge: the programs are read one by one, as before
  })());
}
// Right after sign-in, quietly: programs with no copy here, or whose sheet changed since, are fetched one by one; then the counts are prepared.
async function legWarm() {
  if (S.lg.warm || !S.lg.synced || !S.lg.me || !S.lg.me.L) return; S.lg.warm = true; const lg = S.lg;
  for (const p of window.LPROJ) { const c = p.lg; if (!lg.n[c] || lg !== S.lg) continue; try { if (!lg.rows[c]) { const k = W.legCopyGet ? await W.legCopyGet(c) : null; if (k && Array.isArray(k.rows) && k.rows.length && (k.stamp || 0) === ((lg.stampNow || {})[c] || 0) && k.n === lg.n[c] && Date.now() - k.at < 432e5) { lg.rows[c] = k.rows; (lg.h || (lg.h = {}))[c] = k.h || ''; lg.stamp[c] = k.stamp || 0; LGM.delete('lg-' + c); IDX = null; lg.ver++; } else await legFresh(c); } await new Promise((r) => setTimeout(r, 60)); if (lg === S.lg && lg.rows[c]) legContacts(p); } catch {} await new Promise((r) => setTimeout(r, 120)); }
}
// A page opened from the copy is compared with the sheet once, in the background.
function legBack(codes) { const T = S.lg.tried || (S.lg.tried = new Set()); for (const c of codes) if (S.lg.rows[c] && !(S.lg.live && S.lg.live[c]) && !T.has(c)) { T.add(c); legFresh(c).then((ch) => { if (ch && S.view === 'legacy' && !S.compose) render(); }).catch(() => {}); } }
function legNeed(codes) { legBack(codes); const m = codes.filter((c) => !S.lg.rows[c]); if (!m.length) return true; if (!S.lg.busy && !S.lg.err) { S.lg.busy = true; Promise.all(m.map((c) => legEnsure(c))).catch((e) => { S.lg.err = e.message; }).finally(() => { S.lg.busy = false; render(); }); } return false; }
const LCOL = { org: 1, name: 2, role: 3, email: 4, phone: 5, src: 7, status: 8, note: 9 }; ['year', 'season', 'comp', 'track', 'cat', 'result', 'detail', 'orgType', 'stype', 'faculty', 'team', 'code', 'project', 'gender', 'gov', 'country', 'ministry', 'sup', 'supPhone', 'nameAr', 'orig', 'imp', 'id'].forEach((k, i) => { LCOL[k] = 11 + i; });
const legObj = (r, row) => { const o = { row }; for (const k in LCOL) o[k] = r[LCOL[k]] || ''; if (o.org === NRT) o.org = ''; return o; };
function legContacts(p) {
  const hit = LGM.get(p.id); if (hit) return hit; const c = p.lg, sent = S.lg.sent[c] || {}, full = S.lg.rows[c]; const list = [];
  if (full) for (let i = 1; i < full.length; i++) { let r = full[i]; if (!r || (!r[2] && !r[4])) continue; const t = sent[i + 1]; if (t && t[4] === r[4]) { r = r.slice(); r[8] = t[8]; r[9] = t[9]; } list.push(legObj(r, i + 1)); }
  else for (const k of Object.keys(sent)) list.push(legObj(sent[k], +k));
  // One status for each email: whoever wrote to it, from whichever row.
  const by = new Map(); for (const x of list) { const e = x.email || (x.phone ? 'tel:' + x.phone.replace(/\D/g, '') : ''); if (!e) continue; const o = by.get(e); const tch = (x.status && x.status !== 'لسه متبعتلوش') || x.note; if (!o) by.set(e, { x, tch, n: new Set([WNORM.firstOf(x.name)]) }); else { o.n.add(WNORM.firstOf(x.name)); if (tch && !o.tch) { o.x = x; o.tch = tch; } else if (!o.tch && x.row < o.x.row) o.x = x; } }
  const out = WNORM.people(list).map((q, i) => {
    // Boy or girl is one answer for the person, wherever it was recorded.
    const gd = (q.rows.find((x) => x.gender && x.gender !== NRT) || {}).gender; if (gd) q.rows.forEach((x) => { x.gender = gd; });
    const m = q.main; const e = q.email || (q.phone ? 'tel:' + q.phone.replace(/\D/g, '') : 'id:' + (m.id || i)); const own = by.get(q.email || (q.phone ? e : '')) || { x: m, n: new Set() }; const o = own.x; const note = o.note || ''; const cyc = cycleOf(note);
    return { p, key: `${e}|${WNORM.firstOf(m.name)}|${m.id || m.row}`, row: o.row, sponsor: false, judge: false, org: m.org || (q.rows.find((x) => x.org) || {}).org || '', name: m.name, role: m.role === NRT ? '' : m.role, email: e, noEmail: !q.email, phone: q.phone, why: '', source: m.src, status: (o.status || 'لسه متبعتلوش').trim(), note, cyc, prevTag: prevTagOf(note), bounced: /BOUNCED/i.test(cyc), isNew: false, date: null, via: '', grade: '', fit: null, team: m.team || (p.lg === 'FN' ? m.project : ''), result: m.result, pyear: m.year === NRT ? '' : m.year === 'Before 2023' ? 'a past edition' : m.season || m.year, parts: q.rows, years: q.years, shared: own.n.size > 1 && q.email && [...own.n].some((z) => z && !/[\u0621-\u064a]/.test(z)) && own.n.size > 2, main: m };
  });
  // Took part, but nobody wrote the name of the university or school. Startups have none, and the NASA sheet never asked for it.
  if (c !== 'NASA') for (const x of out) { if (x.org || x.parts.some((r) => r.orgType === 'Startup')) continue; for (const r of x.parts) r.q = r.orgType === 'University' || r.orgType === 'School' ? '?' + r.orgType : '?'; }
  legSeasons(c, out);
  const yv = (x) => (/^\d{4}$/.test(x.main.year) ? +x.main.year : x.main.year === 'Before 2023' ? 2022.5 : 0); out.sort((a, b) => !a.name - !b.name || yv(b) - yv(a));
  LGM.set(p.id, out); return out;
}
// Legacy people we already wrote to (for replies, and to warn before writing twice).
function legSent() { if (!S.lg || !S.lg.me || !sees('L')) return []; const out = []; for (const c of Object.keys(S.lg.sent)) { const p = lgp(c); if (p) out.push(...legContacts(p).filter((x) => x.note && !x.noEmail)); } return out; }
// "You joined us in 2025 with team Baymax, and your team was among the winners."
// When people were picked with filters on, the sentence is about the participation that matched (the year they won, for example).
function legPast(x) { const h = S.lg.hits && S.lg.hits.get(x.key); const m = (h && (x.parts || []).find((r) => r.id === h)) || x.main || {}; const y = m.season && m.year !== NRT ? `in the ${m.season} season` : /^\d{4}$/.test(m.year) ? `in ${m.year}` : 'in a past edition'; const comp = m.comp && m.comp !== NRT ? ` for ${m.comp}` : ''; const t = m.team ? ` with team ${m.team}` : x.p.lg === 'FN' && m.project ? ` with your project ${m.project}` : ''; const w = m.result === 'Winner' ? ', and your team was among the winners' : m.result === 'Finalist' ? ', and your team made it to the final' : ''; return `You joined us ${y}${comp}${t}${w}.`; }
function legCount(c) { const l = legContacts(lgp(c)); const t = new Set(); for (const x of l) for (const r of x.parts) { const k = teamOf(r); if (k) t.add(k); } const u = new Set(), h = new Set(); for (const x of l) for (const r of x.parts) if (r.org && r.org !== NRT) (r.orgType === 'University' ? u : r.orgType === 'School' ? h : new Set()).add(r.org); return { uni: u.size, sch: h.size, people: l.length, teams: t.size, back: l.filter((x) => x.years.length > 1).length, parts: l.reduce((a, x) => a + x.parts.length, 0) }; }
const teamOf = (r) => (r.code ? `${r.year}|${r.code}` : r.team ? `${r.year}|${r.comp}|${WNORM.teamKey(r.team)}` : '');

// ---------- start ----------
const ARROW = '<span style="width:40px;height:40px;border-radius:50%;background:#1E2426;display:flex;align-items:center;justify-content:center;flex-shrink:0"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>';
// A total only when every program in it is counted: a part of the total would read as the whole.
function legTotals(codes) { const o = { people: 0, teams: 0, back: 0 }; const on = codes.filter((c) => S.lg.n[c]); if (!on.length) return null; for (const c of on) { const s = S.lg.stats[c]; if (!s) return null; o.people += s.people; o.teams += s.teams; o.back += s.back; } return o; }
const legParts = (codes) => codes.reduce((a, c) => a + (S.lg.n[c] || 0), 0);
const num = (v) => (v === null || v === undefined ? '—' : fmtNum(v));
function vStart() {
  const cnt = (side) => (S.tabs ? uniqCount(PROJECTS.flatMap(contactsOf).filter((x) => !x.bounced && sideOf(x) === side)) : null); const t = legTotals(LG_BASE.map((x) => x[0])); const np = PROJECTS.length;
  const D = { L: ['#1B1813', '#D9B26A', 'PAST EDITIONS', GROUP_D.L, t ? [[num(t.people), 'People', ''], [num(t.teams), 'Teams', ''], [num(t.back), 'Returning', '#8A5F0C']] : [[num(legParts(LG_BASE.map((x) => x[0]))), 'Participations', '']]], P: ['#0D181D', '#7FC8DC', 'NEXT EDITION', GROUP_D.P, [[num(cnt('participant')), 'Contacts', ''], [np, 'Projects', '']]], S: ['#0F1B17', '#9FD3B4', 'PARTNERS', GROUP_D.S, [[num(cnt('sponsor')), 'Contacts', ''], [np, 'Projects', '']]], J: ['#17131F', '#B9A6EE', 'THE PANEL', GROUP_D.J, [[num(cnt('judge')), 'Contacts', ''], [np, 'Projects', '']]] };
  const g = GROUPS.filter(([k]) => sees(k)); const w = S.lg.owner ? S.lg.uploads.filter((u) => ['waiting', 'partly'].includes(u.state)).length : 0;
  const cards = g.map(([k, n]) => { const [bg, ac, tag, d, st] = D[k]; const hid = S.lg.owner && S.lg.access && S.lg.access.all[k] === false; return `<button class="card brk lift" data-l="group" data-v="${k}" style="overflow:hidden;display:flex;flex-direction:column;color:#1E2426;text-align:left;padding:0;cursor:pointer;font:inherit">
<div class="hero-grid" style="position:relative;width:100%;aspect-ratio:8/5;background-color:${bg};overflow:hidden"><div class="scan"></div>${window.LGART[k]}<span class="mono" style="position:absolute;left:16px;top:14px;font-size:10.5px;color:${ac};letter-spacing:1.4px;border:1px solid ${ac};border-radius:5px;padding:3px 8px;background:${bg}">${tag}</span>${hid ? '<span class="chip" style="position:absolute;right:14px;top:13px;background:#FBEED5;color:#7A4B00">Hidden from the team</span>' : ''}</div>
<div style="padding:20px 22px;display:flex;flex-direction:column;gap:14px;flex:1;width:100%;box-sizing:border-box"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h2 class="sg" style="margin:0;font-size:23px;line-height:1.15;font-weight:700;letter-spacing:-.6px">${n}</h2>${ARROW}</div><p style="margin:0;font-size:13.5px;line-height:1.55;color:#4B5457;flex:1">${d}</p>
<div style="display:flex;flex-wrap:wrap;gap:10px 24px;border-top:1px dashed #D5DADB;padding-top:14px">${st.map(([v, l, c]) => `<div><div class="mono" style="font-size:20px;font-weight:600;${c ? `color:${c}` : ''}">${v}</div><div class="label" style="font-size:10px">${l}</div></div>`).join('')}</div></div></button>`; }).join('');
  return `<div class="grid-bg" style="flex:1;display:flex;flex-direction:column;overflow:auto">${topbar('start')}<main style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px;padding:32px">
<div style="text-align:center"><div class="label">Choose a group</div><h1 class="sg" style="margin:12px 0 8px;font-size:42px;letter-spacing:-1.2px;line-height:1.1">Who are we reaching today?</h1><p style="margin:0;font-size:16px;color:#4B5457">Pick a group, then the region, then the project.</p></div>
${w ? `<button class="btn btn-s" data-l="page" data-v="uploads" style="border-color:#E0A940;background:#FBF3E2">${ic('flag', 15, '#7A4B00')}${w} Legacy sheet${w === 1 ? ' is' : 's are'} waiting for your approval</button>` : ''}
${g.length ? `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,${g.length < 4 ? '330px' : '1fr'}));justify-content:center;gap:20px;width:100%;max-width:1320px">${cards}</div>` : emptyState('Nothing is open for you yet', 'Ask Ahmed to open a section for your email.')}
${sees('L') ? '<a data-l="page" data-v="dash" style="font-size:14px;font-weight:500">Or open the Legacy dashboard →</a>' : ''}</main></div>`;
}

// ---------- Legacy: country and program ----------
const legWrap = (crumb, body, cls = '', st = '') => `<div class="${cls} grid-bg" style="flex:1;display:flex;flex-direction:column;overflow:hidden;${st}">${topbar('legacy', crumb)}${body}</div>`;
const pcStyle = (p) => `--pc:${PCOLOR[p.id]};--pct:${tint(PCOLOR[p.id], 0.07)};--pct2:${tint(PCOLOR[p.id], 0.14)}`;
const TAGS = { AI: ['Graduation projects', 'STEM schools', 'Startups'], UW: ['SeaPerch', 'UWR', 'MATE'], GR: ['Minesweepers', 'Metal Monsters'], FN: ['Smart systems', 'Art and design', 'Industrial', '+4 more'], WA: ['Middle School', 'High School', 'Open Class'] };
const legTabs = (on) => { const w = S.lg.uploads.filter((u) => ['waiting', 'partly'].includes(u.state)).length; return `<div class="seg">${[['', 'Programs'], ['dash', 'Dashboard'], ['uploads', S.lg.owner ? `Approvals${w ? ` · ${w}` : ''}` : 'My uploads']].map(([v, t]) => `<button class="${on === v ? 'on' : ''}" data-l="page" data-v="${v}">${t}</button>`).join('')}</div>`; };
// 0.1.46: Legacy opens on Egypt / UAE, like the other sections.
function vLegCountry() {
  const card = (code) => { const r = REGION[code]; const ps = window.LPROJ.filter((p) => p.c === code); const t = legTotals(ps.map((p) => p.lg)); const n = legParts(ps.map((p) => p.lg)); const on = ps.filter((p) => S.lg.n[p.lg]).length;
    const st = t ? [[fmtNum(t.people), 'People', ''], [fmtNum(t.teams), 'Teams', '#1F6B3A'], [fmtNum(t.back), 'Returning', '#8A5F0C']] : [[fmtNum(n), 'Participations', '']];
    return `<button class="card brk lift lgcc" data-l="lc" data-v="${code}"><div class="hero-grid" style="position:relative;height:220px;background-color:${r.bg};overflow:hidden"><div class="scan"></div><div class="art" style="position:absolute;right:-20px;bottom:-6px;width:560px;height:200px">${r.art}</div><div style="position:absolute;left:24px;top:22px;display:flex;align-items:center;gap:10px">${flag(code, 36, 24)}<span class="mono" style="font-size:11px;color:${r.acc};letter-spacing:1.5px;border:1px solid ${r.acc}55;border-radius:5px;padding:3px 8px">${code} · ${ps.length} PROGRAMS</span></div></div>
<div style="padding:24px 28px;display:flex;flex-direction:column;gap:18px"><div style="display:flex;justify-content:space-between;align-items:center"><div class="sg" style="font-size:30px;font-weight:700;letter-spacing:-.8px">${r.name}</div>${ARROW}</div><div style="display:flex;gap:8px;flex-wrap:wrap">${[...ps].sort((x, y) => (S.lg.n[y.lg] ? 1 : 0) - (S.lg.n[x.lg] ? 1 : 0)).map((p) => `<span title="${esc(p.name)}" style="${S.lg.n[p.lg] ? '' : 'opacity:.5'}">${mark(p, 44)}</span>`).join('')}</div>
<div style="display:flex;gap:32px;border-top:1px dashed #D5DADB;padding-top:16px"><div><div class="mono" style="font-size:22px;font-weight:600">${on}</div><div class="label">With data</div></div>${st.map(([v, l, c]) => `<div><div class="mono" style="font-size:22px;font-weight:600;${c ? `color:${c}` : ''}">${v}</div><div class="label">${l}</div></div>`).join('')}</div></div></button>`; };
  return `<div class="grid-bg" style="flex:1;display:flex;flex-direction:column;overflow:auto">${topbar('legacy')}<main style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:34px;padding:24px"><div style="text-align:center"><div class="label">Legacy · Choose a region</div><h1 class="sg" style="margin:12px 0 8px;font-size:42px;letter-spacing:-1.2px">Who has been with us before?</h1><p style="margin:0;font-size:16px;color:#4B5457">${GROUP_D.L}</p></div><div style="display:flex;gap:28px;flex-wrap:wrap;justify-content:center">${card('EG')}${card('AE')}</div><a data-l="page" data-v="dash" style="font-size:14px;font-weight:500">Or open the Legacy dashboard →</a></main></div>`;
}
function vLegacy() {
  if (!sees('L')) return vStart();
  const pg = S.lg.page; if (pg === 'country') return vLegCountry(); if (pg === 'people') return vLegPeople(); if (pg === 'dash') return vLegDash(); if (pg === 'uploads') return vUploads(); if (pg === 'approve') return vApprove(); if (pg === 'import') return vImport();
  const c = S.country, r = REGION[c], ps = window.LPROJ.filter((p) => p.c === c); const t = legTotals(ps.map((p) => p.lg));
  const cards = [...ps].sort((a, b) => (S.lg.n[b.lg] ? 1 : 0) - (S.lg.n[a.lg] ? 1 : 0)).map((p) => { const s = S.lg.stats[p.lg], n = S.lg.n[p.lg] || 0; return `<div class="card brk lift pcard" data-l="prog" data-v="${p.lg}" style="padding:20px;display:flex;flex-direction:column;gap:14px;cursor:pointer;${pcStyle(p)}"><div style="display:flex;justify-content:space-between;align-items:flex-start">${logo(p, 60)}<span class="ptile" style="width:32px;height:32px;border-radius:8px;display:flex;align-items:center;justify-content:center">${icon(p.id, 18, PCOLOR[p.id])}</span></div>
<div><div class="sg" style="font-size:20px;font-weight:700">${esc(p.name)}</div><p style="margin:6px 0 0;font-size:13.5px;line-height:1.55;color:#4B5457;min-height:42px">${esc(p.desc)}</p></div><div style="display:flex;flex-wrap:wrap;gap:6px;flex:1;align-content:flex-start">${(TAGS[p.lg] || []).map((x) => `<span class="chip pcs">${x}</span>`).join('')}</div>
<div style="border-top:1px dashed #E3E6E7;padding-top:12px;font-size:12.5px;color:#4B5457">${n ? (s ? `<b class="mono" style="color:#1E2426">${fmtNum(s.people)}</b> people · <b class="mono" style="color:#1E2426">${fmtNum(s.teams)}</b> teams` : `<b class="mono" style="color:#1E2426">${fmtNum(n)}</b> participations`) : 'No data yet. Import a sheet to start.'}</div></div>`; }).join('');
  return `<div class="grid-bg" style="flex:1;display:flex;flex-direction:column;overflow:auto">${topbar('legacy', 'Legacy')}<div class="hero-grid" style="position:relative;height:200px;flex-shrink:0;background-color:${r.bg};overflow:hidden;color:#fff"><div class="scan"></div><div class="art" style="position:absolute;right:40px;bottom:0;width:600px;height:210px">${r.art}</div>
<div style="position:absolute;left:40px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;gap:12px"><div style="display:flex;align-items:center;gap:12px">${flag(c, 42, 28)}<span class="mono" style="font-size:11px;letter-spacing:1.6px;color:${r.acc}">LEGACY · ${c}</span></div><h1 class="sg" style="margin:0;font-size:38px;letter-spacing:-1px">${r.name}</h1>
<div style="display:flex;gap:24px;font-size:13px;color:#B7C0C2"><span><b class="mono" style="color:#fff">${ps.filter((p) => S.lg.n[p.lg]).length}</b> program${ps.filter((p) => S.lg.n[p.lg]).length === 1 ? '' : 's'} with data</span>${t ? `<span><b class="mono" style="color:#fff">${fmtNum(t.people)}</b> people</span><span><b class="mono" style="color:#9FE3C2">${fmtNum(t.teams)}</b> teams</span><span><b class="mono" style="color:${r.acc}">${fmtNum(t.back)}</b> joined more than one season</span>` : ''}</div></div></div>
<main style="padding:22px 40px 32px;display:flex;flex-direction:column;gap:18px"><div class="lghdr">${legTabs('')}<button class="btn btn-p" data-l="import">Import a sheet</button></div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:18px">${cards}</div></main></div>`;
}

// ---------- people and filters ----------
// Each filter: key, label, "all" text, and where the value is. Row filters must match on the same participation.
function legFilters(c) {
  const D = WNORM.DETAILS[c]; const f = []; const has = (k) => D.find((d) => d.key === k); const add = (k, l, a) => f.push({ k, l, a });
  if (has('comp')) add('comp', 'Competition', 'All competitions'); if (has('track')) add('track', 'Track', 'All tracks'); if (has('cat')) add('cat', 'Category', 'All categories'); add('orgType', 'University / school', 'All types'); if (has('stype')) add('stype', 'School type', 'All school types'); f.push({ k: 'org', l: 'Institution', a: 'Type a name', text: true });
  add('year', 'Year', 'All years'); add('result', 'Result', 'All results'); add('gender', 'Boys / girls', 'Both'); add('role', 'Role', 'All roles'); add('gov', WNORM.AE_PROG.has(c) ? 'Emirate' : 'Governorate', WNORM.AE_PROG.has(c) ? 'All emirates' : 'All governorates'); add('country', 'Country', 'All countries'); if (has('ministry')) add('ministry', 'Ministry team', 'All teams'); f.push({ k: 'sup', l: 'Supervisor', a: 'Type a name', text: true });
  f.push({ k: 'st', l: 'Email status', a: 'Any status', fix: [['new', 'Not sent yet'], ['sent', 'Sent'], ['replied', 'Replied'], ['bounced', 'Email no longer works'], ['noemail', 'No email, phone only']], person: true }); f.push({ k: 'back', l: 'New or returning', a: 'Everyone', fix: [['y', 'Returning: joined two seasons or more'], ['n', 'Joined one season']], person: true });
  return f;
}
const ORDER = { year: (a, b) => String(b).localeCompare(String(a)), result: (a, b) => WNORM.RESULTS.indexOf(b) - WNORM.RESULTS.indexOf(a) };
// The words for a missing name. Shown on screen only: never counted as an institution and never part of an email.
const QL = { '?University': 'University (name not provided)', '?School': 'School (name not provided)', '?': 'Name not provided' };
const orgL = (r) => (r.org && r.org !== NRT ? r.org : QL[r.q] || '');
const vof = (r, k) => (k === 'org' ? r.org : k === 'year' && r.est ? r.est : r[k]) || NRT;
function legOpts(p) { const l = legContacts(p); const hit = l.opts; if (hit) return hit; const o = {}; for (const f of legFilters(p.lg)) { if (f.fix) continue; const m = new Map(); for (const x of l) { const s = new Set(); for (const r of x.parts) s.add(f.k === 'sup' ? r.sup : vof(r, f.k)); for (const v of s) if (v) m.set(v, (m.get(v) || 0) + 1); } const e = [...m]; e.sort((a, b) => (a[0] === NRT) - (b[0] === NRT) || (ORDER[f.k] ? ORDER[f.k](a[0], b[0]) : b[1] - a[1])); o[f.k] = e; } l.opts = o; return o; }
// Is this filter worth showing? Only when it has two known answers or more to choose between.
function legUseful(l, z, o) { if (z.k === 'st') return l.some((x) => !x.noEmail); if (z.fix) return true; if (z.k === 'orgType' && l.some((x) => x.parts[0].q)) return true; const n = (o[z.k] || []).filter(([v]) => v !== NRT).length; return z.text ? n > 0 : n > 1; }
const legFits = (r, kf) => kf.every(([k, v]) => (k === 'org' || k === 'sup' ? vof(r, k) === v || WNORM.key(r[k] || '').includes(WNORM.key(v)) : v[0] === '+' && k === 'result' ? vof(r, k) !== NRT && WNORM.RESULTS.indexOf(vof(r, k)) >= WNORM.RESULTS.indexOf(v.slice(1)) : v[0] === '?' && k === 'orgType' ? r.q === v : vof(r, k) === v));
// For every filter: each value, with the people left when all the other filters stay on. n people, o institutions, t teams.
function legFacets(l, f, q, F) {
  const on = Object.entries(f).filter(([, v]) => v), per = on.filter(([k]) => k === 'st' || k === 'back'), row = on.filter(([k]) => k !== 'st' && k !== 'back').map(([k, v]) => [k, v, k === 'org' || k === 'sup' ? WNORM.key(v) : '']); const M = {}; for (const z of F) M[z.k] = new Map();
  const base = q ? new Set(legMatch(l, {}, q).map((z) => z.x)) : null; const pv = (x, k) => (k === 'st' ? stOf(x) : x.years.length > 1 ? 'y' : 'n'); const get = (k, v) => M[k].get(v) || M[k].set(v, { n: 0, o: new Set(), t: new Set(), last: null }).get(v);
  const fits = (r, [k, v, n]) => (k === 'org' || k === 'sup' ? vof(r, k) === v || (n && WNORM.key(r[k] || '').includes(n)) : v[0] === '+' && k === 'result' ? vof(r, k) !== NRT && WNORM.RESULTS.indexOf(vof(r, k)) >= WNORM.RESULTS.indexOf(v.slice(1)) : v[0] === '?' && k === 'orgType' ? r.q === v : vof(r, k) === v);
  const rk = F.filter((z) => z.k !== 'st' && z.k !== 'back').map((z) => z.k), pk = F.filter((z) => z.k === 'st' || z.k === 'back').map((z) => z.k);
  for (const x of l) { if (base && !base.has(x)) continue; const bad = per.filter(([k, v]) => pv(x, k) !== v).map((z) => z[0]); if (bad.length > 1) continue; let hit = false;
    for (const r of x.parts) { let miss = '', many = false; for (const c of row) if (!fits(r, c)) { if (miss) { many = true; break; } miss = c[0]; } if (many) continue; if (!miss) hit = true; if (bad.length) continue;
      for (const k of miss ? [miss] : rk) { if (!M[k]) continue; const v = k === 'sup' ? r.sup : vof(r, k); if (!v) continue; const e = get(k, v); if (e.last !== x) { e.last = x; e.n++; } if (k === 'orgType') { if (r.org && r.org !== NRT) e.o.add(r.org); const t = teamOf(r); if (t) e.t.add(t); if (r.q) { const e2 = get(k, r.q); if (e2.last !== x) { e2.last = x; e2.n++; } } } } }
    if (hit) for (const k of bad.length ? bad : pk) if (M[k]) get(k, pv(x, k)).n++; }
  return M;
}
const stOf = (x) => (x.noEmail ? (x.phone ? 'noemail' : 'none') : x.bounced ? 'bounced' : replyAnywhere(x) || ['رد', 'مهتم', 'مش مهتم'].includes(x.status) ? 'replied' : x.status === 'اتبعت' ? 'sent' : 'new');
// People that match, each with the participation that matched (hit).
function legMatch(list, f, q) {
  const row = [], per = []; for (const [k, v] of Object.entries(f)) { if (!v) continue; (k === 'st' || k === 'back' ? per : row).push([k, v]); } const nq = q ? WNORM.key(q) : ''; const txt = row.filter(([k]) => k === 'org' || k === 'sup').map(([k, v]) => [k, v, WNORM.key(v)]); const eq = row.filter(([k]) => k !== 'org' && k !== 'sup'); const out = [];
  for (const x of list) {
    let hit = null; for (const r of x.parts) { let ok = true; for (const [k, v] of eq) if (v[0] === '+' && k === 'result' ? WNORM.RESULTS.indexOf(vof(r, k)) < WNORM.RESULTS.indexOf(v.slice(1)) || vof(r, k) === NRT : v[0] === '?' && k === 'orgType' ? r.q !== v : vof(r, k) !== v) { ok = false; break; } if (ok) for (const [k, v, n] of txt) if (vof(r, k) !== v && !(n && WNORM.key(r[k] || '').includes(n))) { ok = false; break; } if (ok) { hit = r; break; } } if (!hit) continue;
    let ok = true; for (const [k, v] of per) { if (k === 'st' && stOf(x) !== v) ok = false; if (k === 'back' && (x.years.length > 1) !== (v === 'y')) ok = false; } if (!ok) continue;
    if (nq && !(x.sk || (x.sk = WNORM.key(`${x.name} ${x.org} ${x.noEmail ? '' : x.email} ${x.phone} ${x.parts.map((r) => `${r.nameAr} ${r.team} ${r.project} ${r.code} ${r.sup}`).join(' ')}`))).includes(nq)) continue; out.push({ x, r: hit });
  } return out;
}
const RES_C = { Winner: ['#FBEED5', '#7A4B00'], Finalist: ['#E1E9F7', '#1F3F7A'], Qualified: ['#DDF1EE', '#14595A'], 'Took part': ['#EEF0F0', '#3E474A'], [NRT]: ['#F6F7F7', '#5B6568'] };
// The words people see. The sheet keeps its own.
const resL = (v) => (v === 'Took part' ? 'Participant' : v), trackL = (v) => (v === 'Graduation projects (GP)' ? 'Graduation projects' : v);
const resChip = (v) => { const c = RES_C[v] || RES_C[NRT]; return `<span class="chip" style="background:${c[0]};color:${c[1]};white-space:nowrap">${esc(resL(v || NRT))}</span>`; };
const initials2 = (n) => String(WNORM.callName(n) || '?').split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
const legWait = (p, name) => legWrap(name, S.lg.err ? `<div style="flex:1;display:flex;align-items:center;justify-content:center">${emptyState('Could not load Legacy', S.lg.err)}<button class="btn btn-s" data-l="retry">Try again</button></div>` : `<div style="flex:1;display:flex;align-items:center;justify-content:center">${emptyState('Loading past participants…', 'This can take a few seconds the first time.', 'busy')}</div>`);
function legHead(p, extra) {
  const l = legContacts(p); const s = l.count || (l.count = legCount(p.lg));
  return `<div class="phead ${LTHEME[p.lg] ? `themed lt-${p.lg}` : ''}">${LTHEME[p.lg] ? '<i class="hart"></i>' : '<div class="phead-pattern"></div>'}<div class="phead-logo">${logo(p, 72)}</div><div style="flex:1;min-width:0;position:relative"><div class="mono" style="display:flex;align-items:center;gap:8px;font-size:11px;letter-spacing:1.5px;color:rgba(255,255,255,.75)">${flag(p.c, 18, 12)} ${REGION[p.c].name.toUpperCase()} <span class="pchip">LEGACY</span></div><h1 class="sg" style="margin:8px 0 4px;font-size:30px;letter-spacing:-.7px;color:#fff">${esc(p.name)}</h1><p style="margin:0;font-size:13.5px;color:rgba(255,255,255,.8);max-width:560px">${esc(p.desc)}</p></div>
<div class="pstats" style="position:relative">${[[s.people, 'People'], [s.teams, 'Teams'], ...(s.uni ? [[s.uni, 'Universities']] : []), ...(s.sch ? [[s.sch, 'Schools']] : []), [s.back, 'Returning']].map(([v, t]) => `<button style="cursor:default" tabindex="-1"><div class="mono">${fmtNum(v)}</div><div>${t}</div></button>`).join('')}</div><div style="position:relative;display:flex;flex-direction:column;gap:8px">${extra}</div></div>`;
}
function vLegPeople() {
  const p = lgp(S.lg.p); if (!legNeed([p.lg])) return legWait(p, p.name);
  const only = S.lg.only, l = only ? grpOf(legContacts(p), only.o) : legContacts(p), f = S.lg.f, o = legOpts(p), res = legMatch(l, f, S.lg.q).map((z) => (only ? { x: z.x, r: GRP[only.o[0]](z.x, only.o[1]) || z.r } : z)), F = legFilters(p.lg); S.lg.res = res; const on = Object.values(f).filter(Boolean).length; const cap = batchCap();
  const fc = legFacets(l, f, S.lg.q, F), ppl = (n) => `${fmtNum(n)} ${n === 1 ? 'person' : 'people'}`;
  const fl = F.filter((z) => legUseful(l, z, o)).map((z) => { const v = f[z.k] || '', m = fc[z.k] || new Map();
    if (z.text) return `<label class="label">${z.l}<input class="input ${v ? 'on' : ''}" id="lf-${z.k}" data-lf="${z.k}" list="dl-${z.k}" placeholder="${z.a}" value="${esc(v)}" autocomplete="off"><datalist id="dl-${z.k}">${[...m].filter(([w]) => w && w !== NRT).sort((a, b) => b[1].n - a[1].n).slice(0, 600).map(([w, n]) => `<option value="${esc(w)}">${ppl(n.n)}</option>`).join('')}</datalist></label>`;
    // Every choice says how many people you will see with the other filters as they are now.
    const base = z.fix || o[z.k].filter(([w]) => w !== NRT).map(([w]) => [w, w]); const op = base.map(([w, t]) => [w, t, m.get(w)]).filter(([w, , n]) => n || w === v);
    const txt = ([w, t, n]) => { const c = n ? n.n : 0; if (z.k === 'orgType' && w[0] !== '?') { const u = n ? (w === 'Startup' ? n.t.size : n.o.size) : 0; const pl = { University: ['University', 'Universities'], School: ['School', 'Schools'], Startup: ['Startup', 'Startups'], 'Academy or center': ['Academy, center or club', 'Academies, centers and clubs'] }[w] || [w, w]; return u ? `${fmtNum(u)} ${u === 1 ? pl[0] : pl[1]} · ${ppl(c)}` : `${pl[1]} · ${ppl(c)}`; } return `${z.k === 'result' ? resL(t) : trackL(t)} · ${ppl(c)}`; };
    if (z.k === 'orgType') for (const w of Object.keys(QL)) { const n = m.get(w); if (n || w === v) op.push([w, QL[w], n]); }
    if (z.k === 'result' && v[0] === '+') op.push([v, v === '+Finalist' ? 'Finalists and winners' : resL(v.slice(1)) + ' or higher', { n: res.length }]);
    return `<label class="label">${z.l}<select class="input ${v ? 'on' : ''}" id="lf-${z.k}" data-lf="${z.k}"><option value="">${z.a}</option>${op.map((q) => `<option value="${esc(q[0])}" ${q[0] === v ? 'selected' : ''}>${esc(txt(q))}</option>`).join('')}</select></label>`; }).join('');
  const k2 = p.lg === 'AI' || p.lg === 'FN' ? ['Track', 'track'] : ['UW', 'GR'].includes(p.lg) ? ['Competition', 'comp'] : ['Category', 'cat']; const tl = p.lg === 'FN' ? 'Project' : 'Team';
  // A column that says the same thing on every line, or nothing at all, is not shown.
  const any = (k) => (o[k] || []).some(([v]) => v !== NRT), many = (k) => (o[k] || []).filter(([v]) => v !== NRT).length > 1; const mail = l.some((x) => !x.noEmail);
  const cut = (t, cls = '') => `<span dir="auto" class="nm tx ${cls}" title="${esc(t || '')}">${esc(t || '—')}</span>`;
  const COL = [['Name', 'minmax(150px,1.25fr)', ({ x, r }) => `<div style="display:flex;gap:10px;align-items:center"><span class="av">${esc(x.name ? initials2(x.name) : '–')}</span><div style="min-width:0"><div class="nm" dir="auto">${esc(x.name || 'Name not written')}</div><div class="sub">${esc(r.role && r.role !== NRT ? r.role : '')}${x.years.length > 1 ? `${r.role && r.role !== NRT ? ' · ' : ''}${x.years.length} seasons` : ''}</div></div></div>`],
    ['Phone', '122px', ({ x }) => `<span class="mono yr" style="font-size:12px;white-space:nowrap" dir="ltr">${esc(x.phone || '—')}</span>`],
    ['Email', mail ? 'minmax(150px,1.2fr)' : '84px', ({ x }) => { const st = stOf(x); if (x.noEmail) return '<span style="color:#5B6568">No email</span>'; const t = { sent: ['Sent', '#3E474A'], replied: ['Replied', '#1F6B3A'], bounced: ['Not working', '#8A2A1F'] }[st]; return `<div style="min-width:0"><div class="nm tx" dir="ltr" title="${esc(x.email)}">${esc(x.email)}</div>${t ? `<div class="sub" style="color:${t[1]}">${t[0]}</div>` : ''}</div>`; }],
    [tl, 'minmax(96px,.95fr)', ({ r }) => cut(p.lg === 'FN' ? r.project : r.team || r.project)],
    any('org') && [p.lg === 'FN' ? 'School' : 'University or school', 'minmax(120px,1.1fr)', ({ r }) => (r.q ? `<span class="nm tx" style="color:#5B6568" title="${QL[r.q]}">${QL[r.q]}</span>` : cut(orgL(r)))],
    any(k2[1]) && [k2[0], 'minmax(104px,.8fr)', ({ r }) => (r[k2[1]] && r[k2[1]] !== NRT ? `<span class="chip pcs" style="white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis;display:inline-block;box-sizing:border-box" title="${esc(r[k2[1]])}">${esc(trackL(r[k2[1]]))}</span>` : '—')],
    ['Year', '54px', ({ r }) => `<span class="mono yr" style="font-size:12px">${r.est ? `<span title="The list has no season. This is the closest one.">≈ ${esc(r.est)}</span>` : esc(r.year === NRT ? '—' : r.year === 'Before 2023' ? '< 2023' : r.year)}</span>`],
    many('result') && ['Result', '96px', ({ r }) => `<span>${r.result && r.result !== NRT ? resChip(r.result) : '—'}</span>`]].filter(Boolean);
  const G = `grid-template-columns:20px ${COL.map((c) => c[1]).join(' ')}`;
  const body = res.slice(0, S.lg.pageN).map((q) => { const x = q.x; return `<div class="lgt row ${S.lg.sel.has(x.key) ? 'sel' : ''}" style="${G}" data-l="open" data-v="${esc(x.key)}"><input type="checkbox" data-l="pick" data-v="${esc(x.key)}" aria-label="Select ${esc(x.name)}" ${S.lg.sel.has(x.key) ? 'checked' : ''} ${x.noEmail ? 'disabled title="No email"' : ''}>${COL.map((c) => c[2](q)).join('')}</div>`; }).join('');
  // What the list holds now, in plain numbers: people, teams, and how many universities and schools.
  const sum = (() => { const T = new Set(), W = { University: new Set(), School: new Set(), 'Academy or center': new Set() }; const kf = Object.entries(f).filter(([k, v]) => v && k !== 'st' && k !== 'back'); for (const { x } of res) for (const r of x.parts) { if (kf.length && !legFits(r, kf)) continue; const t = teamOf(r); if (t) T.add(t); if (r.org && r.org !== NRT && W[r.orgType]) W[r.orgType].add(r.org); } const w = (n, a, b) => (n ? ` · <b class="mono" style="color:#1E2426">${fmtNum(n)}</b> ${n === 1 ? a : b}` : ''); return `<b class="mono" style="color:#1E2426">${fmtNum(res.length)}</b> ${res.length === 1 ? 'person' : 'people'}${w(T.size, 'team', 'teams')}${w(W.University.size, 'university', 'universities')}${w(W.School.size, 'school', 'schools')}${w(W['Academy or center'].size, 'academy, center or club', 'academies, centers and clubs')}`; })();
  const nSel = S.lg.sel.size;
  return legWrap(p.name, `<main class="lgwrap scroll">${legHead(p, `<button class="btn pbtn" data-l="email" ${nSel ? '' : 'disabled'}>${ic('send', 15)}Email selected${nSel ? ` · ${nSel}` : ''}</button><button class="btn pbtn2" data-l="import" data-v="${p.lg}">Import</button>`)}
<div class="lghdr"><div class="seg">${window.LPROJ.filter((q) => q.c === p.c && S.lg.n[q.lg]).map((q) => `<button class="${q.lg === p.lg ? 'on' : ''}" data-l="prog" data-v="${q.lg}"><span class="dpn">${mark(q, 22)}${esc(q.name)}</span></button>`).join('')}</div>${S.lg.back ? '<button class="btn btn-s" data-l="dback">← Back to the dashboard</button>' : '<a data-l="page" data-v="dash" style="font-size:14px;font-weight:500">Open the dashboard →</a>'}</div>
<section class="card lgf">${fl}</section>
<section class="card" style="overflow:clip"><div class="lghdr" style="padding:12px 18px;border-bottom:1px solid #EEF0F0"><span style="font-size:13px;color:#4B5457">${only ? `<button class="onlyc" data-l="unonly" title="Show everyone again"><bdi>${esc(only.t)}</bdi> ✕</button>` : ''}${sum}${nSel ? ` · <b class="mono" style="color:#1E2426">${nSel}</b> selected, ${cap} at most in one send` : ''}</span><div style="display:flex;gap:8px;flex-wrap:wrap"><input id="lgq" class="input" style="height:34px;width:230px;font-size:13px" placeholder="Search name, team, phone, email" value="${esc(S.lg.q || '')}">${on || S.lg.q || only ? '<button class="btn btn-s" style="height:34px;font-size:13px" data-l="clear">Clear filters</button>' : ''}${nSel ? '<button class="btn btn-s" style="height:34px;font-size:13px" data-l="unsel">Unselect</button>' : ''}${isOwner() ? '<button class="btn btn-s" style="height:34px;font-size:13px" data-l="excel" title="Only you see this button">Download Excel</button>' : ''}${mail ? `<button class="btn btn-p" style="height:34px;font-size:13px" data-l="next">Select next ${BATCH}</button>` : ''}</div></div>
<div class="lgt h label" style="${G}"><span></span>${COL.map((c) => `<span>${c[0]}</span>`).join('')}</div>${body || emptyState('No one matches', 'Remove one of the filters to see more people.')}${res.length > S.lg.pageN ? `<div style="padding:14px;text-align:center"><button class="btn btn-s" data-l="more">Show 150 more of ${fmtNum(res.length - S.lg.pageN)}</button></div>` : ''}</section>
<p style="margin:0;font-size:12.5px;color:#4B5457">The number next to each choice is how many people you will see. Boys and girls come from the file, or from the first name when it is clear.</p></main>`, 'pview', pcStyle(p));
}
function vLegDetail() {
  const p = lgp(S.lg.p); const x = p && legLoaded(p) && legContacts(p).find((y) => y.key === S.lg.open); if (!x) return ''; const kv = (l, v) => (v && v !== NRT ? `<span>${l}</span><span dir="auto">${esc(v)}</span>` : ''); const h = timeline(x), rp = replyAnywhere(x);
  return `<aside class="lgdet" role="dialog" aria-label="${esc(x.name)}" style="${pcStyle(p)}"><div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start"><div><h2 class="sg" dir="auto" style="margin:0;font-size:22px">${esc(x.name || x.email)}</h2>${x.main.nameAr ? `<div dir="auto" style="font-size:13px;color:#4B5457;margin-top:4px">${esc(x.main.nameAr)}</div>` : ''}</div><button class="btn btn-s" style="height:32px" data-l="close">Close</button></div>
<div class="kv">${kv('Email', x.noEmail ? '' : x.email)}${kv('Phone', x.phone)}${kv('Boy / girl', x.main.gender)}${kv('Institution', x.org || orgL(x.main))}${kv('Governorate', x.main.gov)}${kv('Country', x.main.country)}</div>${x.shared ? '<div style="font-size:12.5px;color:#7A4B00;background:#FBF3E2;border-radius:8px;padding:8px 10px">Several people registered with this email. The message opens with “Dear team”, and it is sent once.</div>' : ''}
<button class="btn btn-p" data-l="one" ${x.noEmail ? 'disabled' : ''}>${ic('send', 14, '#fff')}${x.noEmail ? 'No email for this person' : 'Email this person'}</button>
<div class="label">${x.parts.length} participation${x.parts.length === 1 ? '' : 's'}</div>${x.parts.map((r) => `<div style="border:1px solid #E3E6E7;border-radius:12px;padding:13px 15px;display:flex;flex-direction:column;gap:9px"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b>${esc(r.season || (r.est ? 'About ' + r.est : r.year === NRT ? 'Year not recorded' : r.year))}${r.comp && r.comp !== NRT ? ' · ' + esc(r.comp) : ''}</b>${resChip(r.result)}</div><div class="kv">${kv('Team', r.team)}${kv('Team code', r.code)}${kv('Project', r.project)}${kv('Track', r.track)}${kv('Category', r.cat)}${kv('Role', r.role)}${kv('Result details', r.detail)}${kv('School', r.org !== x.org ? r.org : '')}${kv('School type', r.stype)}${kv('Faculty', r.faculty)}${kv('Ministry team', r.ministry)}${kv('Supervisor', r.sup)}${kv('Supervisor phone', r.supPhone)}${kv('From file', r.src)}${kv('As written', r.orig)}</div></div>`).join('')}
${h.length || rp ? `<div class="label">Contact history</div>${rp && rp.text ? `<div style="font-size:13px;line-height:1.5">${quoteText(rp.text)}</div>` : ''}${h.map((t) => `<div style="font-size:12.5px;color:#3E474A">${esc(t.type)} · ${esc(t.who || '')} · ${fmtDate(t.date)}</div>`).join('')}` : ''}</aside>`;
}
// The award in plain English. Older Egypt AI & IoT lists keep it beside our own sorting notes: only the place or the prize is taken from them.
function awardL(d) {
  const say = (t) => { const z = t.replace(/\([^)]*\)?/g, ' ').replace(/^[\s'"\-–:]+|[\s'"\-–:|]+$/g, '').replace(/\s+/g, ' '); const k = z.toLowerCase(); if (!z) return ''; const o = []; const m = k.match(/\b(1st|2nd|3rd|first|second|third)\b|^([123])$/); if (m) o.push({ 1: '1st', 2: '2nd', 3: '3rd', first: '1st', second: '2nd', third: '3rd' }[m[1] || m[2]] || m[1]); const l = o.map((q) => `${q} place`); const b = k.match(/best (presentation|prototype)/); if (b) l.push(`Best ${b[1]}`); if (/promi?o?i?s/.test(k)) l.push('Most promising idea'); return l.join(', '); };
  if (!/[\u0600-\u06FF]/.test(d || '')) return d || ''; const l = [];
  for (const q of d.split('|')) { if (!/^\s*(فايز|من أول)/.test(q)) continue; if (/مسار الشركات/.test(q)) l.push('Startups track'); else if (/innoventure/i.test(q)) l.push('Innoventure'); else if (/TIEC/i.test(q)) l.push('TIEC Accelerator'); else if (/من أول 3/.test(q)) l.push('Top 3'); else l.push(...say(q.replace(/^\s*فايز/, '')).split(', ')); }
  return [...new Set(l.filter(Boolean))].join(', ');
}
// The Excel file: only columns that hold something, in the order people read them, with plain words. A second tab adds up the same list.
function legSheet(p, res) {
  const v = (z) => (!z || z === NRT ? '' : z); const st = { new: '', sent: 'Email sent', replied: 'Replied', bounced: 'Email does not work', noemail: '', none: '' };
  const K = [['Name', ({ x, r }) => x.name || r.name], ['Name in Arabic', ({ x }) => v(x.main.nameAr)], ['Email', ({ x }) => (x.noEmail ? '' : x.email)], ['Phone', ({ x }) => x.phone], [p.lg === 'FN' ? 'School' : 'University or school', ({ r }) => orgL(r)], ['Team', ({ r }) => v(r.team)], ['Project', ({ r }) => v(r.project)], ['Year', ({ r }) => (r.est ? `About ${r.est}` : v(r.year))], ['All their seasons', ({ x }) => (x.years.length > 1 ? x.years.slice().sort().join(', ') : '')], ['Competition', ({ r }) => v(r.comp)], ['Track', ({ r }) => trackL(v(r.track))], ['Category', ({ r }) => v(r.cat)], ['Result', ({ r }) => (v(r.result) ? resL(r.result) : '')], ['Award', ({ r }) => (r.result === 'Winner' ? awardL(v(r.detail)) : '')], ['Role in the team', ({ r }) => v(r.role)], ['Boy or girl', ({ x }) => v(x.main.gender)], [p.c === 'AE' ? 'Emirate' : 'Governorate', ({ r }) => v(r.gov)], ['Country', ({ r }) => v(r.country)], ['Supervisor', ({ r }) => v(r.sup)], ['Supervisor phone', ({ r }) => v(r.supPhone)], ['Contacted', ({ x }) => st[stOf(x)] || '']];
  const all = res.map((z) => K.map(([, g]) => String(g(z) || '').trim())); const keep = K.map((_, i) => i).filter((i) => i === 0 || all.some((r) => r[i])); const rows = [keep.map((i) => K[i][0]), ...all.map((r) => keep.map((i) => r[i]))];
  const F = legFilters(p.lg).filter((z) => S.lg.f[z.k]).map((z) => { const q = S.lg.f[z.k], w = (z.fix || []).find((o) => o[0] === q); return `${z.l}: ${w ? w[1] : z.k === 'result' ? (q === '+Finalist' ? 'Finalists and winners' : resL(q.replace('+', ''))) : trackL(QL[q] || q)}`; }).concat(S.lg.only ? [S.lg.only.t] : [], S.lg.q ? [`Search: ${S.lg.q}`] : []);
  const cnt = (t, g, sort) => { const m = new Map(); for (const z of res) for (const k of new Set([].concat(g(z)))) if (k) m.set(k, (m.get(k) || 0) + 1); const l = [...m].sort(sort || ((a, b) => b[1] - a[1])); return l.length > 1 ? l.slice(0, 15).map(([k, n]) => [t, k, n]) : []; };
  const sum = [['What', 'Which', 'People'], ...cnt('Season', ({ x, r }) => (F.length ? [v(r.year) || r.est] : x.years), (a, b) => (a[0] < b[0] ? 1 : -1)), ...cnt('Result', ({ r }) => (v(r.result) ? resL(r.result) : '')), ...cnt(p.lg === 'FN' ? 'School' : 'University or school', ({ r }) => v(r.org)), ...cnt(p.c === 'AE' ? 'Emirate' : 'Governorate', ({ r }) => v(r.gov)), ...cnt('Boy or girl', ({ x }) => v(x.main.gender))];
  const day = fmtDate(new Date()), sub = `${fmtNum(res.length)} ${res.length === 1 ? 'person' : 'people'} · ${F.length ? F.join(' · ') : 'Everyone'} · ${day}`;
  return { name: `${p.name} Legacy ${day}`, tab: 'People', rows, look: { title: `${p.name}: Legacy participants`, sub, color: PCOLOR[p.id], more: sum.length > 1 ? [{ name: 'Summary', title: `${p.name}: summary of this list`, sub: `${sub} · up to 15 lines for each`, rows: sum }] : [] } };
}
function legOpenPerson(pid, email) { const p = projById(pid); S.lg.p = p.lg; S.lg.page = 'people'; S.lg.f = {}; S.lg.q = email; S.lg.pageN = 150; S.country = p.c; S.view = 'legacy'; render(); }

// ---------- dashboard ---------- in legacy-dash.js

// ---------- who sees what (owner only) ----------
function accessLink() { if (S.lg.ready === false && !S.lg.access) return ''; return `<div class="card" style="padding:22px;display:flex;justify-content:space-between;align-items:center;gap:20px"><div><div class="label">Who sees what · only you see this</div><div style="margin-top:6px;font-size:13.5px;color:#4B5457;line-height:1.5">Hide Legacy, participants, partners or judges from everyone, or from certain emails.</div></div><button class="btn btn-p" data-l="access">Open</button></div>`; }
function vAccess() {
  if (!isOwner()) return vSettings(); const a = S.lg.access || { all: {}, users: {} }; const b = S.lg.saving;
  const sw = (on, d, l) => `<button class="btn sw2 ${on ? 'btn-p' : 'btn-s'}" role="switch" aria-checked="${on}" aria-label="${esc(l)}" data-l="sw" ${d} ${b ? 'disabled' : ''}>${on ? 'Visible' : 'Hidden'}</button>`; const sub = { L: 'Past participants', P: 'People to invite', S: 'Companies and contacts', J: 'Judges for each project' };
  const us = Object.keys(a.users).sort();
  return `<div class="grid-bg" style="flex:1;display:flex;flex-direction:column;overflow:auto">${topbar('', 'Who sees what')}<main style="padding:22px 28px 40px;display:flex;flex-direction:column;gap:18px;width:100%;max-width:1320px;margin:0 auto;box-sizing:border-box"><div class="dhero"><div style="position:relative"><div class="mono" style="font-size:11px;letter-spacing:1.5px;color:#B7C0C2">SETTINGS · ONLY YOU</div><h1 class="sg" style="margin:8px 0 6px;font-size:30px;color:#fff">Who sees what</h1><div style="font-size:14px;color:#B7C0C2">Hide a section from everyone, or from certain emails.</div></div><button class="btn pbtn2" style="position:relative" data-go="settings">Back to Settings</button></div>
<div style="display:flex;flex-wrap:wrap;gap:18px;align-items:flex-start"><section class="card" style="flex:1 1 360px;min-width:0;overflow:hidden"><div style="padding:16px 20px;border-bottom:1px solid #E3E6E7"><h2 class="sg" style="margin:0;font-size:17px">For everyone</h2><div style="font-size:12.5px;color:#4B5457;margin-top:4px;line-height:1.5">A hidden section disappears for the whole team. You always see it.</div></div>${GROUPS.map(([k, n]) => `<div style="display:flex;justify-content:space-between;align-items:center;gap:14px;padding:14px 20px;border-bottom:1px solid #EEF0F0"><div><b style="font-size:14.5px">${n}</b><div style="font-size:12.5px;color:#4B5457;margin-top:3px">${sub[k]}</div></div>${sw(a.all[k] !== false, `data-k="${k}"`, `${n} for everyone`)}</div>`).join('')}</section>
<section class="card" style="flex:2 1 640px;min-width:0;overflow:hidden"><div style="padding:16px 20px;border-bottom:1px solid #E3E6E7"><h2 class="sg" style="margin:0;font-size:17px">For certain emails</h2><div style="font-size:12.5px;color:#4B5457;margin-top:4px">Everyone else keeps seeing the section.</div></div><div style="display:flex;gap:8px;padding:14px 20px;border-bottom:1px solid #EEF0F0"><input id="acmail" class="input" type="email" placeholder="name@gie.xyz" aria-label="Work email" style="height:38px;flex:1;min-width:0"><button class="btn btn-p" data-l="acadd" ${b ? 'disabled' : ''}>Add email</button></div>
${us.length ? `<div style="overflow-x:auto"><table style="border-collapse:collapse;width:100%;min-width:700px"><thead><tr>${['Email', 'Legacy', 'Participants', 'Partners', 'Judges', ''].map((t) => `<th class="label" style="text-align:left;padding:11px 14px;font-size:10.5px;border-bottom:1px solid #EEF0F0">${t}</th>`).join('')}</tr></thead><tbody>${us.map((e) => `<tr><th scope="row" style="text-align:left;padding:11px 14px;font-size:13px;border-bottom:1px solid #F1F3F3">${esc(e)}</th>${GROUPS.map(([k, n]) => `<td style="padding:11px 14px;border-bottom:1px solid #F1F3F3">${a.all[k] === false ? '<span class="chip" style="background:#EEF0F0;color:#4B5457">Hidden for all</span>' : sw(a.users[e][k] !== false, `data-k="${k}" data-u="${esc(e)}"`, `${n} for ${e}`)}</td>`).join('')}<td style="padding:11px 14px;border-bottom:1px solid #F1F3F3"><button class="lnk" data-l="acdel" data-u="${esc(e)}">Remove</button></td></tr>`).join('')}</tbody></table></div>` : `<div style="padding:22px 20px;font-size:13.5px;color:#4B5457">No emails yet: everyone sees the sections that are visible.</div>`}</section></div>
<div class="card" style="padding:14px 18px;font-size:13px;line-height:1.6;color:#4B5457">A hidden section is not sent to that person’s computer at all. If Wasel is already open there, it disappears at the next sync, within 3 minutes.</div></main></div>`;
}
async function accessSave(next, msg) { S.lg.saving = true; const was = S.lg.access; S.lg.access = next; render(); try { S.lg.access = await W.legacy({ action: 'accessSet', access: next }); toast(msg); } catch (e) { S.lg.access = was; toast('Not saved: ' + e.message, 6000); } S.lg.saving = false; render(); }

const legViews = () => ({ start: vStart, legacy: vLegacy, access: vAccess });
const legKey = () => (S.view === 'legacy' ? `:${S.lg.page}:${S.lg.page === 'import' && S.im ? S.im.step : S.lg.page === 'people' ? S.lg.p : S.lg.page === 'dash' ? S.lg.dash : ''}` : '');
const legPops = () => (S.user && S.view === 'legacy' && S.lg.page === 'people' && S.lg.open && !S.compose ? vLegDetail() : S.user && S.view === 'legacy' && S.lg.page === 'dash' && S.lg.dlg ? vDashList() : '');
const legPeopleReset = () => { S.lg.f = {}; S.lg.q = ''; S.lg.sel.clear(); S.lg.pageN = 150; S.lg.open = ''; S.lg.only = null; };

// ---------- events ----------
document.addEventListener('click', async (e) => {
  const t = e.target.closest('[data-l]'); if (!t || t.disabled) return; const d = t.dataset, a = d.l, v = d.v; const L = S.lg;
  if (await imClick(a, d, e)) return;
  if (a === 'group') { S.group = v === 'L' ? 'L' : { P: 'participant', S: 'sponsor', J: 'judge' }[v]; if (v === 'L') { L.page = 'country'; S.view = 'legacy'; } else { S.side = S.group; S.view = 'country'; } return render(); }
  if (a === 'lc') { S.country = v; L.page = ''; L.open = ''; S.view = 'legacy'; return render(); }
  if (a === 'page') { L.dlg = null; L.back = null; L.page = v; L.open = ''; S.view = 'legacy'; return render(); }
  if (a === 'prog') { L.back = null; legPeopleReset(); L.p = v; L.page = 'people'; S.country = lgp(v).c; S.view = 'legacy'; return render(); }
  if (a === 'retry') { L.err = ''; return render(); }
  if (a === 'dash') { L.dlg = null; L.dash = v; L.winP = ''; return render(); }
  if (a === 'winfold') { L.winShut = !L.winShut; return render(); }
  if (a === 'winp') { const o = L.winOpen || (L.winOpen = new Set()); if (o.has(v)) o.delete(v); else o.add(v); return render(); }
  if (a === 'dclear') { L.df = {}; return render(); }
  if (a === 'dgo') return dashGo(JSON.parse(d.q));
  if (a === 'dlgx') { L.dlg = null; return render(); }
  if (a === 'dlgm') { L.dlg.n += 300; return render(); }
  if (a === 'unonly') { L.only = null; return render(); }
  if (a === 'dback') { const b = L.back; L.back = null; L.page = 'dash'; L.dlg = b.dlg; L.open = ''; render(); const m = document.querySelector('main.scroll'); if (m) m.scrollTop = b.y; return; }
  if (a === 'clear') { const s = new Set(L.sel); legPeopleReset(); L.sel = s; return render(); }
  if (a === 'unsel') { L.sel.clear(); return render(); }
  if (a === 'more') { L.pageN += 150; return render(); }
  if (a === 'close') { L.open = ''; return render(); }
  if (a === 'pick') { e.stopPropagation(); if (L.sel.has(v)) L.sel.delete(v); else { const cap = batchCap(); if (L.sel.size >= cap) { toast(capMsg(cap), 6000); return render(); } L.sel.add(v); } return render(); }
  if (a === 'open') { L.open = L.open === v ? '' : v; return render(); }
  if (a === 'next') { const cap = batchCap(); if (cap <= 0) return toast(capMsg(cap), 6000); L.sel.clear(); const em = new Set(); let more = 0; for (const { x } of L.res || []) { if (x.noEmail || !notSentYet(x) || em.has(x.email)) continue; em.add(x.email); if (L.sel.size < cap) L.sel.add(x.key); else more++; } toast(L.sel.size ? `Selected the next ${L.sel.size} people nobody has emailed yet${more ? ` · ${fmtNum(more)} still waiting after them` : ''}.` : 'No one left to email in this list. People with no email are not selected.', 5000); return render(); }
  if (a === 'email' || a === 'one') { const p = lgp(L.p); const l = legContacts(p).filter((x) => (a === 'one' ? x.key === L.open : L.sel.has(x.key))); S.pid = p.id; S.side = 'participant'; L.hits = new Map(Object.values(L.f).some(Boolean) || L.only ? (L.res || []).map(({ x, r }) => [x.key, r.id]) : []); return openCompose(l.map((x) => x.email), [p.id], false, p.id); }
  if (a === 'excel' && isOwner()) { const p = lgp(L.p); const X = legSheet(p, L.res || []); try { const f = await W.saveSheet(X); if (f) toast(`Saved ${fmtNum((L.res || []).length)} people to ${f}.`); } catch (err) { toast(err.message, 6000); } return; }
  if (a === 'access' && isOwner()) { S.view = 'access'; return render(); }
  if (a === 'sw' && isOwner()) { const n = JSON.parse(JSON.stringify(L.access || { all: {}, users: {} })); const o = d.u ? n.users[d.u] : n.all; const hide = o[d.k] !== false; if (hide) o[d.k] = false; else delete o[d.k]; const nm = GROUPS.find((g) => g[0] === d.k)[1]; return accessSave(n, `${nm} is ${hide ? 'hidden from' : 'visible to'} ${d.u || 'everyone'} now.`); }
  if (a === 'acadd' && isOwner()) { const m = (document.getElementById('acmail').value || '').trim().toLowerCase(); if (!/^[^\s@]+@(gie\.xyz|gie\.ae|dsqr\.xyz)$/.test(m)) return toast('Write a full work email, ending with gie.xyz, gie.ae or dsqr.xyz.', 5000); if (m === OWNER_EMAIL) return toast('You always see everything.'); const n = JSON.parse(JSON.stringify(L.access || { all: {}, users: {} })); if (n.users[m]) return toast('This email is already in the list.'); n.users[m] = {}; return accessSave(n, `${m} added. Choose what to hide.`); }
  if (a === 'acdel' && isOwner()) { const n = JSON.parse(JSON.stringify(L.access)); delete n.users[d.u]; return accessSave(n, `${d.u} sees everything that is visible again.`); }
});
document.addEventListener('change', (e) => {
  const t = e.target; if (imChange(t)) return; if (t.dataset.lf && t.tagName === 'SELECT') { S.lg.f = { ...S.lg.f, [t.dataset.lf]: t.value }; S.lg.pageN = 150; return render(); } if (t.dataset.lf) { S.lg.f = { ...S.lg.f, [t.dataset.lf]: t.value.trim() }; S.lg.pageN = 150; return render(); } if (t.dataset.df) { S.lg.df = { ...S.lg.df, [t.dataset.df]: t.value }; return render(); }
});
let lgqT = 0; document.addEventListener('input', (e) => { const dq = e.target.id === 'dlgq' && S.lg.dlg; if (e.target.id !== 'lgq' && !dq) return; if (dq) { S.lg.dlg.q = e.target.value; S.lg.dlg.n = 150; } else S.lg.q = e.target.value; clearTimeout(lgqT); lgqT = setTimeout(() => { S.lg.pageN = 150; render(); }, 220); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && S.lg && S.lg.dlg) { S.lg.dlg = null; render(); } else if (e.key === 'Escape' && S.lg && S.lg.open && !S.compose) { S.lg.open = ''; render(); } if (e.target.id === 'acmail' && e.key === 'Enter') document.querySelector('[data-l="acadd"]').click(); });
