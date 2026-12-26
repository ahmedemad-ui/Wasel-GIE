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
    if (req.action === 'load') return json_({ ok: true, data: loadAll_(ss, isOlo_(user) ? OLO_TAB : null) });
    if (req.action === 'setStatus') { if (isOlo_(user) && req.tab !== OLO_TAB) throw new Error('Access denied'); return json_({ ok: true, data: setStatus_(ss, req, user) }); }
    if (req.action === 'claim') { if (isOlo_(user) && req.tab !== OLO_TAB) throw new Error('Access denied'); return json_({ ok: true, data: claim_(ss, req, user) }); }
    if (req.action === 'export') { ownerOnly_(user); return json_({ ok: true, data: export_(ss, req) }); }
    if (req.action === 'reset') { ownerOnly_(user); return json_({ ok: true, data: reset_(ss, req, user) }); }
    if (req.action === 'setAi') { if (isOlo_(user) && req.tab !== OLO_TAB) throw new Error('Access denied'); return json_({ ok: true, data: setAi_(ss, req, user) }); }
    if (req.action === 'files') { if (isOlo_(user)) return json_({ ok: true, data: [] }); return json_({ ok: true, data: files_(req) }); }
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

function loadAll_(ss, only) {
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
    out[name] = v.map(function (r) { var row = r.slice(0, 11); if (at.some(function (c) { return c >= 0; })) at.forEach(function (c) { row.push(c >= 0 ? r[c] : ''); }); return row; });
  });
  return out;
}

function setStatus_(ss, req, user) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = ss.getSheetByName(req.tab);
    if (!sh) throw new Error('Tab not found');
    var row = Number(req.row);
    if (!(row >= 2)) throw new Error('Bad row');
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
    return { by: user };
  } finally { lock.releaseLock(); }
}

// 0.1.44: right before an email, the row is held for this sender for 5 minutes, only while it is still not sent
// (a follow-up: still "sent", no newer follow-up than the sender saw). A teammate sending to the same person is told to skip.
function claim_(ss, req, user) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = ss.getSheetByName(req.tab);
    if (!sh) throw new Error('Tab not found');
    var row = Number(req.row);
    if (!(row >= 2)) throw new Error('Bad row');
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
    var sh = ss.getSheetByName(req.tab);
    if (!sh) throw new Error('Tab not found');
    var row = Number(req.row);
    if (!(row >= 2)) throw new Error('Bad row');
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
