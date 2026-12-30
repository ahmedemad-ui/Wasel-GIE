// Wasel Legacy: cleaning rules shared by the Import screens, the approval screen and the tests. Pure functions, no screen code.
// Every rule only unifies how something is written. What isn't clear stays as written or "Not recorded": nothing is guessed.
(function (root) {
const NR = 'Not recorded';
const S = (v) => String(v === undefined || v === null ? '' : v).replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff\u00ad]/g, '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
const latin = (v) => S(v).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
// One key for the many ways of writing the same words (capital letters, spaces, marks, Arabic letter forms).
const key = (v) => latin(v).toLowerCase().normalize('NFKC').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u0655\u0670\u0640]/g, '').replace(/&(amp;)?/g, ' and ').replace(/[^a-z0-9\u0621-\u064a]+/g, ' ').trim();
const tight = (v) => key(v).replace(/ /g, '');
const EMPTY = /^(|-+|\.+|_+|n ?a|none|nan|null|nil|no|non|لا يوجد|لا|لايوجد|0|x+|not recorded|غير محدد|\?+)$/;
const blank = (v) => EMPTY.test(key(v)) ;

// ---------- numbers that must never be kept ----------
// Egyptian National ID: 14 digits starting 2 or 3 with a real date inside. Long digit runs in a text cell are removed too.
const isNid = (v) => { const m = latin(v).replace(/[\s.\-_/]/g, '').match(/(?:^|\D)([23]\d{13})(?!\d)/); if (!m) return false; const mo = +m[1].slice(3, 5), d = +m[1].slice(5, 7); return mo >= 1 && mo <= 12 && d >= 1 && d <= 31; };
const ID_HEAD = /national ?(id|no|number)|\bnid\b|\bid ?(no|number|card)\b|^id$|emirates ?id|passport|iqama|civil ?id|expiry|الرقم القومي|رقم قومي|القومى|القومي|قومي|بطاق[هة]|باسبور|جواز|الهوي[هة]|هويه|رقم الاقام/i;
const isIdHead = (h) => ID_HEAD.test(S(h)) || ID_HEAD.test(key(h)) || /\bid\b.*(pic|photo|image|copy|status|expir)/.test(key(h));
const noIds = (v) => S(v).replace(/[0-9٠-٩۰-۹](?:[\s\-]?[0-9٠-٩۰-۹]){12,}/g, '').replace(/\s+/g, ' ').trim();

