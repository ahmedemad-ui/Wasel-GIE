/**
 * Wasel GIE – data bridge.
 * Runs as the sheet owner, so teammates never need access to the sheet itself.
 * Every request must carry a Google ID token from a signed-in @gie.xyz user of the Wasel app.
 */
var CLIENT_ID = '67607896076-7c0qeu4u42et05n5314vel81rup8emqv.apps.googleusercontent.com';
var ALLOWED_DOMAINS = ['gie.xyz', 'gie.ae', 'dsqr.xyz'];
var SKIP_TABS = ['Dropdown options'];

function doPost(e) {
  try {
    var req = JSON.parse(e.postData.contents);
    var user = verify_(req.idToken);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    if (req.action === 'load') return json_({ ok: true, data: loadAll_(ss) });
    if (req.action === 'setStatus') return json_({ ok: true, data: setStatus_(ss, req, user) });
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
  if (t.aud !== CLIENT_ID || String(t.email_verified) !== 'true' || ALLOWED_DOMAINS.indexOf(domain) < 0) throw new Error('Access denied');
  return t.email;
}

function loadAll_(ss) {
  var out = {};
  ss.getSheets().forEach(function (sh) {
    var name = sh.getName();
    if (SKIP_TABS.indexOf(name) >= 0) return;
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

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
