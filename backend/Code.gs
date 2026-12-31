/**
 * Wasel GIE – data bridge.
 * Runs as the sheet owner, so teammates never need access to the sheet itself.
 * Every request must carry a Google ID token from a signed-in @gie.xyz user of the Wasel app.
 */
var CLIENT_ID = '67607896076-7c0qeu4u42et05n5314vel81rup8emqv.apps.googleusercontent.com';
var ALLOWED_DOMAINS = ['gie.xyz', 'gie.ae', 'dsqr.xyz'];
var SKIP_TABS = ['Dropdown options'];
// Exporting a project's data and resetting it to "Not sent" are for the owner only (checked here, on Google's server).
var OWNER = 'ahmed.emad@gie.xyz';
var NOT_SENT = 'لسه متبعتلوش';
// The 3olomngy Gmail may use Wasel too (this one address, not all of Gmail), and sees and changes only its own tab.
var OLO_EMAIL = 'essam3olomngy@gmail.com';
// Olomngy's own Google sign-in client (separate project). Matched by its project number so a misread letter can't break it.
var OLO_CLIENT_ID = '191238506864-sj8q2e4u7bi83a1apmko70r107lg4r79.apps.googleusercontent.com';
var OLO_CLIENT_PREFIX = '191238506864-';
var OLO_TAB = 'علومنجي';
function isOlo_(user) { return String(user).toLowerCase() === OLO_EMAIL; }

function doPost(e) {
  try {
    var req = JSON.parse(e.postData.contents);
    var user = verify_(req.idToken);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    if (req.action === 'load') seen_(user, req);
    if (req.action === 'load') return json_({ ok: true, data: loadAll_(ss, isOlo_(user) ? OLO_TAB : null, user) });
    if (req.action === 'setStatus') { if (isOlo_(user) && req.tab !== OLO_TAB) throw new Error('Access denied'); return json_({ ok: true, data: setStatus_(ss, req, user) }); }
    if (req.action === 'claim') { if (isOlo_(user) && req.tab !== OLO_TAB) throw new Error('Access denied'); return json_({ ok: true, data: claim_(ss, req, user) }); }
    if (req.action === 'export') { ownerOnly_(user); return json_({ ok: true, data: export_(ss, req) }); }
    if (req.action === 'reset') { ownerOnly_(user); return json_({ ok: true, data: reset_(ss, req, user) }); }
    if (req.action === 'setAi') { if (isOlo_(user) && req.tab !== OLO_TAB) throw new Error('Access denied'); return json_({ ok: true, data: setAi_(ss, req, user) }); }
    if (req.action === 'files') { if (isOlo_(user)) return json_({ ok: true, data: [] }); return json_({ ok: true, data: files_(req) }); }
    if (/^legacy|^access/.test(String(req.action))) return json_({ ok: true, data: legacy_(req, user) });
    if (req.action === 'file') { return json_({ ok: true, data: file_(req, user) }); }
    return json_({ ok: false, error: 'Unknown action' });
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err) });
  }
}

function verify_(idToken) {
  if (!idToken) throw new Error('NOT_SIGNED_IN');
  var res = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idToken), { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) throw new Error('NOT_SIGNED_IN');
  var t = JSON.parse(res.getContentText());
  var domain = String(t.email || '').split('@')[1];
  if ((t.aud !== CLIENT_ID && !((t.aud === OLO_CLIENT_ID || (String(t.aud).indexOf(OLO_CLIENT_PREFIX) === 0 && /\.apps\.googleusercontent\.com$/.test(String(t.aud)))) && isOlo_(t.email))) || String(t.email_verified) !== 'true' || (ALLOWED_DOMAINS.indexOf(domain) < 0 && !isOlo_(t.email))) throw new Error('Access denied');
  return t.email;
}

function loadAll_(ss, only, user) {
  var out = {};
  ss.getSheets().forEach(function (sh) {
    var name = sh.getName();
    if (SKIP_TABS.indexOf(name) >= 0) return;
    if (only && name !== only) return;
    var last = sh.getLastRow();
    if (!last) { out[name] = []; return; }
    // Columns A to K, then (0.1.40) the four AI columns wherever they sit in this tab, found by their header.
    var v = sh.getRange(1, 1, last, Math.max(11, sh.getLastColumn())).getDisplayValues();
    var at = aiCols_(v[0]);
    // 0.1.45: rows of a section the owner hid from this person are never sent. They stay as empty lines, so row numbers don't move.
    out[name] = v.map(function (r, i) { if (i && !only && !sees_(user, secOf_(r[0]))) return []; var row = r.slice(0, 11); if (at.some(function (c) { return c >= 0; })) at.forEach(function (c) { row.push(c >= 0 ? r[c] : ''); }); return row; });
  });
  return out;
}

