// A small stand-in for Google Apps Script, so the real backend/Code.gs can be tested on a computer without touching Google.
const fs = require('fs'), path = require('path'), vm = require('vm');
class Range { constructor(sh, r, c, h, w) { Object.assign(this, { sh, r, c, h, w }); if (r < 1 || c < 1 || h < 1 || w < 1) throw new Error('The number of rows or columns in the range must be at least 1.'); if (r + h - 1 > sh.maxR || c + w - 1 > sh.maxC) throw new Error('Those rows are out of bounds.'); }
  getValues() { return Array.from({ length: this.h }, (_, i) => Array.from({ length: this.w }, (_x, j) => (this.sh.d[this.r - 1 + i] || [])[this.c - 1 + j] ?? '')); }
  getDisplayValues() { return this.getValues().map((r) => r.map(String)); } getValue() { return this.getValues()[0][0]; } getDisplayValue() { return String(this.getValue()); }
  setNumberFormat() { return this; }
  setValues(v) { if (v.length !== this.h || v.some((r) => r.length !== this.w)) throw new Error('The number of rows or columns in the data does not match the range.'); v.forEach((r, i) => r.forEach((x, j) => { const R = this.r - 1 + i; while (this.sh.d.length <= R) this.sh.d.push([]); if (typeof x === 'string' && x.length > 50000) throw new Error('Your input contains more than the maximum of 50000 characters in a single cell.'); this.sh.d[R][this.c - 1 + j] = typeof x === 'string' && x[0] === "'" ? x.slice(1) : x; })); return this; }
  setValue(x) { return this.setValues([[x]]); } }
class Sheet { constructor(n, d = []) { this.n = n; this.d = d.map((r) => r.slice()); this.maxR = Math.max(1000, d.length); this.maxC = Math.max(40, ...d.slice(0, 5).map((r) => r.length)); }
  getName() { return this.n; } getLastRow() { let i = this.d.length; while (i && !(this.d[i - 1] || []).some((x) => x !== '' && x !== undefined && x !== null)) i--; return i; } getLastColumn() { return Math.max(0, ...this.d.map((r) => { let j = r.length; while (j && (r[j - 1] === '' || r[j - 1] == null)) j--; return j; })); }
  getMaxRows() { return this.maxR; } getMaxColumns() { return this.maxC; } getRange(r, c, h = 1, w = 1) { return new Range(this, r, c, h, w); } setFrozenRows() {} hideSheet() { this.hidden = true; } insertRowsAfter(_a, n) { this.maxR += n; } insertRowAfter() { this.maxR++; } insertColumnsAfter(_a, n) { this.maxC += n; }
  deleteRows(r, n) { if (r + n - 1 > this.maxR || (n >= this.maxR)) throw new Error('Out of bounds'); this.d.splice(r - 1, n); this.maxR -= n; } appendRow(v) { const r = this.getLastRow() + 1; if (r > this.maxR) this.maxR = r; this.getRange(r, 1, 1, v.length).setValues([v]); } }
class SS { constructor(o) { this.s = Object.entries(o).map(([n, d]) => new Sheet(n, d)); } getSheets() { return this.s; } getSheetByName(n) { return this.s.find((x) => x.n === n) || null; } insertSheet(n) { const x = new Sheet(n); this.s.push(x); return x; } }
function make({ main, legacy, props = {} }) {
  const P = { LEGACY_ID: 'LEG', ...props }; const M = new SS(main), L = new SS(legacy); const mails = []; const cache = new Map(); let who = '';
  const ctx = { console, JSON, Date, Math, Object, String, Number, Array, RegExp, isNaN, encodeURIComponent,
    SpreadsheetApp: { getActiveSpreadsheet: () => M, openById: (id) => { if (id !== 'LEG') throw new Error('not found'); return L; } },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => P[k] ?? null, getProperties: () => ({ ...P }), setProperty: (k, v) => { if (String(v).length > 9216) throw new Error('Argument too large: value'); P[k] = String(v); } }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) }, CacheService: { getScriptCache: () => ({ get: (k) => cache.get(k) || null, put: (k, v) => cache.set(k, v) }) },
    Utilities: { formatDate: (d, _z, f) => { const p = (n) => String(n).padStart(2, '0'); return f.replace('yyyy', d.getFullYear()).replace('yy', String(d.getFullYear()).slice(2)).replace('MM', p(d.getMonth() + 1)).replace('dd', p(d.getDate())).replace('HH', p(d.getHours())).replace('mm', p(d.getMinutes())).replace('ss', p(d.getSeconds())); }, base64Encode: (b) => Buffer.from(b).toString('base64'), DigestAlgorithm: { MD5: 1 }, Charset: { UTF_8: 1 }, computeDigest: (_a, t) => [...require('crypto').createHash('md5').update(t, 'utf8').digest()], newBlob: (t) => ({ getBytes: () => Buffer.from(t) }), gzip: (b) => { const z = require('zlib').gzipSync(b.getBytes()); return { getBytes: () => z }; } },
    UrlFetchApp: { fetch: (u) => ({ getResponseCode: () => 200, getContentText: () => JSON.stringify({ aud: '67607896076-7c0qeu4u42et05n5314vel81rup8emqv.apps.googleusercontent.com', email: decodeURIComponent(u.split('id_token=')[1]), email_verified: 'true' }) }) },
    ContentService: { MimeType: { JSON: 1 }, createTextOutput: (t) => ({ t, setMimeType() { return this; } }) }, MailApp: { sendEmail: (m) => mails.push(m) }, DriveApp: {} };
  vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(__dirname, '../backend/Code.gs'), 'utf8'), ctx);
  // user: the email of the signed-in person. Each call starts fresh, like Google does.
  const call = (user, req) => { ctx.ACCESS_ = null; const r = JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify({ ...req, idToken: user }) } }).t); if (!r.ok) throw new Error(r.error); return r.data; };
  return { call, M, L, P, mails };
}
module.exports = { make };
