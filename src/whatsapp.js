// WhatsApp Web, one linked session per project (each project has its own number).
// Each project gets its own window and its own storage ("persist:wa-<id>"), linked once by scanning a QR code.
// Sending: open web.whatsapp.com/send?phone=…&text=…, wait for the chat, press Send, and wait until the message
// shows as sent. Before a follow-up, the chat is checked for any message from the other person; if there is one,
// nothing is sent. Messages go out one at a time per project.
const { BrowserWindow, WebContentsView, screen, shell, session } = require('electron');

const UA = process.platform === 'darwin'
  ? 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
  : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const HOME = process.env.WASEL_TEST_WA || 'https://web.whatsapp.com/';
const wins = new Map();
const chains = new Map();
let quitting = false;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const safeId = (pid) => String(pid).replace(/[^\w-]/g, '');
const part = (pid) => `persist:wa-${safeId(pid)}`;

// 0.1.55: a small window over Wasel, never full screen, with a bar that always has the way back. WhatsApp sits under the bar.
// What the rest of this file calls "w" is WhatsApp's own page inside that window.
const BAR = 52; let main = () => null;
const escT = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const barHtml = (t) => `data:text/html;charset=utf-8,${encodeURIComponent(`<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'"><style>body{margin:0;height:${BAR}px;display:flex;align-items:center;gap:14px;padding:0 14px;box-sizing:border-box;background:#151B1D;color:#fff;font:14px 'Segoe UI',-apple-system,Arial,sans-serif;overflow:hidden}a{display:inline-flex;align-items:center;height:34px;padding:0 16px;border-radius:9px;background:#fff;color:#151B1D;font-weight:600;text-decoration:none;white-space:nowrap}a:hover{background:#DCE7E8}span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:.85}</style><a href="https://back.wasel/">&#8592;&nbsp; Back to Wasel</a><span>WhatsApp &middot; ${escT(t)}</span>`)}`;
function back(box) { box.hide(); const m = main(); if (m && !m.isDestroyed()) { if (m.isMinimized()) m.restore(); m.show(); m.focus(); } }
function place(box) {
  const m = main(), on = m && !m.isDestroyed() && m.isVisible(); const a = (on ? screen.getDisplayMatching(m.getBounds()) : screen.getPrimaryDisplay()).workArea, b = on ? m.getBounds() : a;
  const w = Math.min(920, a.width - 60), h = Math.min(700, a.height - 60); const fit = (v, lo, hi) => Math.round(Math.max(lo, Math.min(hi, v)));
  box.setBounds({ x: fit(b.x + (b.width - w) / 2, a.x, a.x + a.width - w), y: fit(b.y + (b.height - h) / 2, a.y, a.y + a.height - h), width: w, height: h });
}
function win(pid, title, show) {
  let w = wins.get(pid);
  if (!w || w.isDestroyed()) {
    const ses = session.fromPartition(part(pid));
    ses.setPermissionRequestHandler((_wc, perm, cb) => cb(perm === 'notifications' ? false : perm === 'clipboard-sanitized-write'));
    const box = new BrowserWindow({
      width: 920, height: 700, minWidth: 700, minHeight: 480, show: false, fullscreenable: false, maximizable: false, title: `WhatsApp · ${title || pid}`, backgroundColor: '#111B21',
      webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false },
    });
    const view = new WebContentsView({ webPreferences: { partition: part(pid), sandbox: true, contextIsolation: true, nodeIntegration: false, backgroundThrottling: false } });
    box.removeMenu(); box.contentView.addChildView(view);
    const lay = () => { const [cw, ch] = box.getContentSize(); view.setBounds({ x: 0, y: BAR, width: cw, height: Math.max(0, ch - BAR) }); };
    lay(); box.on('resize', lay); box.on('show', lay);
    w = { box, webContents: view.webContents, loadURL: (u, o) => view.webContents.loadURL(u, o), isDestroyed: () => box.isDestroyed() || view.webContents.isDestroyed() };
    w.webContents.setUserAgent(UA);
    w.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
    box.webContents.on('will-navigate', (e) => { e.preventDefault(); back(box); });
    box.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    // Closing only hides it, so the session keeps running in the background.
    box.on('close', (e) => { if (!quitting) { e.preventDefault(); back(box); } });
    box.on('page-title-updated', (e) => e.preventDefault());
    box.loadURL(barHtml(title || pid));
    w.loadURL(HOME, { userAgent: UA }).catch(() => {});
    wins.set(pid, w);
  }
  if (show) { const m = main(); if (!w.box.isVisible()) { place(w.box); if (m && !m.isDestroyed()) w.box.setParentWindow(m); } w.box.show(); w.webContents.focus(); }
  return w;
}

