// Minimal .xlsx writer and reader, no dependencies: a zip of the Office XML parts.
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = (b) => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function zip(files) {
  const locals = []; const centrals = []; let off = 0;
  for (const [name, data] of files) {
    const n = Buffer.from(name); const raw = Buffer.from(data); const crc = crc32(raw); const d = require('zlib').deflateRawSync(raw);
    const lh = Buffer.alloc(30); lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(0x0800, 6); lh.writeUInt16LE(8, 8);
    lh.writeUInt32LE(crc, 14); lh.writeUInt32LE(d.length, 18); lh.writeUInt32LE(raw.length, 22); lh.writeUInt16LE(n.length, 26);
    const ch = Buffer.alloc(46); ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6); ch.writeUInt16LE(0x0800, 8); ch.writeUInt16LE(8, 10);
    ch.writeUInt32LE(crc, 16); ch.writeUInt32LE(d.length, 20); ch.writeUInt32LE(raw.length, 24); ch.writeUInt16LE(n.length, 28); ch.writeUInt32LE(off, 42);
    locals.push(lh, n, d); centrals.push(ch, n); off += 30 + n.length + d.length;
  }
  const cd = Buffer.concat(centrals); const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10); end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(off, 16);
  return Buffer.concat([...locals, cd, end]);
}
const x = (s) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const col = (i) => { let s = ''; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
// A clean table: a coloured title row that stays in view, a filter on every column, widths that fit the text, thin lines and soft stripes.
// o: { title, sub, color ('#2E58A6'), more: [{ name, title, sub, rows }] }. With a title, the table starts on row 4; without one, on row 1.
const hex = (c) => 'FF' + String(c || '#2E58A6').replace('#', '').toUpperCase();
const soft = (c) => { const h = String(c || '#2E58A6').replace('#', ''); return 'FF' + [0, 2, 4].map((i) => Math.round(255 - (255 - parseInt(h.slice(i, i + 2), 16)) * 0.07).toString(16).padStart(2, '0')).join('').toUpperCase(); };
const isAr = (v) => /[\u0600-\u06FF]/.test(v) && !/[A-Za-z]/.test(v);
const isNum = (v) => typeof v === 'number' || /^(19|20)\d\d$/.test(v);
const wide = (v) => { let n = 0; for (const c of String(v == null ? '' : v)) n += /[\u0600-\u06FF]/.test(c) ? 0.95 : /[A-Z0-9@MW]/.test(c) ? 1.2 : 1.02; return n; };
function sheetXml(rows, o, first) {
  const top = o.title ? 4 : 1, W = rows.reduce((n, r) => Math.max(n, r.length), 1), last = top + rows.length - 1; const cell = (v, ci, r, s) => { const at = `${col(ci)}${r}`; if (v === '' || v == null) return `<c r="${at}" s="${s}"/>`; return isNum(v) && s !== 1 ? `<c r="${at}" s="${s + 2}"><v>${v}</v></c>` : `<c r="${at}" t="inlineStr" s="${isAr(String(v)) && s !== 1 ? s + 4 : s}"><is><t xml:space="preserve">${x(v)}</t></is></c>`; };
  // Styles: 1 title row of the table, 2/3 plain and striped, +2 a number, +4 Arabic. 8 big title, 9 the line under it.
  const ws = Array.from({ length: W }, (_, c) => { const l = rows.slice(1, 4000).map((r) => wide(r[c])).sort((a, b) => a - b); const p = l.length ? l[Math.floor((l.length - 1) * 0.97)] : 0; return Math.max(9, Math.min(46, Math.max(wide(rows[0][c]) + 5, p + 2.5))); });
  const head = o.title ? `<row r="1" ht="30" customHeight="1"><c r="A1" t="inlineStr" s="8"><is><t>${x(o.title)}</t></is></c></row><row r="2" ht="18" customHeight="1"><c r="A2" t="inlineStr" s="9"><is><t>${x(o.sub || '')}</t></is></c></row>` : '';
  const data = rows.map((r, ri) => { const n = top + ri; return `<row r="${n}" ht="${ri ? 19 : 26}" customHeight="1">${Array.from({ length: W }, (_, ci) => cell(r[ci], ci, n, ri === 0 ? 1 : ri % 2 ? 2 : 3)).join('')}</row>`; }).join('');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><tabColor rgb="${hex(o.color)}"/><pageSetUpPr fitToPage="1"/></sheetPr><dimension ref="A1:${col(W - 1)}${last}"/><sheetViews><sheetView showGridLines="0" ${first ? 'tabSelected="1" ' : ''}workbookViewId="0"><pane xSplit="1" ySplit="${top}" topLeftCell="B${top + 1}" activePane="bottomRight" state="frozen"/><selection pane="bottomRight" activeCell="B${top + 1}" sqref="B${top + 1}"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="19"/><cols>${ws.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w.toFixed(1)}" customWidth="1"/>`).join('')}</cols><sheetData>${head}${data}</sheetData>${rows.length > 1 ? `<autoFilter ref="A${top}:${col(W - 1)}${last}"/>` : ''}<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/><ignoredErrors><ignoredError sqref="A1:${col(W - 1)}${last}" numberStoredAsText="1"/></ignoredErrors></worksheet>`;
}
function stylesXml(o) {
  const c = hex(o.color), f = (sz, b, rgb) => `<font>${b ? '<b/>' : ''}<sz val="${sz}"/><color rgb="${rgb}"/><name val="Calibri"/><family val="2"/></font>`, fl = (rgb) => `<fill><patternFill patternType="solid"><fgColor rgb="${rgb}"/><bgColor indexed="64"/></patternFill></fill>`; const line = '<bottom style="thin"><color rgb="FFE1E6E7"/></bottom>';
  const xf = (font, fill, border, al) => `<xf numFmtId="0" fontId="${font}" fillId="${fill}" borderId="${border}" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" ${al}/></xf>`;
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="4">${f(11, 0, 'FF1E2426')}${f(11, 1, 'FFFFFFFF')}${f(17, 1, c)}${f(10.5, 0, 'FF5B6568')}</fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${fl(c)}${fl(soft(o.color))}</fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top/>${line}<diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="10"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>${xf(1, 2, 0, 'horizontal="left" wrapText="1" indent="1"')}${xf(0, 0, 1, 'horizontal="left" indent="1"')}${xf(0, 3, 1, 'horizontal="left" indent="1"')}${xf(0, 0, 1, 'horizontal="left" indent="1"')}${xf(0, 3, 1, 'horizontal="left" indent="1"')}${xf(0, 0, 1, 'horizontal="right" indent="1" readingOrder="2"')}${xf(0, 3, 1, 'horizontal="right" indent="1" readingOrder="2"')}${xf(2, 0, 0, 'horizontal="left"')}${xf(3, 0, 0, 'horizontal="left"')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`.replace('<fonts count="5">', '<fonts count="4">');
}
function xlsx(rows, sheetName = 'Data', o = {}) {
  const used = new Set(); const nm = (n) => { let v = String(n).replace(/[\\/?*[\]:]/g, ' ').slice(0, 31) || 'Data'; while (used.has(v)) v = v.slice(0, 28) + ' 2'; used.add(v); return v; };
  const S = [{ ...o, name: nm(sheetName), rows: rows.length ? rows : [['']] }, ...(o.more || []).map((m) => ({ color: o.color, ...m, name: nm(m.name) }))]; const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', T = 'application/vnd.openxmlformats-officedocument.spreadsheetml.', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  return zip([
    ['[Content_Types].xml', `${X}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${T}sheet.main+xml"/>${S.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${T}worksheet+xml"/>`).join('')}<Override PartName="/xl/styles.xml" ContentType="${T}styles+xml"/></Types>`],
    ['_rels/.rels', `${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${X}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${R}"><sheets>${S.map((s, i) => `<sheet name="${x(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets><definedNames>${S.map((s, i) => { const t = s.title ? 4 : 1, W = s.rows.reduce((n, r) => Math.max(n, r.length), 1); const q = `'${x(s.name.replace(/'/g, "''"))}'`; return s.rows.length > 1 ? `<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">${q}!$A$${t}:$${col(W - 1)}$${t + s.rows.length - 1}</definedName>` : ''; }).join('')}${S.map((s, i) => `<definedName name="_xlnm.Print_Titles" localSheetId="${i}">'${x(s.name.replace(/'/g, "''"))}'!$${s.title ? 4 : 1}:$${s.title ? 4 : 1}</definedName>`).join('')}</definedNames></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${S.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${R}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${S.length + 1}" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', stylesXml(o)],
    ...S.map((s, i) => [`xl/worksheets/sheet${i + 1}.xml`, sheetXml(s.rows, s, i === 0)]),
  ]);
}

