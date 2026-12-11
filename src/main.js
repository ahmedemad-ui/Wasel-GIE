const { app, BrowserWindow, ipcMain, shell, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const google = require('./google');
const wa = require('./whatsapp');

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
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  win.removeMenu();
  // WhatsApp windows stay open hidden in the background, so closing the main window quits the app.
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
    ipcMain.handle('update:install', () => setImmediate(() => autoUpdater.quitAndInstall(true, true)));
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
handle('auth:signIn', () => google.signIn());
handle('auth:signOut', () => google.signOut());
handle('settings:get', () => ({ ...settings(), sentToday: sentToday(), dailyLimit: DAILY_LIMIT, version: app.getVersion() }));
handle('settings:set', (patch) => { const s = { ...readSettings(), ...patch }; writeSettings(s); return s; });
handle('data:load', async () => {
  const { bridgeUrl } = settings();
  if (!bridgeUrl) throw new Error('NO_SHEET');
  return google.bridge(bridgeUrl, { action: 'load' });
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
handle('data:setStatus', ({ tab, row, email, status, note }) => google.bridge(settings().bridgeUrl, { action: 'setStatus', tab, row, email, status, note }));
handle('mail:send', async ({ to, subject, html, attachment, attachment2, from, fromName }) => {
  if (sentToday() >= DAILY_LIMIT) throw new Error(`Daily limit reached (${DAILY_LIMIT}). This protects the gie.xyz domain from spam filters.`);
  const r = await google.sendEmail({ to, subject, html, attachment, attachment2, from, fromName, inline: inlineLogos(html) });
  addSent(1);
  return r;
});
handle('open:url', (url) => { if (/^https:\/\/script\.google\.com\//.test(url)) shell.openExternal(url); });
handle('mail:draft', (msg) => google.createDraft({ ...msg, inline: inlineLogos(msg.html) }));
handle('mail:signature', () => google.signature());
handle('mail:sendas', () => google.sendAsList());
handle('mail:replies', (addresses) => google.repliesFrom(addresses));
handle('mail:bounces', (addresses) => google.bouncesFor(addresses));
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
handle('file:pick', async () => {
  const r = await dialog.showOpenDialog(win, { properties: ['openFile'], filters: [{ name: 'PDF', extensions: ['pdf'] }] });
  if (r.canceled || !r.filePaths[0]) return null;
  const p = r.filePaths[0];
  const buf = fs.readFileSync(p);
  if (buf.length > 15 * 1024 * 1024) throw new Error('Attachment must be under 15 MB.');
  return { name: path.basename(p), type: 'application/pdf', base64: buf.toString('base64'), size: buf.length };
});

if (!app.requestSingleInstanceLock()) { app.quit(); }
else {
  app.on('second-instance', () => { const w = win && win.isVisible() ? win : splash || win; if (w) { if (w.isMinimized()) w.restore(); w.show(); w.focus(); } });
  app.whenReady().then(() => { createSplash(); createWindow(); setupUpdates(); });
}
app.on('before-quit', () => wa.setQuitting());
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
