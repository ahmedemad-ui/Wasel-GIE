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
    if (req.action === 'export') { ownerOnly_(user); return json_({ ok: true, data: export_(ss, req) }); }
    if (req.action === 'reset') { ownerOnly_(user); return json_({ ok: true, data: reset_(ss, req, user) }); }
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
    out[name] = last ? sh.getRange(1, 1, last, Math.min(12, Math.max(1, sh.getLastColumn()))).getDisplayValues() : [];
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
    // "Sent" only with a real send record from Wasel.
    if (req.status === 'اتبعت' && !/(Sent|Follow-up) by /.test(String(req.note || sh.getRange(row, 10).getValue()))) throw new Error('Sent is marked only when the email goes out from Wasel.');
    sh.getRange(row, 9).setValue(req.status);
    if (req.note !== undefined && req.note !== null) sh.getRange(row, 10).setValue(req.note);
    return { by: user };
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

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