function setStatus_(ss, req, user) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = tab_(ss, req.tab, user);
    if (!sh) throw new Error('Tab not found');
    var row = Number(req.row);
    if (!(row >= 2)) throw new Error('Bad row');
    guard_(req.tab, sh, row, user);
    // Safety: the row must still hold the same email the user saw.
    if (req.email && String(sh.getRange(row, 5).getValue()).trim().toLowerCase() !== String(req.email).trim().toLowerCase()) throw new Error('The sheet changed. Sync and try again.');
    // 0.1.44: a WhatsApp-only row must still hold the same phone number.
    if (!req.email && req.phone && String(sh.getRange(row, 6).getValue()).replace(/\D/g, '') !== String(req.phone).replace(/\D/g, '')) throw new Error('The sheet changed. Sync and try again.');
    var cur = sh.getRange(row, 9, 1, 2).getValues()[0];
    // 0.1.44: "add" is added to the note as it is now, so two things written at the same moment both stay.
    var note = req.add !== undefined && req.add !== null ? (String(cur[1] || '') ? String(cur[1]) + ' | ' : '') + String(req.add) : req.note;
    var status = req.status, was = String(cur[0] || '').trim();
    // A person who replied never goes back to "sent".
    if (status === 'اتبعت' && ['رد', 'مهتم', 'مش مهتم'].indexOf(was) >= 0) status = was;
    // "Sent" only with a real send record from Wasel.
    if (status === 'اتبعت' && !/(Sent|Follow-up) by /.test(String(note || cur[1]))) throw new Error('Sent is marked only when the email goes out from Wasel.');
    sh.getRange(row, 9).setValue(status);
    if (note !== undefined && note !== null) sh.getRange(row, 10).setValue(note);
    if (isLeg_(req.tab)) touched_(String(req.tab).slice(7));
    return { by: user };
  } finally { lock.releaseLock(); }
}

// 0.1.44: right before an email, the row is held for this sender for 5 minutes, only while it is still not sent
// (a follow-up: still "sent", no newer follow-up than the sender saw). A teammate sending to the same person is told to skip.
function claim_(ss, req, user) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = tab_(ss, req.tab, user);
    if (!sh) throw new Error('Tab not found');
    var row = Number(req.row);
    if (!(row >= 2)) throw new Error('Bad row');
    guard_(req.tab, sh, row, user);
    if (req.email && String(sh.getRange(row, 5).getValue()).trim().toLowerCase() !== String(req.email).trim().toLowerCase()) return { ok: false, why: 'changed' };
    var v = sh.getRange(row, 9, 1, 2).getValues()[0], st = String(v[0] || '').trim() || NOT_SENT, note = String(v[1] || '');
    var cyc = note.lastIndexOf('Reset to Not sent on ') >= 0 ? note.slice(note.lastIndexOf('Reset to Not sent on ')) : note;
    if (req.followup) {
      if (st !== 'اتبعت') return { ok: false, why: 'replied' };
      if ((cyc.match(/Follow-up by /g) || []).length > Number(req.fu || 0)) return { ok: false, why: 'followed' };
    } else if (st !== NOT_SENT) return { ok: false, why: 'taken' };
    var cache = CacheService.getScriptCache(), key = 'claim:' + req.tab + ':' + row + (req.followup ? ':fu' : ''), held = cache.get(key);
    if (held && held !== user) return { ok: false, why: 'taken' };
    cache.put(key, user, 300);
    return { ok: true };
  } finally { lock.releaseLock(); }
}

function ownerOnly_(user) { if (String(user).toLowerCase() !== OWNER) throw new Error('Only the owner of Wasel can do this.'); }
// side: 'sponsor' (column A = سبونسر), 'participant' (everyone else) or 'all'
function sideOk_(a, side) { var sp = String(a).trim() === 'سبونسر'; return side === 'all' || (side === 'sponsor' ? sp : !sp); }

// A project's rows (columns A to K, with the header), for the Excel export.
function export_(ss, req) {
  var sh = ss.getSheetByName(req.tab);
  if (!sh) throw new Error('Tab not found');
  var last = sh.getLastRow();
  if (last < 1) return [];
  var v = sh.getRange(1, 1, last, 11).getDisplayValues();
  return [v[0]].concat(v.slice(1).filter(function (r) { return r[1] && sideOk_(r[0], req.side || 'all'); }));
}

// New edition: everyone touched in this project goes back to "Not sent". Column J is never wiped;
// a line "Reset to Not sent on <date> by <email> (was: <old status>)" is added, so the last edition stays readable.
function reset_(ss, req, user) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = ss.getSheetByName(req.tab);
    if (!sh) throw new Error('Tab not found');
    var last = sh.getLastRow();
    if (last < 2) return { count: 0 };
    var ab = sh.getRange(2, 1, last - 1, 2).getValues();
    var ij = sh.getRange(2, 9, last - 1, 2).getValues();
    var day = Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy-MM-dd');
    var n = 0;
    for (var i = 0; i < ij.length; i++) {
      if (!ab[i][1] || !sideOk_(ab[i][0], req.side || 'all')) continue;
      var st = String(ij[i][0] || '').trim() || NOT_SENT, note = String(ij[i][1] || '');
      var cyc = note.lastIndexOf('Reset to Not sent on ') >= 0 ? note.slice(note.lastIndexOf('Reset to Not sent on ')) : note;
      var touched = st !== NOT_SENT || /(Sent|Follow-up) by |Reply \(|BOUNCED|WhatsApp (first|follow-up|reminder) by/.test(cyc);
      if (!touched) continue;
      ij[i][0] = NOT_SENT;
      ij[i][1] = (note ? note + ' | ' : '') + 'Reset to Not sent on ' + day + ' by ' + user + ' (was: ' + st + ')';
      n++;
    }
    if (req.expect !== undefined && Number(req.expect) !== n) throw new Error('The sheet changed since you looked (' + n + ' people now, not ' + req.expect + '). Sync and try again.');
    if (n) sh.getRange(2, 9, last - 1, 2).setValues(ij);
    return { count: n };
  } finally { lock.releaseLock(); }
}

