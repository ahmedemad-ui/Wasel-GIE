// WhatsApp Web, one linked session per project (each project has its own number).
// Each project gets its own window and its own storage ("persist:wa-<id>"), linked once by scanning a QR code.
// Sending: open web.whatsapp.com/send?phone=…&text=…, wait for the chat, press Send, and wait until the message
// shows as sent. Before a follow-up, the chat is checked for any message from the other person; if there is one,
// nothing is sent. Messages go out one at a time per project.
const { BrowserWindow, shell, session } = require('electron');

const UA = process.platform === 'darwin'
  ? 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
  : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const HOME = 'https://web.whatsapp.com/';
const wins = new Map();
const chains = new Map();
let quitting = false;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const safeId = (pid) => String(pid).replace(/[^\w-]/g, '');
const part = (pid) => `persist:wa-${safeId(pid)}`;

function win(pid, title, show) {
  let w = wins.get(pid);
  if (!w || w.isDestroyed()) {
    const ses = session.fromPartition(part(pid));
    ses.setPermissionRequestHandler((_wc, perm, cb) => cb(perm === 'notifications' ? false : perm === 'clipboard-sanitized-write'));
    w = new BrowserWindow({
      width: 1100, height: 820, show: false, title: `WhatsApp · ${title || pid}`, backgroundColor: '#111B21',
      webPreferences: { partition: part(pid), sandbox: true, contextIsolation: true, nodeIntegration: false, backgroundThrottling: false },
    });
    w.removeMenu();
    w.webContents.setUserAgent(UA);
    w.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
    // Closing only hides it, so the session keeps running in the background.
    w.on('close', (e) => { if (!quitting) { e.preventDefault(); w.hide(); } });
    w.on('page-title-updated', (e) => e.preventDefault());
    w.loadURL(HOME, { userAgent: UA });
    wins.set(pid, w);
  }
  if (show) { w.show(); w.focus(); }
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
  if (w && !w.isDestroyed()) { w.removeAllListeners('close'); w.destroy(); }
  wins.delete(pid);
  await session.fromPartition(part(pid)).clearStorageData();
  return true;
}
function setQuitting() { quitting = true; }

module.exports = { send, status, open, unlink, setQuitting };
