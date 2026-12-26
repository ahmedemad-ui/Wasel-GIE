// Google sign-in (loopback + PKCE) and the few Google APIs Wasel uses.
const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { app, shell, safeStorage } = require('electron');
const pickClient = (j) => (j && (j.installed || j.web)) || j;
const MAIN_CLIENT = pickClient(require('./oauth.json'));
// The 3olomngy Gmail signs in through its own Google project (oauth-olo.json), so GIE's sign-in stays GIE-only.
let OLO_CLIENT = null;
try { OLO_CLIENT = pickClient(require('./oauth-olo.json')); } catch {}
const clientOf = (which) => (which === 'olo' && OLO_CLIENT ? OLO_CLIENT : MAIN_CLIENT);

const SCOPES = [
  'openid', 'email', 'profile',
  'https://www.googleapis.com/auth/gmail.send',
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/gmail.compose', // drafts, for scheduled emails
];
const ALLOWED_DOMAINS = ['gie.xyz', 'gie.ae', 'dsqr.xyz'];

const tokenFile = () => path.join(app.getPath('userData'), 'session.bin');
let tokens = null;

function save() {
  const raw = JSON.stringify(tokens);
  const data = safeStorage.isEncryptionAvailable() ? safeStorage.encryptString(raw) : Buffer.from(raw);
  fs.writeFileSync(tokenFile(), data);
}
function load() {
  try {
    const data = fs.readFileSync(tokenFile());
    tokens = JSON.parse(safeStorage.isEncryptionAvailable() ? safeStorage.decryptString(data) : data.toString());
  } catch { tokens = null; }
  return tokens;
}
function signOut() { tokens = null; try { fs.unlinkSync(tokenFile()); } catch {} }

const b64url = (buf) => buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

// The browser sign-in itself (loopback + PKCE). Returns Google's token answer.
function authorize(hint) {
  const { client_id, client_secret } = clientOf(hint);
  return new Promise((resolve, reject) => {
    const verifier = b64url(crypto.randomBytes(32));
    const challenge = b64url(crypto.createHash('sha256').update(verifier).digest());
    const state = b64url(crypto.randomBytes(16));
    const server = http.createServer(async (req, res) => {
      const url = new URL(req.url, 'http://127.0.0.1');
      if (url.pathname !== '/callback') { res.end(); return; }
      const code = url.searchParams.get('code');
      const ok = code && url.searchParams.get('state') === state;
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`<body style="font-family:system-ui;background:#151B1D;color:#fff;display:flex;align-items:center;justify-content:center;height:100vh;margin:0"><div style="text-align:center"><h2>${ok ? 'You are signed in to Wasel.' : 'Sign-in was cancelled.'}</h2><p style="color:#9AA3A6">You can close this tab and go back to the app.</p></div></body>`);
      server.close();
      if (!ok) return reject(new Error('Sign-in was cancelled'));
      try {
        const redirect_uri = `http://127.0.0.1:${port}/callback`;
        const r = await fetch('https://oauth2.googleapis.com/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({ code, client_id, client_secret, code_verifier: verifier, grant_type: 'authorization_code', redirect_uri }),
        });
        const t = await r.json();
        if (!r.ok) throw new Error(t.error_description || t.error || 'Token error');
        resolve({ ...t, expires_at: Date.now() + (t.expires_in - 60) * 1000 });
      } catch (e) { reject(e); }
    });
    let port;
    server.listen(0, '127.0.0.1', () => {
      port = server.address().port;
      const params = new URLSearchParams({
        client_id, response_type: 'code', scope: SCOPES.join(' '), state,
        code_challenge: challenge, code_challenge_method: 'S256',
        redirect_uri: `http://127.0.0.1:${port}/callback`,
        // No "hd" here: it allows only one domain, and Wasel accepts gie.xyz, gie.ae and dsqr.xyz (checked after sign-in).
        access_type: 'offline', prompt: hint === 'olo' ? 'select_account consent' : 'consent',
      });
      if (hint === 'olo') params.set('login_hint', OLO_EMAIL);
      shell.openExternal(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
    });
    setTimeout(() => { try { server.close(); } catch {} reject(new Error('Sign-in timed out')); }, 5 * 60 * 1000);
  });
}
async function signIn(asOlo) {
  tokens = await authorize(asOlo ? 'olo' : undefined);
  tokens.client = asOlo && OLO_CLIENT ? 'olo' : 'main';
  const me = await profile();
  const domain = (me.email || '').split('@')[1];
  // The 3olomngy Gmail may sign in too (this one address only, not all of Gmail); it sees only the 3olomngy section.
  if (!ALLOWED_DOMAINS.includes(domain) && String(me.email || '').toLowerCase() !== OLO_EMAIL) { signOut(); throw new Error('Please use your GIE account (@gie.xyz or @gie.ae).'); }
  if (asOlo && String(me.email || '').toLowerCase() !== OLO_EMAIL) { signOut(); throw new Error(`This button is for ${OLO_EMAIL} only. GIE accounts use Continue with Google.`); }
  tokens.email = me.email; tokens.name = me.name; tokens.picture = me.picture;
  save();
  return me;
}