// ---------- email ----------
const DOMAIN_FIX = { 'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gmil.com': 'gmail.com', 'gmaill.com': 'gmail.com', 'gmali.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gnail.com': 'gmail.com', 'gmal.com': 'gmail.com', 'gimail.com': 'gmail.com', 'gemail.com': 'gmail.com', 'gmeil.com': 'gmail.com', 'gmaul.com': 'gmail.com', 'gmaii.com': 'gmail.com', 'gmaio.com': 'gmail.com', 'gmaik.com': 'gmail.com', 'gmail.con': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail.cm': 'gmail.com', 'gmail.om': 'gmail.com', 'gmail.comm': 'gmail.com', 'gmail.vom': 'gmail.com', 'gmail.cim': 'gmail.com', 'gmail.xom': 'gmail.com', 'gmail.cpm': 'gmail.com', 'gmail.coom': 'gmail.com', 'gmail.come': 'gmail.com', 'gmail.ocm': 'gmail.com', 'gmail.cok': 'gmail.com', 'gmail.c0m': 'gmail.com', 'gmail': 'gmail.com', 'gmailcom': 'gmail.com', 'gmail.com.com': 'gmail.com', 'gmail.com.eg': 'gmail.com', 'g.mail.com': 'gmail.com', 'gmail.gom': 'gmail.com', 'yaho.com': 'yahoo.com', 'yahooo.com': 'yahoo.com', 'yhaoo.com': 'yahoo.com', 'yahoo.con': 'yahoo.com', 'yahoo.co': 'yahoo.com', 'yahoo.cm': 'yahoo.com', 'yahoo.comm': 'yahoo.com', 'yahoo': 'yahoo.com', 'yahho.com': 'yahoo.com', 'yaoo.com': 'yahoo.com', 'hotmial.com': 'hotmail.com', 'hotmal.com': 'hotmail.com', 'hotmai.com': 'hotmail.com', 'hotamil.com': 'hotmail.com', 'hotmil.com': 'hotmail.com', 'hotmaill.com': 'hotmail.com', 'hotmail.con': 'hotmail.com', 'hotmail.co': 'hotmail.com', 'hotmail.cm': 'hotmail.com', 'hotmail': 'hotmail.com', 'outlok.com': 'outlook.com', 'outloock.com': 'outlook.com', 'outlook.con': 'outlook.com', 'outlook.co': 'outlook.com', 'outlook': 'outlook.com', 'outook.com': 'outlook.com', 'oulook.com': 'outlook.com', 'iclould.com': 'icloud.com', 'icloud.con': 'icloud.com', 'icoud.com': 'icloud.com', 'icloud': 'icloud.com' };
const EMAIL_OK = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/;
// { v: the email to keep, was: how it was written when it was corrected, bad: why it can't be used }
// Only what comes after @ is corrected, from the list above. The part before @ is never changed.
function email(v) {
  const raw = S(v); if (!raw || blank(raw)) return { v: '' };
  let t = latin(raw).toLowerCase().replace(/^mailto:/, '').replace(/[<>()"“”]/g, ' ').trim();
  const many = t.split(/[\s,;/|]+/).filter((x) => /.@./.test(x)); if (many.length > 1 && many.every((x) => EMAIL_OK.test(x.replace(/[.,;:]+$/, '')))) return { ...email(many[0]), was: raw, more: many.slice(1) };
  if (!t.includes('@')) return { v: '', bad: 'No @ in the email', was: raw };
  t = t.replace(/\s*@\s*/, '@').replace(/\s+\./g, '.').replace(/\.\s+/g, '.').replace(/[.,;:]+$/, '').replace(/\s+(com|net|org|edu)$/, '.$1');
  if (/\s/.test(t)) return { v: '', bad: 'Space inside the email', was: raw };
  if ((t.match(/@/g) || []).length > 1) { t = t.replace(/@+/g, '@'); if ((t.match(/@/g) || []).length > 1) return { v: '', bad: 'More than one @', was: raw }; }
  let [u, d] = t.split('@'); d = d.replace(/,/g, '.').replace(/\.{2,}/g, '.').replace(/^\.|\.$/g, '');
  const known = DOMAIN_FIX[d]; if (known) d = known;
  // Some university addresses are the student's National ID: that number is never kept.
  if (isNid(u)) return { v: '', bad: 'The email is a National ID number, removed', nid: true };
  const out = `${u}@${d}`;
  if (!EMAIL_OK.test(out) || u.length > 64) return { v: '', bad: !u ? 'Nothing before @' : 'The email is not complete', was: raw };
  const plain = raw.toLowerCase();
  // Looks like a well-known provider but isn't on the list: shown to a person, not changed.
  const odd = !known && !/^(gmail|yahoo|hotmail|outlook|icloud|live|ymail|gmx|mail|email)\.(com|co\.[a-z]{2}|net|fr|de|it|es|co|me|org|sa|ae|eg)$/.test(d) && /^(g[a-z]{0,2}m[a-z]{0,2}[il]{1,3}l?|y[a]?h[a]?o{1,4}|h[o]?t?m[a-z]{1,3}l|outl[o]{0,3}k?)\.[a-z.]+$/.test(d) && !/^(gml|gmx|homail)/.test(d) ? `Is "${d}" correct?` : '';
  return { v: out, ...(out !== plain ? { was: raw, dom: !!known } : {}), ...(odd ? { odd } : {}) };
}

// ---------- phone ----------
const CC = [['971', 9, /^5\d{8}$/, 'UAE'], ['966', 9, /^5\d{8}$/, 'Saudi Arabia'], ['965', 8, /^[4569]\d{7}$/, 'Kuwait'], ['968', 8, /^[79]\d{7}$/, 'Oman'], ['974', 8, /^[3567]\d{7}$/, 'Qatar'], ['973', 8, /^[36]\d{7}$/, 'Bahrain'], ['7', 10, /^[67]\d{9}$/, 'Kazakhstan'], ['962', 9, /^7\d{8}$/, 'Jordan'], ['213', 9, /^[567]\d{8}$/, 'Algeria'], ['212', 9, /^[67]\d{8}$/, 'Morocco'], ['249', 9, /^[19]\d{8}$/, 'Sudan'], ['91', 10, /^[6-9]\d{9}$/, 'India'], ['374', 8, /^\d{8}$/, 'Armenia']];
const EG = /^1[0125]\d{8}$/;
function phone1(v, c) {
  let d = latin(v).replace(/[^\d+]/g, ''); if (!d) return { v: '' };
  const plus = /^\+|^00/.test(d); d = d.replace(/\D/g, '').replace(/^00/, '');
  let e = d.replace(/^20(?=0?1)/, '').replace(/^0+/, ''); if (EG.test(e)) return { v: '0' + e };
  for (const [cc, , re] of CC) { if (d.startsWith(cc) && re.test(d.slice(cc.length).replace(/^0/, ''))) return { v: `+${cc}${d.slice(cc.length).replace(/^0/, '')}` }; }
  if (c && c !== 'Egypt') { const k = CC.find((x) => x[3] === c); const n = d.replace(/^0+/, ''); if (k && k[2].test(n)) return { v: `+${k[0]}${n}` }; if (plus && d.length >= 10 && d.length <= 15) return { v: '+' + d }; }
  if (plus && !d.startsWith('20') && d.length >= 10 && d.length <= 15) return { v: '+' + d };
  // Egyptian landline with its area code.
  if (/^0?(2\d{8}|(3|4[05-8]|5[057]|6[24-689]|8[2468]|9[2-7]|13|15)\d{7})$/.test(d) && !plus && (!c || c === 'Egypt')) return { v: '0' + d.replace(/^0/, ''), land: true };
  const n = e.length; return { v: '', bad: /^1/.test(e) && n < 10 ? 'The phone is missing a digit' : /^1/.test(e) && n > 10 ? 'The phone has an extra digit' : 'The phone number is not clear' };
}
function phone(v, country) {
  const raw = latin(v); if (!raw || blank(raw)) return { v: '' };
  if (isNid(raw)) return { v: '', bad: 'National ID number, removed', nid: true };
  if (/^[\d.]+e\+?\d+$/i.test(raw)) { const n = Number(raw); if (Number.isFinite(n)) return phone(String(Math.round(n)), country); }
  const parts = raw.split(/\s*(?:[,;/\\|]|\bor\b|\band\b|او|او| - )\s*/i).filter((x) => x.replace(/\D/g, '').length >= 7);
  let first = null; for (const p of parts.length ? parts : [raw]) { const r = phone1(p, country); if (r.v) return { ...r, ...(tight(r.v) !== tight(raw) ? { was: raw } : {}) }; first = first || r; }
  return { ...first, was: raw.replace(/\d{13,}/g, '') };
}

// ---------- names ----------
const TITLE = /^(?:(?:dr|eng|mr|mrs|ms|miss|prof|coach|captain|cap|m|e|د|م|أ|ا|ك|مس|مستر|مهندس|دكتور|دكتوره|استاذ|استاذه|الاستاذ|الاستاذه|أستاذ|أستاذة|دكتورة|كابتن)\s*[./:،-]\s*|(?:dr|eng|mr|mrs|ms|miss|prof|coach|مهندس|دكتور|دكتورة|أستاذ|أستاذة|استاذ|استاذة|مستر|كابتن)\s+)+/i;
function person(v) {
  let t = noIds(v).replace(/^\d+\s*[-.)]\s*/, '').replace(/[_|*]+/g, ' ').replace(/\s*\((?!.*\w{2,}).*?\)\s*$/, '').replace(/\s+/g, ' ').trim();
  if (blank(t) || !/[A-Za-z\u0621-\u064a]{2}/.test(t)) return '';
  t = t.replace(/\d{5,}/g, '').trim();
  if (!/[\u0621-\u064a]/.test(t) && (t === t.toLowerCase() || t === t.toUpperCase())) t = t.toLowerCase().replace(/(^|[\s\-'.])([a-z])/g, (_m, a, b) => a + b.toUpperCase());
  return t;
}
const callName = (v) => person(v).replace(TITLE, '').trim();
const firstOf = (v) => { const w = key(callName(v)).split(' ').filter(Boolean); if (!w.length) return ''; return w[0].length <= 2 && w[1] && /^(عبد|abd|abo|ابو|al|el)$/.test(w[0]) ? w[0] + ' ' + w[1] : w[0]; };
// Boy or girl: the recorded value first, then the first name when the name list knows it. Everything else stays "Not recorded".
function gender(v, name) {
  const k = key(v);
  if (/^(male|m|boy|man|ذكر|ولد|رجل|mal|malw)$/.test(k)) return { v: 'Boy' };
  if (/^(female|f|girl|woman|انثي|بنت|femal|femal e|fmale|سيده|انثي)$/.test(k)) return { v: 'Girl' };
  const G = root.WNAMES; const f = firstOf(name); if (G && f) { const c = f.replace(/ /g, ''); if (G.b.has(c)) return { v: 'Boy', from: 'name' }; if (G.g.has(c)) return { v: 'Girl', from: 'name' }; }
  return { v: NR };
}

// ---------- places ----------
// Governorate, with its cities. Order matters: longer and more exact first.
const GOV = [
  ['Kafr El-Sheikh', /kaf[a-z]*r? ?e?l?[- ]?[as]?s?h?[ei]{0,2}[aiey]*k|kafr ?el ?sh|^kfs\b|\bkfs\b|desouk|كفر ?الشيخ|دسوق|بلطيم|بيلا/],
  ['Dakahlia', /da[qk]a?h?a?l[a-z]*|dakhal|mansou?ur|mansou?r|mansur|mansuor|gam+as+a|bel[qk]as|mit ?gh?amr|mitghamr|senbellaw|senblaw|sinbill|bani ob|talkha|sherbin|دقهلي|منصوره|جمصه|بلقاس|ميت ?غمر|سنبلاوين|طلخا|شربين|دكرنس/],
  ['Damietta', /dami?et|dumyat|دمياط|راس البر/],
  ['Sharqia', /shar[qk]e?i?[yi]?a|shar[qk]y|zaga?zi[gq]|minya el ?qam|10 ?(th)?( of)? ?ram|tenth of ram|ramadan|bilbeis|belbes|شرقي|زقازيق|منيا القمح|العاشر|بلبيس|فاقوس|ابو كبير|ههيا/],
  ['Qalyubia', /[qk]al[a-z]{0,3}[uo]?b[a-z]*ia?|qalupia|bolivia|qalub|ban?ha\b|benha|shou?bra|(^|\b)(el ?)?obou?r|toukh|qanater|قليوبي|بنها|شبرا|العبور|طوخ|القناطر|الخانكه/],
  ['Gharbia', /gh?arbe?i?[yi]?a|gharb|tan?ta|ma ?hal+a|kobra|kafr ?el ?zay|zefta|santa|غربيه|طنطا|محله|المحل|زفتي|كفر الزيات|سمنود/],
  ['Menoufia', /m[aeio]n[aou]*[fw][a-z]*|menouf|menof|shib[ei]n|sadat|ser[sz] el|sirs|qwesna|quesna|quwaisna|ashmoun|منوفي|منوف|شبين|السادات|قويسنا|اشمون|سرس/],
  ['Beheira', /b[eu]?h[ei][iy]?ra|damanh|kawm|kom ham|rashid|rosetta|edku|kafr el ?dawar|بحير|دمنهور|كفر الدوار|رشيد|ادكو|ايتاي/],
  ['Ismailia', /is[ma]+[eia]*l[a-z]*|al ?isma|fayed|اسماعيلي|التل الكبير|فايد|القنطر/],
  ['Port Said', /port ?sa?[iey]+d|بور ?سعيد/],
  ['Suez', /\bsuez|\bsuiz|السويس/],
  ['North Sinai', /north sinai|arish|شمال سيناء|العريش/],
  ['South Sinai', /south sinai|sharm|dahab|el tor\b|جنوب سيناء|شرم|الطور/],
  ['Red Sea', /red ?sea|hurgh?ada|hurgada|safaga|gouna|quseir|بحر ?الا?حمر|الغردق|سفاجا|القصير/],
  ['Matrouh', /mat?r[uo]+h|marsa ?mat|alamein|مطروح|العلمين/],
  ['New Valley', /new valley|wadi (el )?gad|kharga|dakhla|الوادي الجديد|الخارج|الداخل/],
  ['Luxor', /lux[oe]r|الاقصر/],
  ['Aswan', /as[sw]+an|aswan|اسوان|كوم امبو|ادفو/],
  ['Qena', /\bqen+a|\bkena\b|قنا|نجع حمادي/],
  ['Sohag', /soh?ag|sohage|kawamel|girga|سوهاج|جرجا|طهطا|اخميم/],
  ['Assiut', /as+[uie]+[yi]?[ou]?t|asyut|as+ut|as+iut|assu?it|asuit|اسيوط|ديروط|منفلوط/],
  ['Minya', /\b(el )?m[ie]n[iey]+a\b|elm[ie]n[iey]+a|menia|minia|menya|المنيا|منيا|ملوي|مغاغه|سمالوط/],
  ['Beni Suef', /b[ae]n[iy]? ?-?s[uwoe]+[ieya]*[fv]|benisu|banisu|بني ?سويف|بني سويف/],
  ['Fayoum', /fa[iy]+[uo]+m|fayum|الفيوم|فيوم/],
  ['Alexandria', /ale?x[a-z]*|borg? ?e?l? ?-?ar|borj|اسكندر|برج العرب/],
  ['Giza', /\bg[ie]+za|octob[ea]r|\b6 oct|sheikh za|zayed|haram|smart village|badrash|dok+i|الجيز|اكتوبر|الشيخ زايد|البدرشين|الهرم|الدقي|الحوامدي/],
  ['Cairo', /cairo|cario|helwan|ma+di\b|maadi|nasr city|heliopolis|shor?ou?k|shroq|shruoq|sherou?k|badr|tagam|ain shams|القاهر|حلوان|المعادي|مدينه نصر|الشروق|بدر|التجمع|عين شمس|المطري|الزيتون/],
];
const GOVS = [...GOV.map((x) => x[0])].sort();
const EMR = [['Abu Dhabi', /a[bd]u?[bdy]? ?-?d?h?[ad]+[bh]+i|\bad\b|\bauh\b|al ?-?ain|a+lin\b|بو ?ظبي|ابوظبي|العين|baniyas|\byas\b|mar[a-z]*fa+\b|mirfa|dh?a?h?fr|beda?a? ?zayed|شامخه/], ['Dubai', /du[ab]*[bay]+i|دبي|\bhatta\b|\bdeira\b/], ['Umm Al Quwain', /um+ ?(al|el|ul)? ?-?q[uw]+[aei]+n|\buaq\b|ام القيوين|fala[jg] ?al/], ['Ras Al Khaimah', /ras ?(al|el)? ?-?ka?h|\brak\b|راس الخيم/], ['Sharjah', /k?hor ?-?fa?[kc]+a?[kc]*a?n|خورفكان|shar?a?j[ha]+|الشارق|شارقه|kalba|dibba al hisn/], ['Fujairah', /fuja?i?ra|الفجير|فجير|bi?dyah|\bdibba\b/], ['Ajman', /aj ?man|عجمان/]];
const EMIRATES = ['Abu Dhabi', 'Dubai', 'Sharjah', 'Ajman', 'Umm Al Quwain', 'Ras Al Khaimah', 'Fujairah'];
const COUNTRY = [['Egypt', /^(egypt|eg|egy|مصر|egyptian|arab republic of egypt|جمهوريه مصر.*)$/], ['UAE', /^(uae|u a e|united arab emirates|emirates|الامارات.*|دوله الامارات.*)$/], ['Saudi Arabia', /^(saudi.*|ksa|k s a|السعودي.*|المملكه العربيه السعوديه)$/], ['Kuwait', /^(kuwait|الكويت|kw)$/], ['Oman', /^(oman|عمان|سلطنه عمان|muscat)$/], ['Qatar', /^(qatar|قطر)$/], ['Bahrain', /^(bahrain|البحرين)$/], ['Kazakhstan', /^(kazakhstan|astana)$/], ['Jordan', /^(jordan|الاردن|amman|عمان الاردن)$/], ['Algeria', /^(algeria|الجزاير)$/], ['Morocco', /^(morocco|المغرب)$/], ['Sudan', /^(sudan|السودان)$/], ['Armenia', /^armenia$/], ['India', /^india$/], ['Poland', /^poland$/], ['Palestine', /^(palestine|فلسطين)$/], ['Tunisia', /^(tunisia|تونس)$/], ['Libya', /^(libya|ليبيا)$/], ['Yemen', /^(yemen|اليمن)$/], ['Iraq', /^(iraq|العراق)$/], ['Syria', /^(syria|سوريا)$/], ['Lebanon', /^(lebanon|لبنان)$/]];
const COUNTRIES = COUNTRY.map((x) => x[0]);
// A date, a number or anything with no letters in a place column is not a place.
function gov(v) {
  const k = key(v).replace(/\bgov[a-z]*\b|\bcity\b|محافظه|مدينه(?! نصر)/g, ' ').replace(/\s+/g, ' ').trim();
  if (!k || blank(k) || !/[a-z\u0621-\u064a]{2}/.test(k)) return { v: '', junk: !!k && !blank(k) };
  const e = GOVS.find((g) => tight(g) === tight(k)); if (e) return { v: e };
  for (const [g, re] of GOV) if (re.test(k)) return { v: g };
  return { v: '', odd: true };
}
function emirate(v) { const k = key(v); if (!k || blank(k)) return { v: '' }; for (const [g, re] of EMR) if (re.test(k)) return { v: g }; return { v: '', odd: /[a-z\u0621-\u064a]{2}/.test(k) }; }
function country(v) { const k = key(v); if (!k || blank(k)) return { v: '' }; for (const [g, re] of COUNTRY) if (re.test(k)) return { v: g }; if (gov(v).v) return { v: 'Egypt', gov: gov(v).v }; if (emirate(v).v) return { v: 'UAE', gov: emirate(v).v }; return { v: '', odd: true }; }

// ---------- universities and schools ----------
const UNI = [
  ['Alexandria STEM School', /$^/],
  ['AASTMT', /arab academ|\ba\.?a\.?s\.?t\.?(m\.?t\.?)?\b|aastmt|الاكاديميه العربيه|الاكاديميه البحريه/],
  ['E-JUST', /e ?-?just\b|egypt ?-?(and )?japan|المصريه اليابانيه/],
  ['Zewail City', /ze[wu]a?i?l|زويل/],
  ['German University in Cairo (GUC)', /german university in|\bguc\b|الالمانيه بالقاهره/],
  ['German International University (GIU)', /german international|\bgiu\b/],
  ['British University in Dubai', /british univ[a-z]* (in |of )?dubai|\bbuid\b/],
  ['British University in Egypt (BUE)', /british university|\bbue\b|البريطانيه/],
  ['American University in Cairo (AUC)', /american university in|\bauc\b|الامريكيه بالقاهره/],
  ['Misr International University (MIU)', /misr international univ|\bmiu\b/],
  ['Misr University for Science and Technology (MUST)', /misr univer[a-z]* (for|of) sc|\bmust\b|مصر للعلوم/],
  ['Modern Sciences and Arts University (MSA)', /modern sciences? and art|october univers[a-z]* for modern|\bmsa\b/],
  ['Modern University for Technology and Information (MTI)', /modern university for tech|\bmti\b/],
  ['October 6 University (O6U)', /october 6 ?(th)? ?univ|6 ?(th)? ?(of )?octobe?r univ|\bo6u\b|جامعه (6|السادس من) اكتوبر/],
  ['Canadian International College (CIC)', /canadian international|\bcic\b/],
  ['Ahram Canadian University (ACU)', /ahram canad|\bacu\b/],
  ['Egyptian Chinese University (ECU)', /egyptian chinese|\becu\b/],
  ['Egyptian Russian University (ERU)', /egyptian russian|\beru\b|المصريه الروسيه/],
  ['Egyptian Academy for Engineering and Advanced Technology (EAEAT)', /eaeat|egyptian academy (for|of) eng|eae at/],
  ['Future University in Egypt (FUE)', /future univers|\bfue\b/],
  ['Nile University', /nile univ|جامعه النيل/],
  ['Galala University', /galala univ|الجلاله/],
  ['King Salman International University', /king salman|الملك سلمان/],
  ['Alamein International University', /alami?ei?n int|alamien int|العلمين/],
  ['New Mansoura University', /new mansou?r[a-z]* univ|المنصوره الجديده/],
  ['Mansoura National University', /mansou?r[a-z]* national/],
  ['Benha National University', /benha national/],
  ['Delta Technological University', /delta techno/],
  ['New Cairo Technological University', /new cairo techno|القاهره الجديده التكنولوجيه/],
  ['Beni Suef Technological University', /b[ae]n[iy][ -]?s[uwoei]+f techno/],
  ['New Assiut Technological University', /assi?u?[iy]?t techno/],
  ['Delta University for Science and Technology', /delta univ/],
  ['Pharos University', /pharos/],
  ['Sinai University', /sinai univ/],
  ['Heliopolis University', /heliopolis univ/],
  ['Nahda University', /nahda univ/],
  ['Badr University in Cairo (BUC)', /badr univ|\bbuc\b/],
  ['Higher Technological Institute (HTI)', /higher technolog[a-z]* ins|\bhti\b|المعهد التكنولوجي العالي|المعهد العالي التكنولوجي/],
  ['El Shorouk Academy', /sh[ou]*r[ou]*[kq] academ|اكاديميه الشروق/],
  ['Akhbar El Yom Academy', /akh?bh?ar? ?e?l? ?-?y[oe]+u?m|اخبار اليوم/],
  ['Modern Academy', /modern academ|الاكاديميه الحديثه/],
  ['Thebes Academy', /thebes|teba acad|معهد طيبه|اكاديميه طيبه/],
  ['South Valley University', /south valley|جنوب الوادي/],
  ['Suez Canal University', /su[ei]+z ?canal|canal univ|قناه السويس/],
  ['Suez University', /\bsuez univ|جامعه السويس/],
  ['University of Sadat City', /sadat city|(^| )sadat univ|univ[a-z]* of sadat|مدينه السادات/],
  ['Al-Azhar University', /azhar|الازهر/],
  ['Ain Shams University', /ain ?-?shams? ?(univ|un\b|faculty|eng)|(univ[a-z]*|eng[a-z]*|faculty)[a-z ]* ain ?shams|جامعه عين شمس|^ainshams$/],
  ['Alexandria University', /alex[a-z]* (univ|uni\b|unv)|univ[a-z]* of alex|eng[a-z]*,? (of )?,?-? ?alex[a-z]*( univ[a-z]*)?$|جامعه الاسكندريه|هندسه (الا?)?اسكندريه/],
  ['Cairo University', /^(faculty of [a-z ]+)?(-|,)? ?cairo univ|^cairo univ|جامعه القاهره|univ[a-z]* of cairo/],
  ['Mansoura University', /(^|[^w] |of |, ?|- ?)(el ?|al ?)?mansou?ra?[hs]? ?-?(univ|unv)|mansurah univ|جامعه المنصور/],
  ['Helwan University', /hel[wo]+w?a?n (univ|unv)|جامعه حلوان/],
  ['Zagazig University', /zagazi[gq] univ|جامعه الزقازيق/],
  ['Tanta University', /tanta (univ|unv|faculty|eng)|جامعه طنطا/],
  ['Benha University', /b[ea]nha (univ|unv|faculty|eng)|جامعه بنها/],
  ['Menoufia University', /m[aei]n[ou]+[fw][a-z]* (univ|unv)|minufiya univ|جامعه المنوفيه/],
  ['Kafr El-Sheikh University', /kaf[ea]?r ?-?e?l? ?-?sh[a-z]*k[a-z]* univ|جامعه كفر ?الشيخ/],
  ['Damietta University', /dami?et+a univ|جامعه دمياط/],
  ['Damanhour University', /damanh[a-z]* univ|جامعه دمنهور/],
  ['Port Said University', /port ?said univ|جامعه بور ?سعيد/],
  ['Fayoum University', /fayoum univ|جامعه الفيوم/],
  ['Beni-Suef University', /b[ae]n[iy] ?-?s[uwoei]+f univ|جامعه بني ?سويف/],
  ['Minia University', /(^| )min[iy]+a univ|جامعه المنيا/],
  ['Assiut University', /as+[uie]+[yi]?[ou]?t univ|جامعه اسيوط/],
  ['Sohag University', /sohag univ|جامعه سوهاج/],
  ['Aswan University', /aswan univ|جامعه اسوان/],
  ['Luxor University', /luxor univ|جامعه الاقصر/],
  ['Arish University', /arish univ|جامعه العريش/],
  ['Khalifa University', /khalifa univ|univ[a-z]* of khalifa/],
  ['Effat University', /effat univ/],
  ['Robokid Academy', /robokid/],
  ['Science Discovery', /science discovery/],
  ['Noor Language School', /noor (language|international) school/],
  ['Ivy STEM International School', /ivy stem/],
];
// 0.1.47: more ways the same place was written. Checked after the main list.
const MORE = [
  ['Al Safwa Higher Institute of Engineering', /safwa/], ['El Sewedy University of Technology', /(el)? ?sewedy univ|eisewedy|elsewedy univ/], ['Delta University for Science and Technology', /جامعه الدلتا/], ['Egyptian E-Learning University (EELU)', /e ?-?learning univ|eelu|للتعليم الالكتروني/],
  ['Al Obour Higher Institutes', /obour (high|inst)/], ['El Gazeera Higher Institute', /gaze?era|معهد الجزير/], ['Beheira Higher Institute of Engineering and Technology', /be?hi[er]+a inst|\bbhi\b|el b(e)?hi(r)?a|instit.*el behira/], ['Misr Higher Institute of Engineering and Technology, Mansoura', /misr (higher|high) inst.*(eng|mans)|misr academ[a-z]* for eng|mansoura higher inst/], ['Misr Higher Institute of Commerce and Computers (MET)', /misr higher institute of comm/],
  ['Alexandria Higher Institute of Engineering and Technology', /alexand[a-z]* higher inst/], ['Higher Institute of Engineering and Technology, Kafr El-Sheikh', /institute.*(eng|technology) in kafr/], ['Higher Institute of Engineering and Technology, Minya', /el ?-?minia hiet|technology in new minya/], ['Higher Institute of Engineering and Technology, El Mahalla', /بالمحله الكبر/], ['Menoufia National University', /menofia national/], ['Benha University', /engineer[a-z]* shoubra|shoubra (faculty|eng)/], ['Cairo University', /^ciaro univ/],
  ['Mansoura National University', /^mnu$/], ['Arab Open University', /arab open/], ['Information Technology Institute (ITI)', /^information technology institute$|^iti$/], ['National Telecommunication Institute (NTI)', /national telecommunication|^nti$/], ['Military Technical College', /military tech/], ['AASTMT', /arab acadmy/],
  ['Robo-Tech, Alexandria', /^robo ?-?tech( alex| co)?$/], ['Vortex Robotics', /^vortex( academy| robotics.*)?$/], ['Torpedo Robotics', /^torpedo/], ['Discovery Academy for Science and Technology', /^(science discovery|discovery academy.*|dis academy|discovery center)$/], ['El Hayez Makerspace', /^(el7aiez.*|el hayez|الحيز)$/], ['Overflow Robotics', /^overflow robotics/], ['Jupiter Academy', /^jupiter ac/], ['Beginning Academy', /^beginning ac/],
  ['Dabaa Applied Technology School for Nuclear Energy', /dabaa|الطاقه النوويه/], ['Ahmed Deif Allah International Applied Technology School', /ahmed d[aei]+f(f)? ?all?a|ahmed d[ie]+fall?ah?/], ['WE Applied Technology School', /^we (school|a[p]+lied)/],
];
// A bare place name ("Helwan", "كفر الشيخ") means the university of that place for a graduation project, and the STEM school for a STEM team.
const BARE = [['Helwan University', /^helwan$|^حلوان$/], ['Mansoura University', /^(el ?)?mansoura$|^المنصوره$/], ['Menoufia University', /^(el ?)?men[ou]+fia$|^المنوفيه$/], ['Benha University', /^benha$|^بنها$/], ['Kafr El-Sheikh University', /^kafr ?(el)? ?-?she[iy]kh$|^كفر ?الشيخ$/], ['Sohag University', /^sohag$|^سوهاج$/], ['Beni-Suef University', /^ben[iy] ?s[uwoei]+f$/], ['Damietta University', /^damietta$|^دمياط$/], ['Alexandria University', /^alex(andria)?$/], ['Port Said University', /^port ?said$/], ['Cairo University', /^cairo$/], ['Zagazig University', /^zagazig$/], ['Tanta University', /^tanta$/], ['Assiut University', /^assiut$/], ['Minia University', /^min[iy]a$/], ['Fayoum University', /^fayoum$/], ['Aswan University', /^aswan$/], ['Ain Shams University', /^ain shams$/], ['Future Academy', /^future academ[ey]$/]];
const STEMS = [['Kafr El-Sheikh STEM School', /k\.?f\.?s|kafr|كفر ?الشيخ/], ['Dakahlia STEM School', /دقهلي/], ['October STEM School', /octouber/], ['Luxor STEM School', /luxur/], ['Beni Suef STEM School', /bane swaif|benisuif/], ['Obour STEM School', /kalub|qalyub/], ['Gharbia STEM School', /ghrbi/]];
// A student email of a university or a STEM school says where the person studies, when the sheet doesn't.
const MAILS = [['Dakahlia STEM School', /^s[tr]em[ds]a?ka?ha?lia/], ['Kafr El-Sheikh STEM School', /^stemksheikh?\./], ['Sharqia STEM School', /^stemsharkya/], ['Alexandria STEM School', /^stemalex/], ['Obour STEM School', /^stem(kalubya|obour)/], ['Gharbia STEM School', /^stemgharbiya/], ['Maadi STEM School', /^stemmaadi/], ['Qena STEM School', /^stemqena/], ['Red Sea STEM School', /^stemredsea/], ['Menoufia STEM School', /^stemmenof/], ['Assiut STEM School', /^stemassiut/], ['Luxor STEM School', /^stemluxor/], ['Ismailia STEM School', /^stemismailia/], ['October STEM School', /^stemoctober/], ['Sadat STEM School', /^stemelsadat/], ['Beni Suef STEM School', /^stembsweif/], ['Minya STEM School', /^stemelmen?ya/],
  ['Mansoura University', /(^|\.)mans\.edu\.eg$/], ['E-JUST', /ejust\.edu\.eg$/], ['Alexandria University', /(^|\.)alex(u)?\.edu\.eg$/], ['Nile University', /^nu\.edu\.eg$/], ['Helwan University', /\.helwan\.edu\.eg$/], ['Benha University', /\.bu\.edu\.eg$/], ['Modern Sciences and Arts University (MSA)', /^msa\.edu\.eg$/], ['Zewail City', /^zewailcity\.edu\.eg$/], ['Tanta University', /tanta\.edu\.eg$/], ['October 6 University (O6U)', /^o6u\.edu\.eg$/], ['Misr International University (MIU)', /^miuegypt/], ['Fayoum University', /^fayoum\.edu/], ['Ain Shams University', /asu\.edu\.eg$/], ['American University in Cairo (AUC)', /^auc(egypt|eygpt)\.edu$/], ['Kafr El-Sheikh University', /\.kfs\.edu\.eg$/], ['Modern University for Technology and Information (MTI)', /mti\.edu\.(eg|dg)$/], ['Cairo University', /\.cu\.edu\.eg$/], ['British University in Egypt (BUE)', /^bue\.edu/], ['Higher Technological Institute (HTI)', /^hti\.edu/], ['Menoufia University', /menofia\.edu\.eg$/], ['Badr University in Cairo (BUC)', /^buc\.edu/], ['Egyptian Chinese University (ECU)', /^ecu\.edu\.eg$/], ['Minia University', /^minia\.edu/], ['Suez University', /suez\.edu\.eg$/], ['Canadian International College (CIC)', /^cic-cairo/]];
function orgMail(e) { const d = String(e || '').toLowerCase().split('@')[1] || ''; if (!d) return ''; for (const [n, re] of MAILS) if (re.test(d)) return n; return ''; }
const STEM_PLACE = [['October STEM School', /octob|11 ?th dist|6 ?(th)? ?(of )?oct|اكتوبر/], ['Obour STEM School', /obou?r|العبور/], ['Maadi STEM School', /ma+di|معادي/], ['New Cairo STEM School', /new ?cairo|القاهره الجديده/], ['Sadat STEM School', /sadat|السادات/]];
const UNI_RE = /univ|unv|institut|insititut|colleg|جامعه|معهد|كليه|faculty|\beng(ineering)?\b.*(higher|academy)/;
const SCH_RE = /school|schol|\bstem\b|مدرس|language|ثانوي|high ?sch|middle|primary|اعدادي|\bsch\b/;
const ACAD_RE = /academ|اكاديمي|center|centre|مركز|club|نادي|fab ?lab|makerspace|robotics|\brov\b|team|company|\bco\b|llc|startup|شركه|foundation|موسسه|ministry|وزار/;
const KEEP_CASE = /^(of|and|for|in|the|at)$/;
function tidyOrg(t) { t = noIds(t).replace(/&amp;/g, '&').replace(/\s*;.*$/, '').replace(/^["'“”\-.,\s]+|["'“”\-.,\s]+$/g, '').replace(/\s+/g, ' ').trim(); if (/^[a-z][a-z '\-&]+$/.test(t)) t = t.split(' ').map((w, i) => (i && KEEP_CASE.test(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(' '); return t; }
function org(v, ctx = {}) {
  const raw = S(v); if (!raw || blank(raw)) return { v: '', type: '' };
  const alias = ctx.alias && ctx.alias[tight(raw)]; if (alias) return { v: alias, type: orgType(alias, ctx) };
  const k = key(raw);
  if (/\bstem\b/.test(k) && !/ivy|innova|college/.test(k)) { for (const [n, re] of STEM_PLACE) if (re.test(k)) return { v: n, type: 'School' }; const g = gov(k.replace(/\bstem\b/g, '')).v; if (g) return { v: `${g} STEM School`, type: 'School' }; }
  if (ctx.stem && !UNI_RE.test(k)) { for (const [n, re] of STEM_PLACE) if (re.test(k)) return { v: n, type: 'School' }; const g = gov(raw).v; if (g && k.split(' ').length <= 4) return { v: `${g} STEM School`, type: 'School' }; }
  if (ctx.stem) for (const [n, re] of STEMS) if (re.test(k) && !UNI_RE.test(k)) return { v: n, type: 'School' };
  if (ctx.uni) for (const [n, re] of BARE) if (re.test(k)) return { v: n, type: 'University' };
  for (const [n, re] of UNI) if (re.test(k)) return { v: n, type: orgType(n, ctx) };
  for (const [n, re] of MORE) if (re.test(k)) return { v: n, type: orgType(n, ctx) };
  if (/^(other|student|stem|s\.?t\.?e\.?m\.?( school)?|high school student|graduation project|egyptian|organization|id|nct|[a-z]{1,3}|ttt|rgegegr|bb)$/.test(k) && !/^(guc|giu|bue|auc|miu|msa|mti|o6u|cic|acu|ecu|eru|fue|buc|hti|iti|nti|rpm|smt|mnu)$/.test(k)) return { v: '', type: '' };
  const t = tidyOrg(raw); return { v: t, type: orgType(t, ctx), own: true };
}
function orgType(v, ctx = {}) {
  const k = key(v); if (ctx.stem || ctx.school) return 'School';
  if (/^(aastmt|e just|zewail city|modern academy|thebes academy|el shorouk academy|akhbar el yom academy)$/.test(k) || /eaeat|\b(guc|giu|bue|auc|miu|must|msa|mti|o6u|cic|acu|ecu|eru|fue|buc|hti)\b/.test(k)) return 'University';
  if (UNI_RE.test(k)) return 'University'; if (SCH_RE.test(k)) return 'School'; if (ACAD_RE.test(k)) return 'Academy or center'; return NR;
}
const ORG_TYPES = ['University', 'School', 'Academy or center', 'Startup', NR];
// Type written in its own column.
function orgTypeOf(v) { const k = key(v); if (!k || blank(k)) return ''; if (/univ|جامع|معهد|colleg|institut/.test(k)) return 'University'; if (/school|مدرس|stem/.test(k)) return 'School'; if (/start ?up|شركه|company/.test(k)) return 'Startup'; if (/academ|center|centre|مركز|اكاديمي/.test(k)) return 'Academy or center'; return ''; }

// ---------- fixed lists ----------
const YEARS = []; for (let y = 2030; y >= 2010; y--) YEARS.push(String(y)); YEARS.push('Before 2023', NR);
function year(v) { const t = latin(v); const k = key(t); if (!k || blank(k)) return { v: '' }; let m; if ((m = k.match(/^(20[12]\d) (20[12]\d)$/)) && +m[2] === +m[1] + 1) return { v: m[2], season: `${m[1]}-${m[2]}` }; if (/before 2023|قبل 2023/.test(k)) return { v: 'Before 2023' }; const a = [...new Set(k.match(/\b20[12]\d\b/g) || [])]; if (a.length === 1) return { v: a[0] }; return { v: '', odd: true }; }
const RESULTS = ['Took part', 'Qualified', 'Finalist', 'Winner', NR];
function result(v) {
  const k = key(v); if (!k || blank(k)) return { v: '' };
  if (/لم يفز|مش فايز|not (a )?winner|no place/.test(k)) return { v: 'Took part' };
  if (/winner|won\b|champion|(1|first|2|second|3|third)(st|nd|rd)? ?(place|prize)|\b(gold|silver|bronze)\b|award|best |فايز|فايز|كسبان|مركز (اول|ثاني|ثالث)|المركز|جايزه|جايز/.test(k)) return { v: 'Winner', detail: S(v) };
  if (/^(1st|2nd|3rd)$/.test(k)) return { v: 'Winner', detail: S(v) };
  if (/final|فاينل|نهاءي|نهايي|النهاييه/.test(k)) return { v: 'Finalist' };
  if (/refus|reject|disqual|not (accepted|qualified|selected)|رفض|اترفض|مرفوض|غير مقبول|withdr|انسحب/.test(k)) return { v: 'Took part' };
  if (/accept|qualif|select|approved|short ?list|hackathon|passed|متاهل|مقبول|اتقبل|تاهل|مختار/.test(k)) return { v: 'Qualified' };
  if (/regist|particip|attend|compet|took part|joined|exist|submitted|مشارك|مسجل|سجل|حضر/.test(k)) return { v: 'Took part' };
  return { v: '', odd: true };
}
const ROLES = ['Team leader', 'Member', 'Pilot', 'Copilot', 'Supervisor', NR];
function role(v) {
  const k = key(v); if (!k || blank(k)) return { v: '' };
  if (/superv|coach|mentor|instr|teacher|advis|مشرف|مدرب|معلم|مدرس|doctor|\bdr\b/.test(k) && !/leader/.test(k)) return { v: 'Supervisor' };
  if (/leader|captain|\bceo\b|head|قايد|قايد|ليدر/.test(k) && !/(electric|mechanic|software|media|hardware)[a-z]* (team )?(leader|head)/.test(k)) return { v: 'Team leader' };
  if (/co ?-?pilot/.test(k)) return { v: 'Copilot' }; if (/pilot/.test(k)) return { v: 'Pilot' };
  if (/member|student|particip|engineer|electric|mechanic|software|media|tether|عضو|طالب|مشارك|designer|program|leader|cto|cfo|coo|market/.test(k)) return { v: 'Member' };
  return { v: '', odd: true };
}
function ministry(v) { const k = key(v); if (!k || blank(k)) return k === 'no' || k === 'لا' ? { v: 'Not a ministry team' } : { v: '' }; if (/^(no|not|لا|مش|غير|private|خاص)/.test(k)) return { v: 'Not a ministry team' }; if (/^(yes|y|نعم|اه|ايوه|true|1)$|minist|وزار/.test(k)) return { v: 'Ministry team' }; return { v: '', odd: true }; }
const MINISTRY = ['Ministry team', 'Not a ministry team', NR];
const pick = (list) => (v) => { const k = key(v); if (!k || blank(k)) return { v: '' }; for (const [n, re] of list) if (tight(n) === tight(k) || re.test(k)) return { v: n }; return { v: '', odd: true }; };
const COMP = {
  GR: [['Minesweepers', /mine ?sw|كاسح|الغام|\bms\b/], ['Metal Monsters', /metal|\bmm\b/]],
  UW: [['SeaPerch', /sea ?perch|سي ?بيرش/], ['UWR', /\buwr\b|\brov\b|\bauv\b|underwater/], ['MATE', /\bmate\b/]],
};
const CAT = {
  GR: [['Academia', /academ/], ['Juniors', /junior/], ['Scouts', /scout|كشاف/], ['Lightweight', /light/], ['Midweight', /mid ?-?w|mid weight|\bmid\b/]],
  UW: [['Middle School', /middle/], ['High School', /high sch/], ['Open Class', /open/], ['Senior ROV', /rov.*senior|senior.*rov/], ['Senior AUV', /auv/], ['Seniors', /senior/], ['Juniors', /junior/]],
  WA: [['Middle School', /middle/], ['High School', /high sch/], ['Open Class', /open/]],
};
const TRACK = {
  AI: [['Graduation projects (GP)', /graduat|\bgp\b|تخرج/], ['STEM schools', /\bstem\b/], ['Startups', /start ?up|ناشي|شركات/]],
  FN: [['Smart systems and software', /انظمه الذكيه والبرمج|smart systems and/], ['Smart systems', /smart sys|انظمه الذكيه/], ['Software', /software|برمجيات/], ['Advanced industries', /advanced ind|صناعات المتقدمه/], ['Industrial', /industrial|صناعي/], ['Art and design', /art|فن والتصميم|تصميم/], ['Food and hospitality', /food|غذاء|ضيافه/], ['Logistics', /logist|لوجي?ست/]],
};
const STYPE = [['Applied technology school', /applied|تطبيقي/], ['General technical school', /general|فني عام|تعليم فني|technical/]];
const STYPES = [...STYPE.map((x) => x[0]), NR];
// The details each program needs. key: field, label: shown, list: the drop-down, read: how a written value is understood.
const L = (arr) => [...arr.map((x) => x[0]), NR];
const D = {
  comp: (p) => ({ key: 'comp', label: 'Competition', list: L(COMP[p]), read: pick(COMP[p]) }), cat: (p) => ({ key: 'cat', label: p === 'GR' ? 'Category' : 'Category', list: L(CAT[p]), read: pick(CAT[p]) }), track: (p) => ({ key: 'track', label: 'Track', list: L(TRACK[p]), read: pick(TRACK[p]) }),
  ministry: { key: 'ministry', label: 'Ministry team?', list: MINISTRY, read: ministry }, year: { key: 'year', label: 'Year', list: YEARS, read: year, need: true }, result: { key: 'result', label: 'Result', list: RESULTS, read: result }, role: { key: 'role', label: 'Role in the team', list: ROLES, read: role },
  gov: { key: 'gov', label: 'Governorate', list: [...GOVS, NR], read: gov }, emirate: { key: 'gov', label: 'Emirate', list: [...EMIRATES, NR], read: emirate }, orgType: { key: 'orgType', label: 'University or school', list: ORG_TYPES, read: (v) => { const r = orgTypeOf(v); return r ? { v: r } : { v: '', odd: !!key(v) && !blank(v) }; } }, stype: { key: 'stype', label: 'School type', list: STYPES, read: pick(STYPE) }, gender: { key: 'gender', label: 'Boy or girl', list: ['Boy', 'Girl', NR], read: (v) => { const r = gender(v, ''); return { v: r.v === NR ? '' : r.v, odd: r.v === NR && !!key(v) && !blank(v) }; } },
};
const eg = [D.gov], ae = [D.emirate];
const DETAILS = {
  AI: [D.track('AI'), D.year, D.result, D.orgType, D.role, ...eg], UW: [D.comp('UW'), D.cat('UW'), D.ministry, D.year, D.result, D.orgType, D.role, ...eg], GR: [D.comp('GR'), D.cat('GR'), D.ministry, D.year, D.result, D.orgType, D.role, ...eg],
  FN: [D.track('FN'), D.stype, D.year, D.result, D.role, ...eg], AFC: [D.year, D.result, D.orgType, D.role, ...eg], DT: [D.year, D.result, D.orgType, D.role, ...eg],
  WA: [D.cat('WA'), D.year, D.result, D.orgType, D.role, ...ae], HACK: [D.year, D.result, D.orgType, D.role, ...ae], UAI: [D.year, D.result, D.orgType, D.role, ...ae], NASA: [D.year, D.result, D.orgType, D.role, ...ae], SAFE: [D.year, D.result, D.orgType, D.role, ...ae],
};
const AE_PROG = new Set(['WA', 'HACK', 'UAI', 'NASA', 'SAFE']);

// ---------- which column is which ----------
const FIELDS = { name: 'Full name', nameAr: 'Name in Arabic', email: 'Email', phone: 'Phone', team: 'Team name', org: 'University or school', faculty: 'Faculty', gov: 'Governorate or emirate', country: 'Country', gender: 'Boy or girl', role: 'Role in the team', sup: 'Supervisor name', supPhone: 'Supervisor phone', supEmail: 'Supervisor email', project: 'Project name', comp: 'Competition', cat: 'Category', track: 'Track', stype: 'School type', orgType: 'University or school (type)', ministry: 'Ministry team?', year: 'Year', result: 'Result', code: 'Team code', skip: 'Do not import' };
const HEAD = [
  ['skip', /^(do you|did you|would you|have you|are you|how|what are|why) |^(هل|كيف|من هم|لماذا) |^ما هي? (المشكل|السوق|مصادر|التحدي|احلام)|number of|\bcount\b|عدد |نبذ|descri|summary|abstract|احلام|تحديات|تسويق|يساهم/],
  ['skip', /timestamp|طابع زمني|^#$|^no$|^sn$|serial|مسلسل|^م$|\bage\b|(^|ال)سن( |$)|عمر|student id|birth|ميلاد|photo|صور|cv\b|link|لينك|رابط|file|ملف|source|notes?$|ملاحظ|comment|transport|(^|[^l] )address|عنوان|facebook|t ?shirt|size|مقاس/],
  ['supPhone', /(superv|coach|mentor|teacher|instructor|مشرف|مدرب|معلم).*(phone|mobile|number|whats|tel|موبايل|تليفون|هاتف|رقم|جوال)|(phone|mobile|موبايل|تليفون|هاتف|رقم).*(superv|coach|mentor|teacher|مشرف|مدرب|معلم)/],
  ['supEmail', /(superv|coach|mentor|teacher|مشرف|مدرب|معلم).*(mail|ايميل|بريد)|(mail|ايميل|بريد).*(superv|coach|mentor|مشرف|مدرب)/],
  ['skip', /(superv|coach|مشرف|مدرب).*(gender|نوع|جنس)|(نوع|gender).*(مشرف|superv|coach)/],
  ['email', /e ?-?mail|ايميل|اميل|بريد|gmail/],
  ['phone', /phone|mobile|\bmob\b|whats|\btel\b|contact (no|num)|موبايل|موبيل|تليفون|تلفون|تيليفون|هاتف|جوال|واتس|رقم (ال)?(تل|مو|هات|توا|طالب|عضو|قايد|القايد|الطالب)/],
  ['code', /code|كود|team id|رقم الفريق/],
  ['sup', /superv|coach|mentor|instructor|مشرف|مدرب|المعلم/],
  ['track', /track|مسار/],
  ['project', /project|robot name|^idea$|اسم.*(مشروع|ابتكار)|^(ال)?مشروع$|عنوان المشروع|^(ال)?فكره$|الابتكار/],
  ['ministry', /minist|وزار/],
  ['skip', /^all their seasons$|^contacted$/],
  ['role', /role in (the |their )?team|team role|الدور في الفريق|دوره في الفريق/],
  ['team', /team|فريق|group name|المجموعه/],
  ['orgType', /(university|جامعه).*(or|\/|او|ام).*(school|مدرسه)\??.*(type|نوع)|institution type|org.* type|نوع الجهه/],
  ['stype', /طالب تعليم فني|فني ?عام|school type|نوع المدرسه|type of school|نوع التعليم/],
  ['faculty', /facult|college|department|كليه|القسم|major|speciali|تخصص/],
  ['org', /univers|school|organi[sz]|instit|entity|affiliat|academy|جامعه|مدرس|جهه|الموسسه|معهد/],
  ['gov', /governorate|\bgov\b|city|emirate|province|region|محافظ|مدينه|اماره|الاماره|منطقه/],
  ['country', /country|nationality|دوله|البلد|جنسيه/],
  ['gender', /gender|boys? (or|\/|and) girls?|ولد (او|ام) بنت|\bsex\b|النوع|جنس|ذكر/],
  ['role', /\brole\b|position|title|الدور|صفه|المنصب/],
  ['result', /result|status|rank|award|place|winner|stage|accept|qualif|النتيجه|الحاله|المركز|جايزه|المرحله|حاله/],
  ['year', /year|season|edition|السنه|سنه|موسم|نسخه|العام/],
  ['comp', /competition|مسابقه|challenge/],
  ['cat', /category|class|weight|level|فيه|الوزن/],
  ['track', /track|مسار|field|المجال|القطاع|sector/],
  ['nameAr', /(name|اسم).*(arabic|عربي)|رباعي/],
  ['name', /name|اسم|student|طالب|participant|مشارك|member|عضو|leader|قايد/],
];
// Member number inside a header: "Member 2 Name", "اسم العضو الثاني", "Second member". Leader and supervisor are not numbered.
const NUM = [[1, /\b(1|1st|one|first)\b|اول|الاول/], [2, /\b(2|2nd|two|second)\b|ثاني|تاني/], [3, /\b(3|3rd|three|third)\b|ثالث|تالت/], [4, /\b(4|4th|four|fourth)\b|رابع/], [5, /\b(5|5th|five|fifth)\b|خامس/], [6, /\b(6|6th|six|sixth)\b|سادس/], [7, /\b(7|7th|seventh)\b|سابع/], [8, /\b(8|8th|eighth)\b|ثامن|تامن/], [9, /\b(9|9th|ninth)\b|تاسع/], [10, /\b(10|10th|tenth)\b|عاشر/]];
function slotOf(h) { const k = key(h).replace(/([a-z\u0621-\u064a])(\d)/g, '$1 $2').replace(/(\d)([a-z\u0621-\u064a])(?!t|h|n|d|r|s)/g, '$1 $2'); if (/superv|coach|mentor|مشرف|مدرب/.test(k)) return 0; if (/member|student|participant|عضو|طالب|مشارك|person|متسابق/.test(k) || /^(name|اسم|phone|mobile|email|e mail|موبايل|رقم|ايميل|تليفون|gender|النوع)\b.*\d/.test(k)) { for (const [n, re] of [...NUM].reverse()) if (re.test(k)) return n; } if (/leader|captain|قايد|ليدر/.test(k)) return 'L'; return 0; }
const memberWord = (h) => /member|student|participant|عضو|طالب|مشارك|person|متسابق|leader|captain|قايد|ليدر/.test(key(h));
const plainNum = (h) => { const m = key(h).match(/(\d+)$/) || key(h).match(/^(\d+)/); return m ? +m[1] : 0; };
function fieldOf(h) { const k = key(h); if (!k) return ''; if (isIdHead(h)) return 'id'; for (const [f, re] of HEAD) if (re.test(k)) { if (f === 'team' && /(name|اسم).*(leader|member|قايد|عضو)|leader|قايد|member|عضو/.test(k) && !/team ?name|اسم الفريق$/.test(k)) { continue; } return f; } return ''; }
// What the cells themselves look like, for a column with no title or a wrong one.
function looksLike(vals, pid) {
  const v = vals.map(S).filter((x) => x && !blank(x)).slice(0, 400); if (!v.length) return { f: '', p: 0 };
  const share = (fn) => v.filter(fn).length / v.length;
  if (share(isNid) > 0.3) return { f: 'id', p: 1 };
  const T = [['email', share((x) => /\S@\S/.test(x))], ['phone', share((x) => /^[\d\s+\-().]{8,}$/.test(latin(x)) && !!phone(x, AE_PROG.has(pid) ? 'UAE' : '').v)], ['gender', share((x) => gender(x, '').v !== NR)], ['year', share((x) => /^20[12]\d( ?[-/] ?(20)?[123]\d)?$/.test(latin(x)))], ['role', share((x) => !!role(x).v && key(x).split(' ').length <= 3)], ['gov', share((x) => key(x).split(' ').length <= 3 && !!(gov(x).v || emirate(x).v))], ['country', share((x) => COUNTRY.some(([, re]) => re.test(key(x))))], ['result', share((x) => !!result(x).v && key(x).split(' ').length <= 4)]];
  T.sort((a, b) => b[1] - a[1]); if (T[0][1] >= 0.7) return { f: T[0][0], p: T[0][1] };
  if (share((x) => (UNI_RE.test(key(x)) || SCH_RE.test(key(x)))) > 0.5) return { f: 'org', p: 0.6 };
  if (share((x) => { const w = key(x).split(' '); return w.length >= 2 && w.length <= 6 && !/\d/.test(x) && (!root.WNAMES || root.WNAMES.b.has(firstOf(x)) || root.WNAMES.g.has(firstOf(x))); }) > 0.6) return { f: 'name', p: 0.6 };
  return { f: '', p: 0 };
}
// The titles row: the row (of the first 12) with the most known titles.
function headRow(rows) { let best = 0, bs = -1; for (let i = 0; i < Math.min(12, rows.length); i++) { const r = rows[i] || []; const f = r.map((c) => (S(c).length < 90 && !/@|\d{7}/.test(S(c)) ? fieldOf(c) : '')); const n = f.filter((x) => x && x !== 'skip').length + f.filter((x) => x === 'skip').length * 0.3; if (n > bs + 0.01) { bs = n; best = i; } } return bs >= 2 ? best : (bs >= 1 ? best : -1); }
// Reads the shape of a sheet: { head, cols:[{i,h,f,slot,state,why}], shape:'person'|'team' }
// Options Ahmed adds from the Import: { 'GR|cat': ['Heavyweight'] }.
let OPT = {}; const setOptions = (o) => { OPT = o || {}; };
const listOf = (pid, d) => { const x = OPT[`${pid}|${d.key}`] || []; const l = d.list.filter((v) => v !== NR); return [...l, ...x.filter((v) => !l.includes(v)), ...(d.list.includes(NR) ? [NR] : [])]; };
const readD = (pid, d, w) => { const x = (OPT[`${pid}|${d.key}`] || []).find((v) => tight(v) === tight(w)); return x ? { v: x } : d.read(w); };
const DREAD = (pid, k) => { const d = (DETAILS[pid] || []).find((x) => x.key === k); return d ? (w) => readD(pid, d, w) : () => ({ v: 'x' }); };
function plan(rows, pid, force) {
  const w = Math.max(0, ...rows.slice(0, 200).map((r) => (r || []).length)); const hr = headRow(rows); const H = hr >= 0 ? rows[hr] : []; const body = rows.slice(hr + 1).filter((r) => r && r.some((c) => S(c)));
  const cols = [];
  for (let i = 0; i < w; i++) {
    const h = S(H[i]); const vals = body.map((r) => r[i]); const any = vals.some((x) => S(x)); if (!any && !h) continue;
    const byHead = fieldOf(h), look = looksLike(vals, pid); let f = byHead, state = byHead ? 'ok' : 'check', why = '';
    if (byHead === 'id' || look.f === 'id') { cols.push({ i, h: h || `Column ${i + 1}`, f: 'id', state: 'removed', why: 'National ID or passport' }); continue; }
    if (!any) { cols.push({ i, h, f: 'skip', state: 'empty', why: 'Empty column' }); continue; }
    if (['email', 'phone'].includes(look.f) && !['email', 'phone', 'supPhone', 'supEmail', 'skip'].includes(byHead)) { f = look.f; state = 'check'; why = `The title says "${h || 'nothing'}", the cells look like ${look.f === 'email' ? 'emails' : 'phone numbers'}`; }
    else if (['gender', 'country', 'gov'].includes(look.f) && byHead && !['skip', 'org', 'orgType'].includes(byHead) && byHead !== look.f && look.p > 0.85 && !(byHead === 'gov' && look.f === 'country') && !(byHead === 'role' || byHead === 'result' || byHead === 'team' || byHead === 'project' || byHead === 'comp')) { f = look.f; state = 'check'; why = `The title says "${h}", the cells look like: ${FIELDS[look.f].toLowerCase()}`; }
    else if (!byHead && look.f) { f = look.f; why = 'Understood from the cells'; }
    else if (!byHead) { f = 'skip'; why = 'Wasel did not recognize this column'; }
    // A list column whose cells don't fit its list isn't that column (a "Status" that says "Done", for example).
    const chk = { result, cat: DREAD(pid, 'cat'), comp: DREAD(pid, 'comp'), track: DREAD(pid, 'track'), stype: DREAD(pid, 'stype'), ministry, year, role, gender: (v) => ({ v: gender(v, '').v === NR ? '' : 'x' }) }[f];
    if (chk) { const nb = vals.filter((x) => S(x) && !blank(x)); const okN = nb.filter((x) => chk(x).v || (f === 'cat' && DREAD(pid, 'comp')(x).v)).length; if (nb.length && (okN / nb.length < 0.5 || (f === 'year' && nb.length < body.length * 0.2))) { why = `The cells don’t look like: ${FIELDS[f].toLowerCase()}`; f = 'skip'; state = 'check'; } }
    if (/ولي الا?مر|parent|guardian|father|mother|الاب\b|الام\b/.test(key(h)) && ['phone', 'email', 'name'].includes(f)) { state = 'check'; why = 'It may be the parent’s, not the student’s'; }
    cols.push({ i, h: h || `Column ${i + 1}`, f, slot: ['name', 'nameAr', 'email', 'phone', 'gender', 'role', 'org', 'gov'].includes(f) ? slotOf(h) : 0, state, why });
  }
  const slots = new Set(cols.filter((c) => c.f === 'name' && c.slot).map((c) => c.slot)); const shape = force || (slots.size >= 2 ? 'team' : 'person');
  let fill = false;
  if (shape === 'person') {
    cols.forEach((c) => { if (c.slot !== undefined) c.slot = 0; });
    // One column for each field. A clear title wins over a guess, and "governorate / emirate" wins over "city". The rest wait for the person.
    const rank = (c) => (c.state === 'ok' ? 0 : 2) + (c.f === 'gov' && !/govern|emirate|province|محافظ|اماره/.test(key(c.h)) ? 1 : 0); const seen = {};
    for (const c of cols) { if (['skip', 'id'].includes(c.f)) continue; const o = seen[c.f]; if (!o) { seen[c.f] = c; continue; }
      if (c.f === 'name' && !seen.nameAr && /[\u0621-\u064a]/.test(S((body.find((r) => S(r[c.i])) || [])[c.i]))) { c.f = 'nameAr'; seen.nameAr = c; continue; }
      const lose = rank(c) < rank(o) ? o : c; if (lose === o) seen[c.f] = c; lose.why = `Another column is already used for: ${FIELDS[lose.f].toLowerCase()}`; lose.f = 'skip'; lose.state = 'check'; }
    if (!seen.name && seen.nameAr) { seen.nameAr.f = 'name'; seen.name = seen.nameAr; }
    // The team is written once, on the first line of each team only.
    if (seen.team && seen.name) { const w2 = body.filter((r) => S(r[seen.name.i])); const e = w2.filter((r) => !S(r[seen.team.i])).length; fill = w2.length > 4 && e / w2.length > 0.4 && body.some((r) => S(r[seen.team.i])); }
  } else {
    // Phone, email, gender… belong to the member written before them, unless their own title names a member, or all the names come first.
    const P2 = ['email', 'phone', 'gender', 'nameAr', 'role']; let blk = null; const blocks = [];
    for (const c of cols) { if (c.f === 'name') { blk = { s: c.slot, c: [] }; blocks.push(blk); } else if (['sup', 'supPhone', 'supEmail'].includes(c.f)) { blk = { s: 'sup', c: [] }; blocks.push(blk); } else if (P2.includes(c.f)) { if (memberWord(c.h) && c.slot) continue; if (blk) blk.c.push(c); else c.f = 'skip'; } }
    for (const q of blocks) { const cnt = {}; q.c.forEach((c) => { cnt[c.f] = (cnt[c.f] || 0) + 1; }); for (const c of q.c) { if (cnt[c.f] > 1) { c.slot = plainNum(c.h) || c.slot || 1; } else if (q.s === 'sup') { if (c.f === 'phone') { c.f = 'supPhone'; c.slot = 0; } else if (c.f === 'email') { c.f = 'supEmail'; c.slot = 0; } else { c.f = 'skip'; c.why = 'The supervisor’s'; } } else c.slot = q.s; } }
  }
  return { head: hr, cols, shape, body, fill };
}

// ---------- one record per person ----------
// choice: details picked for the whole file { year:'2026', … }. alias: { org:{tight:canonical}, team:{…} }.
function records(pl, pid, choice = {}, alias = {}) {
  const by = {}; pl.cols.forEach((c) => { if (c.f && !['skip', 'id'].includes(c.f)) (by[c.f] = by[c.f] || []).push(c); });
  const get = (r, f, slot) => { for (const c of by[f] || []) if ((c.slot || 0) === (slot || 0)) { const v = S(r[c.i]); if (v) return v; } return ''; };
  const out = []; let carry = {};
  pl.body.forEach((r, ri) => {
    const line = pl.head + 2 + ri; const base = {}; for (const f of ['team', 'org', 'faculty', 'gov', 'country', 'sup', 'supPhone', 'supEmail', 'project', 'comp', 'cat', 'track', 'stype', 'orgType', 'ministry', 'year', 'result', 'code']) base[f] = get(r, f, 0);
    if (pl.shape === 'team') {
      const slots = [...new Set((by.name || []).map((c) => c.slot || 0))]; let first = true;
      for (const s of slots) { const name = get(r, 'name', s), em = get(r, 'email', s), ph = get(r, 'phone', s); if (!person(name) && blank(em) && blank(ph)) continue; out.push(make({ ...base, ...(get(r, 'org', s) ? { org: get(r, 'org', s) } : {}), ...(get(r, 'gov', s) ? { gov: get(r, 'gov', s) } : {}), name, nameAr: get(r, 'nameAr', s), email: em, phone: ph, gender: get(r, 'gender', s), role: s === 'L' || (s === 1 && !slots.includes('L')) || (first && s === 0) ? 'Team leader' : 'Member' }, line)); first = false; }
      return;
    }
    // A team name written once above its members (merged cells) goes to the rows under it.
    if (pl.fill) { for (const f of ['team', 'org']) { if (base[f]) { if (f === 'team') carry = {}; carry[f] = base[f]; } else base[f] = carry[f] || ''; } }
    const o = { ...base, name: get(r, 'name'), nameAr: get(r, 'nameAr'), email: get(r, 'email'), phone: get(r, 'phone'), gender: get(r, 'gender'), role: get(r, 'role') };
    if (!Object.values(o).some((x) => S(x))) return; out.push(make(o, line));
  });
  return out;
  function make(o, line) { return clean(o, pid, choice, alias, line); }
}
// Cleans one record. fix: what was corrected [{f,was,now}], ask: what a person should look at [{f,why,was}].
function clean(o, pid, choice = {}, alias = {}, line = 0) {
  const x = { line, fix: [], ask: [] }; const ch = (f) => (choice[f] && choice[f] !== '' ? choice[f] : ''); const put = (f, was, now) => { if (was && now && S(was) !== now) x.fix.push({ f, was: S(was), now }); };
  const isAE = AE_PROG.has(pid);
  // "Metal Monsters Mid Weight" in one cell holds both the competition and the category.
  if (COMP[pid]) { const rc = DREAD(pid, 'comp'), rk = DREAD(pid, 'cat'); if (!S(o.comp) && S(o.cat) && rc(o.cat).v) o = { ...o, comp: o.cat, cat: rk(o.cat).v ? o.cat : '' }; else if (!S(o.cat) && S(o.comp) && rk(o.comp).v) o = { ...o, cat: o.comp }; }
  x.name = person(o.name) || person(o.nameAr); x.nameAr = person(o.nameAr) === x.name ? '' : person(o.nameAr); put('name', noIds(o.name), x.name); if (isNid(o.name)) x.nid = true;
  const e = email(o.email); x.email = e.v; if (e.v && e.was) put('email', e.was, e.v); if (e.bad) x.ask.push({ f: 'email', why: e.bad, was: e.was || '' }); if (e.nid) x.nid = true; if (e.odd) x.ask.push({ f: 'email', why: e.odd, was: S(o.email) });
  const ga = alias.gov && S(o.gov) ? alias.gov[tight(o.gov)] : ''; const c0 = country(o.country), g0 = ga ? { v: ga } : isAE ? emirate(o.gov) : gov(o.gov); x.country = c0.v || (choice.country || ''); 
  x.gov = g0.v || (c0.gov || ''); if (!x.gov && isAE && gov(o.gov).v) { x.country = x.country || 'Egypt'; } if (!x.gov && !isAE && emirate(o.gov).v) { x.country = x.country || 'UAE'; x.gov = emirate(o.gov).v; }
  if (!x.gov && o.gov && !g0.junk && g0.odd && !country(o.gov).v) x.ask.push({ f: 'gov', why: isAE ? 'Emirate not recognized' : 'Governorate not recognized', was: noIds(o.gov), soft: true }); if (x.gov) put('gov', noIds(o.gov), x.gov); if (!x.gov) x.gov = ch('gov') || NR;
  if (!x.country && (pid === 'AI' || pid === 'FN')) x.country = 'Egypt'; // national competitions
  if (!x.country) x.country = isAE ? (x.gov !== NR ? 'UAE' : '') : (x.gov !== NR ? 'Egypt' : ''); if (!x.country) x.country = NR;
  const p = phone(o.phone, x.country !== NR ? x.country : isAE ? 'UAE' : ''); x.phone = p.v; if (p.nid) x.nid = true; else if (p.bad) x.ask.push({ f: 'phone', why: p.bad, was: p.was }); if (p.v && p.was) x.fix.push({ f: 'phone', was: p.was, now: p.v });
  const picks = {}; for (const d of DETAILS[pid] || []) { if (['gov', 'orgType'].includes(d.key)) continue; const w = o[d.key]; const r = S(w) ? readD(pid, d, w) : { v: '' }; picks[d.key] = r; x[d.key] = r.v || (S(w) && !blank(w) && r.odd ? '' : '') || ch(d.key) || NR; if (r.odd && !ch(d.key)) x.ask.push({ f: d.key, why: `${d.label} not recognized`, was: noIds(w), soft: true }); if (r.v) put(d.key, w, r.v); if (r.detail) x.detail = r.detail; if (r.season) x.season = r.season; }
  const stem = pid === 'AI' && x.track === 'STEM schools'; const gp = pid === 'AI' && /^Graduation/.test(x.track || ''); const g = org(o.org, { stem, uni: gp, school: pid === 'FN', alias: alias.org }); if (!g.v && !isAE && orgMail(x.email)) { g.v = orgMail(x.email); g.type = orgType(g.v); } x.org = g.v; if (g.v) put('org', noIds(o.org), g.v); x.orgType = orgTypeOf(o.orgType) || (g.type && g.type !== NR ? g.type : '') || (pid === 'FN' || stem ? 'School' : pid === 'AI' && x.track === 'Startups' ? 'Startup' : '') || (gp ? 'University' : '') || ch('orgType') || NR; if (pid === 'AI' && x.orgType === 'Academy or center') x.orgType = stem ? 'School' : x.track === 'Startups' ? 'Startup' : 'University'; // Egypt AI & IoT has no academies or centers of its own
  if (x.gov === NR && !isAE && /University$| STEM School$/.test(x.org)) { /* the place of the school is not the student's governorate: left as is */ }
  x.team = teamName(o.team, alias.team); if (x.team && !o.code && FIELD_WORD.test(key(x.team))) { x.fix.push({ f: 'team', was: x.team, now: '' }); x.team = ''; } // the field of the project, written where the team name goes
  x.project = noIds(o.project); x.faculty = tidyOrg(o.faculty || ''); x.code = noIds(o.code); if (blank(x.project)) x.project = '';
  const gd = gender(o.gender, x.name || x.nameAr); const gd2 = gd.v === NR && x.nameAr ? gender('', x.nameAr) : gd; x.gender = gd2.v; x.genderFrom = gd2.from || '';
  x.sup = person(o.sup); x.supPhone = phone(o.supPhone, x.country).v || ''; x.supEmail = email(o.supEmail).v || '';
  return x;
}
const FIELD_WORD = /^(health ?care|automotive|education|energy|energy and health ?care|environment|security|agriculture|smart (agriculture|manufacturing|transportation)|صحه|الصحه|الرعايه الصحيه|زراعه|الزراعه|تعليم|التعليم|طاقه|الطاقه|صناعه|الصناعه|نقل|النقل)$/;
function teamName(v, al) { const t = noIds(v).replace(/^["'“”.\-\s]+|["'“”\-\s]+$/g, '').replace(/\s+/g, ' '); if (blank(t)) return ''; return (al && al[tight(t)]) || t; }
const teamKey = (t) => tight(t).replace(/^(team|فريق)|(team|فريق)$/g, '') || tight(t);

// The same words written with other capital letters, spaces or marks become one name: the one used most.
// Teams only inside the same year, so two teams that share a name in different years stay as written.
function unify(recs, sep) {
  for (const f of ['team', 'org']) {
    const m = new Map(); const K = (r) => (f === 'team' ? `${r.year}|${tight(r.team)}` : tight(r.org)); for (const r of recs) { if (!r[f] || tight(r[f]).length < 2 || (sep && sep.has(`${f}|${tight(r[f])}`))) continue; const k = K(r); if (!m.has(k)) m.set(k, new Map()); const c = m.get(k); c.set(r[f], (c.get(r[f]) || 0) + 1); }
    for (const [k, c] of m) { if (c.size < 2) { m.delete(k); continue; } const nice = (t) => (/[A-Z]/.test(t) && /[a-z]/.test(t) ? 1 : 0); m.set(k, [...c].sort((a, b) => nice(b[0]) - nice(a[0]) || b[1] - a[1])[0][0]); }
    for (const r of recs) { const t = r[f] && m.get(K(r)); if (t && t !== r[f]) { const o = (r.fix || (r.fix = [])).find((x) => x.f === f); if (o) o.now = t; else r.fix.push({ f, was: r[f], now: t }); r[f] = t; } }
  } return recs;
}
// ---------- names written in more than one way ----------
// sure: the same words (capital letters, spaces, marks) or a place Wasel knows. maybe: close, a person decides.
function editDist(a, b, max) { if (Math.abs(a.length - b.length) > max) return max + 1; let p = Array.from({ length: b.length + 1 }, (_x, i) => i); for (let i = 1; i <= a.length; i++) { const c = [i]; let lo = i; for (let j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (c[j] < lo) lo = c[j]; } if (lo > max) return max + 1; p = c; } return p[b.length]; }
function groups(recs, raws) {
  const sure = [], maybe = []; const G = (label, f, rawOf) => { const m = new Map(); recs.forEach((r, i) => { const w = noIds(rawOf(r, i)); if (!r[f] || r[f] === NR || !w) return; if (!m.has(r[f])) m.set(r[f], new Map()); const c = m.get(r[f]); c.set(w, (c.get(w) || 0) + 1); }); for (const [now, c] of m) if (c.size > 1) sure.push({ label, f, now, n: [...c.values()].reduce((a, b) => a + b, 0), ways: [...c].sort((a, b) => b[1] - a[1]) }); };
  const raw = raws || ((r, f) => { const x = r.fix.find((q) => q.f === f); return x ? x.was : r[f]; });
  G('Place', 'gov', (r) => raw(r, 'gov')); G('University or school', 'org', (r) => raw(r, 'org')); G('Team', 'team', (r) => raw(r, 'team'));
  // Close spellings of a school or a team.
  const near = (label, f, scope) => { const m = new Map(); for (const r of recs) if (r[f]) { const s = scope(r) + '\u0001' + r[f]; m.set(s, (m.get(s) || 0) + 1); } const L2 = [...m].map(([k2, n]) => { const [s, v] = k2.split('\u0001'); return { s, v, n, k: f === 'team' ? teamKey(v) : tight(v) }; }); const bs = new Map(); for (const x of L2) { if (!bs.has(x.s)) bs.set(x.s, []); bs.get(x.s).push(x); }
    for (const l of bs.values()) { if (l.length > 1500) l.length = 1500; for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j]; const mn = Math.min(a.k.length, b.k.length); if (mn < 3) continue; if (/\d/.test(a.k + b.k) && a.k.replace(/\D/g, '') !== b.k.replace(/\D/g, '')) continue; const mx = a.k === b.k ? 0 : mn >= 9 ? 2 : mn >= 5 ? 1 : 0; const d = a.k === b.k ? 0 : mx ? editDist(a.k, b.k, mx) : 9; if (d <= mx) { const [p, q] = a.n >= b.n ? [a, b] : [b, a]; maybe.push({ label, f, a: p.v, an: p.n, b: q.v, bn: q.n, same: d === 0, scope: p.s }); } } } };
  near('University or school', 'org', () => ''); near('Team', 'team', (r) => r.year || '');
  sure.sort((a, b) => b.ways.length - a.ways.length || b.n - a.n); maybe.sort((a, b) => (b.an + b.bn) - (a.an + a.bn));
  return { sure, maybe };
}

// ---------- the exact percentage ----------
// Every row goes through every check. ok = passed all of them. look = a person should decide. no = can't be added.
// have: people already in this program [{ email, phone, name, org, year, … }].
const nameKey = (n) => key(callName(n));
// The same person? Compared by first name. An Arabic and an English spelling can't be compared, so they count as the same person.
const who = (n) => { const k = nameKey(n); return { k, f: k.split(' ')[0] || '', ar: /[\u0621-\u064a]/.test(k) }; };
// Arabic first names must be equal (محمد and محمود are two people); an English one may differ by one letter (Mohamed, Mohammed).
// With full names on both sides, one more name must be shared too: two teammates called Ahmed can use one phone.
const near1 = (v, w, ar) => v === w || (!ar && v.length > 3 && w.length > 3 && editDist(v, w, 1) <= 1);
const sameW = (x, y) => { if (!x.k || !y.k || x.k === y.k || x.ar !== y.ar) return true; if (!near1(x.f, y.f, x.ar)) return false; const p = x.k.split(' ').slice(1), q = y.k.split(' ').slice(1); return p.length < 2 || q.length < 2 || p.some((v) => v.length > 1 && q.some((w) => near1(v, w, x.ar))); };
const sameP = (a, b) => sameW(who(a), who(b));
// Stricter, inside one file: the shorter name must be part of the longer one ("Ahmed Ali" and "Ahmed Mohamed Ali").
const partOf = (a, b) => { if (!sameP(a, b)) return false; const x = who(a), y = who(b); if (!x.k || !y.k || x.ar !== y.ar) return true; const p = x.k.split(' '), q = y.k.split(' '); const [s, l] = p.length <= q.length ? [p, q] : [q, p]; return s.filter((w) => !l.some((v) => v === w || (w.length > 3 && editDist(v, w, 1) <= 1))).length <= (s.length > 3 ? 1 : 0); };
// School teams often register with one email or phone for everybody: that is normal inside one team or one school.
const mates = (a, b) => (a.team && b.team && teamKey(a.team) === teamKey(b.team)) || (a.org && b.org && a.org !== NR && tight(a.org) === tight(b.org)) || (a.code && a.code === b.code);
// Rows (one per participation) → people. A person is one email, or one phone, or one name in one school, with the same first name.
// Each person: { rows:[…], main: the latest row }. x: { email, phone, name, org, year }.
function people(list) {
  const E = new Map(), P = new Map(), N = new Map(), out = []; const add = (m, k, p) => { const l = m.get(k); if (!l) m.set(k, [p]); else if (!l.includes(p)) l.push(p); };
  for (const x of list) { const w = who(x.name); let p = null; if (x.email) p = (E.get(x.email) || []).find((q) => sameW(q.w, w)); if (!p && x.phone) p = (P.get(x.phone) || []).find((q) => sameW(q.w, w) && (!x.email || !q.email || q.email === x.email || q.w.k === w.k)); const nk = w.k.split(' ').length >= 2 ? `${w.k}|${tight(x.org)}` : ''; if (!p && nk && x.org && x.org !== NR) p = (N.get(nk) || []).find((q) => !(x.email && q.email && x.email !== q.email) || q.phone === x.phone);
    if (!p) { p = { w, email: '', phone: '', rows: [] }; out.push(p); } p.rows.push(x); if (!p.w.k) p.w = w; if (x.email) { p.email = p.email || x.email; add(E, x.email, p); } if (x.phone) { p.phone = p.phone || x.phone; add(P, x.phone, p); } if (nk && x.org) add(N, nk, p); }
  const yr = (x) => (/^\d{4}$/.test(x.year) ? +x.year : x.year === 'Before 2023' ? 2022.5 : 0);
  for (const p of out) { p.rows.sort((a, b) => yr(b) - yr(a)); p.main = p.rows[0]; p.years = [...new Set(p.rows.map((x) => x.year).filter((y) => y && y !== NR))]; }
  return out;
}
function check(recs, have = [], opts = {}) {
  const E = new Map(), P = new Map(), N = new Map(); have.forEach((h) => { if (h.email) (E.get(h.email) || E.set(h.email, []).get(h.email)).push(h); if (h.phone) (P.get(h.phone) || P.set(h.phone, []).get(h.phone)).push(h); const k = nameKey(h.name); if (k.split(' ').length >= 3) (N.get(k) || N.set(k, []).get(k)).push(h); });
  const inE = new Map(), inN = new Map(); recs.forEach((r) => { if (r.email) (inE.get(r.email) || inE.set(r.email, []).get(r.email)).push(r); });
  const cnt = { email: [0, 0], phone: [0, 0], need: [0, 0], year: [0, 0], place: [0, 0], ids: 0 }; const seen = new Map();
  for (const r of recs) {
    r.why = []; r.state = ''; r.match = null; if (r.nid) cnt.ids++;
    const hasE = r.email || r.ask.some((a) => a.f === 'email'), hasP = r.phone || r.ask.some((a) => a.f === 'phone');
    if (hasE) { cnt.email[1]++; if (r.email && !r.ask.some((a) => a.f === 'email')) cnt.email[0]++; } if (hasP) { cnt.phone[1]++; if (r.phone) cnt.phone[0]++; } cnt.need[1]++; cnt.year[1]++; if (r.year && r.year !== NR) cnt.year[0]++; cnt.place[1]++; if (!r.ask.some((a) => a.f === 'gov')) cnt.place[0]++;
    if (!r.name) { r.state = 'no'; r.why.push('No name'); continue; }
    if (!r.email && !r.phone && !hasE && !hasP) { r.state = 'no'; r.why.push('No email and no phone'); continue; }
    cnt.need[0]++;
    for (const a of r.ask) if (!a.done) r.why.push(a.why);
    // The same row twice inside the file: kept once.
    const dk = `${r.email || r.phone || nameKey(r.name)}|${nameKey(r.name)}|${r.year}|${r.comp || ''}|${teamKey(r.team || '')}|${tight(r.project || '')}`; if (seen.has(dk)) { r.state = 'dup'; r.why = ['Written twice in the file']; continue; } seen.set(dk, r);
    if (r.email) { const l = inE.get(r.email); const other = l.find((y) => y !== r && !partOf(y.name, r.name) && !mates(y, r)); if (other && !r.okShare) r.why.push('Two people from different teams share one email'); }
    // Already in Wasel: the same email or phone, and the same first name.
    const c = [...(E.get(r.email) || []), ...(r.phone ? P.get(r.phone) || [] : [])]; const m = c.filter((h) => sameP(h.name, r.name));
    if (m.length) { r.match = m.find((h) => same3(h, r)) || null; r.known = true; } else if (c.length && !r.okShare && !c.some((h) => mates(h, r))) r.why.push('This email or phone belongs to another person in Wasel');
    else { const n = N.get(nameKey(r.name)); if (n && !r.okNew) { const h = n.find((y) => tight(y.org) === tight(r.org) && r.org); if (h) r.why.push('Same name and school as someone already in Wasel'); } }
    r.state = r.why.length ? 'look' : 'ok';
  }
  function same3(h, r) { return (h.year || NR) === (r.year || NR) && (h.comp || '') === (r.comp || '') && (!h.team || !r.team || teamKey(h.team) === teamKey(r.team)) && (!h.project || !r.project || tight(h.project) === tight(r.project)); }
  const n = (s) => recs.filter((r) => r.state === s).length; const T = recs.length || 1; const t = { all: recs.length, ok: n('ok'), look: n('look'), no: n('no'), dup: n('dup') };
  // Rounded down, so 100% shows only when every single row passed.
  const pc = (a) => Math.floor((a / T) * 1000) / 10;
  return { t, pct: { ok: pc(t.ok + t.dup), look: pc(t.look), no: pc(t.no) }, cnt, known: recs.filter((r) => r.state === 'ok' && r.match).length, fixed: recs.reduce((a, r) => a + r.fix.filter((f) => f.f === 'email').length, 0) };
}
const api = { NR, S, key, tight, blank, isNid, isIdHead, noIds, email, phone, person, callName, firstOf, gender, gov, GOVS, emirate, EMIRATES, country, COUNTRIES, org, orgMail, orgType, ORG_TYPES, year, YEARS, result, RESULTS, role, ROLES, ministry, DETAILS, FIELDS, fieldOf, slotOf, looksLike, plan, records, clean, teamName, teamKey, groups, check, editDist, nameKey, sameP, people, unify, setOptions, listOf, mates, AE_PROG, DOMAIN_FIX };
root.WNORM = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
