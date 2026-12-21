// 0.1.40 (models list fixed in 0.1.42): Google's Gemini (free tier) reads a whole reply and says how interested the person is, what they ask for,
// a suggested answer, and which of the project's files fits their ask. Nothing is sent from here: Wasel only
// shows the suggestion, and an email goes out only when someone presses Send (or Orion writes "موافق" in the sheet).
// When Gemini can't answer (no key, no internet, today's free limit used up), Wasel goes back to its keyword rules.

// The key is written into the app when it is built (GitHub secret), never stored in the public code.
let KEY = '';
try { KEY = String(require('./gemini.json').key || '').trim(); } catch {}
if (!KEY && process.env.WASEL_GEMINI_KEY) KEY = String(process.env.WASEL_GEMINI_KEY).trim();

// Each model has its own free daily limit, so when one is used up for the day the next one takes over.
// 0.1.42: Google retires models for new keys (2.5 Flash is closed to new users). The "latest" names always point to
// Google's current Flash models, so they come first; then Wasel asks Google once which numbered Flash models this
// key can use and adds the newest ones. Each model that fails is skipped and the next one is tried.
const BASE = ['gemini-flash-lite-latest', 'gemini-flash-latest']; // Lite first: faster, with a bigger free daily limit
let MODELS = BASE.concat(['gemini-3.1-flash-lite', 'gemini-3-flash-preview']);
let listed = 0;
const DEBUG = !!process.env.WASEL_AI_DEBUG;
const log = (...a) => { if (DEBUG) console.log('[ai]', ...a); };
const ver = (n) => (n.match(/gemini-(\d+(?:\.\d+)?)/) || [])[1] * 1 || 0;
async function discover() {
  if (listed > Date.now() - 6 * 3600 * 1000) return;
  listed = Date.now();
  try {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 15000);
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000', { headers: { 'x-goog-api-key': KEY }, signal: ctl.signal }).finally(() => clearTimeout(t));
    if (!r.ok) { log('model list HTTP', r.status); return; }
    const j = await r.json();
    const names = (j.models || []).filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'))
      .map((m) => String(m.name || '').replace(/^models\//, '')).filter((n) => /^gemini-\d+(\.\d+)?-flash(-lite)?(-preview)?$/.test(n));
    names.sort((a, b) => ver(b) - ver(a) || (/-lite/.test(a) ? 1 : 0) - (/-lite/.test(b) ? 1 : 0) || (/-preview/.test(a) ? 1 : 0) - (/-preview/.test(b) ? 1 : 0));
    MODELS = BASE.filter((m) => (j.models || []).some((x) => x.name === 'models/' + m)).concat(names.slice(0, 4));
    if (!MODELS.length) MODELS = BASE.slice();
    log('models', MODELS.join(', '));
  } catch (e) { log('model list failed', e.message); }
}
const GAP_MS = 4500; // stays under the free per-minute limit
const off = {}; // model -> time it can be used again
let last = 0, chain = Promise.resolve();

// Free daily limits reset at midnight Pacific time (08:00 UTC).
function nextReset() { const d = new Date(); d.setUTCHours(8, 0, 0, 0); if (d.getTime() <= Date.now()) d.setUTCDate(d.getUTCDate() + 1); return d.getTime(); }
const usable = () => MODELS.filter((m) => !(off[m] > Date.now()));
function status() { return { key: !!KEY, on: !!KEY && usable().length > 0, until: usable().length ? 0 : Math.min(...MODELS.map((m) => off[m] || 0)) }; }

const SCHEMA = {
  type: 'OBJECT',
  properties: {
    tag: { type: 'STRING', enum: ['Interested', 'Maybe', 'Not now'] },
    request: { type: 'STRING' },
    wants_file: { type: 'BOOLEAN' },
    file: { type: 'STRING' },
    missing: { type: 'STRING' },
    reply: { type: 'STRING' },
  },
  required: ['tag', 'request', 'wants_file', 'file', 'missing', 'reply'],
};

function prompt(i) {
  const who = i.side === 'sponsor' ? 'a company we invited to SPONSOR the program' : i.side === 'judge' ? 'a person we invited to be a JUDGE' : 'a school, university, team or person we invited to TAKE PART';
  return `You help ${i.me || 'a GIE project manager'} at ${i.olo ? '3olomngy (The Science Guy), a science shows and STEM workshops platform for schools in Egypt' : 'Global Innovation & Entrepreneurship (GIE), which runs youth innovation and STEM competitions'} answer email replies.

Program: ${i.project}${i.hint ? `\nAbout the program: ${i.hint}` : ''}
The person who replied is ${who}.
Their name: ${i.name || 'unknown'}; role: ${i.role || 'unknown'}; organization: ${i.org || 'unknown'}.
Our email to them had the subject: ${i.subject || 'unknown'}

Files we can attach for this program (exact names): ${i.files && i.files.length ? i.files.map((f) => `"${f}"`).join(', ') : 'none'}

Their reply (the earlier quoted emails are removed):
"""
${String(i.text || '').slice(0, 6000)}
"""

Return JSON:
- tag: "Interested" if they want to go ahead, meet, talk, get details, a file, prices or next steps; "Not now" if they decline, have no budget, say it is not a fit, or say maybe next year; "Maybe" for everything else (forwarding to a colleague, will check internally, a question without a clear yes or no, a thank-you only).
- request: what they ask us for, in short Egyptian Arabic, 3 to 8 words, like "طالب البارتنر باك" or "عايز ميعاد مكالمة" or "بيسأل عن الأسعار". If they ask for nothing, write "مفيش طلب".
- wants_file: true only if they ask for a document, deck, pack, brochure, guide, proposal or more details in writing.
- file: if wants_file, the ONE exact file name from the list that best answers the ask; otherwise "". Never invent a name. If no file in the list fits, "".
- missing: if wants_file is true and no file fits, say in short Egyptian Arabic what file they want, like "عايزين البروبوزال بالأسعار"; otherwise "".
- reply: our answer, written by ${i.me || 'the sender'} in the first person, in the language they wrote in. Plain text, no markdown, short paragraphs separated by one empty line, 40 to 120 words. Start with "Dear ${i.first || 'Team'}," and end with "Best regards," and nothing after it (the signature is added later). Thank them, answer what they asked, and suggest one clear next step (for a meeting: ask what day and time suit them and say we will send the invite link, or ask for their number for a call). If you picked a file, say it is attached. If they want a file that is not in the list, say we will send it shortly, and do not say anything is attached. If they decline, thank them warmly and leave the door open for future editions or other programs. Never invent dates, prices, numbers, names or promises that are not given above. Sound like a real person, not a template.`;
}

async function call(model, body) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 60000);
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': KEY }, body: JSON.stringify(body), signal: ctl.signal });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error((j.error && j.error.message) || `Gemini error ${r.status}`); e.status = r.status; e.daily = /PerDay|per day|daily/i.test(JSON.stringify(j.error || {})); throw e; }
    const text = (((j.candidates || [])[0] || {}).content || {}).parts?.map((p) => p.text || '').join('') || '';
    return JSON.parse(text);
  } finally { clearTimeout(t); }
}