// ---- The 3olomngy Gmail: a second, separate account used only for 3olomngy emails ----
let olo = null;
const oloFile = () => path.join(app.getPath('userData'), 'olo.bin');
function oloSave() { const raw = JSON.stringify(olo); fs.writeFileSync(oloFile(), safeStorage.isEncryptionAvailable() ? safeStorage.encryptString(raw) : Buffer.from(raw)); }
function oloLoad() { try { const d = fs.readFileSync(oloFile()); olo = JSON.parse(safeStorage.isEncryptionAvailable() ? safeStorage.decryptString(d) : d.toString()); } catch { olo = null; } return olo; }
function oloSignOut() { olo = null; try { fs.unlinkSync(oloFile()); } catch {} }
const mainIsOlo = () => { if (!tokens) load(); return !!tokens && String(tokens.email || '').toLowerCase() === OLO_EMAIL; };
function oloSession() { if (mainIsOlo()) return { email: tokens.email, name: tokens.name || '' }; if (!olo) oloLoad(); return olo ? { email: olo.email, name: olo.name } : null; }
// The 3olomngy sending Gmail: Google pre-fills it on the sign-in page, and only it is accepted here.
const OLO_EMAIL = 'essam3olomngy@gmail.com';
async function oloSignIn() {
  const t = await authorize('olo');
  const r = await fetch('https://openidconnect.googleapis.com/v1/userinfo', { headers: { Authorization: `Bearer ${t.access_token}` } });
  const me = await r.json().catch(() => ({}));
  if (!r.ok || !me.email) throw new Error('Could not read the 3olomngy account. Try again.');
  if (!tokens) load();
  if (tokens && String(tokens.email).toLowerCase() === String(me.email).toLowerCase()) throw new Error('That is your main account. Sign in with the 3olomngy Gmail instead.');
  if (String(me.email).toLowerCase() !== OLO_EMAIL) throw new Error(`Sign in with ${OLO_EMAIL}, the 3olomngy Gmail.`);
  if (!t.refresh_token) throw new Error('Google did not give Wasel lasting access. Try again and allow every box.');
  olo = { ...t, email: me.email, name: me.name || '', client: OLO_CLIENT ? 'olo' : 'main' };
  oloSave();
  return { email: me.email, name: me.name || '' };
}

async function accessToken(acct) {
  if (acct === 'olo') return oloToken();
  if (!tokens) load();
  if (!tokens) throw new Error('NOT_SIGNED_IN');
  if (Date.now() < tokens.expires_at) return tokens.access_token;
  const { client_id, client_secret } = clientOf(tokens.client);
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id, client_secret, refresh_token: tokens.refresh_token, grant_type: 'refresh_token' }),
  });
  const t = await r.json();
  if (!r.ok) { signOut(); throw new Error('NOT_SIGNED_IN'); }
  tokens.access_token = t.access_token;
  if (t.id_token) tokens.id_token = t.id_token;
  tokens.expires_at = Date.now() + (t.expires_in - 60) * 1000;
  save();
  return tokens.access_token;
}