const js = (w, code) => w.webContents.executeJavaScript(code, true).catch(() => null);
const STATE = `(() => { if (document.querySelector('#side, #pane-side')) return 'ready'; if (document.querySelector('canvas[aria-label], div[data-ref] canvas, canvas')) return 'qr'; return 'loading'; })()`;
async function until(fn, ms) { const end = Date.now() + ms; while (Date.now() < end) { const v = await fn(); if (v) return v; await sleep(700); } return null; }
async function stateOf(w, ms) { return (await until(async () => { const s = await js(w, STATE); return s && s !== 'loading' ? s : null; }, ms)) || 'loading'; }

// What the chat looks like right now (null while it is still opening).
const PROBE = `(() => {
  const pop = document.querySelector('[data-animate-modal-popup="true"], div[role="dialog"]');
  if (pop && /invalid|isn.t on WhatsApp|not on WhatsApp|غير صالح|غير موجود|ليس على|مش على/i.test(pop.innerText || '')) return { invalid: true };
  const main = document.querySelector('#main');
  if (!main) return document.querySelector('#side') ? null : (document.querySelector('canvas') ? { qr: true } : null);
  const box = main.querySelector('footer div[contenteditable="true"]');
  if (!box || !(box.innerText || '').trim()) return null;
  const ins = main.querySelectorAll('div.message-in');
  const last = ins.length ? ins[ins.length - 1] : null;
  const txt = last ? ((last.querySelector('.selectable-text') || last).innerText || '').split('\\n')[0] : '';
  return { inCount: ins.length, outCount: main.querySelectorAll('div.message-out').length, lastIn: txt.slice(0, 200) };
})()`;
const CLICK = `(() => {
  const m = document.querySelector('#main'); if (!m) return false;
  const ic = m.querySelector('footer span[data-icon="send"], footer span[data-icon="wds-ic-send-filled"], footer [data-icon*="send"]');
  const b = (ic && ic.closest('button,[role="button"]')) || m.querySelector('footer button[aria-label="Send"], footer button[aria-label="إرسال"]') || ic;
  if (!b) return false; b.click(); return true;
})()`;
const OUT = `(() => { const m = document.querySelector('#main'); return m ? m.querySelectorAll('div.message-out').length : -1; })()`;
const BOX_EMPTY = `(() => { const b = document.querySelector('#main footer div[contenteditable="true"]'); return !!b && !(b.innerText || '').trim(); })()`;

async function sendNow(pid, title, phone, text, check) {
  const w = win(pid, title, false);
  const s = await stateOf(w, 60000);
  if (s === 'qr') throw new Error('NOT_LINKED');
  if (s !== 'ready') throw new Error('WhatsApp did not load. Check the internet and try again.');
  await w.loadURL(`${HOME}send?phone=${encodeURIComponent(phone)}&text=${encodeURIComponent(text)}`, { userAgent: UA });
  let r = await until(() => js(w, PROBE), 60000);
  if (!r) throw new Error('WhatsApp took too long to open the chat.');
  if (r.qr) throw new Error('NOT_LINKED');
  if (r.invalid) return { status: 'invalid' };
  await sleep(2000); // older messages finish loading
  r = (await js(w, PROBE)) || r;
  if (check && r.inCount) return { status: 'replied', last: r.lastIn || '' };
  const before = r.outCount || 0;
  if (!(await js(w, CLICK))) {
    await js(w, `(() => { const b = document.querySelector('#main footer div[contenteditable="true"]'); if (b) b.focus(); return !!b; })()`);
    for (const type of ['keyDown', 'char', 'keyUp']) w.webContents.sendInputEvent({ type, keyCode: type === 'char' ? '\r' : 'Enter' });
  }
  const ok = await until(async () => ((await js(w, OUT)) > before && (await js(w, BOX_EMPTY))) || null, 25000);
  if (!ok) throw new Error('The message did not go out. Open WhatsApp from Wasel to check.');
  await sleep(3000); // let it leave the phone's "pending" clock
  return { status: 'sent' };
}

// One message at a time per project.
function send(pid, title, phone, text, check) {
  const prev = chains.get(pid) || Promise.resolve();
  const next = prev.catch(() => {}).then(() => sendNow(pid, title, phone, text, check));
  chains.set(pid, next);
  return next;
}
async function status(pid, title) { return stateOf(win(pid, title, false), 25000); }
function open(pid, title) { win(pid, title, true); return true; }
async function unlink(pid) {
  const w = wins.get(pid);
  if (w && !w.box.isDestroyed()) { w.box.removeAllListeners('close'); w.webContents.close(); w.box.destroy(); }
  wins.delete(pid);
  await session.fromPartition(part(pid)).clearStorageData();
  return true;
}
function setQuitting() { quitting = true; }

const setMain = (fn) => { main = fn; };

module.exports = { send, status, open, unlink, setQuitting, setMain };
