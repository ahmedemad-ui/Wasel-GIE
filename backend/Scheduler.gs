/**
 * Wasel Scheduler — sends Wasel's scheduled emails from each person's own Gmail.
 *
 * Wasel saves every scheduled email as a draft in the sender's Gmail, then opens this
 * web app once with the draft ids and the time. The app runs as the person who opens it,
 * remembers the job, and sets a timer; at that time it sends the drafts, a few seconds apart.
 * It works when the person's computer is off.
 * Wasel also saves a follow-up draft (and optionally a reminder) for each person; before sending those, the scheduler
 * checks the sender's Gmail (spam included) and deletes the draft if the person has already replied.
 *
 * Deploy: Deploy > New deployment > Web app
 *   Execute as: User accessing the web app
 *   Who has access: Anyone within gie.xyz  (or "Anyone with Google account" if dsqr.xyz must use it too)
 * Updating later: Manage deployments > Edit > New version (keeps the same link).
 */
var MAX_PER_JOB = 40;

// Query parameters (all optional, but at least one list is needed):
//   ids,at        first emails (drafts) and the time they go out
//   fu,fuat       follow-up drafts and their time
//   re,reat       second follow-up (reminder) drafts and their time
//   th,that       thank-you drafts (30 days after the first email) and their time — 0.1.36
//   since         when the first emails went out; follow-ups and reminders are dropped for anyone who replied after that
function doGet(e) {
  var p = (e && e.parameter) || {};
  var list = function (k) { return String(p[k] || '').split(',').filter(function (x) { return /^[\w-]+$/.test(x); }); };
  var specs = [
    { ids: list('ids'), at: Number(p.at), chk: false },
    { ids: list('fu'), at: Number(p.fuat), chk: true },
    { ids: list('re'), at: Number(p.reat), chk: true, kind: 'second follow-up' },
    { ids: list('th'), at: Number(p.that), chk: true, kind: 'thank-you' }
  ].filter(function (j) { return j.ids.length; });
  var since = Number(p.since) || Date.now();
  if (!specs.length) return page_('Nothing to schedule', 'Open this from Wasel.', false);
  for (var i = 0; i < specs.length; i++) {
    var j = specs[i];
    if (!j.at) return page_('Nothing to schedule', 'Open this from Wasel.', false);
    if (j.ids.length > MAX_PER_JOB) return page_('Too many emails', 'Schedule at most ' + MAX_PER_JOB + ' at a time.', false);
    if (j.at < Date.now() - 60000) return page_('That time has passed', 'Pick a later time in Wasel.', false);
    j.since = since;
  }
  var missing = 0;
  specs.forEach(function (j) { j.ids.forEach(function (id) { try { GmailApp.getDraft(id); } catch (err) { missing++; } }); });
  if (missing) return page_('Some drafts are missing', missing + ' of the emails were not found in your Gmail drafts. Schedule them again from Wasel.', false);

  var lock = LockService.getUserLock(); lock.waitLock(20000);
  try {
    var jobs = jobs_();
    specs.forEach(function (j) {
      var key = j.ids.join(',');
      if (!jobs.some(function (x) { return x.ids.join(',') === key; })) jobs.push(j);
    });
    save_(jobs);
    rearm_(jobs);
  } finally { lock.releaseLock(); }
  var tz = Session.getScriptTimeZone();
  var fmt = function (t) { return Utilities.formatDate(new Date(t), tz, "EEE d MMM yyyy, HH:mm"); };
  var lines = specs.map(function (j) { return j.ids.length + ' ' + (j.chk ? (j.kind || 'follow-up') : 'email') + (j.ids.length === 1 ? '' : 's') + ' on ' + fmt(j.at); });
  return page_('Scheduled', lines.join('<br>') + '<br><br>They go out from your Gmail, even when your computer is off. Follow-ups and the thank-you go in the same conversation as the first email, and are skipped for anyone who replied. You can close this tab.', true);
}

// Runs on the timer: sends every job that is due.
// Google stops a run after 6 minutes, so a run stops starting new emails after 4.5 minutes and the rest go a minute later.
// An email that fails is tried again 10 minutes later (3 tries in all), and the last failure is kept in 'failed'.
function sendDue() {
  var lock = LockService.getUserLock(); lock.waitLock(30000);
  try {
    var now = Date.now(), t0 = now, keep = [], failed = [];
    jobs_().forEach(function (j) {
      if (j.at > now + 60000) { keep.push(j); return; }
      var left = [], retry = [];
      j.ids.forEach(function (id) {
        if (Date.now() - t0 > 270000) { left.push(id); return; }
        try {
          var d = GmailApp.getDraft(id);
          if (j.chk && replied_(toOf_(d), j.since)) { d.deleteDraft(); return; }
          d.send(); Utilities.sleep(3000);
        } catch (err) {
          console.warn('Draft ' + id + ': ' + err);
          if ((j.tries || 0) < 2) retry.push(id); else failed.push({ id: id, at: Date.now(), kind: j.chk ? (j.kind || 'follow-up') : 'email', error: String(err).slice(0, 200) });
        }
      });
      if (left.length) keep.push(Object.assign({}, j, { ids: left, at: Date.now() }));
      if (retry.length) keep.push(Object.assign({}, j, { ids: retry, at: Date.now() + 10 * 60000, tries: (j.tries || 0) + 1 }));
    });
    save_(keep);
    if (failed.length) { var P = PropertiesService.getUserProperties(), was = JSON.parse(P.getProperty('failed') || '[]'); P.setProperty('failed', JSON.stringify(was.concat(failed).slice(-100))); }
    rearm_(keep);
  } finally { lock.releaseLock(); }
}

function toOf_(draft) { var m = String(draft.getMessage().getTo() || '').match(/[^\s<>,;"]+@[^\s<>,;"]+/); return m ? m[0] : ''; }
// True if this person wrote to us after `since` (out-of-office and bounce messages do not count). Spam is searched too.
function replied_(email, since) {
  if (!email) return false;
  var day = Utilities.formatDate(new Date(since), Session.getScriptTimeZone(), 'yyyy/MM/dd');
  var q = 'in:anywhere from:' + email + ' after:' + day + ' -from:(mailer-daemon OR postmaster) -subject:("automatic reply" OR "out of office" OR autoreply OR "auto-reply" OR undeliverable OR "delivery status")';
  return GmailApp.search(q, 0, 1).length > 0;
}

function jobs_() { return JSON.parse(PropertiesService.getUserProperties().getProperty('jobs') || '[]'); }
function save_(jobs) { PropertiesService.getUserProperties().setProperty('jobs', JSON.stringify(jobs)); }
// One timer per pending job; old timers are cleared first.
function rearm_(jobs) {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'sendDue') ScriptApp.deleteTrigger(t); });
  var times = {};
  jobs.forEach(function (j) { times[j.at] = true; });
  // the 15 soonest times (Google allows only so many timers); later ones get a timer when these have run
  Object.keys(times).map(Number).sort(function (a, b) { return a - b; }).slice(0, 15).forEach(function (t) { ScriptApp.newTrigger('sendDue').timeBased().at(new Date(Math.max(Number(t), Date.now() + 60000))).create(); });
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