// ---- 0.1.40: replies read by AI ----
// Four columns hold what Wasel's AI wrote about a person's latest reply, and the approval (Orion or Ahmed writes موافق / مرفوض).
// They are found by their header names, so they can sit anywhere in a tab; the first write adds them after the last used column.
// 0.1.43: a fifth column, تاريخ الرد, holds the day the person's latest reply came (yyyy-mm-dd), so Orion can tell new from old.
var AI_HEADERS = ['الطلب', 'الرد المقترح', 'الملف المقترح', 'حالة الموافقة', 'تاريخ الرد'];
var AI_STATES = ['مستني موافقة', 'موافق', 'مرفوض', 'بيتبعت', 'اتبعت'];
// Where each AI column is in a tab (0-based), from the header row; -1 when it isn't there yet.
function aiCols_(head) { return AI_HEADERS.map(function (h) { for (var i = 0; i < head.length; i++) if (String(head[i]).trim() === h) return i; return -1; }); }
function setAi_(ss, req, user) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = tab_(ss, req.tab, user);
    if (!sh) throw new Error('Tab not found');
    var row = Number(req.row);
    if (!(row >= 2)) throw new Error('Bad row');
    guard_(req.tab, sh, row, user);
    if (req.email && String(sh.getRange(row, 5).getValue()).trim().toLowerCase() !== String(req.email).trim().toLowerCase()) throw new Error('The sheet changed. Sync and try again.');
    var at = aiCols_(sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getDisplayValues()[0]);
    if (at.some(function (c) { return c < 0; })) {
      var next0 = Math.max(11, sh.getLastColumn());
      at = at.map(function (c, i) { if (c >= 0) return c; var col = next0++; if (sh.getMaxColumns() < col + 1) sh.insertColumnsAfter(sh.getMaxColumns(), col + 1 - sh.getMaxColumns()); sh.getRange(1, col + 1).setValue(AI_HEADERS[i]); return col; });
    }
    var cur = at.map(function (c) { return sh.getRange(row, c + 1).getValue(); });
    // Only one computer sends an approved reply: it moves the approval from what it saw to "sending" first.
    if (req.expect !== undefined && req.expect !== null) {
      var want = [].concat(req.expect).map(function (v) { return String(v).trim(); });
      if (want.indexOf(String(cur[3]).trim()) < 0) throw new Error('APPROVAL_CHANGED:' + String(cur[3]).trim());
    }
    var f = req.fields || {};
    if (f.approval !== undefined && AI_STATES.indexOf(String(f.approval)) < 0) throw new Error('Bad approval');
    var next = [f.request, f.reply, f.file, f.approval, f.replyAt].map(function (v, i) { return v === undefined || v === null ? cur[i] : String(v).slice(0, 5000); });
    // The reply day is kept as plain text (yyyy-mm-dd), so the sheet doesn't turn it into a local date format.
    at.forEach(function (c, i) { if (String(next[i]) !== String(cur[i])) { var cell = sh.getRange(row, c + 1); if (i === 4) cell.setNumberFormat('@'); cell.setValue(next[i]); } });
    if (req.note !== undefined && req.note !== null) sh.getRange(row, 10).setValue(req.note);
    return { by: user, approval: next[3] };
  } finally { lock.releaseLock(); }
}
// Each project's files are in its folder under Application > Wasel > PDF on the owner's Drive.
var PDF_ROOT = '1J2xywWGloxebUBCNWa7TFqx1l80OQzys';
var PDF_FOLDERS = { spna: ['SeaPerch'], spwa: ['SeaPerch'], afc: ['Fintech'], gr: ['Ground Robotics', 'Metal Monster', 'Minesweeper'] };
function files_(req) {
  var root = DriveApp.getFolderById(PDF_ROOT);
  var names = PDF_FOLDERS[req.pid] || [String(req.name || ''), String(req.tab || '')];
  var out = [], seen = {};
  names.forEach(function (n) {
    if (!n) return;
    var it = root.getFoldersByName(n);
    while (it.hasNext()) {
      var fi = it.next().getFiles();
      while (fi.hasNext()) {
        var f = fi.next();
        if (f.isTrashed() || f.getMimeType() !== 'application/pdf' || seen[f.getName()]) continue;
        seen[f.getName()] = true;
        out.push({ id: f.getId(), name: f.getName(), size: f.getSize() });
      }
    }
  });
  return out;
}
// One file, only from inside the PDF folder (so no other Drive file can be read through Wasel).
function file_(req, user) {
  var f = DriveApp.getFileById(String(req.id));
  var ok = false, ps = f.getParents();
  while (ps.hasNext()) { var p = ps.next(); var pp = p.getParents(); while (pp.hasNext()) if (pp.next().getId() === PDF_ROOT) ok = true; }
  if (!ok) throw new Error('File not found');
  if (isOlo_(user)) throw new Error('Access denied');
  if (f.getSize() > 15 * 1024 * 1024) throw new Error('This file is over 15 MB, too big to attach.');
  return { name: f.getName(), type: 'application/pdf', base64: Utilities.base64Encode(f.getBlob().getBytes()), size: f.getSize() };
}

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

