/**
 * Wasel Scheduler — sends Wasel's scheduled emails from each person's own Gmail.
 *
 * Wasel saves every scheduled email as a draft in the sender's Gmail, then opens this
 * web app once with the draft ids and the time. The app runs as the person who opens it,
 * remembers the job, and sets a timer; at that time it sends the drafts, a few seconds apart.
 * It works when the person's computer is off.
 *
 * Deploy: Deploy > New deployment > Web app
 *   Execute as: User accessing the web app
 *   Who has access: Anyone within gie.xyz  (or "Anyone with Google account" if dsqr.xyz must use it too)
 * Updating later: Manage deployments > Edit > New version (keeps the same link).
 */
var MAX_PER_JOB = 40;

function doGet(e) {
  var p = (e && e.parameter) || {};
  var ids = String(p.ids || '').split(',').filter(function (x) { return /^[\w-]+$/.test(x); });
  var at = Number(p.at);
  if (!ids.length || !at) return page_('Nothing to schedule', 'Open this from Wasel.', false);
  if (ids.length > MAX_PER_JOB) return page_('Too many emails', 'Schedule at most ' + MAX_PER_JOB + ' at a time.', false);
  if (at < Date.now() - 60000) return page_('That time has passed', 'Pick a later time in Wasel.', false);
  var missing = ids.filter(function (id) { try { GmailApp.getDraft(id); return false; } catch (err) { return true; } });
  if (missing.length) return page_('Some drafts are missing', missing.length + ' of the emails were not found in your Gmail drafts. Schedule them again from Wasel.', false);

  var lock = LockService.getUserLock(); lock.waitLock(20000);
  try {
    var jobs = jobs_();
    var key = ids.join(',');
    if (!jobs.some(function (j) { return j.ids.join(',') === key; })) jobs.push({ ids: ids, at: at });
    save_(jobs);
    rearm_(jobs);
  } finally { lock.releaseLock(); }
  var when = Utilities.formatDate(new Date(at), Session.getScriptTimeZone(), "EEE d MMM yyyy, HH:mm");
  return page_('Scheduled', ids.length + ' email' + (ids.length === 1 ? '' : 's') + ' will go out from your Gmail on ' + when + '. You can close this tab.', true);
}

// Runs on the timer: sends every job that is due.
function sendDue() {
  var lock = LockService.getUserLock(); lock.waitLock(30000);
  try {
    var now = Date.now(), keep = [];
    jobs_().forEach(function (j) {
      if (j.at > now + 60000) { keep.push(j); return; }
      j.ids.forEach(function (id) {
        try { GmailApp.getDraft(id).send(); Utilities.sleep(3000); } catch (err) { console.warn('Draft ' + id + ': ' + err); }
      });
    });
    save_(keep);
    rearm_(keep);
  } finally { lock.releaseLock(); }
}

function jobs_() { return JSON.parse(PropertiesService.getUserProperties().getProperty('jobs') || '[]'); }
function save_(jobs) { PropertiesService.getUserProperties().setProperty('jobs', JSON.stringify(jobs)); }
// One timer per pending job; old timers are cleared first.
function rearm_(jobs) {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'sendDue') ScriptApp.deleteTrigger(t); });
  var times = {};
  jobs.forEach(function (j) { times[j.at] = true; });
  Object.keys(times).slice(0, 15).forEach(function (t) { ScriptApp.newTrigger('sendDue').timeBased().at(new Date(Math.max(Number(t), Date.now() + 60000))).create(); });
}

function page_(title, text, ok) {
  var c = ok ? '#1F6B3A' : '#8A2A1F';
  return HtmlService.createHtmlOutput(
    '<div style="font-family:system-ui,Arial;background:#151B1D;color:#fff;min-height:100vh;display:flex;align-items:center;justify-content:center;margin:-8px">' +
    '<div style="background:#fff;color:#1E2426;border-radius:16px;padding:32px 36px;max-width:440px;text-align:center;border-top:4px solid #E0A940">' +
    '<div style="font-size:12px;letter-spacing:2px;color:#0E7C9B;font-weight:bold">WASEL · SCHEDULER</div>' +
    '<h2 style="margin:10px 0;color:' + c + '">' + title + '</h2><p style="color:#4B5457;line-height:1.5">' + text + '</p></div></div>'
  ).setTitle('Wasel Scheduler');
}