// ---------- reading ---------- .xlsx and .csv, no dependencies.
const zlib = require('zlib');
const { TextDecoder } = require('util');
const MAX_OUT = 200 * 1024 * 1024;
function unzip(buf) {
  let e = buf.length - 22; while (e >= 0 && buf.readUInt32LE(e) !== 0x06054b50) e--; if (e < 0) throw new Error('This is not a valid Excel file.');
  const n = buf.readUInt16LE(e + 10); let p = buf.readUInt32LE(e + 16); const out = new Map();
  for (let i = 0; i < n && p + 46 <= buf.length; i++) { if (buf.readUInt32LE(p) !== 0x02014b50) break; const m = buf.readUInt16LE(p + 10), cs = buf.readUInt32LE(p + 20), us = buf.readUInt32LE(p + 24), nl = buf.readUInt16LE(p + 28), xl = buf.readUInt16LE(p + 30), cl = buf.readUInt16LE(p + 32), lo = buf.readUInt32LE(p + 42); out.set(buf.toString('utf8', p + 46, p + 46 + nl).replace(/\\/g, '/'), { m, cs, us, lo }); p += 46 + nl + xl + cl; }
  let total = 0; return { names: [...out.keys()], get(name) { const f = out.get(name); if (!f) return null; const s0 = f.lo + 30 + buf.readUInt16LE(f.lo + 26) + buf.readUInt16LE(f.lo + 28); const d = buf.subarray(s0, s0 + f.cs); const r = f.m === 0 ? d : zlib.inflateRawSync(d, { maxOutputLength: MAX_OUT }); total += r.length; if (total > MAX_OUT) throw new Error('This file is too big to open.'); return r.toString('utf8'); } };
}
const unx = (s) => s.replace(/&(#x?[0-9a-f]+|amp|lt|gt|quot|apos);/gi, (_m, e) => { const k = e.toLowerCase(); if (k[0] === '#') { const c = k[1] === 'x' ? parseInt(k.slice(2), 16) : parseInt(k.slice(1), 10); return c > 0 && c < 0x110000 ? String.fromCodePoint(c) : ''; } return { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }[k]; }).replace(/_x000D_/g, '');
const texts = (x) => { let o = ''; for (const m of x.replace(/<rPh[\s\S]*?<\/rPh>/g, '').matchAll(/<(?:\w+:)?t(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?t>/g)) o += unx(m[1]); return o; };
const colNo = (r) => { let n = 0; for (const c of r) { const k = c.charCodeAt(0); if (k < 65 || k > 90) break; n = n * 26 + k - 64; } return n - 1; };
const dateStr = (v, d1904) => { const d = new Date(Math.round((v - (d1904 ? 24107 : 25569)) * 864e5)); return isNaN(d) ? String(v) : d.toISOString().slice(0, 10); };
function readXlsx(buf) {
  const z = unzip(buf); const wb = z.get('xl/workbook.xml'); if (!wb) throw new Error('This Excel file could not be read. Save it again as .xlsx and retry.');
  const d1904 = /date1904="(1|true)"/.test(wb); const rel = {}; for (const m of (z.get('xl/_rels/workbook.xml.rels') || '').matchAll(/<Relationship\b[^>]*>/g)) { const id = (m[0].match(/\bId="([^"]+)"/) || [])[1], t = (m[0].match(/\bTarget="([^"]+)"/) || [])[1]; if (id && t) rel[id] = t.startsWith('/') ? t.slice(1) : 'xl/' + t.replace(/^\.\//, ''); }
  const ss = []; const sx = z.get('xl/sharedStrings.xml'); if (sx) for (const m of sx.matchAll(/<(?:\w+:)?si(?:\s[^>]*)?(?:\/>|>([\s\S]*?)<\/(?:\w+:)?si>)/g)) ss.push(texts(m[1] || ''));
  const st = z.get('xl/styles.xml') || ''; const cust = {}; for (const m of st.matchAll(/<numFmt\b[^>]*numFmtId="(\d+)"[^>]*formatCode="([^"]*)"/g)) cust[m[1]] = /[dmy]/i.test(m[2].replace(/"[^"]*"|\\.|\[[^\]]*\]|&quot;.*?&quot;/g, '')) && !/^general$/i.test(m[2]); const xf = []; const cx = (st.match(/<cellXfs[\s\S]*?<\/cellXfs>/) || [''])[0]; for (const m of cx.matchAll(/<xf\b[^>]*>/g)) { const id = +((m[0].match(/numFmtId="(\d+)"/) || [])[1] || 0); xf.push((id >= 14 && id <= 17) || id === 22 || !!cust[id]); }
  const sheets = [];
  for (const m of wb.matchAll(/<(?:\w+:)?sheet\b[^>]*>/g)) {
    const name = unx((m[0].match(/\bname="([^"]*)"/) || [])[1] || 'Sheet'), rid = (m[0].match(/\br:id="([^"]+)"/) || m[0].match(/:id="([^"]+)"/) || [])[1]; const xml = rel[rid] && z.get(rel[rid]); if (!xml) continue; const hidden = /state="(hidden|veryHidden)"/.test(m[0]);
    const rows = []; let rn = 0;
    for (const r of xml.matchAll(/<(?:\w+:)?row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:\w+:)?row>)/g)) {
      const at = +((r[1].match(/\br="(\d+)"/) || [])[1] || rn + 1); rn = at; if (at > 200000) break; const row = []; let cn = -1;
      for (const c of (r[2] || '').matchAll(/<(?:\w+:)?c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:\w+:)?c>)/g)) {
        const ref = (c[1].match(/\br="([A-Z]+)\d+"/) || [])[1]; cn = ref ? colNo(ref) : cn + 1; if (cn > 500 || !c[2]) continue; const t = (c[1].match(/\bt="(\w+)"/) || [])[1]; const v = (c[2].match(/<(?:\w+:)?v(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?v>/) || [])[1]; let o = '';
        if (t === 'inlineStr') o = texts(c[2]); else if (v === undefined) o = ''; else if (t === 's') o = ss[+v] || ''; else if (t === 'str') o = unx(v); else if (t === 'e') o = ''; else if (t === 'b') o = v === '1' ? 'Yes' : 'No'; else { const n = Number(v); const s = +((c[1].match(/\bs="(\d+)"/) || [])[1] || 0); o = Number.isFinite(n) ? (xf[s] && n > 0 && n < 80000 ? dateStr(n, d1904) : Number.isInteger(n) && Math.abs(n) < 1e18 ? BigInt(n).toString() : String(n)) : unx(v); }
        row[cn] = o;
      }
      for (let i = 0; i < row.length; i++) if (row[i] === undefined) row[i] = ''; while (rows.length < at - 1) rows.push([]); rows[at - 1] = row;
    }
    // A merged cell holds its text once: the rows under it get the same text.
    for (const g of xml.matchAll(/<(?:\w+:)?mergeCell\b[^>]*ref="([A-Z]+)(\d+):([A-Z]+)(\d+)"/g)) { const c1 = colNo(g[1]), c2 = colNo(g[3]), r1 = +g[2] - 1, r2 = Math.min(+g[4] - 1, rows.length - 1); if (c2 !== c1 || r2 - r1 > 60 || r2 <= r1) continue; const v = (rows[r1] || [])[c1]; if (!v) continue; for (let i = r1 + 1; i <= r2; i++) { rows[i] = rows[i] || []; while (rows[i].length <= c1) rows[i].push(''); if (!rows[i][c1] && rows[i].some((q) => q)) rows[i][c1] = v; } }
    if (rows.some((q) => q.some((w) => w))) sheets.push({ name, rows, hidden });
  }
  return sheets;
}
function readCsv(buf) {
  let t; if (buf[0] === 0xff && buf[1] === 0xfe) t = buf.toString('utf16le', 2); else { try { t = new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch { t = new TextDecoder('windows-1256').decode(buf); } } t = t.replace(/^\ufeff/, '');
  const first = t.split(/\r?\n/, 1)[0]; const sep = [',', ';', '\t'].map((c) => [c, first.split(c).length]).sort((a, b) => b[1] - a[1])[0][0];
  const rows = []; let row = [], cell = '', q = false; for (let i = 0; i < t.length; i++) { const c = t[i]; if (q) { if (c === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; } else if (c === '"' && !cell) q = true; else if (c === sep) { row.push(cell); cell = ''; } else if (c === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; } else cell += c; } if (cell || row.length) { row.push(cell.replace(/\r$/, '')); rows.push(row); }
  return rows.some((r) => r.some((c) => c.trim())) ? [{ name: 'Sheet', rows }] : [];
}
function read(buf, name) { if (buf[0] === 0xd0 && buf[1] === 0xcf) throw new Error('This is an old Excel file (.xls), or it has a password. Open it in Excel, save it as .xlsx, and choose it again.'); return buf[0] === 0x50 && buf[1] === 0x4b ? readXlsx(buf) : /\.(csv|txt|tsv)$/i.test(name || '') ? readCsv(buf) : (() => { throw new Error('Choose an Excel file (.xlsx) or a CSV file.'); })(); }
module.exports = { xlsx, read };
