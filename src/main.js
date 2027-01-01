const { app, BrowserWindow, ipcMain, shell, dialog, Tray, Menu, nativeImage, powerMonitor, Notification } = require('electron');
// 0.1.44: an attachment grows by about a third when it is sent (base64), so limits are checked on the size inside the email.
const sentMB = (bytes) => Math.ceil(bytes / 3) * 4 * 1.03 / (1024 * 1024);
const path = require('path');
const fs = require('fs');
const google = require('./google');
const wa = require('./whatsapp'); wa.setMain(() => win);
const ai = require('./ai');

// Data bridge: Apps Script web app inside the owner's data sheet. Teammates never get access to the sheet itself.
// Wasel Scheduler (backend/Scheduler.gs), deployed to run as each person. Filled in once it is deployed.
const SCHEDULER_URL = 'https://script.google.com/a/macros/gie.xyz/s/AKfycbzin7ZEwk5etZ7D_GSJIfK_5k-2Pqj1SfgnOnNYN_zEL290No5dUEVmo5-vWw9H5VsB/exec';
const DEFAULT_BRIDGE_URL = 'https://script.google.com/macros/s/AKfycbzLa-fIJkt7XB9Cj3cLw3cfLTWsnw-1BGVU2PI6uuxbNUMHQ-uCypXm2qv8MnYmFjdo/exec';
const DAILY_LIMIT = 40;
const WA_DAILY_LIMIT = 20; // WhatsApp messages per project number per day, on this computer (the sheet count covers the team)

const settingsFile = () => path.join(app.getPath('userData'), 'settings.json');
function readSettings() {
  try { return JSON.parse(fs.readFileSync(settingsFile(), 'utf8')); } catch { return {}; }
}
function writeSettings(s) { fs.writeFileSync(settingsFile(), JSON.stringify(s, null, 2)); }
function settings() { const s = readSettings(); return { ...s, bridgeUrl: s.bridgeUrl || DEFAULT_BRIDGE_URL, schedulerUrl: s.schedulerUrl || SCHEDULER_URL }; }

function sentToday() {
  const s = readSettings(); const today = new Date().toISOString().slice(0, 10);
  return s.sentDate === today ? s.sentCount || 0 : 0;
}
function addSent(n) {
  const s = readSettings(); const today = new Date().toISOString().slice(0, 10);
  if (s.sentDate !== today) { s.sentDate = today; s.sentCount = 0; }
  s.sentCount += n; writeSettings(s);
}