// Run once from the editor after deploying 0.1.40, so Google asks the owner to allow reading the PDF folder.
function authorizeDrive() { return DriveApp.getFolderById(PDF_ROOT).getName(); }

// ==================== 0.1.45: Legacy (past participants), who sees what, and the Import ====================
// Legacy data sits in its own spreadsheet (script property LEGACY_ID), one tab per program. Columns A to K are the same as the
// projects sheet, so sending, claiming and replies work the same way. The app calls these tabs "legacy:<code>".
var NR = 'Not recorded';
var LTABS = { AI: 'Egypt AI & IoT', UW: 'Underwater Robotics', GR: 'Ground Robotics', FN: 'Fanni Mobtaker', AFC: 'Arab FinTech Challenge', DT: 'Deep Tech Geeks', WA: 'SeaPerch West Asia', UAI: 'UAE AI & IoT', HACK: 'UAE Hackathon', NASA: 'NASA Space Apps UAE', SAFE: 'Safe AI Cup' };
var LX = ['year', 'season', 'comp', 'track', 'cat', 'result', 'detail', 'orgType', 'stype', 'faculty', 'team', 'code', 'project', 'gender', 'gov', 'country', 'ministry', 'sup', 'supPhone', 'nameAr', 'orig', 'imp', 'id'];
var LHEAD = ['Type', 'Institution', 'Name', 'Role', 'Email', 'Phone', '', 'Source', 'Status', 'Notes', 'Fit', 'Year', 'Season', 'Competition', 'Track', 'Category', 'Result', 'Result details', 'Institution type', 'School type', 'Faculty', 'Team', 'Team code', 'Project', 'Boy / girl', 'Governorate / emirate', 'Country', 'Ministry team', 'Supervisor', 'Supervisor phone', 'Name in Arabic', 'As written', 'Import', 'ID'];
var LBASE = { org: 2, name: 3, role: 4, email: 5, phone: 6 };
function prop_(k, d) { var v = PropertiesService.getScriptProperties().getProperty(k); if (!v) return d; try { return JSON.parse(v); } catch (e) { return v; } }
function setProp_(k, v) { PropertiesService.getScriptProperties().setProperty(k, typeof v === 'string' ? v : JSON.stringify(v)); }
function isOwner_(user) { return String(user).toLowerCase() === OWNER; }
// 0.1.53: who opened Wasel, for the owner only. One small note per email: first day, last time, version, computer and how many days. Nothing about what they did.
function seen_(user, req) {
  try {
    var k = 'SEEN_' + String(user).toLowerCase(), s = prop_(k, null) || {}, now = Date.now(), v = String(req.v || '').replace(/[^0-9.]/g, '').slice(0, 12), o = { win32: 'Windows', darwin: 'Mac' }[req.os] || '', day = Utilities.formatDate(new Date(now), 'Africa/Cairo', 'yyyy-MM-dd');
    if (s.f && s.k === day && s.v === v && s.o === o && now - s.l < 240000) return; // the app syncs every 3 minutes: no need to write each time
    setProp_(k, { f: s.f || now, l: now, v: v, o: o, d: (s.d || 0) + (s.k === day ? 0 : 1), k: day });
  } catch (e) {} // a note that fails never stops the data
}
function seenList_() {
  var all = PropertiesService.getScriptProperties().getProperties(), out = [];
  Object.keys(all).forEach(function (k) { if (k.indexOf('SEEN_') !== 0) return; var s = {}; try { s = JSON.parse(all[k]); } catch (e) { return; } out.push({ e: k.slice(5), f: s.f, l: s.l, v: s.v, o: s.o, d: s.d }); });
  return { now: Date.now(), list: out.sort(function (a, b) { return b.l - a.l; }) };
}
function isLeg_(tab) { return String(tab).indexOf('legacy:') === 0; }
function legSS_() { var id = prop_('LEGACY_ID', ''); if (!id) throw new Error('LEGACY_NOT_READY'); return SpreadsheetApp.openById(id); }
function legTab_(ls, p, make) { var n = LTABS[p]; if (!n) throw new Error('Program not found'); var sh = ls.getSheetByName(n); if (!sh && make) { sh = ls.insertSheet(n); sh.getRange(1, 1, 1, LHEAD.length).setValues([LHEAD]); sh.setFrozenRows(1); } return sh; }
function logTab_(ls, n, head) { var sh = ls.getSheetByName(n); if (!sh) { sh = ls.insertSheet(n); sh.getRange(1, 1, 1, head.length).setValues([head]); sh.setFrozenRows(1); } return sh; }
// The tab a request names: a project's tab, or a Legacy program when this person may see Legacy.
function tab_(ss, tab, user) { if (!isLeg_(tab)) return ss.getSheetByName(tab); if (isOlo_(user) || !sees_(user, 'L')) throw new Error('Access denied'); return legTab_(legSS_(), String(tab).slice(7)); }