async function oloToken() {
  // Signed in to Wasel with the 3olomngy Gmail itself: its own account sends and reads replies.
  if (mainIsOlo()) return accessToken();
  if (!olo) oloLoad();
  if (!olo) throw new Error('OLO_NOT_SIGNED_IN');
  if (Date.now() < olo.expires_at) return olo.access_token;
  const { client_id, client_secret } = clientOf(olo.client || 'olo');
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id, client_secret, refresh_token: olo.refresh_token, grant_type: 'refresh_token' }) });
  const t = await r.json();
  if (!r.ok) { oloSignOut(); throw new Error('OLO_NOT_SIGNED_IN'); }
  olo.access_token = t.access_token; olo.expires_at = Date.now() + (t.expires_in - 60) * 1000; oloSave();
  return olo.access_token;
}

async function api(url, opts = {}, acct) {
  const token = await accessToken(acct);
  const r = await fetch(url, { ...opts, headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...(opts.headers || {}) } });
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(body.error?.message || `Google error ${r.status}`);
  return body;
}

async function idToken() {
  await accessToken();
  const exp = tokens.id_token ? JSON.parse(Buffer.from(tokens.id_token.split('.')[1], 'base64').toString()).exp * 1000 : 0;
  if (Date.now() > exp - 120000) { tokens.expires_at = 0; await accessToken(); }
  return tokens.id_token;
}

// ---- Data bridge (Apps Script web app that runs as the sheet owner) ----
async function bridge(url, payload) {
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ ...payload, idToken: await idToken() }), redirect: 'follow' });
  const text = await r.text();
  let body; try { body = JSON.parse(text); } catch { throw new Error('The data bridge is not reachable. Check the bridge link in Settings.'); }
  if (!body.ok) throw new Error(body.error);
  return body.data;
}

const profile = () => api('https://openidconnect.googleapis.com/v1/userinfo');
function session() {
  if (!tokens) load();
  return tokens ? { email: tokens.email, name: tokens.name, picture: tokens.picture } : null;
}

