const { app, BrowserWindow, ipcMain, shell, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const google = require('./google');

// Shared data sheet (Google Sheet on the GIE Drive). Can be changed in Settings.
const DEFAULT_SHEET_ID = '1fMAL05DVlhPPMPCWl9OVTnTaySYclbS1Pn842nD_4BI';
const DAILY_LIMIT = 40;

const settingsFile = () => path.join(app.getPath('userData'), 'settings.json');
function readSettings() {
  try { return JSON.parse(fs.readFileSync(settingsFile(), 'utf8')); } catch { return {}; }
}
function writeSettings(s) { fs.writeFileSync(settingsFile(), JSON.stringify(s, null, 2)); }
function settings() { const s = readSettings(); return { sheetId: s.sheetId || DEFAULT_SHEET_ID, ...s }; }

function sentToday() {
  const s = readSettings(); const today = new Date().toISOString().slice(0, 10);
  return s.sentDate === today ? s.sentCount || 0 : 0;
}
function addSent(n) {
  const s = readSettings(); const today = new Date().toISOString().slice(0, 10);
  if (s.sentDate !== today) { s.sentDate = today; s.sentCount = 0; }
  s.sentCount += n; writeSettings(s);
}

let win;
function createWindow() {
  win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 1180, minHeight: 760,
    backgroundColor: '#151B1D', title: 'Wasel GIE', show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  win.removeMenu();
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  win.once('ready-to-show', () => win.show());
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
}

function setupUpdates() {
  if (!app.isPackaged) return;
  try {
    const { autoUpdater } = require('electron-updater');
    autoUpdater.autoDownload = true;
    autoUpdater.autoInstallOnAppQuit = true;
    autoUpdater.on('update-downloaded', (info) => win?.webContents.send('update-ready', info.version));
    autoUpdater.checkForUpdates().catch(() => {});
    setInterval(() => autoUpdater.checkForUpdates().catch(() => {}), 4 * 60 * 60 * 1000);
    ipcMain.handle('update:install', () => autoUpdater.quitAndInstall());
  } catch (e) { console.error('updater', e); }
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
  const { sheetId } = settings();
  if (!sheetId) throw new Error('NO_SHEET');
  return google.readAllTabs(sheetId);
});
handle('data:setStatus', ({ tab, row, status, note }) => {
  const { sheetId } = settings();
  const jobs = [google.writeCell(sheetId, tab, `I${row}`, status)];
  if (note !== undefined) jobs.push(google.writeCell(sheetId, tab, `J${row}`, note));
  return Promise.all(jobs);
});
handle('mail:send', async ({ to, subject, html, attachment }) => {
  if (sentToday() >= DAILY_LIMIT) throw new Error(`Daily limit reached (${DAILY_LIMIT}). This protects the gie.xyz domain from spam filters.`);
  const r = await google.sendEmail({ to, subject, html, attachment });
  addSent(1);
  return r;
});
handle('mail:replies', (addresses) => google.repliesFrom(addresses));
handle('file:pick', async () => {
  const r = await dialog.showOpenDialog(win, { properties: ['openFile'], filters: [{ name: 'PDF', extensions: ['pdf'] }] });
  if (r.canceled || !r.filePaths[0]) return null;
  const p = r.filePaths[0];
  const buf = fs.readFileSync(p);
  if (buf.length > 15 * 1024 * 1024) throw new Error('Attachment must be under 15 MB.');
  return { name: path.basename(p), type: 'application/pdf', base64: buf.toString('base64'), size: buf.length };
});

app.whenReady().then(() => { createWindow(); setupUpdates(); });
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