// ---- who sees what ---- L Legacy, P participants, S sponsors, J judges. The owner always sees everything.
var SECS = ['L', 'P', 'S', 'J'], ACCESS_ = null;
function access_() { if (!ACCESS_) { var a = prop_('ACCESS', {}); ACCESS_ = { all: (a && a.all) || {}, users: (a && a.users) || {} }; } return ACCESS_; }
function secOf_(a) { a = String(a).trim(); return a === 'سبونسر' ? 'S' : a === 'حكم' ? 'J' : 'P'; }
function sees_(user, sec) { user = String(user || '').toLowerCase(); if (user === OWNER) return true; var a = access_(); if (a.all[sec] === false) return false; var u = a.users[user]; return !(u && u[sec] === false); }
function guard_(tab, sh, row, user) { if (isLeg_(tab) || isOlo_(user) || isOwner_(user)) return; if (!sees_(user, secOf_(sh.getRange(row, 1).getValue()))) throw new Error('Access denied'); }
function mine_(user) { var o = {}; SECS.forEach(function (s) { o[s] = isOlo_(user) ? s !== 'L' : sees_(user, s); }); return o; }
function setAccess_(req) {
  var out = { all: {}, users: {} }, a = req.access || {};
  SECS.forEach(function (s) { if (a.all && a.all[s] === false) out.all[s] = false; });
  Object.keys(a.users || {}).slice(0, 120).forEach(function (e) { var k = String(e).trim().toLowerCase(); if (!/^[^\s@]+@[^\s@]+$/.test(k) || ALLOWED_DOMAINS.indexOf(k.split('@')[1]) < 0 || k === OWNER) return; var u = {}; SECS.forEach(function (s) { if (a.users[e][s] === false) u[s] = false; }); out.users[k] = u; });
  setProp_('ACCESS', out); ACCESS_ = null; return out;
}

function touched_(p) { var t = prop_('LTOUCH', {}); if (!t[p]) { t[p] = 1; setProp_('LTOUCH', t); } }
function stamp_(p) { var s = prop_('LSTAMP', {}); s[p] = Date.now(); setProp_('LSTAMP', s); return s[p]; }
// A National ID (14 digits with a real date inside) is taken out of anything that comes in, whatever the app sent.
function noNid_(v) { return String(v === undefined || v === null ? '' : v).replace(/(^|[^0-9])([23]\d{13})(?!\d)/g, function (m, a, d) { var mo = +d.slice(3, 5), da = +d.slice(5, 7); return mo >= 1 && mo <= 12 && da >= 1 && da <= 31 ? a : m; }).slice(0, 1000); }
// Text that starts like a formula is kept as text.
function txt_(v) { v = noNid_(v); return /^[=@]/.test(v) || /^[+\-](?!\d)/.test(v) ? "'" + v : v; }
function legRow_(x, imp, id) { return ['مشارك سابق', x.org || NR, x.name || '', x.role || NR, x.email || '', x.phone || '', '', x.src || '', NOT_SENT, '', ''].map(txt_).concat(LX.map(function (f) { return f === 'imp' ? imp : f === 'id' ? id : txt_(x[f] || ''); })); }

function legacy_(req, user) {
  var a = req.action;
  if (a === 'accessGet') return { me: mine_(user), owner: isOwner_(user), access: isOwner_(user) ? access_() : null };
  if (a === 'accessSet') { ownerOnly_(user); return setAccess_(req); }
  if (a === 'accessSeen') { ownerOnly_(user); return seenList_(); }
  if (isOlo_(user) || !sees_(user, 'L')) throw new Error('Access denied');
  var ls = legSS_();
  if (a === 'legacySync') return legSync_(ls, user);
  if (a === 'legacyLoad') return req.gz ? legPacked_(ls, req.p, req.have) : legLoad_(ls, req.p);
  if (a === 'legacyAll') return legAll_(ls);
  if (a === 'legacyNames') { var nt = ls.getSheetByName('Names'); return nt && nt.getLastRow() > 1 ? nt.getRange(2, 1, nt.getLastRow() - 1, 3).getDisplayValues() : []; }
  if (a === 'legacySubmit') return legSubmit_(ls, req, user);
  if (a === 'legacyRows') return legRows_(ls, req.id, user);
  ownerOnly_(user);
  if (a === 'legacyDecide') return legDecide_(ls, req, user);
  if (a === 'legacyUndo') return legUndo_(ls, req.id, user);
  if (a === 'legacyOption') { var o = prop_('LOPT', {}); var k = req.p + '|' + req.key; o[k] = (o[k] || []).filter(function (v) { return v !== req.value; }); if (!req.remove) o[k].push(txt_(req.value).slice(0, 60)); setProp_('LOPT', o); return o; }
  if (a === 'legacyStats') { var s = prop_('LSTATS', {}); s[req.p] = req.stats; setProp_('LSTATS', s); return true; }
  throw new Error('Unknown action');
}
var UP_HEAD = ['ID', 'Program', 'File', 'By', 'Date', 'State', 'Rows', 'Passed', 'To look at', 'Not possible', 'Note', 'Decided', 'Added', 'Completed', 'Choices'];
function uploads_(ls, user) {
  var sh = ls.getSheetByName('Uploads'); if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, UP_HEAD.length).getDisplayValues().map(function (r, i) { return { row: i + 2, id: r[0], p: r[1], file: r[2], by: r[3], at: r[4], state: r[5], n: +r[6], ok: +r[7], look: +r[8], no: +r[9], note: r[10], decided: r[11], added: +r[12], filled: +r[13], choices: r[14] }; }).filter(function (u) { return u.state !== 'sending' && (isOwner_(user) || u.by.toLowerCase() === String(user).toLowerCase()); });
}
// What every open Wasel needs every few minutes: counts, uploads, and only the Legacy people we already wrote to.
function legSync_(ls, user) {
  var t = prop_('LTOUCH', {}), sent = {}, n = {};
  Object.keys(LTABS).forEach(function (p) {
    var sh = ls.getSheetByName(LTABS[p]); n[p] = sh ? Math.max(0, sh.getLastRow() - 1) : 0;
    if (!sh || !t[p] || !n[p]) return;
    sent[p] = {}; sh.getRange(2, 1, n[p], 11).getDisplayValues().forEach(function (r, i) { if ((r[8].trim() && r[8].trim() !== NOT_SENT) || r[9].trim()) sent[p][i + 2] = r; });
  });
  return { stamp: prop_('LSTAMP', {}), n: n, sent: sent, stats: prop_('LSTATS', {}), options: prop_('LOPT', {}), uploads: uploads_(ls, user).slice(-60) };
}
function legLoad_(ls, p) { var sh = legTab_(ls, p); if (!sh || sh.getLastRow() < 2) return { stamp: prop_('LSTAMP', {})[p] || 0, rows: [LHEAD] }; return { stamp: prop_('LSTAMP', {})[p] || 0, rows: sh.getRange(1, 1, sh.getLastRow(), LHEAD.length).getDisplayValues() }; }