// ---- Gmail ----
function encodeHeader(s) { return /^[\x00-\x7F]*$/.test(s) ? s : `=?UTF-8?B?${Buffer.from(s).toString('base64')}?=`; }
const wrap76 = (b64) => b64.replace(/.{1,76}/g, '$&\r\n').trim();
function fromHeader(from, fromName) {
  if (!from) return null;
  const email = String(from).replace(/[\r\n<>"]/g, '');
  if (!fromName) return email;
  const nm = String(fromName).replace(/[\r\n]/g, ' ');
  return `${/^[\x00-\x7F]*$/.test(nm) ? `"${nm.replace(/["\\]/g, '')}"` : encodeHeader(nm)} <${email}>`;
}
function buildRaw({ to, cc, subject, html, attachment, attachment2, attachment3, inline, from, fromName, inReplyTo, references }) {
  const fh = fromHeader(from, fromName);
  const boundary = 'wasel_' + crypto.randomBytes(8).toString('hex');
  const rel = 'wasel_rel_' + crypto.randomBytes(8).toString('hex');
  const htmlPart = ['Content-Type: text/html; charset="UTF-8"', 'Content-Transfer-Encoding: base64', '', wrap76(Buffer.from(html).toString('base64'))];
  const mime = [
    ...(fh ? [`From: ${fh}`] : []),
    `To: ${to}`,
    ...(cc && /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(cc) ? [`Cc: ${cc}`] : []),
    `Subject: ${encodeHeader(subject)}`,
    // 0.1.36: follow-ups, reminders and thank-yous answer the first email, so they stay in one conversation.
    ...(inReplyTo && /^<[^\r\n<>]+>$/.test(inReplyTo) ? [`In-Reply-To: ${inReplyTo}`, `References: ${/^(<[^\r\n<>]+>\s*)+$/.test(references || '') ? references : inReplyTo}`] : []),
    'MIME-Version: 1.0',
    `Content-Type: multipart/mixed; boundary="${boundary}"`, '',
    `--${boundary}`,
  ];
  if (inline && inline.length) {
    // HTML + the project logos it shows (multipart/related), so the logos appear inside the email.
    mime.push(`Content-Type: multipart/related; boundary="${rel}"`, '', `--${rel}`, ...htmlPart);
    for (const im of inline) mime.push(`--${rel}`, `Content-Type: ${im.type}; name="${im.name}"`, 'Content-Transfer-Encoding: base64', `Content-ID: <${im.cid}>`, `Content-Disposition: inline; filename="${im.name}"`, '', wrap76(im.base64));
    mime.push(`--${rel}--`);
  } else mime.push(...htmlPart);
  for (const at of [attachment, attachment2, attachment3]) {
    if (!at) continue;
    mime.push(`--${boundary}`, `Content-Type: ${at.type || 'application/pdf'}; name="${at.name}"`,
      'Content-Transfer-Encoding: base64', `Content-Disposition: attachment; filename="${at.name}"`, '', wrap76(at.base64));
  }
  mime.push(`--${boundary}--`);
  return b64url(Buffer.from(mime.join('\r\n')));
}
// The headers of one message: its Message-ID, Subject and References (to answer it in the same conversation).
async function refOf(id, acct) {
  const m = await api(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${id}?format=metadata&metadataHeaders=Message-ID&metadataHeaders=Subject&metadataHeaders=References`, {}, acct);
  const h = (n) => ((m.payload && m.payload.headers) || []).find((x) => x.name.toLowerCase() === n.toLowerCase())?.value || '';
  return { threadId: m.threadId, msgId: h('Message-ID'), subject: h('Subject'), references: h('References') };
}
// The last email we sent this person (searched in Sent), so a follow-up goes into that conversation.
async function lastSentTo(email, acct) {
  const addr = String(email || '').replace(/[^\w.+@-]/g, '');
  if (!addr) return null;
  const r = await api(`https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=1&q=${encodeURIComponent(`in:sent to:${addr}`)}`, {}, acct).catch(() => ({}));
  const m = (r.messages || [])[0];
  return m ? refOf(m.id, acct).catch(() => null) : null;
}
// 0.1.43: did we write to this person ourselves (Gmail Sent, To or Cc) after a given moment? Used so Wasel doesn't
// suggest or send a second answer to a reply that was already answered by hand.
async function answeredSince(email, since, acct) {
  const addr = String(email || '').replace(/[^\w.+@-]/g, '');
  if (!addr || !(Number(since) > 0)) return false;
  const after = Math.floor(Number(since) / 1000);
  const r = await api(`https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=10&q=${encodeURIComponent(`in:sent {to:${addr} cc:${addr}} after:${after}`)}`, {}, acct);
  for (const m of r.messages || []) {
    const meta = await api(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${m.id}?format=minimal`, {}, acct).catch(() => null);
    if (meta && Number(meta.internalDate) > Number(since)) return true;
  }
  return false;
}
// Puts a message into an earlier conversation: same thread, "Re:" the first subject, In-Reply-To the last message.
function inThread(msg, th) {
  if (!th || !th.threadId) return msg;
  const base = String(th.subject || '').trim();
  const subject = base ? (/^re:/i.test(base) ? base : `Re: ${base}`) : msg.subject;
  const references = [th.references, th.msgId].filter(Boolean).join(' ').trim();
  return { ...msg, subject, threadId: th.threadId, inReplyTo: th.msgId || '', references };
}
async function threaded(msg) {
  if (msg.thread) return inThread(msg, msg.thread);
  if (msg.reply) return inThread(msg, await lastSentTo(msg.to, msg.acct).catch(() => null));
  return msg;
}
async function sendEmail(msg0) {
  const msg = await threaded(msg0);
  const r = await api('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', { method: 'POST', body: JSON.stringify({ raw: buildRaw(msg), ...(msg.threadId ? { threadId: msg.threadId } : {}) }) }, msg.acct);
  // What later follow-ups need to answer this email in the same conversation.
  const ref = await refOf(r.id, msg.acct).catch(() => ({ threadId: r.threadId, msgId: '', subject: msg.subject, references: '' }));
  return { id: r.id, threadId: r.threadId, thread: ref };
}
// Scheduled emails wait as Gmail drafts; the scheduler sends them at the chosen time.
async function createDraft(msg) {
  if (msg.acct !== 'olo') { if (!tokens) load(); if (!String(tokens && tokens.scope || '').includes('gmail.compose')) throw new Error('SIGN_IN_AGAIN'); }
  msg = await threaded(msg);
  const r = await api('https://gmail.googleapis.com/gmail/v1/users/me/drafts', { method: 'POST', body: JSON.stringify({ message: { raw: buildRaw(msg), ...(msg.threadId ? { threadId: msg.threadId } : {}) } }) }, msg.acct);
  if (!msg.full) return r.id;
  // A scheduled first email: its follow-ups join the conversation it will start.
  const ref = await refOf(r.message.id, msg.acct).catch(() => ({ threadId: r.message && r.message.threadId, msgId: '', subject: msg.subject, references: '' }));
  return { id: r.id, thread: ref };
}
// The signature the person set in Gmail (primary send-as address).
async function signature() {
  const r = await api('https://gmail.googleapis.com/gmail/v1/users/me/settings/sendAs');
  const me = (tokens && tokens.email || '').toLowerCase();
  const a = (r.sendAs || []).find((x) => x.sendAsEmail.toLowerCase() === me) || (r.sendAs || []).find((x) => x.isPrimary);
  return (a && a.signature) || '';
}
// Addresses this person can send from (their own + any they added in Gmail "Send mail as", e.g. a project's group address).
async function sendAsList() {
  const r = await api('https://gmail.googleapis.com/gmail/v1/users/me/settings/sendAs');
  return (r.sendAs || [])
    .filter((a) => !a.verificationStatus || a.verificationStatus === 'accepted')
    .map((a) => ({ email: a.sendAsEmail, name: a.displayName || '', primary: !!a.isPrimary }));
}
// Replies from a list of addresses in the last 60 days: [{ email, date, subject, snippet, auto }]
// 0.1.34: only real replies count. A message counts when it is in a thread where I sent this person an email,
// and I'm in its To line (a mail where I'm only in CC is someone writing to someone else).
// Messages already read once are kept in memory, so a check every few minutes only reads what's new from Gmail.
const MSG_CACHE = new Map();
const OTHER_CACHE = new Map();
async function msgMeta(id, acct) {
  const k = `${acct || ''}|${id}`;
  if (!MSG_CACHE.has(k)) {
    MSG_CACHE.set(k, await api(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${id}?format=metadata&metadataHeaders=From&metadataHeaders=To&metadataHeaders=Subject&metadataHeaders=Auto-Submitted&metadataHeaders=X-Autoreply&metadataHeaders=X-Autorespond`, {}, acct));
    if (MSG_CACHE.size > 5000) MSG_CACHE.delete(MSG_CACHE.keys().next().value);
  }
  return MSG_CACHE.get(k);
}
// 0.1.44: an address counts only when it is the whole address, never part of a longer one (ali@x.com is not in mali@x.com).
const addrsOf = (v) => (String(v || '').toLowerCase().match(/[a-z0-9._%+'-]+@[a-z0-9.-]+\.[a-z]{2,}/g) || []);
const hasAddr = (v, a) => !!a && addrsOf(v).includes(String(a).toLowerCase());
async function repliesFrom(addresses, acct) {
  const out = [];
  const mine = new Set([((acct === 'olo' ? oloSession() : session())?.email || '').toLowerCase()]);
  if (acct !== 'olo') { try { for (const a of await sendAsList()) mine.add(a.email.toLowerCase()); } catch {} }
  const threads = new Map();
  const sentTo = async (tid, addr) => {
    if (!threads.has(tid)) {
      const t = await api(`https://gmail.googleapis.com/gmail/v1/users/me/threads/${tid}?format=metadata&metadataHeaders=To&metadataHeaders=Cc`, {}, acct).catch(() => ({ messages: [] }));
      threads.set(tid, (t.messages || []).filter((x) => (x.labelIds || []).includes('SENT')).map((x) => (x.payload?.headers || []).filter((hh) => /^(to|cc)$/i.test(hh.name)).map((hh) => hh.value).join(',').toLowerCase()));
    }
    return threads.get(tid).some((to) => (addr ? hasAddr(to, addr) : false));
  };
  const toMe = (to) => [...mine].some((a) => a && hasAddr(to, a));
  for (let i = 0; i < addresses.length; i += 20) {
    const chunk = addresses.slice(i, i + 20);
    const q = `newer_than:60d -in:sent (${chunk.map((a) => `from:${a}`).join(' OR ')})`;
    const r = await api(`https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=100&includeSpamTrash=true&q=${encodeURIComponent(q)}`, {}, acct);
    for (const m of r.messages || []) {
      const msg = await msgMeta(m.id, acct);
      const h = (n) => (msg.payload.headers.find((x) => x.name.toLowerCase() === n.toLowerCase())?.value || '');
      if ((msg.labelIds || []).includes('TRASH')) continue;
      const spam = (msg.labelIds || []).includes('SPAM');
      const from = h('From').toLowerCase();
      const email = chunk.find((a) => hasAddr(from, a));
      if (!email) continue;
      const as = h('Auto-Submitted').toLowerCase();
      const autoHdr = (as && as !== 'no') || !!h('X-Autoreply') || !!h('X-Autorespond');
      // Auto-replies keep their old handling (ignored later); real mail must be to me and in a thread I emailed them in.
      if (!autoHdr && (!toMe(h('To').toLowerCase()) || !(await sentTo(msg.threadId, email.toLowerCase())))) continue;
      const auto = (as && as !== 'no') || !!h('X-Autoreply') || !!h('X-Autorespond');
      out.push({ email: email.toLowerCase(), id: m.id, threadId: msg.threadId, date: Number(msg.internalDate), subject: h('Subject'), snippet: (spam ? '(found in spam) ' : '') + (msg.snippet || ''), auto, spam });
    }
  }
  // 0.1.37: a reply from another address (a colleague, or the same person's other mailbox) in a conversation
  // we started with one of these people counts as their reply.
  const want = addresses.map((a) => a.toLowerCase());
  const seen = new Set(out.map((o) => o.id));
  const q2 = 'newer_than:60d -in:sent -in:chats -category:promotions -category:social -category:forums -from:(noreply OR no-reply OR donotreply OR mailer-daemon OR postmaster OR notifications OR drive-shares-dm-noreply OR calendar-notification)';
  let pageToken = '', pages = 0;
  do {
    const r = await api(`https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=100&q=${encodeURIComponent(q2)}${pageToken ? `&pageToken=${pageToken}` : ''}`, {}, acct);
    for (const m of r.messages || []) {
      if (seen.has(m.id)) continue;
      const k = `${acct || ''}|${m.id}`;
      if (!OTHER_CACHE.has(k)) {
        let hit = null;
        const msg = await msgMeta(m.id, acct);
        const h = (n) => ((msg.payload && msg.payload.headers) || []).find((x) => x.name.toLowerCase() === n.toLowerCase())?.value || '';
        const from = h('From').toLowerCase();
        if (![...mine].some((a) => a && hasAddr(from, a)) && !want.some((a) => hasAddr(from, a))) {
          if (!threads.has(msg.threadId)) await sentTo(msg.threadId, '');
          const sentLists = threads.get(msg.threadId) || [];
          const email = want.find((a) => sentLists.some((to) => hasAddr(to, a)));
          if (email) {
            const as = h('Auto-Submitted').toLowerCase();
            const auto = (as && as !== 'no') || !!h('X-Autoreply') || !!h('X-Autorespond');
            const via = (from.match(/[^\s<>"]+@[^\s<>"]+/) || [''])[0];
            hit = { email, from: via, id: m.id, threadId: msg.threadId, date: Number(msg.internalDate), subject: h('Subject'), snippet: `${msg.snippet || ''}${via ? ` (from ${via})` : ''}`, auto, spam: false };
          }
        }
        OTHER_CACHE.set(k, hit);
      }
      const hit = OTHER_CACHE.get(k);
      if (hit && want.includes(hit.email)) { out.push(hit); seen.add(m.id); }
    }
    pageToken = r.nextPageToken || '';
  } while (pageToken && ++pages < 3);
  return out;
}

// Find bounce notices (mailer-daemon) in the last 90 days that mention any of these addresses.
async function bouncesFor(addresses, acct) {
  const want = addresses.map((a) => a.toLowerCase());
  const found = {};
  let pageToken = '';
  for (let page = 0; page < 5; page++) {
    const q = 'newer_than:90d from:(mailer-daemon OR postmaster)';
    const r = await api(`https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=100&includeSpamTrash=true&q=${encodeURIComponent(q)}${pageToken ? '&pageToken=' + pageToken : ''}`, {}, acct);
    for (const m of r.messages || []) {
      const msg = await api(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${m.id}?format=metadata&metadataHeaders=X-Failed-Recipients&metadataHeaders=Subject`, {}, acct);
      const text = ((msg.snippet || '') + ' ' + (msg.payload.headers || []).map((h) => h.value).join(' ')).toLowerCase();
      const inText = new Set(addrsOf(text)); want.forEach((a) => { if (inText.has(a)) found[a] = true; });
    }
    if (!r.nextPageToken) break;
    pageToken = r.nextPageToken;
  }
  return Object.keys(found);
}

// 0.1.40: the text of one reply (for the AI that reads it): the plain-text part, without the quoted earlier emails.
function partText(pl) {
  if (!pl) return { plain: '', html: '' };
  const dec = (d) => Buffer.from(String(d || '').replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');
  let plain = '', html = '';
  if (pl.mimeType === 'text/plain' && pl.body && pl.body.data) plain = dec(pl.body.data);
  else if (pl.mimeType === 'text/html' && pl.body && pl.body.data) html = dec(pl.body.data);
  for (const p of pl.parts || []) { const t = partText(p); if (!plain && t.plain) plain = t.plain; if (!html && t.html) html = t.html; }
  return { plain, html };
}
function stripQuoted(t) {
  let s = String(t || '').replace(/\r/g, '');
  const cut = [/\n\s*On .{5,200}wrote:\s*\n/i, /\n\s*-{2,}\s*Original Message\s*-{2,}/i, /\n\s*From:\s.+\n\s*(Sent|Date):/i, /\n\s*في .{5,200}كتب:/, /\n_{10,}/];
  for (const re of cut) { const m = s.match(re); if (m) s = s.slice(0, m.index); }
  return s.split('\n').filter((l) => !/^\s*>/.test(l)).join('\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, 6000);
}
async function messageText(id, acct) {
  const m = await api(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(id)}?format=full`, {}, acct);
  const { plain, html } = partText(m.payload);
  const text = plain || String(html).replace(/<(style|script)[\s\S]*?<\/\1>/gi, ' ').replace(/<br\s*\/?>|<\/p>|<\/div>/gi, '\n').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/[ \t]+/g, ' ');
  return stripQuoted(text) || String(m.snippet || '');
}

const hasOloClient = () => !!OLO_CLIENT;
module.exports = { answeredSince, messageText, hasOloClient, createDraft, sendAsList, signature, signIn, signOut, session, bridge, sendEmail, repliesFrom, bouncesFor, oloSignIn, oloSignOut, oloSession };