let win, splash;
// 0.1.34: Wasel keeps running when its window is closed. Only "Quit Wasel" next to the clock
// (or installing an update) really quits, so sending and the background checks go on.
let tray = null, quitting = false, sending = null; // sending: { done, total } while a batch runs
const batchFile = () => path.join(app.getPath('userData'), 'batch.json');
function readBatch() { try { return JSON.parse(fs.readFileSync(batchFile(), 'utf8')); } catch { return null; } }
function writeBatch(b) { fs.writeFileSync(batchFile(), JSON.stringify(b)); }
// Marks an unfinished batch so the next report can say why it stopped.
function markBatch(key) { const b = readBatch(); if (b && !b.endedAt) { b[key] = Date.now(); writeBatch(b); } }
function showWin() { const w = win || splash; if (!w) { createWindow(); return; } if (w.isMinimized()) w.restore(); w.show(); w.focus(); }
function trayMenu() {
  if (!tray) return;
  const login = app.getLoginItemSettings().openAtLogin;
  tray.setToolTip(sending ? `Wasel GIE · Sending ${sending.done}/${sending.total}` : 'Wasel GIE');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Open Wasel', click: showWin },
    { label: sending ? `Sending ${sending.done}/${sending.total}` : 'Not sending', enabled: false },
    { type: 'separator' },
    { label: 'Open when the computer starts', type: 'checkbox', checked: login, click: (m) => { app.setLoginItemSettings({ openAtLogin: m.checked }); trayMenu(); } },
    { label: 'Quit Wasel', click: () => quitApp() },
  ]));
}
function createTray() {
  try {
    tray = new Tray(nativeImage.createFromPath(path.join(__dirname, 'assets', 'tray.png')));
    tray.on('click', () => { if (process.platform !== 'darwin') showWin(); });
    trayMenu();
  } catch (e) { console.error('tray', e); }
}
// Asks first when a send is still running. Returns false if the person chose to keep Wasel open.
async function okToQuit(action) {
  if (!sending) return true;
  const r = await dialog.showMessageBox(win && win.isVisible() ? win : null, { type: 'warning', buttons: ['Keep sending', action], defaultId: 0, cancelId: 0, message: `Sending is still running (${sending.done}/${sending.total}).`, detail: `If you ${action.toLowerCase()} now, the rest stops. Next time you open Wasel, it shows who was sent and who is left.` });
  return r.response === 1;
}
async function quitApp() {
  if (!(await okToQuit('Quit'))) return;
  if (sending) markBatch('quitAt');
  quitting = true; app.quit();
}
// A small window that shows right away while the app loads (so a second click doesn't feel needed).
function createSplash() {
  splash = new BrowserWindow({ width: 360, height: 240, frame: false, resizable: false, movable: true, show: true, center: true, skipTaskbar: false, backgroundColor: '#151B1D', title: 'Wasel GIE', webPreferences: { sandbox: true, contextIsolation: true } });
  splash.loadFile(path.join(__dirname, 'renderer', 'splash.html'));
  splash.on('closed', () => { splash = null; });
}
function createWindow() {
  win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 1180, minHeight: 760,
    backgroundColor: '#151B1D', title: 'Wasel GIE — by Ahmed Emad', show: false,
    // Sending goes on while the window is hidden, so its timers must not be slowed down.
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false },
  });
  win.removeMenu();
  // Closing the window only hides it; Wasel keeps running next to the clock.
  win.on('close', (e) => {
    if (quitting) return;
    e.preventDefault(); win.hide();
    const s = readSettings();
    if (!s.trayHint && tray) {
      writeSettings({ ...s, trayHint: true });
      const where = process.platform === 'darwin' ? 'in the menu bar at the top of the screen' : 'next to the clock';
      try { new Notification({ title: 'Wasel is still running', body: `Sending and reply checks go on. To open or quit Wasel, use its icon ${where}.` }).show(); } catch {}
    }
  });
  // Windows shutting down or signing out: let it close.
  win.on('session-end', () => { if (sending) markBatch('shutdownAt'); quitting = true; });
  // WhatsApp windows stay open hidden in the background, so once the main window is really gone the app quits.
  win.on('closed', () => { win = null; app.quit(); });
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  win.once('ready-to-show', () => { win.show(); win.focus(); if (splash) setTimeout(() => { try { splash.close(); } catch {} }, 150); });
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
}

// Mac without an Apple developer account can't self-update, so we check GitHub for a newer
// version and show a "Download" button that opens the new installer in the browser.
async function checkMacUpdate() {
  try {
    const r = await fetch('https://api.github.com/repos/ahmedemad-ui/Wasel-GIE-downloads/releases/latest', { headers: { Accept: 'application/vnd.github+json' } });
    if (!r.ok) return;
    const rel = await r.json();
    const latest = String(rel.tag_name || '').replace(/^v/, '');
    const cur = app.getVersion();
    const newer = latest.split('.').map(Number).some((n, i, arr) => { const c = cur.split('.').map(Number); for (let k = 0; k < arr.length; k++) { if ((arr[k] || 0) !== (c[k] || 0)) return (arr[k] || 0) > (c[k] || 0); } return false; });
    const dmg = (rel.assets || []).find((a) => a.name.endsWith('.dmg'));
    if (newer && dmg) win?.webContents.send('update-manual', { version: latest, url: dmg.browser_download_url });
  } catch {}
}
function setupUpdates() {
  if (!app.isPackaged) return;
  if (process.platform === 'darwin') { setTimeout(checkMacUpdate, 5000); setInterval(checkMacUpdate, 2 * 60 * 60 * 1000); return; }
  try {
    const { autoUpdater } = require('electron-updater');
    autoUpdater.autoDownload = true;
    // Never install silently on quit: if someone reopens the app mid-install, files are missing.
    // The user clicks "Restart to update" and the app installs and reopens by itself.
    autoUpdater.autoInstallOnAppQuit = false;
    autoUpdater.allowPrerelease = !!readSettings().beta;
    autoUpdater.on('update-downloaded', (info) => win?.webContents.send('update-ready', info.version));
    const check = () => { autoUpdater.allowPrerelease = !!readSettings().beta; autoUpdater.checkForUpdates().catch(() => {}); };
    check();
    setInterval(check, 2 * 60 * 60 * 1000);
    ipcMain.handle('update:install', async () => { if (!(await okToQuit('Restart'))) return false; if (sending) markBatch('quitAt'); quitting = true; setImmediate(() => autoUpdater.quitAndInstall(true, true)); return true; });
    ipcMain.handle('update:check', () => check());
  } catch (e) { console.error('updater', e); }
}