// 0.1.51: the same rows, packed (about 1/8 of the size). "have" is the mark of the rows the app already holds: when nothing changed, nothing is sent.
// A packed copy of each program is kept in the hidden tab "Quick copy", so a first opening gets every program in one answer without reading 34,000 rows.
var QUICK = 'Quick copy', CELL = 45000;
function legPacked_(ls, p, have) {
  var d = legLoad_(ls, p), j = JSON.stringify(d.rows);
  var h = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, j, Utilities.Charset.UTF_8));
  if (have && have === h && quickMark_(ls, p) === h) return { stamp: d.stamp, h: h, same: true };
  var gz = Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(j, 'application/json')).getBytes());
  try { quickSave_(ls, p, h, d.stamp, gz); } catch (e) {} // only a faster copy: the answer never depends on it
  return have && have === h ? { stamp: d.stamp, h: h, same: true } : { stamp: d.stamp, h: h, gz: gz };
}
function quickRow_(sh, p) { var n = sh.getLastRow(); if (n < 2) return 0; var v = sh.getRange(2, 1, n - 1, 1).getDisplayValues(); for (var i = 0; i < v.length; i++) if (v[i][0] === p) return i + 2; return 0; }
function quickMark_(ls, p) { var sh = ls.getSheetByName(QUICK), r = sh ? quickRow_(sh, p) : 0; return r ? sh.getRange(r, 2).getDisplayValue().slice(1) : ''; }
function quickSave_(ls, p, h, stamp, gz) {
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var sh = ls.getSheetByName(QUICK); if (!sh) { sh = ls.insertSheet(QUICK, ls.getSheets().length); sh.getRange(1, 1, 1, 4).setValues([['Program', 'Mark', 'Stamp', 'Packed copy, made by Wasel']]); sh.hideSheet(); }
    var c = []; for (var i = 0; i < gz.length; i += CELL) c.push('.' + gz.slice(i, i + CELL));
    var need = 4 + c.length; if (sh.getMaxColumns() < need) sh.insertColumnsAfter(sh.getMaxColumns(), need - sh.getMaxColumns());
    var r = quickRow_(sh, p) || Math.max(2, sh.getLastRow() + 1), row = [p, '.' + h, String(stamp), String(c.length)].concat(c); while (row.length < sh.getMaxColumns()) row.push('');
    sh.getRange(r, 1, 1, row.length).setValues([row]);
  } finally { lock.releaseLock(); }
}
function legAll_(ls) {
  var sh = ls.getSheetByName(QUICK), out = {}; if (!sh || sh.getLastRow() < 2) return out;
  sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).getDisplayValues().forEach(function (r) { var n = +r[3]; if (LTABS[r[0]] && n) out[r[0]] = { h: r[1].slice(1), stamp: +r[2] || 0, gz: r.slice(4, 4 + n).map(function (x) { return x.slice(1); }).join('') }; });
  return out;
}