// Some models send the answer as one line: put the greeting and the sign-off on their own lines.
// 0.1.43: a stray comma (or full stop) the model puts after the greeting, alone or on its own line, is dropped,
// so the answer never shows a "," line under "Dear Nour,".
const tidy = (t) => String(t || '').trim().slice(0, 4000)
  .replace(/^((?:Dear|Hi|Hello) [^,\n]{1,60},)(?:[ \t]*\n)*[ \t]*(?:[,.;:][ \t]*(?:\n[ \t]*)*)*(?=\S)/, '$1\n\n')
  .replace(/^[ \t]*[,.;:]+[ \t]*$/gm, '').replace(/\n{3,}/g, '\n\n').trim()
  .replace(/([^\n])[ \t]*(Best regards,)\s*$/, '$1\n\n$2');
async function run(input) {
  if (!KEY) return null;
  await discover();
  const body = { contents: [{ role: 'user', parts: [{ text: prompt(input) }] }], generationConfig: { temperature: 0.3, responseMimeType: 'application/json', responseSchema: SCHEMA } };
  for (const model of usable()) {
    for (let attempt = 0; attempt < 2; attempt++) {
      const wait = last + GAP_MS - Date.now(); if (wait > 0) await new Promise((r) => setTimeout(r, wait));
      last = Date.now();
      try {
        const o = await call(model, body);
        const files = input.files || [];
        const file = o.wants_file && files.includes(o.file) ? o.file : '';
        return { tag: ['Interested', 'Maybe', 'Not now'].includes(o.tag) ? o.tag : 'Maybe', request: String(o.request || '').trim().slice(0, 200), wantsFile: !!o.wants_file, file, missing: o.wants_file && !file ? String(o.missing || o.request || '').trim().slice(0, 200) : '', reply: tidy(o.reply), model };
      } catch (e) {
        log(model, e.status || '', String(e.message || e).slice(0, 200));
        if (e.status === 429 && (e.daily || attempt === 1)) { off[model] = nextReset(); break; } // used up for today: next model
        if (e.status === 429) { await new Promise((r) => setTimeout(r, 20000)); continue; } // per-minute limit: wait once
        if ((e.status === 503 || e.status === 500) && attempt === 0) { await new Promise((r) => setTimeout(r, 8000)); continue; } // busy for a moment: try once more
        if (e.status === 404 || e.status === 400) { off[model] = Date.now() + 6 * 3600 * 1000; break; } // model not available
        break; // server busy, network or an answer that wasn't JSON: try the next model
      }
    }
  }
  return null;
}
// One call at a time, so the free per-minute limit holds even when many replies come in together.
function classify(input) { const p = chain.then(() => run(input)); chain = p.catch(() => null); return p.catch(() => null); }

module.exports = { classify, status, tidy };