// Project logos travel inside the email (cid:logo-<file>), so they show without loading anything.
function inlineLogos(html) {
  const out = []; const seen = new Set();
  for (const m of String(html).matchAll(/cid:logo-([\w-]+\.(?:png|jpe?g))/g)) {
    if (seen.has(m[1])) continue; seen.add(m[1]);
    try { const buf = fs.readFileSync(path.join(__dirname, 'renderer', 'assets', 'logos', m[1])); out.push({ cid: `logo-${m[1]}`, name: m[1], type: /png$/.test(m[1]) ? 'image/png' : 'image/jpeg', base64: buf.toString('base64') }); } catch {}
  }
  return out;
}
const handle = (name, fn) => ipcMain.handle(name, async (_e, ...args) => {
  try { return { ok: true, data: await fn(...args) }; }
  catch (e) { return { ok: false, error: e.message }; }
});

handle('auth:session', () => google.session());
handle('auth:signIn', (asOlo) => google.signIn(asOlo === true));
handle('auth:hasOloClient', () => google.hasOloClient());
handle('auth:signOut', () => { legForget(); return google.signOut(); });
handle('olo:session', () => google.oloSession());
handle('olo:signIn', () => google.oloSignIn());
handle('olo:signOut', () => google.oloSignOut());
handle('settings:get', () => ({ ...settings(), sentToday: sentToday(), dailyLimit: DAILY_LIMIT, version: app.getVersion() }));
handle('settings:set', (patch) => { const s = { ...readSettings(), ...patch }; writeSettings(s); return s; });
handle('data:load', async () => {
  const { bridgeUrl } = settings();
  if (!bridgeUrl) throw new Error('NO_SHEET');
  return google.bridge(bridgeUrl, { action: 'load', v: app.getVersion(), os: process.platform });
});
// Owner-only tools (the data bridge refuses anyone else).
handle('data:reset', ({ tab, side, expect }) => google.bridge(settings().bridgeUrl, { action: 'reset', tab, side, expect }));
handle('data:export', async ({ tab, side, name }) => {
  const rows = await google.bridge(settings().bridgeUrl, { action: 'export', tab, side });
  const day = new Date().toISOString().slice(0, 10);
  const r = await dialog.showSaveDialog(win, { defaultPath: `${String(name || tab).replace(/[^A-Za-z0-9]+/g, '-')}-${side}-${day}.xlsx`, filters: [{ name: 'Excel', extensions: ['xlsx'] }] });
  if (r.canceled || !r.filePath) return { saved: false };
  fs.writeFileSync(r.filePath, require('./xlsx').xlsx(rows, tab));
  return { saved: true, count: Math.max(0, rows.length - 1), file: path.basename(r.filePath) };
});
handle('data:setStatus', ({ tab, row, email, status, note, add, phone }) => google.bridge(settings().bridgeUrl, { action: 'setStatus', tab, row, email, status, note, add, phone }));
// 0.1.45: Legacy (past participants), who sees what, and the Import. The data bridge checks every one of these again.
const LEG_ACTIONS = new Set(['accessGet', 'accessSet', 'accessSeen', 'legacySync', 'legacyLoad', 'legacyAll', 'legacyNames', 'legacySubmit', 'legacyRows', 'legacyDecide', 'legacyUndo', 'legacyOption', 'legacyStats']);
handle('leg:call', (req) => { if (!req || !LEG_ACTIONS.has(req.action)) throw new Error('Unknown action'); return google.bridge(settings().bridgeUrl, { ...req }).then((d) => (/^legacy(Load|All)$/.test(req.action) ? legUnpack(d) : d)); });
// 0.1.51: Legacy rows come packed. They are opened here, so the pages get plain rows as before.
async function legUnpack(d) { const { promisify } = require('util'), un = promisify(require('zlib').gunzip); const one = async (z) => { if (z && z.gz) { z.rows = JSON.parse((await un(Buffer.from(z.gz, 'base64'))).toString()); delete z.gz; } return z; }; if (!d || d.gz || d.rows || d.same) return one(d); for (const k of Object.keys(d)) await one(d[k]); return d; }
// A copy of each Legacy program stays on this computer so it opens at once: compressed and encrypted (AES-256, the key sits in the
// system keychain like the Google session), for this account only. It is deleted at sign-out or when Legacy is hidden from this person.
const zlib = require('zlib'), crypto = require('crypto'); const legDir = () => path.join(app.getPath('userData'), 'legacy-copy');
function legKey(make) { const { safeStorage } = require('electron'); if (!safeStorage.isEncryptionAvailable()) return null; const f = path.join(legDir(), 'key'); try { return Buffer.from(safeStorage.decryptString(fs.readFileSync(f)), 'base64'); } catch { if (!make) return null; const k = crypto.randomBytes(32); fs.mkdirSync(legDir(), { recursive: true }); fs.writeFileSync(f, safeStorage.encryptString(k.toString('base64'))); return k; } }
const legFile = (p) => path.join(legDir(), String(p).replace(/[^A-Z]/g, '') + '.bin'); const legWho = () => String((google.session() || {}).email || '').toLowerCase();
function legForget() { try { fs.rmSync(legDir(), { recursive: true, force: true }); } catch {} return true; }
handle('leg:copyGet', (p) => { try { const k = legKey(false); if (!k) return null; const b = fs.readFileSync(legFile(p)); const d = crypto.createDecipheriv('aes-256-gcm', k, b.subarray(0, 12)); d.setAAD(Buffer.from(legWho())); d.setAuthTag(b.subarray(12, 28)); return JSON.parse(zlib.gunzipSync(Buffer.concat([d.update(b.subarray(28)), d.final()])).toString()); } catch { return null; } });
handle('leg:copySet', ({ p, data }) => { try { const k = legKey(true); if (!k || !legWho()) return false; const iv = crypto.randomBytes(12); const c = crypto.createCipheriv('aes-256-gcm', k, iv); c.setAAD(Buffer.from(legWho())); const e = Buffer.concat([c.update(zlib.gzipSync(Buffer.from(JSON.stringify(data)), { level: 1 })), c.final()]); const f = legFile(p); fs.writeFileSync(f + '.tmp', Buffer.concat([iv, c.getAuthTag(), e])); fs.renameSync(f + '.tmp', f); return true; } catch { return false; } });
handle('leg:copyForget', () => legForget());
// Reads the chosen Excel or CSV file. National ID and passport columns are emptied here, before the screen sees them.
const norm = require('./renderer/norm.js');
function readSheetFile(file) {
  const buf = fs.readFileSync(file); if (buf.length > 25 * 1024 * 1024) throw new Error('This file is over 25 MB. Remove the pictures from it, or split it.');
  const sheets = require('./xlsx').read(buf, file); if (!sheets.length) throw new Error('This file is empty.');
  for (const s of sheets) { const bad = new Set(); s.rows.slice(0, 12).forEach((r) => r.forEach((c, i) => { if (String(c).length < 90 && norm.isIdHead(c)) bad.add(i); })); s.rows.forEach((r) => r.forEach((c, i) => { if (c && ((bad.has(i) && !norm.isIdHead(c)) || norm.isNid(c))) r[i] = bad.has(i) ? '' : norm.noIds(c); })); s.ids = [...bad]; }
  return { name: path.basename(file), sheets };
}
handle('leg:pickSheet', async () => { const r = await dialog.showOpenDialog(win, { properties: ['openFile'], filters: [{ name: 'Excel or CSV', extensions: ['xlsx', 'xlsm', 'csv'] }] }); return r.canceled || !r.filePaths[0] ? null : readSheetFile(r.filePaths[0]); });
handle('leg:saveSheet', async ({ name, rows, tab, look }) => { const r = await dialog.showSaveDialog(win, { defaultPath: `${String(name || 'Legacy').replace(/[\\/:*?"<>|]+/g, '-').slice(0, 90)}.xlsx`, filters: [{ name: 'Excel', extensions: ['xlsx'] }] }); if (r.canceled || !r.filePath) return null; fs.writeFileSync(r.filePath, require('./xlsx').xlsx(rows, tab || 'Data', look || {})); return path.basename(r.filePath); });
handle('data:claim', ({ tab, row, email, followup, fu }) => google.bridge(settings().bridgeUrl, { action: 'claim', tab, row, email, followup, fu }));
handle('mail:send', async ({ to, cc, subject, html, attachment, attachment2, attachment3, from, fromName, acct, reply, thread }) => {
  if (sentToday() >= DAILY_LIMIT) throw new Error(`Daily limit reached (${DAILY_LIMIT}). This protects the gie.xyz domain from spam filters.`);
  const r = await google.sendEmail({ to, cc, subject, html, attachment, attachment2, attachment3, from, fromName, acct: acct === 'olo' ? 'olo' : undefined, inline: inlineLogos(html), reply: !!reply, thread: thread && typeof thread === 'object' ? thread : undefined });
  addSent(1);
  return r;
});
// The log of the batch being sent, kept on this computer so an interrupted send can be reported and finished.
handle('batch:get', () => readBatch());
// Keeps the marks the main process added (sleep, quit, shutdown) when the window saves its copy.
handle('batch:save', (b) => { const old = readBatch() || {}; for (const k of ['sleptAt', 'quitAt', 'shutdownAt']) if (old[k] && !b[k] && old.startedAt === b.startedAt) b[k] = old[k]; writeBatch(b); return true; });
handle('batch:clear', () => { try { fs.unlinkSync(batchFile()); } catch {} return true; });
handle('batch:progress', (p) => { sending = p && p.running ? { done: p.done, total: p.total } : null; trayMenu(); return true; });
handle('batch:notify', ({ title, body }) => { try { new Notification({ title: String(title), body: String(body) }).show(); } catch {} return true; });
// 0.1.43: the 3olomngy Scheduler tab opens through Google's account chooser, so it runs as the 3olomngy Gmail.
const schedulerLink = (url) => { if (/^https:\/\/script\.google\.com\//.test(url)) return true; try { const u = new URL(url); return u.origin === 'https://accounts.google.com' && u.pathname === '/AccountChooser' && /^https:\/\/script\.google\.com\//.test(u.searchParams.get('continue') || ''); } catch { return false; } };
handle('open:url', (url) => { if (schedulerLink(String(url))) shell.openExternal(url); });
handle('mail:draft', (msg) => google.createDraft({ ...msg, inline: inlineLogos(msg.html) }));
handle('mail:signature', () => google.signature());
handle('mail:sendas', () => google.sendAsList());
handle('mail:replies', (addresses, acct) => google.repliesFrom(addresses, acct === 'olo' ? 'olo' : undefined));
// 0.1.40: replies read by AI, the suggestion kept in the sheet (columns L to O), and the project's files on Drive.
handle('mail:text', (id, acct) => google.messageText(String(id), acct === 'olo' ? 'olo' : undefined));
handle('ai:status', () => ai.status());
handle('ai:classify', (input) => ai.classify(input || {}));
handle('data:setAi', ({ tab, row, email, fields, expect, note }) => google.bridge(settings().bridgeUrl, { action: 'setAi', tab, row, email, fields, expect, note }));
handle('data:files', ({ pid, name, tab }) => google.bridge(settings().bridgeUrl, { action: 'files', pid, name, tab }));
handle('data:file', (id) => google.bridge(settings().bridgeUrl, { action: 'file', id }));
handle('mail:answered', ({ email, since, acct }) => google.answeredSince(email, since, acct === 'olo' ? 'olo' : undefined));
handle('mail:bounces', (addresses, acct) => google.bouncesFor(addresses, acct === 'olo' ? 'olo' : undefined));
handle('wa:status', ({ pid, title }) => wa.status(pid, title));
handle('wa:open', ({ pid, title }) => wa.open(pid, title));
handle('wa:unlink', ({ pid }) => wa.unlink(pid));
handle('wa:send', async ({ pid, title, phone, text, check }) => {
  if (!/^\d{10,15}$/.test(String(phone))) throw new Error('Bad phone number');
  const s = readSettings(); const today = new Date().toISOString().slice(0, 10);
  const c = (s.waSent || {})[pid] || {}; const n = c.date === today ? c.n || 0 : 0;
  if (n >= WA_DAILY_LIMIT) throw new Error(`WhatsApp limit reached for today (${WA_DAILY_LIMIT}). This protects the number from being banned.`);
  const r = await wa.send(pid, title, String(phone), String(text), !!check);
  if (r.status === 'sent') { const t = readSettings(); t.waSent = { ...(t.waSent || {}), [pid]: { date: today, n: n + 1 } }; writeSettings(t); }
  return r;
});
handle('pack:get', (name) => {
  if (!/^[\w.-]+\.pdf$/.test(String(name))) throw new Error('Bad pack name');
  const buf = fs.readFileSync(path.join(__dirname, 'renderer', 'assets', 'packs', name));
  return { name, type: 'application/pdf', base64: buf.toString('base64'), size: buf.length };
});
// 0.1.37: an attachment can be opened to look at it, or saved to the computer.
const safeName = (n) => String(n || 'file.pdf').replace(/[^\w.\- ]+/g, '_').slice(0, 120) || 'file.pdf';
handle('file:open', async ({ name, base64 }) => {
  const dir = path.join(app.getPath('temp'), 'wasel-view'); fs.mkdirSync(dir, { recursive: true });
  const f = path.join(dir, safeName(name)); fs.writeFileSync(f, Buffer.from(String(base64 || ''), 'base64'));
  const err = await shell.openPath(f); if (err) throw new Error(err); return true;
});
handle('file:save', async ({ name, base64 }) => {
  const r = await dialog.showSaveDialog(win, { defaultPath: safeName(name), filters: [{ name: 'PDF', extensions: ['pdf'] }] });
  if (r.canceled || !r.filePath) return false;
  fs.writeFileSync(r.filePath, Buffer.from(String(base64 || ''), 'base64')); return true;
});
handle('file:pick', async () => {
  const r = await dialog.showOpenDialog(win, { properties: ['openFile'], filters: [{ name: 'PDF', extensions: ['pdf'] }] });
  if (r.canceled || !r.filePaths[0]) return null;
  const p = r.filePaths[0];
  const buf = fs.readFileSync(p);
  if (sentMB(buf.length) > 24) throw new Error(`This file becomes about ${sentMB(buf.length).toFixed(1)} MB inside the email (attachments grow by about a third when sent), and Gmail refuses emails over 25 MB. Put it on Google Drive and send its link instead.`);
  return { name: path.basename(p), type: 'application/pdf', base64: buf.toString('base64'), size: buf.length, ...(sentMB(buf.length) > 10 ? { warn: `This file becomes about ${sentMB(buf.length).toFixed(1)} MB inside the email. Many companies refuse emails over 10 MB, so a Google Drive link is safer for big files.` } : {}) };
});

// 0.1.40: the files attached to 3olomngy emails. Two come with the app; the 3olomngy team can add, replace or remove them
// in Settings. Files they add are copied to this computer, so the next email goes with the current set.
const OLO_FILES_DEFAULT = [
  { name: '3olomngy-Science-Show-Portfolio.pdf', label: 'Science Show Portfolio', src: 'pack' },
  { name: '3olomngy-STEM-Workshops-Catalogue.pdf', label: 'STEM Workshops Catalogue', src: 'pack' },
];
const OLO_MAX_FILES = 3; // an email carries 3 files at most
const OLO_MAX_BYTES = 20 * 1024 * 1024;
const oloDir = () => path.join(app.getPath('userData'), 'olo-files');
const oloList = () => { const s = readSettings(); return Array.isArray(s.oloFiles) ? s.oloFiles : OLO_FILES_DEFAULT.map((f) => ({ ...f })); };
function oloPath(f) {
  if (f.src === 'pack') { if (!/^[\w.-]+\.pdf$/.test(String(f.name))) throw new Error('Bad file name'); return path.join(__dirname, 'renderer', 'assets', 'packs', f.name); }
  return path.join(oloDir(), path.basename(String(f.file || '')));
}
const oloSize = (f) => { try { return fs.statSync(oloPath(f)).size; } catch { return 0; } };
const oloView = (list) => list.map((f) => ({ name: f.name, label: f.label, src: f.src, size: oloSize(f) }));
const oloLabel = (n) => String(n).replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').replace(/^\s*3olomngy\s*/i, '').replace(/\s+v\d+\s*$/i, '').replace(/\s+/g, ' ').trim() || 'File';
function oloSave(list) {
  const s = readSettings(); s.oloFiles = list; writeSettings(s);
  // Remove copies that no file in the list uses any more.
  try { const keep = new Set(list.filter((f) => f.src === 'user').map((f) => f.file)); for (const n of fs.readdirSync(oloDir())) if (!keep.has(n)) fs.unlinkSync(path.join(oloDir(), n)); } catch {}
  return oloView(list);
}
handle('olo:files', () => oloView(oloList()));
// The files themselves, for sending.
handle('olo:fileData', () => oloList().map((f) => { const buf = fs.readFileSync(oloPath(f)); return { name: f.name, type: 'application/pdf', base64: buf.toString('base64'), size: buf.length }; }));
handle('olo:addFile', async (at) => {
  const list = oloList(); const i = Number.isInteger(at) && at >= 0 && at < list.length ? at : -1;
  if (i < 0 && list.length >= OLO_MAX_FILES) throw new Error(`An email can carry ${OLO_MAX_FILES} files at most. Remove one first.`);
  const r = await dialog.showOpenDialog(win, { properties: ['openFile'], filters: [{ name: 'PDF', extensions: ['pdf'] }] });
  if (r.canceled || !r.filePaths[0]) return null;
  const src = r.filePaths[0]; const buf = fs.readFileSync(src);
  if (sentMB(buf.length) > 24) throw new Error(`This file becomes about ${sentMB(buf.length).toFixed(1)} MB inside the email, and Gmail refuses emails over 25 MB. Put it on Google Drive and send its link instead.`);
  const others = list.filter((_f, k) => k !== i).reduce((n, f) => n + oloSize(f), 0);
  if (sentMB(others + buf.length) > 24) throw new Error(`All the files together become about ${sentMB(others + buf.length).toFixed(1)} MB inside the email, and Gmail refuses emails over 25 MB. Remove a file or send it as a Google Drive link.`);
  const name = safeName(path.basename(src)).replace(/\s+/g, ' ');
  fs.mkdirSync(oloDir(), { recursive: true });
  const file = `${Date.now()}-${name}`; fs.writeFileSync(path.join(oloDir(), file), buf);
  const f = { name, label: oloLabel(name), src: 'user', file };
  if (i >= 0) list[i] = f; else list.push(f);
  return oloSave(list);
});
handle('olo:removeFile', (at) => { const list = oloList(); if (!(Number.isInteger(at) && at >= 0 && at < list.length)) throw new Error('File not found'); list.splice(at, 1); return oloSave(list); });
handle('olo:resetFiles', () => { const s = readSettings(); delete s.oloFiles; writeSettings(s); try { for (const n of fs.readdirSync(oloDir())) fs.unlinkSync(path.join(oloDir(), n)); } catch {} return oloView(oloList()); });

if (!app.requestSingleInstanceLock()) { quitting = true; app.quit(); }
else {
  app.on('second-instance', () => showWin());
  app.whenReady().then(() => {
    // On a Mac, Cmd+Q only hides the window; Quit is in the menu bar icon. Copy and paste keep working.
    if (process.platform === 'darwin') Menu.setApplicationMenu(Menu.buildFromTemplate([
      { label: app.name, submenu: [{ role: 'about' }, { type: 'separator' }, { role: 'hide' }, { role: 'hideOthers' }, { role: 'unhide' }, { type: 'separator' }, { label: 'Close Wasel window', accelerator: 'Cmd+Q', click: () => { if (win) win.hide(); } }] },
      { role: 'editMenu' }, { role: 'windowMenu' },
    ]));
    createSplash(); createWindow(); createTray(); setupUpdates();
    // The computer going to sleep stops sending; note it so the report can say so.
    powerMonitor.on('suspend', () => { if (sending) markBatch('sleptAt'); });
    // Mac and Linux shutting down or logging out: let Wasel close.
    powerMonitor.on('shutdown', () => { if (sending) markBatch('shutdownAt'); quitting = true; app.quit(); });
  });
}
// Any real quit (the icon's Quit, an update, the computer shutting down or logging out) lets every window close.
app.on('before-quit', () => { if (sending) markBatch('quitAt'); quitting = true; wa.setQuitting(); });
// Signals from the system (Linux, terminals) are real quits too.
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { quitting = true; app.quit(); });
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => showWin());