// ---- the Import ---- a sheet waits in the "Waiting" tab until the owner decides. Nothing reaches a program before that.
var MAXROWS = 20000;
function legSubmit_(ls, req, user) {
  if (!LTABS[req.p]) throw new Error('Program not found');
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var up = logTab_(ls, 'Uploads', UP_HEAD), wt = logTab_(ls, 'Waiting', ['Import', 'Line', 'Row', 'State']);
    var now = Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy-MM-dd HH:mm'), id = String(req.id || '');
    if (req.step === 'start') { id = 'U' + Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyMMdd-HHmmss') + '-' + Math.floor(Math.random() * 90 + 10); up.appendRow([id, req.p, txt_(req.file).slice(0, 120), user, "'" + now, 'sending', 0, 0, 0, 0, '', '', 0, 0, '']); return { id: id }; }
    var u = findUp_(up, id); if (!u || u.by.toLowerCase() !== String(user).toLowerCase() || u.state !== 'sending') throw new Error('Upload not found');
    if (req.step === 'rows') {
      var list = (req.rows || []).slice(0, 1000); if (!list.length) return { id: id }; if (u.n + list.length > MAXROWS) throw new Error('This file is too long. ' + MAXROWS + ' rows is the most for one upload.');
      var vals = list.map(function (x, i) { var c = {}; Object.keys(x).slice(0, 60).forEach(function (k) { c[k] = typeof x[k] === 'string' ? noNid_(x[k]) : x[k]; }); return [id, u.n + i + 1, JSON.stringify(c, function (_k, v) { return typeof v === 'string' ? noNid_(v) : v; }), '']; });
      addRows_(wt, vals); up.getRange(u.row, 7).setValue(u.n + list.length); return { id: id, n: u.n + list.length };
    }
    if (req.step === 'done') {
      if (Number(req.expect) !== u.n) throw new Error('The upload is not complete (' + u.n + ' of ' + req.expect + ' rows). Send it again.');
      up.getRange(u.row, 6).setValue('waiting'); up.getRange(u.row, 8, 1, 3).setValues([[+req.ok || 0, +req.look || 0, +req.no || 0]]); up.getRange(u.row, 15).setValue(String(req.choices || '').replace(/[23]\d{13}(?!\d)/g, '').slice(0, 45000));
      if (!isOwner_(user)) { try { MailApp.sendEmail({ to: OWNER, subject: 'Wasel: a Legacy sheet is waiting for your approval (' + LTABS[req.p] + ')', body: user + ' uploaded "' + u.file + '" to ' + LTABS[req.p] + '.\n\n' + u.n + ' rows: ' + (+req.ok || 0) + ' passed every check, ' + (+req.look || 0) + ' need a look, ' + (+req.no || 0) + ' cannot be added.\n\nOpen Wasel > Legacy > Approvals to decide.' }); } catch (e) {} }
      return { id: id, state: 'waiting' };
    }
    if (req.step === 'cancel') { dropWaiting_(wt, id); up.getRange(u.row, 6).setValue('cancelled'); return { id: id }; }
    throw new Error('Unknown step');
  } finally { lock.releaseLock(); }
}
function findUp_(up, id) { var n = up.getLastRow(); if (n < 2) return null; var v = up.getRange(2, 1, n - 1, UP_HEAD.length).getDisplayValues(); for (var i = 0; i < v.length; i++) if (v[i][0] === id) return { row: i + 2, id: id, p: v[i][1], file: v[i][2], by: v[i][3], state: v[i][5], n: +v[i][6], added: +v[i][12] || 0, filled: +v[i][13] || 0 }; return null; }
function waiting_(wt, id) { var n = wt ? wt.getLastRow() : 0; if (n < 2) return []; return wt.getRange(2, 1, n - 1, 4).getDisplayValues().map(function (r, i) { return { row: i + 2, imp: r[0], n: +r[1], json: r[2], state: r[3] }; }).filter(function (r) { return r.imp === id; }); }
function delRows_(sh, rows) { rows = rows.slice().sort(function (a, b) { return b - a; }); for (var i = 0; i < rows.length;) { var j = i; while (j + 1 < rows.length && rows[j + 1] === rows[j] - 1) j++; if (sh.getMaxRows() <= rows[i]) sh.insertRowAfter(sh.getMaxRows()); sh.deleteRows(rows[j], j - i + 1); i = j + 1; } }
// Adds rows under the last one, making room in the sheet first.
function addRows_(sh, vals) { var at = sh.getLastRow() + 1, need = at + vals.length - 1 - sh.getMaxRows(); if (need > 0) sh.insertRowsAfter(sh.getMaxRows(), need); sh.getRange(at, 1, vals.length, vals[0].length).setNumberFormat('@').setValues(vals); }
function dropWaiting_(wt, id) { delRows_(wt, waiting_(wt, id).map(function (r) { return r.row; })); }
function legRows_(ls, id, user) { var u = findUp_(logTab_(ls, 'Uploads', UP_HEAD), String(id)); if (!u || (!isOwner_(user) && u.by.toLowerCase() !== String(user).toLowerCase())) throw new Error('Upload not found'); return waiting_(ls.getSheetByName('Waiting'), u.id).filter(function (r) { return !r.state; }).map(function (r) { return { n: r.n, x: JSON.parse(r.json) }; }); }
// The owner's decision. add: new rows. fill: empty details of people already there. Lines not named stay waiting, unless close is set.
function legDecide_(ls, req, user) {
  var lock = LockService.getScriptLock(); lock.waitLock(30000);
  try {
    var up = logTab_(ls, 'Uploads', UP_HEAD), wt = logTab_(ls, 'Waiting', ['Import', 'Line', 'Row', 'State']), u = findUp_(up, String(req.id)); if (!u || ['waiting', 'partly'].indexOf(u.state) < 0) throw new Error('This upload was already decided.');
    var now = "'" + Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy-MM-dd HH:mm'), w = {}; waiting_(wt, u.id).forEach(function (r) { if (!r.state) w[r.n] = r; });
    if (req.back) { up.getRange(u.row, 6).setValue('returned'); up.getRange(u.row, 11, 1, 2).setValues([[txt_(req.note || '').slice(0, 500), now]]); dropWaiting_(wt, u.id); if (u.by.toLowerCase() !== OWNER) { try { MailApp.sendEmail({ to: u.by, subject: 'Wasel: your Legacy sheet needs a change', body: 'Your sheet "' + u.file + '" (' + LTABS[u.p] + ') came back with this note:\n\n' + String(req.note || '') + '\n\nPlease update it and upload it again.' }); } catch (e) {} } return { state: 'returned' }; }
    var sh = legTab_(ls, u.p, true), add = (req.add || []).filter(function (x) { return w[x.n]; }), fill = (req.fill || []).filter(function (x) { return w[x.n]; });
    if (add.length) addRows_(sh, add.map(function (x) { return legRow_(x.x, u.id, u.id + '-' + x.n); }));
    var done = 0;
    if (fill.length) {
      var fl = logTab_(ls, 'Completed', ['Import', 'Program', 'Person ID', 'Column', 'Before', 'After']), ids = {}, last = sh.getLastRow(); sh.getRange(1, LHEAD.length, last, 1).getDisplayValues().forEach(function (r, i) { if (r[0]) ids[r[0]] = i + 1; }); var lg = [];
      fill.forEach(function (x) { var row = ids[x.id]; if (!row) return; var cur = sh.getRange(row, 1, 1, LHEAD.length).getDisplayValues()[0], any = false; Object.keys(x.set || {}).forEach(function (f) { var c = LBASE[f] || (LX.indexOf(f) >= 0 && f !== 'imp' && f !== 'id' ? 12 + LX.indexOf(f) : 0); if (!c) return; var b = String(cur[c - 1]).trim(); if (b && b !== NR) return; var v = txt_(x.set[f]); if (!v || v === NR) return; sh.getRange(row, c).setNumberFormat('@').setValue(v); lg.push([u.id, u.p, x.id, c, b, v]); any = true; }); if (any) done++; });
      if (lg.length) addRows_(fl, lg);
    }
    var gone = add.concat(fill).map(function (x) { return x.n; }).concat(req.drop || []); delRows_(wt, gone.filter(function (n, i) { return w[n] && gone.indexOf(n) === i; }).map(function (n) { return w[n].row; }));
    if ((req.names || []).length) { var nt = logTab_(ls, 'Names', ['Kind', 'Written', 'Name', 'Added by']); addRows_(nt, req.names.slice(0, 2000).map(function (n) { return [txt_(n[0]), txt_(n[1]), txt_(n[2]), user]; })); }
    var left = waiting_(wt, u.id).length, state = req.more ? u.state : left && !req.close ? 'partly' : 'approved'; if (!req.more && req.close && left) { dropWaiting_(wt, u.id); left = 0; }
    up.getRange(u.row, 6).setValue(state); up.getRange(u.row, 12, 1, 3).setValues([[now, u.added + add.length, u.filled + done]]);
    return { state: state, added: add.length, filled: done, left: left, stamp: stamp_(u.p) };
  } finally { lock.releaseLock(); }
}
// Takes an upload back: its rows go, and the details it completed are emptied again. Someone already emailed stays, so no send record is lost.
function legUndo_(ls, id, user) {
  var lock = LockService.getScriptLock(); lock.waitLock(30000);
  try {
    var up = logTab_(ls, 'Uploads', UP_HEAD), u = findUp_(up, String(id)); if (!u || ['approved', 'partly'].indexOf(u.state) < 0) throw new Error('This upload cannot be undone.');
    var sh = legTab_(ls, u.p), n = sh.getLastRow(), del = [], kept = 0;
    if (n > 1) { var v = sh.getRange(2, 9, n - 1, LHEAD.length - 8).getDisplayValues(), ic = LHEAD.length - 2 - 8; v.forEach(function (r, i) { if (r[ic] !== u.id) return; if ((r[0].trim() && r[0].trim() !== NOT_SENT) || r[1].trim()) kept++; else del.push(i + 2); }); }
    var fl = ls.getSheetByName('Completed'), back = 0;
    if (fl && fl.getLastRow() > 1) { var ids = {}; sh.getRange(1, LHEAD.length, n, 1).getDisplayValues().forEach(function (r, i) { if (r[0]) ids[r[0]] = i + 1; }); var f = fl.getRange(2, 1, fl.getLastRow() - 1, 6).getDisplayValues(), fr = []; f.forEach(function (r, i) { if (r[0] !== u.id) return; fr.push(i + 2); var row = ids[r[2]]; if (row && sh.getRange(row, +r[3]).getDisplayValue() === r[5]) { sh.getRange(row, +r[3]).setValue(r[4]); back++; } }); delRows_(fl, fr); }
    delRows_(sh, del); var wt = ls.getSheetByName('Waiting'); if (wt) dropWaiting_(wt, u.id);
    up.getRange(u.row, 6).setValue('undone'); up.getRange(u.row, 12).setValue("'" + Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy-MM-dd HH:mm'));
    return { removed: del.length, kept: kept, reverted: back, stamp: stamp_(u.p) };
  } finally { lock.releaseLock(); }
}
