/* Wasel GIE – renderer */
const W = window.wasel;
const SCENES = { nasa: `<svg viewBox="0 0 320 170" fill="none" stroke-linecap="round" stroke-linejoin="round">
<g stroke="rgba(255,255,255,.16)" stroke-width="1"><circle cx="40" cy="22" r="1.2" fill="rgba(255,255,255,.5)"/><circle cx="120" cy="12" r="1" fill="rgba(255,255,255,.5)"/><circle cx="292" cy="30" r="1.2" fill="rgba(255,255,255,.5)"/><circle cx="210" cy="16" r="1" fill="rgba(255,255,255,.5)"/><path d="M262 58l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="rgba(255,255,255,.35)" stroke="none"/><path d="M70 64l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" fill="rgba(255,255,255,.3)" stroke="none"/></g>
<ellipse class="orbit" cx="170" cy="78" rx="128" ry="40" transform="rotate(-14 170 78)" stroke="#E4F01A" stroke-opacity=".55" stroke-width="1.1"/>
<ellipse cx="186" cy="92" rx="88" ry="26" transform="rotate(18 186 92)" stroke="#E4F01A" stroke-opacity=".35" stroke-width="1" stroke-dasharray="3 4"/>
<circle cx="58" cy="44" r="11" fill="rgba(70,120,255,.55)"/><ellipse cx="58" cy="44" rx="18" ry="5" transform="rotate(-18 58 44)" stroke="rgba(160,190,255,.7)" stroke-width="1"/>
<circle cx="270" cy="96" r="13" stroke="#E4F01A" stroke-opacity=".6" stroke-width="1"/><path d="M259 92c6 2 12-3 22 1M258 99c8 2 14-2 24 1" stroke="#E4F01A" stroke-opacity=".45" stroke-width=".8"/>
<circle cx="214" cy="64" r="2.6" fill="#E4F01A"/><circle cx="108" cy="96" r="2.2" fill="#E4F01A"/>
<g class="astro" transform="translate(118 36) rotate(-18)" stroke="rgba(150,180,255,.9)" stroke-width="1.3"><circle cx="10" cy="6" r="6"/><path d="M6 6h8"/><rect x="2" y="12" width="16" height="15" rx="4"/><path d="M18 15l7-5M2 15l-6 6M6 27l-3 9M14 27l3 9"/><rect x="17" y="12" width="5" height="11" rx="2"/></g>
<g stroke="rgba(110,150,255,.85)" stroke-width="1.2">
<path d="M196 160V60l2-12 2 12v100M191 160V82h14v78M186 160v-48h24v48"/>
<path d="M60 160V96c22 8 34 30 30 64" /><path d="M60 104h-8M60 160h-6"/><path d="M66 118c10 4 16 14 16 28" stroke-opacity=".5"/>
<path d="M232 160v-20a14 14 0 0 1 28 0v20M228 160v-30M264 160v-30M246 126v-6"/>
<path d="M120 160v-34h12v34M138 160v-46h10v46M156 160v-26h12v26M276 160v-22h14v22"/>
<path d="M20 160h290"/></g>
</svg>` };
const A = window.ART;
const $app = document.getElementById('app');

// ---------- config ----------
const PROJECTS = [
  { id: 'spna', edition: '8th Edition · 2027', tag: 'Underwater robotics', key: 1, judges: true,  name: 'SeaPerch North Africa', legacy: 'SeaPerch-Underwater-Robotics-Legacy-Deck.pdf', tab: 'SeaPerch North Africa', c: 'EG', logo: 'assets/logos/spna.png', pack: 'SeaPerch-North-Africa-2027-Partner-Pack.pdf', guide: 'SeaPerch-North-Africa-2027-Participants-Guide.pdf', hint: 'Students build and pilot their own underwater robots, then compete in a regional final.', highlight: "Its winners qualify to represent the region at the International SeaPerch Challenge in Maryland, USA", stats: [["560+", "teams so far"], ["5,500+", "students"], ["15", "teams sent to the USA"]] },
  { id: 'gr', edition: '8th Edition', tag: 'Ground robotics', key: 1, judges: true,  name: 'Ground Robotics', pack: 'Ground-Robotics-2027-Partner-Pack.pdf', guide: 'Ground-Robotics-2027-Participants-Guide.pdf', legacy: 'Ground-Robotics-Legacy-Deck.pdf', tab: 'Ground Robotics', c: 'EG', logo: 'assets/logos/gr.png', hint: 'School teams design and program ground robots to clear real-world challenge courses.', highlight: "It includes Minesweepers, the first international outdoor robotics competition on humanitarian demining, with IEEE RAS as technical partner", stats: [["8th", "edition"], ["80", "participants"]] },
  { id: 'afc', edition: '', tag: 'Fintech innovation', key: 1, judges: true,  name: 'Arab FinTech Challenge', pack: 'AFC-2027-Sponsorship-Packages.pdf', guide: 'AFC-2027-Participants-Guide.pdf', legacy: 'AFC-Legacy-Deck.pdf', tab: 'Arab FinTech', c: 'AE', tel: 'EG', logo: 'assets/logos/afc.png', hint: 'Young innovators pitch fintech solutions to banks, investors and regulators.', highlight: "Egypt's teams come through the Central Bank of Egypt's FinTech Got Talent, and the 2026 final ran inside the Jordan FinTech Festival with teams from six Arab countries", stats: [["4", "editions"], ["5+", "countries in each final"]] },
  { id: 'dt', edition: '2026 Edition', tag: 'Deep-tech builders', key: 1, judges: true,  name: 'Deep Tech Geeks', tab: 'Deep Tech Geeks', c: 'EG', logo: 'assets/logos/dt.png', hint: 'A builder program for students working on hard-tech ideas: hardware, biotech, advanced computing.', highlight: "It is sponsored by the Academy of Scientific Research and Technology, with the Ministry of Education and Misr El Kheir Foundation", stats: [["2026", "Egypt edition"], ["6", "deep-tech tracks"]] },
  { id: 'aiiot', edition: '10th Edition', tag: 'AI & IoT', key: 1, judges: true,  name: 'Egypt AI & IoT', tab: 'Egypt AI & IoT', c: 'EG', logo: 'assets/logos/aiiot.png', hint: 'Hands-on competition where teams ship connected, AI-powered prototypes.', highlight: "It is organized by the Ministry of Education and the NTRA and delivered by GIE, and the 10th edition drew 350+ university projects and 400 STEM-school projects", stats: [["10th", "edition"], ["750+", "projects registered"], ["27", "countries in the network"]] },
  { id: 'fanni', edition: '6th Edition', tag: 'Vocational innovation', key: 0, judges: true,  name: 'Fanni Mobtaker', tab: 'فني مبتكر', c: 'EG', logo: 'assets/logos/fanni.jpg', hint: 'Technical and vocational students turn practical skills into working inventions.', highlight: "It is Egypt's leading platform for vocational innovation, backed by the Academy of Scientific Research and Technology", stats: [["6th", "edition"], ["2020", "running since"]] },
  { id: 'safe', edition: '1st Edition · 2026', tag: 'Responsible AI', key: 0, judges: true,  name: 'Safe AI Cup', tab: 'Safe AI Cup', c: 'AE', logo: 'assets/logos/safe.png', hint: 'Students build AI that is useful and responsible, judged on safety as much as performance.', highlight: "The 2026 edition ran in partnership with the UAE Cyber Security Council, with DP World and The Walt Disney Company as sponsors", stats: [["1st", "edition, 2026"], ["UAE", "schools and universities"]] },
  { id: 'nasa', edition: '', tag: 'Space data hackathon', key: 0, judges: true,  name: 'NASA Space Apps UAE', tab: 'NASA Space Apps UAE', c: 'AE', logo: 'assets/logos/nasa.png', hint: "The UAE edition of NASA's global hackathon, solving challenges with open space data.", highlight: "A UAE team from this program won NASA's global Most Inspirational Team award in 2024", stats: [["7", "local hackathons"], ["2", "countries"]] },
  { id: 'hack', edition: '9th Edition', tag: 'Open-data hackathon', key: 1, judges: true,  name: 'UAE Hackathon', tab: 'UAE Hackathon', c: 'AE', logo: 'assets/logos/hack-new.png', wide: true, hint: 'A fast-paced hackathon where teams prototype solutions to national challenges.', highlight: "It is the national hackathon launched by the UAE's TDRA, now in its 9th edition and built on government open data", stats: [["9th", "edition"], ["18,000+", "participants since 2018"]] },
  { id: 'spwa', edition: '6th Edition', tag: 'Underwater robotics', key: 0, judges: true,  name: 'SeaPerch West Asia', legacy: 'SeaPerch-Underwater-Robotics-Legacy-Deck.pdf', tab: 'SeaPerch West Asia', c: 'AE', logo: 'assets/logos/spwa.png', tile: 'assets/logos/spwa-tile.png', hint: 'The underwater robotics program for schools across West Asia, ending in a live pool final.', highlight: "Its winning team qualifies for the International SeaPerch Challenge in Maryland, USA, and the 2026 finals were hosted by Sharjah Maritime Academy", stats: [["6th", "edition"], ["USA", "international final"]] },
  // 0.1.40: UAE AI & IoT Challenge (facts from GIE's 8th-edition release, Jan 2026). Its tab also has Judges (column A = حكم).
  { id: 'uaeaiiot', edition: '', tag: 'AI & IoT', key: 1, judges: true, name: 'UAE AI & IoT', tab: 'UAE AI & IoT', c: 'AE', logo: 'assets/logos/uaeaiiot.png', hint: 'A national program where high school students, university teams and startups build AI and IoT solutions, across all seven Emirates.', highlight: 'It runs with the Robotics and Automation Society UAE, and its top teams go on to represent the UAE at the regional Arab IoT & AI Challenge', stats: [['7', 'editions before 2026'], ['3,500+', 'participants'], ['120', 'startups supported']] },
  { id: 'olo', edition: '', tag: 'Science shows for schools', key: 0, hidden: true, name: '3olomngy Science Show', tab: 'علومنجي', c: 'EG', logo: 'assets/logos/olo.png', guide: '3olomngy-Science-Show-Portfolio.pdf', hint: 'High-energy science shows and hands-on STEM workshops for schools and events.', highlight: '' },
];
// 3olomngy stays hidden until it is turned on in Settings. PROJECTS is filtered in place, so every view follows it.
const ALL_PROJECTS = PROJECTS.slice();
// 0.1.45: a project, or a Legacy program (legacy.js), by its id.
const projById = (id) => PROJECTS.find((p) => p.id === id) || (window.LPROJ || []).find((p) => p.id === id);
// Reads the sheet again before a send; Legacy people get their latest status at the same time.
const loadTabs = async () => { const t = await W.loadData(); await legRefresh(true); return t; };
PROJECTS.splice(0, PROJECTS.length, ...ALL_PROJECTS.filter((p) => !p.hidden));
// The 3olomngy Gmail signed in to Wasel sees only the 3olomngy section; GIE accounts never see it.
const OLO_USER = 'essam3olomngy@gmail.com';
const isOloUser = () => String(S.user?.email || '').toLowerCase() === OLO_USER;
function syncProjects() { const o = isOloUser(); const want = ALL_PROJECTS.filter((p) => (o ? p.id === 'olo' : !p.hidden)); if (want.length !== PROJECTS.length || want.some((p, i) => PROJECTS[i] !== p)) PROJECTS.splice(0, PROJECTS.length, ...want); }
// Each project has its own color, used for accents across its pages
const PCOLOR = { spna: '#0E7C9B', gr: '#C2621A', afc: '#1E8E5A', dt: '#6B4FBB', aiiot: '#2E58A6', fanni: '#B8862B', safe: '#3A6FD8', nasa: '#25358C', hack: '#D22630', spwa: '#1F7A8C', uaeaiiot: '#2E58A6', olo: '#E2231A' };
const tint = (hex, a2) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a2})`; };
const REGION = {
  EG: { name: 'Egypt', sub: '', bg: '#1B1813', acc: '#D9B26A', art: A.artEG },
  AE: { name: 'United Arab Emirates', sub: '', bg: '#0F1B17', acc: '#9FD3B4', art: A.artAE },
};
// Status values used in the sheet (column I) → English labels
const STATUS = {
  'لسه متبعتلوش': { en: 'Not sent', c: '#4B5457', b: '#EEF0F0' },
  'اتبعت': { en: 'Sent', c: '#1F3F7A', b: '#E3EBF8' },
  'رد': { en: 'Replied', c: '#155E6B', b: '#DDF0F3' },
  'مهتم': { en: 'Interested', c: '#7A4B00', b: '#FBEED5' },
  'مش مهتم': { en: 'Not interested', c: '#8A2A1F', b: '#FBE3DF' },
};
const CAPTIONS = ['Reach the right person. Every time.', 'Every partnership starts with one good email.', 'Verified contacts. Real conversations.', 'Small steps, sent daily, build big programs.', "The best sponsor is the one you haven't asked yet."];
const NEW_DAYS = 30, FOLLOW_UP_DAYS = 5;
// One send = 40 people at most (and never more than what is left of today's limit).
const BATCH = 40;
const batchCap = () => Math.max(0, Math.min(BATCH, (S.settings.dailyLimit || 40) - (S.settings.sentToday || 0)));
const capMsg = (cap) => (cap <= 0 ? "Today's sending limit is used up. Pick again tomorrow." : `${cap} people is the most for one send. Send these first, then use "Select next ${BATCH}" to continue after them.`);
// Whose turn is it: people in this list (same order you see) we haven't emailed yet.
const notSentYet = (x) => x.status === 'لسه متبعتلوش' && !x.bounced && !history(x).length && !replyAnywhere(x);

// ---------- state ----------
const S = { opened: new Set(), pf: '', lastF: '', pd: null, showAll: false, warmF: '', list: 'replies', tagF: '', splash: true, user: null, settings: {}, tabs: null, loading: false, view: 'login', country: 'EG', pid: null, side: 'sponsor', ptab: 'contacts', q: '', onlyNew: false, sel: new Set(), active: null, compose: null, update: null, lastSync: null };
S.lg = legState(); // Legacy, the Import and who sees what (legacy.js)

// ---------- helpers ----------
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const flag = (c, w = 30, h = 20) => (c === 'EG' ? A.flagEG : A.flagAE).replace('{w}', w).replace('{h}', h);
const icon = (pid, size = 18, color = '#2E58A6') => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${A.icons[pid] || A.icons.hack}</svg>`;
// Wasel mark: a "W" drawn as a route between 5 connection nodes, with a gold signal travelling along it.
function logoMark(size = 34, dark = true) {
  const bg = dark ? '#151B1D' : '#1E2426';
  return `<svg width="${size}" height="${size}" viewBox="0 0 40 40" aria-hidden="true" class="wmark">
<rect width="40" height="40" rx="11" fill="${bg}"/><rect x=".5" y=".5" width="39" height="39" rx="10.5" fill="none" stroke="#2F3B3F"/>
<path d="M8 13 L14 28 L20 17 L26 28 L32 13" fill="none" stroke="#3B4A4F" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
<path class="wsig" d="M8 13 L14 28 L20 17 L26 28 L32 13" fill="none" stroke="#E0A940" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" pathLength="100"/>
<circle class="wn n1" cx="8" cy="13" r="2.3"/><circle class="wn n2" cx="14" cy="28" r="2.3"/><circle class="wn n3" cx="20" cy="17" r="2.3"/><circle class="wn n4" cx="26" cy="28" r="2.3"/><circle class="wn n5" cx="32" cy="13" r="2.6"/></svg>`;
}
// "Wasel" wordmark: letters rise in one by one, gold dot pulses like a live connection.
function wordmark(fs = 20, color = '#1E2426', animate = false) {
  const letters = 'Wasel'.split('').map((ch, i) => `<span class="${animate ? 'wl' : ''}" style="animation-delay:${0.08 * i + 0.15}s">${ch}</span>`).join('');
  return `<span class="sg wword" style="font-size:${fs}px;font-weight:700;letter-spacing:-.4px;color:${color};display:inline-flex;align-items:baseline">${letters}<span class="wdot" style="width:${Math.max(5, fs * 0.22)}px;height:${Math.max(5, fs * 0.22)}px;margin-left:${fs * 0.08}px"></span></span>`;
}
const MARK = logoMark(26);

// Animated "robot fleet" scene: robots from the region's projects travel along circuit routes
// and ping a central hub. No flags, no landmarks — the projects themselves are the identity.
function fleetScene(ids, acc, w = 640, h = 230, seed = 1) {
  const routes = [
    `M-20 ${h * 0.78} H${w * 0.22} V${h * 0.5} H${w * 0.52}`,
    `M${w + 20} ${h * 0.3} H${w * 0.78} V${h * 0.5} H${w * 0.52}`,
    `M${w * 0.1} -20 V${h * 0.25} H${w * 0.38} V${h * 0.5} H${w * 0.52}`,
    `M${w * 0.9} ${h + 20} V${h * 0.75} H${w * 0.66} V${h * 0.5} H${w * 0.52}`,
    `M-20 ${h * 0.2} H${w * 0.3} V${h * 0.5} H${w * 0.52}`,
    `M${w + 20} ${h * 0.86} H${w * 0.72} V${h * 0.5} H${w * 0.52}`,
  ];
  const cx = w * 0.52, cy = h * 0.5;
  const tracks = routes.map((d) => `<path d="${d}" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="1.2"/><path d="${d}" fill="none" stroke="${acc}" stroke-opacity=".22" stroke-width="1.2" stroke-dasharray="2 8"/>`).join('');
  const bots = ids.slice(0, routes.length).map((id, i) => {
    const dur = 7 + ((i * 1.7 + seed) % 4); const begin = -(i * 1.3);
    return `<g><animateMotion dur="${dur}s" begin="${begin}s" repeatCount="indefinite" path="${routes[i]}" keyPoints="0;1;1" keyTimes="0;.8;1" calcMode="linear"/>
<g transform="translate(-14 -14)"><rect width="28" height="28" rx="8" fill="#1B2326" stroke="${acc}" stroke-opacity=".55"/><g transform="translate(5 5) scale(.75)" fill="none" stroke="#E6ECEE" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${A.icons[id]}</g></g>
<circle r="2" cx="0" cy="0" fill="${acc}"><animate attributeName="r" values="2;14;2" dur="${dur}s" begin="${begin}s" keyTimes="0;.85;1" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0;.0;.9;0" keyTimes="0;.7;.79;.81;1" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></circle></g>`;
  }).join('');
  return `<svg width="100%" height="100%" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${tracks}
<circle cx="${cx}" cy="${cy}" r="26" fill="none" stroke="${acc}" stroke-opacity=".25"><animate attributeName="r" values="22;40;22" dur="3.2s" repeatCount="indefinite"/><animate attributeName="stroke-opacity" values=".35;0;.35" dur="3.2s" repeatCount="indefinite"/></circle>
<g transform="translate(${cx - 20} ${cy - 20})">${logoMark(40)}</g>${bots}</svg>`;
}
const SYNC = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg>';
const CHECK = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2FA36B" stroke-width="2.6" stroke-linecap="round" aria-label="Verified"><path d="M20 6L9 17l-5-5"/></svg>';
const LINKEDIN = '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" rx="4" fill="#0A66C2"/><path fill="#fff" d="M7.1 9.6h2.6V18H7.1zM8.4 5.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zM11.3 9.6h2.5v1.2c.4-.7 1.2-1.4 2.6-1.4 2.7 0 3.2 1.8 3.2 4.1V18H17v-4c0-1 0-2.2-1.4-2.2s-1.6 1.1-1.6 2.1V18h-2.6z"/></svg>';
const EXT = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';
const GENERIC_MAIL = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'icloud.com', 'live.com'];
const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
const favicon = (domain, size = 32) => `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=${size}`;
const coLogo = (domain) => `https://icons.duckduckgo.com/ip3/${encodeURIComponent(domain)}.ico`;
// Company logo from the email domain (falls back to initials if the image fails)
// Company logos: try the company's own high-res icon first, then other sources.
// A logo only shows if it loads at a good size; otherwise a clean colored monogram stays.
const LOGO_SRC = [
  (d) => [`https://${d}/apple-touch-icon.png`, 60],
  (d) => [`https://www.${d}/apple-touch-icon.png`, 60],
  (d) => [`https://www.google.com/s2/favicons?domain=${encodeURIComponent(d)}&sz=128`, 48],
  (d) => [`https://icons.duckduckgo.com/ip3/${encodeURIComponent(d)}.ico`, 32],
];
const MONO_COLORS = ['#2E58A6', '#1F7A8C', '#6B4FBB', '#C2621A', '#1E8E5A', '#C23B5A', '#25358C', '#B8862B', '#0E7C9B', '#5D6E73'];
const logoCache = (() => { try { return JSON.parse(localStorage.getItem('wasel.logos') || '{}'); } catch { return {}; } })();
function saveLogo(d, v) { logoCache[d] = v; try { localStorage.setItem('wasel.logos', JSON.stringify(logoCache)); } catch {} }
function monogram(org) {
  const words = String(org || '?').replace(/[^\p{L}\p{N} ]/gu, ' ').split(/\s+/).filter((w) => w && !/^(the|of|and|for|group|company|co|bank|llc|ltd|inc)$/i.test(w));
  const ini = ((words[0] || org || '?')[0] + (words[1] ? words[1][0] : '')).toUpperCase();
  let h = 0; for (const ch of String(org)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return { ini, color: MONO_COLORS[h % MONO_COLORS.length] };
}
function orgLogo(email, org, size = 28) {
  const d = (email.split('@')[1] || '').toLowerCase().replace(/^(mail|email|e)\./, '');
  const m = monogram(org);
  const box = `width:${size}px;height:${size}px;border-radius:${Math.round(size * 0.26)}px;background:${m.color};font-size:${Math.round(size * 0.38)}px`;
  const cached = logoCache[d];
  const img = !d || GENERIC_MAIL.includes(d) || cached === 'none' ? '' : `<img class="flogo" data-d="${esc(d)}" data-i="${cached ? -1 : 0}" src="${esc(cached || LOGO_SRC[0](d)[0])}" alt="" referrerpolicy="no-referrer">`;
  return `<span class="olg ${cached && cached !== 'none' ? 'has' : ''}" style="${box}" title="${esc(org)}"><span class="olg-ini">${esc(m.ini)}</span>${img}</span>`;
}
function nextLogo(img) {
  const d = img.dataset.d; const i = Number(img.dataset.i) + 1;
  if (i < 0 || i >= LOGO_SRC.length) { saveLogo(d, 'none'); img.remove(); return; }
  img.dataset.i = i; img.src = LOGO_SRC[i](d)[0];
}
document.addEventListener('load', (e) => {
  const img = e.target; if (!img.classList || !img.classList.contains('flogo')) return;
  const i = Number(img.dataset.i); const min = i < 0 ? 1 : LOGO_SRC[i](img.dataset.d)[1];
  if (img.naturalWidth >= min) { img.parentElement.classList.add('has'); if (i >= 0) saveLogo(img.dataset.d, img.src); }
  else nextLogo(img);
}, true);
// A link button that shows the brand of the site it opens
function linkBtn(url, label) {
  const h = hostOf(url); if (!h) return '';
  const isLi = /linkedin\.com$/.test(h);
  const icon = isLi ? LINKEDIN : `<img src="${favicon(h)}" alt="" style="width:16px;height:16px;border-radius:3px">`;
  return `<a class="btn btn-s" href="${esc(url)}" target="_blank" title="${esc(url)}" style="gap:8px">${icon}<span>${esc(label || (isLi ? 'LinkedIn' : h))}</span><span style="color:#6B7477;display:flex">${EXT}</span></a>`;
}
const CREDIT = 'Developed by Ahmed Emad';
// Row of overlapping sponsor company logos
function logoStrip(list, n = 6, size = 26) {
  const seen = new Set(); const pick = [];
  for (const x of list) { const d = (x.email.split('@')[1] || '').toLowerCase(); if (!x.sponsor || x.bounced || !d || GENERIC_MAIL.includes(d) || seen.has(d)) continue; seen.add(d); pick.push(x); if (pick.length >= n) break; }
  const more = Math.max(0, new Set(list.filter((x) => x.sponsor).map((x) => x.org)).size - pick.length);
  return `<span class="strip" style="display:flex;align-items:center">${pick.map((x, i) => `<span title="${esc(x.org)}" style="margin-left:${i ? -8 : 0}px;border-radius:8px;box-shadow:0 0 0 2px #fff;display:flex">${orgLogo(x.email, x.org, size)}</span>`).join('')}${more ? `<span class="mono" style="margin-left:6px;font-size:11px;color:#6B7477">+${more}</span>` : ''}</span>`;
}
// Small line-drawn robot used for empty and loading states.
function robot(size = 96, mood = 'idle') {
  const eye = mood === 'scan' ? '<rect class="eye" x="23" y="30" width="18" height="3" rx="1.5" fill="#E0A940"/>' : '<circle cx="26" cy="31" r="2.4" fill="#E0A940"/><circle cx="38" cy="31" r="2.4" fill="#E0A940"/>';
  return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" stroke="#9AA3A6" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="bot">
<path d="M32 10v6"/><circle cx="32" cy="8" r="2" fill="#2E58A6" stroke="none" class="blink"/>
<rect x="16" y="16" width="32" height="26" rx="7"/><rect x="20" y="24" width="24" height="14" rx="4" fill="#1E2426" stroke="#1E2426"/>${eye}
<path d="M16 28h-4M48 28h4"/><path d="M24 42v6h16v-6"/><path d="M20 54h24" opacity=".6"/><path d="M26 48l-3 6M38 48l3 6"/></svg>`;
}
function emptyState(title, text, mood) {
  return `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:40px 20px;text-align:center">${robot(88, mood)}<div class="sg" style="font-size:17px;font-weight:700">${title}</div><div style="font-size:13px;color:#6B7477;max-width:320px;line-height:1.5">${text}</div></div>`;
}
function vLoading() {
  return `<div class="grid-bg" style="flex:1;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:14px">${robot(120, 'scan')}<div class="mono" style="font-size:12px;color:#4B5457;letter-spacing:1px">LOADING VERIFIED CONTACTS…</div><div style="width:220px;height:3px;background:#E3E6E7;border-radius:2px;overflow:hidden"><div class="bar"></div></div></div>`;
}
function footer() {
  return `<footer style="height:30px;flex-shrink:0;background:#151B1D;color:#9AA3A6;display:flex;align-items:center;justify-content:space-between;padding:0 20px;font-size:11.5px" class="mono">
<span style="display:flex;align-items:center;gap:10px"><span class="led ${S.loading ? 'busy' : ''}" style="width:6px;height:6px"></span>${S.loading ? 'SYNCING' : 'ONLINE'} · ${fmtNum(S.tabs ? all().length : 0)} CONTACTS · SENT TODAY ${S.settings.sentToday || 0}/${S.settings.dailyLimit || 40}${S.bg && S.bg.running ? ` · <span id="bgcount" style="color:#2FA36B;font-weight:700">SENDING ${S.bg.done}/${S.bg.total}</span>` : ''}</span>
<span>WASEL GIE v${esc(S.settings.version || '')} · ${CREDIT.toUpperCase()}</span></footer>`;
}
// One look for every project mark: a white tile, the official logo (or the name), a strip in the project's colour.
function logo(p, size) {
  const c = PCOLOR[p.id] || '#0E7C9B';
  const inner = p.logo ? `<img src="${p.tile || p.logo}" alt="${esc(p.name)}" style="max-width:${p.wide ? 90 : 84}%;max-height:${p.tile ? 78 : size > 60 ? 62 : 70}%;object-fit:contain">`
    : `<span class="sg" style="font-weight:700;font-size:${Math.max(8, Math.round(size * 0.15))}px;line-height:1.05;color:${c};text-align:center;padding:0 6%">${esc(p.name)}</span>`;
  return `<div title="${esc(p.name)}" style="width:${p.wide ? Math.round(size * 2) : size}px;height:${size}px;border-radius:${Math.round(size * 0.2)}px;background:#fff;border:1px solid #E3E6E7;display:flex;align-items:center;justify-content:center;overflow:hidden;flex-shrink:0;position:relative;box-sizing:border-box">${inner}<span style="position:absolute;left:0;right:0;bottom:0;height:${Math.max(2, Math.round(size * 0.06))}px;background:${c}"></span></div>`;
}
// 0.1.55: a message about someone says where it is, and a click on it opens that place. The pointer on it keeps it open.
function toast(msg, ms = 3500, go) { const t = document.getElementById('toast'); t.innerHTML = `<span style="display:flex;align-items:center;gap:10px"><span class="led" style="width:7px;height:7px;flex-shrink:0"></span><span></span></span>`; t.querySelector('span span:last-child').textContent = msg; const hide = (n) => { clearTimeout(toast.t); toast.t = setTimeout(() => (t.hidden = true), n); };
  if (go) { ms = Math.max(ms, 12000); const o = document.createElement('b'); o.className = 'tgo'; o.textContent = 'Open'; t.firstChild.append(o); }
  t.classList.toggle('go', !!go); t.onclick = go ? () => { if (S.compose) return toast('Close the email you are writing first, then open it.', 5000); t.hidden = true; go(); } : null;
  t.onmouseenter = go ? () => clearTimeout(toast.t) : null; t.onmouseleave = go ? () => hide(4000) : null;
  t.hidden = false; hide(ms);
}
const placeOf = (x) => `${x.p.lg ? 'Legacy' : { sponsor: 'Potential partners', participant: 'Potential participants', judge: 'Potential judges' }[sideOf(x)]}, ${x.p.name}`;
const whoAt = (x) => `${[x.name, x.org].filter(Boolean).join(', ') || x.email} · ${placeOf(x)}`;
// One person: their name and place. Several: how many in each place, the biggest first.
function sayWhere(l) { if (l.length === 1) return whoAt(l[0]); const m = new Map(); for (const x of l) m.set(placeOf(x), (m.get(placeOf(x)) || 0) + 1); const r = [...m].sort((a, b) => b[1] - a[1]); return (r.length === 1 ? r[0][0] : r.slice(0, 4).map(([k, n]) => `${k}: ${n}`).join(' · ')) + (r.length > 4 ? ` · and ${r.length - 4} more` : ''); }
function openPlace(l, tab) {
  const m = new Map(); for (const x of l) m.set(placeOf(x), [...(m.get(placeOf(x)) || []), x]); const g = [...m.values()].sort((a, b) => b.length - a.length)[0], x = g[0];
  if (x.p.lg) { S.group = 'L'; return legOpenPerson(x.p.id, x.email); }
  S.side = sideOf(x); if (!isOloUser()) S.group = S.side; S.pid = x.p.id; S.view = 'project'; S.country = x.p.c; S.sel.clear(); S.ptab = tab || 'contacts'; S.q = ''; S.pf = ''; S.onlyNew = false; S.lastF = ''; S.showAll = true;
  S.active = g.length === 1 ? x.email : null; S.scrollTo = x.email; render();
}
const fmtNum = (n) => n.toLocaleString('en-US');
const fmtDate = (d) => d ? d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
const firstName = (n) => (n || '').trim().split(/\s+/)[0] || '';
const daysAgo = (d) => (Date.now() - d.getTime()) / 864e5;
function lastDate(note) {
  // date the contact was added/verified = first date in the note (later dates are send logs)
  const m = String(note || '').split(/Sent by|WhatsApp /)[0].match(/\d{4}-\d{2}-\d{2}/);
  return m ? new Date(m[0]) : null;
}

// ---------- data ----------
// Fit score, column K: "82 · Sponsored a robotics final in 2025 (https://…) | Runs a STEM schools program (https://…)"
function parseFit(v) {
  const m = String(v || '').trim().match(/^(\d{1,3})\s*[·|:-]?\s*(.*)$/s); if (!m) return null;
  const score = Math.min(100, +m[1]);
  const reasons = m[2].split(/\s*\|\s*/).filter(Boolean).map((t) => { const u = t.match(/\((https?:\/\/[^)\s]+)\)\s*$/); const own = !u && /,?\s*from our records\.?\s*$/i.test(t); return { text: (u ? t.slice(0, u.index) : own ? t.replace(/,?\s*from our records\.?\s*$/i, '') : t).trim(), url: u ? u[1] : '', own }; }).filter((x) => x.text);
  return { score, reasons };
}
const fitColor = (n) => n >= 75 ? ['#E3F3E8', '#1F6B3A'] : n >= 50 ? ['#FBEED5', '#7A4B00'] : ['#EEF0F0', '#4B5457'];
const fitCell = (x) => x.fit ? `<span class="fitcell" title="Fit ${x.fit.score}/100 — open the person to see why"><b style="color:${fitColor(x.fit.score)[1]}">${x.fit.score}</b><i><em style="width:${x.fit.score}%;background:${fitColor(x.fit.score)[1]}"></em></i></span>` : '<span class="fitcell none" title="Not scored yet">—</span>';
const fitChip = (x) => x.fit ? `<span class="chip" title="Fit score: how well they match this project" style="background:${fitColor(x.fit.score)[0]};color:${fitColor(x.fit.score)[1]};font-weight:700">Fit ${x.fit.score}</span>` : '';
// "Also in: …" next to the name when the same person is a lead in other projects
function alsoIn(x) { const o = elsewhere(x); if (!o.length) return ''; const nm = o[0].p.name.replace(' Challenge', ''); return `<span class="alsoin" title="Also in: ${esc(o.map((y) => y.p.name).join(', '))}">Also in ${o.length === 1 ? esc(nm) : o.length + ' projects'}</span>`; }
// "Replied in SeaPerch North Africa · Interested" when the reply came in another project
function replyTagElsewhere(x) { const r = replyAnywhere(x); if (!r || r.p.id === x.p.id) return ''; const c = REPLY_C[r.tag] || REPLY_C.Maybe; return `<div style="margin-top:3px"><span class="chip" style="background:${c[0]};color:${c[1]};font-size:10.5px">Replied in ${esc(r.p.name)} · ${esc(r.tag)}</span></div>`; }
// Writes a row's status/note. Rows without an email send no email to check against.
// 0.1.44: when the note only adds to what we read (base), only the new part goes, and the server adds it to the note as it
// is now, so two things written at the same moment both stay. WhatsApp-only rows send their phone so the server checks the row.
const setRow = (a) => {
  const tel = /^tel:/.test(a.email || ''); const r = { ...a, email: tel ? '' : a.email, phone: tel ? String(a.email).slice(4) : '' };
  if (a.base != null && typeof a.note === 'string' && a.note.startsWith(String(a.base)) && a.note.length > String(a.base).length) { r.add = a.note.slice(String(a.base).length).replace(/^\s*\|\s*/, ''); delete r.note; }
  delete r.base; return W.setStatus(r);
};
// 0.1.34: "Reset to Not sent" starts a new edition. Reads use only the part of the note after the last reset
// (the full note stays in the sheet as the permanent record); prevTag is how the person answered last edition.
const RESET_MARK = 'Reset to Not sent on ';
const cycleOf = (note) => { const n = String(note || ''); const i = n.lastIndexOf(RESET_MARK); return i < 0 ? n : n.slice(i); };
const cn = (c) => String(c.cyc ?? c.note ?? '');
// Test rows ("TEST ROW" in the note) stay in the sheet but their replies don't show in Warm or Replies.
const isTestRow = (c) => /TEST ROW/.test(String(c.note || ''));
const WAS_TAG = { 'رد': 'Replied', 'مهتم': 'Interested', 'مش مهتم': 'Not interested' };
function prevTagOf(note) {
  const n = String(note || ''); const i = n.lastIndexOf(RESET_MARK); if (i < 0) return '';
  const before = n.slice(0, i); const after = n.slice(i);
  const was = (after.match(/\(was: ([^)]*)\)/) || [])[1] || '';
  if (WAS_TAG[was.trim()] === 'Not interested') return 'Not interested';
  const m = [...before.slice(before.lastIndexOf(RESET_MARK) < 0 ? 0 : before.lastIndexOf(RESET_MARK)).matchAll(/Reply \((Interested|Maybe|Not now)\) on /g)];
  if (m.length) return m[m.length - 1][1];
  return WAS_TAG[was.trim()] || '';
}
// 0.1.37: a number the sheet stored as a number (1,224,777,177) shows as a phone again (01224777177).
// Only for Egypt: the lost leading 0 comes back for mobiles (1xxxxxxxxx) and landlines (2xxxxxxxx).
function phoneText(v, p) {
  let t = String(v == null ? '' : v).trim();
  if (/^\d{1,3}(,\d{3})+$/.test(t)) t = t.replace(/,/g, '');
  if (telOf(p) === 'EG' && (/^1[0125]\d{8}$/.test(t) || /^[2-9]\d{7,8}$/.test(t))) t = '0' + t;
  return t;
}
// 0.1.45: the 3olomngy button shows only after 5 clicks on the GIE logo and the right number, on every computer, every time.
const OLO_PIN = '2020';
const oloShown = () => !!S.oloShow;
function contactsOf(p) {
  if (p.lg) return legContacts(p);
  const rows = S.tabs?.[p.tab] || [];
  const out = [];
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    if (!r || !r[1]) continue;
    let email = (r[4] || '').trim(); const noEmail = !email;
    // No email: only participants with a phone number show (for WhatsApp). Their key is "tel:<digits>".
    if (noEmail) { const ph = String(r[5] || '').replace(/\D/g, ''); if (['سبونسر', 'حكم'].includes((r[0] || '').trim()) || ph.length < 8) continue; email = `tel:${ph}`; }
    const note = r[9] || '';
    const cyc = cycleOf(note);
    const d = lastDate(note);
    const status = (r[8] || 'لسه متبعتلوش').trim();
    out.push({
      p, row: i + 1, sponsor: (r[0] || '').trim() === 'سبونسر', judge: (r[0] || '').trim() === 'حكم', org: r[1] || '', name: r[2] || '', role: r[3] || '',
      email, noEmail, phone: phoneText(r[5], p), why: r[6] || '', source: r[7] || '', status, note,
      isNew: !!d && daysAgo(d) <= NEW_DAYS, date: d,
      cyc, prevTag: prevTagOf(note),
      bounced: /BOUNCED/i.test(cyc),
      via: (String(note).match(/(Lusha|Apollo|Hunter|Skrapp|Prospeo|ContactOut|Tomba|LinkedIn)/i) || [])[1] || '',
      grade: (String(note).match(/ثقة\s*([A-F][+-]?)/) || [])[1] || '',
      fit: parseFit(r[10]),
    });
    const c = out[out.length - 1];
    // "Not a fit" (from the Fit window) sets the score to 0 for this project, without deleting anything.
    if (/Not a fit by /.test(note) && !/Fit restored by [^|]*$/.test(note.slice(note.lastIndexOf('Not a fit by ')))) c.fit = { score: 0, reasons: c.fit ? c.fit.reasons : [], rejected: true };
  }
  return out;
}
const all = () => PROJECTS.flatMap(contactsOf);
// 0.1.40: three sides in a project: sponsors, participants and (UAE AI & IoT) judges.
const sideOf = (x) => (x.sponsor ? 'sponsor' : x.judge ? 'judge' : 'participant');
// The same person can be a sponsor and a judge in one project: prefer the row on the side being looked at.
const rowOn = (rows, email) => rows.find((y) => y.email === email && sideOf(y) === S.side) || rows.find((y) => y.email === email);
const byCountry = (c) => PROJECTS.filter((p) => p.c === c);
const statusOf = (s) => STATUS[s] || STATUS['لسه متبعتلوش'];
// Date of the most recent email or follow-up we sent to this contact.
function sentDate(c) { if (c.status !== 'اتبعت') return null; const m = [...cn(c).matchAll(/(?:Sent|Follow-up) by .*? on (\d{4}-\d{2}-\d{2})/g)]; return m.length ? new Date(m[m.length - 1][1]) : c.date; }
// Every send / follow-up logged in the note: who and when
const shortName = (email) => { const n = String(email || '').split('@')[0].split(/[._-]/)[0]; return n ? n[0].toUpperCase() + n.slice(1) : '?'; };
function history(c) { return [...cn(c).matchAll(/(Sent|Follow-up) by (\S+?) on (\d{4}-\d{2}-\d{2})/g)].map((m) => ({ type: m[1], by: m[2], who: m[2] === S.user?.email ? 'You' : shortName(m[2]), date: new Date(m[3]) })); }

// ---------- 0.1.27: one person across projects ----------
// The same email can be a lead in several projects (one row per project). The index links them.
let IDX = null;
function index() { if (!IDX) { IDX = new Map(); for (const x of [...all(), ...legSent()]) { const k = x.email.toLowerCase(); if (!IDX.has(k)) IDX.set(k, []); IDX.get(k).push(x); } } return IDX; }
const rowsOf = (email) => index().get(String(email).toLowerCase()) || [];
const elsewhere = (x) => rowsOf(x.email).filter((y) => y.p.id !== x.p.id);
// The latest real reply from this person in ANY project: { y, p, tag, date, text }
function replyAnywhere(x) {
  let best = null;
  for (const y of rowsOf(x.email).length ? rowsOf(x.email) : [x]) {
    const r = lastReply(y); const real = r && r.tag !== 'Auto-reply';
    if (!real && !['رد', 'مهتم', 'مش مهتم'].includes(y.status)) continue;
    const c = { y, p: y.p, tag: real ? r.tag : y.status === 'مهتم' ? 'Interested' : y.status === 'مش مهتم' ? 'Not now' : 'Maybe', date: real ? r.date : null, text: real ? r.text : '' };
    if (!best || (c.date || 0) > (best.date || 0)) best = c;
  }
  return best;
}
const quoteText = (t) => `“${esc(t)}${/[.!?…]$/.test(String(t).trim()) ? '' : '…'}”`;
// Unique people (one person in 3 projects counts once)
const uniqCount = (arr) => new Set(arr.map((x) => x.email.toLowerCase())).size;

// ---------- 0.1.27: role classes (keywords only, no AI) ----------
const ROLE_LOW = /\b(intern|junior|trainee|assistant|student)\b/i;
const ROLE_TOP = /\bcsr\b|corporate (social|affairs|communications?|citizenship|relations|responsibility)|sustainab|\besg\b|\bcommunications?\b|public relations|\bpr\b|communit|partnership|business development|\bbd\b|sponsor|government (affairs|relations)|public affairs|external affairs|foundation|general manager|country manager|managing director|\bceo\b|chief executive|chairman|founder|\bpresident\b|المسؤولية|الاستدامة|العلاقات|الشراكات|الرعاية|مدير عام|الرئيس التنفيذي/i;
const ROLE_MID = /marketing|\bbrand|\bevents?\b|\bmedia\b|\bcmo\b|التسويق|العلامة/i;
const ROLE_OUT = /\bit\b|information technology|developer|engineer|software|\bdata\b|\bai\b|solutions?|architect|purchas|procure|financ|accountant|accounting|\bhr\b|human resources|talent|recruit|sales|operations|technician|support|analyst|admin|legal|security|مهندس|مشتريات|مالية|الموارد البشرية|مبيعات|تشغيل/i;
function roleClass(x) {
  if (!x.sponsor) return 'top';
  const r = x.role || '';
  if (ROLE_LOW.test(r)) return 'out';
  if (ROLE_TOP.test(r)) return 'top';
  if (ROLE_MID.test(r)) return 'mid';
  if (ROLE_OUT.test(r)) return 'out';
  return 'mid';
}
const ROLE_C = { top: ['#2FA36B', 'Decision-maker'], mid: ['#E0A940', 'Possible (marketing / brand / other)'], out: ['#B5BCBE', 'Not the right role'] };
const roleDot = (x) => x.sponsor ? `<span class="rdot" style="background:${ROLE_C[roleClass(x)][0]}" title="${ROLE_C[roleClass(x)][1]}"></span>` : '';
// 0.1.46: a section chosen on the start screen shows only its own people, on every page inside it ('' = the old view, for the 3olomngy sign-in).
const secOn = () => (!isOloUser() && ['sponsor', 'participant', 'judge'].includes(S.group) ? S.group : '');
const inSec = (list) => (secOn() ? list.filter((x) => sideOf(x) === S.group) : list);
const SEC_ONE = { sponsor: ['Partners', 'partners'], participant: ['Participants', 'participants'], judge: ['Judges', 'judges'] };
// Inside a group: its projects, or its dashboard.
const secTabs = (on) => (secOn() ? `<div class="seg">${[['projects', 'Projects'], ['dashboard', 'Dashboard']].map(([v, t]) => `<button class="${on === v ? 'on' : ''}" data-go="${v}">${t}</button>`).join('')}</div>` : '');
const secName = () => (GROUPS.find((g) => g[2] === S.group) || ['', ''])[1];
const dmCount = (list) => uniqCount(list.filter((x) => x.sponsor && roleClass(x) === 'top'));
// "180 Total · 42 Decision-makers"
const totalsLine = (list, strong = '#1E2426') => `<span class="tot"><b class="mono" style="color:${strong}">${fmtNum(uniqCount(list))}</b> Total · <b class="mono" style="color:#1F6B3A">${fmtNum(dmCount(list))}</b> Decision-makers</span>`;

// ---------- 0.1.27: reply summary without the signature or quoted text ----------
function cleanReply(t) {
  let s = String(t || '').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  // 0.1.37: drop an email classification label some companies put first ("public access", "Internal", "Confidential")
  s = s.replace(/^\s*(public|internal|confidential|general|restricted)( access| use( only)?)?\b\s*[-:]?\s*/i, '');
  // Skip the greeting line ("Dear @ahmed.emad@… ,", "Hi Ahmed,") so the preview starts at the real message
  s = s.replace(/^\s*(Dear|Hi|Hello|Hey|Good (morning|afternoon|evening)|Greetings)\b[^]{0,90}?(?:,\s*|(?=\b(Thank|Thanks|I|We|Please|Kindly|Following|Regarding|Many|Noted|Sure|Yes)\b))/i, '');
  const cut = [/\bOn (Mon|Tue|Wed|Thu|Fri|Sat|Sun|\d)[^]{0,120}?wrote:?/i, /-{2,}\s*Original Message/i, /\bFrom:\s/i, /\bSent from my\b/i, /\b(Best|Kind|Warm(est)?|Warm) regards\b/i, /(^|[.!?]\s*)Regards\b/i, /\bMany thanks\b/i, /\bThanks( and regards)?\s*[,!.]?\s*$/i, /\bThank you\s*[,!.]?\s*[A-Z][a-z]+/, /\bCheers\b/i, /\bSincerely\b/i, /مع (خالص )?(التحية|التقدير)/, /وتفضلوا بقبول/, /(?:\+|00)\d[\d\s().-]{7,}/, /\b(Tel|Mob(ile)?|Phone|M|T)\s*[:.]\s*\+?\d/i, /[\w.+-]+@[\w-]+\.[\w.]+/, /linkedin\.com/i, /\bwww\.[\w-]+\./i, /^--\s/m, /\s--\s/];
  let end = s.length;
  for (const re of cut) { const m = s.match(re); if (m && m.index > 0 && m.index < end) end = m.index; }
  s = s.slice(0, end);
  return s.replace(/[|"\n\r]+/g, ' ').replace(/\s+/g, ' ').replace(/[\s,;:–—-]+$/, '').trim().slice(0, 200);
}

// ---------- 0.1.27: "why we chose you" ----------
// Default: a line from the person's role (checked on LinkedIn). A Fit reason is used only after a person
// opened its proof link and approved the exact sentence; the approval is saved in the sheet for the team.
const hashText = (t) => { let h = 0; for (const ch of String(t)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h.toString(36).slice(0, 6); };
const AR = /[؀-ۿ]/;
// Legal endings dropped from a company name in the email (Ltd., Inc., Co., S.A.E ...)
const LEGAL_RE = /[\s,]+(?:ltd|limited|inc|co|corp|llc|plc|s\.?a\.?e|s\.?p\.?a|n\.?v|gmbh|s\.?a)\.?$/i;
function cleanOrg(o) { let s = String(o || '').split(/\s[|(]|\s?-{2,}/)[0].trim(); for (let i = 0; i < 2; i++) s = s.replace(LEGAL_RE, '').trim(); return s.replace(/[.,\s]+$/, ''); }
// A title that names a job reads "your role as …"; a department alone reads "your work in …".
const JOB_RE = /\b(manager|director|head|chief|officer|ceo|cfo|coo|cmo|cto|founder|president|chair\w*|lead|leader|partner|owner|gm|vp|vice|executive|consultant|advisor|adviser|member|secretary|minister|governor|principal|dean|controller|strategist|coordinator|representative|ambassador|trustee|teacher|counsel\w*|professional|senior)\b/i;
const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function roleLine(x) {
  const co = cleanOrg(x.org); const coOk = !!co && !AR.test(co);
  let full = String(x.role || '').replace(/،/g, ',').replace(/\s+/g, ' ').split(/\s[|–—]\s|\s@\s|\sat\s|\s\|\s/i)[0].trim();
  if (coOk) { const c = reEsc(co); full = full.replace(new RegExp(`^${c}\\s*[-–:]\\s*`, 'i'), '').replace(new RegExp(`\\s*[-–]\\s*${c}$`, 'i'), '').trim(); }
  full = full.replace(/[.,\s]+$/, '');
  if (!full || AR.test(full) || /\btest\b/i.test(full)) return '';
  const first = full.split(/,|\s-\s/)[0].trim();
  let line = '';
  if (JOB_RE.test(first) && first.length <= 90) line = `your role as ${first}`;
  else if (JOB_RE.test(full) && full.length <= 90) line = `your role as ${full}`;
  else if (first.length <= 60) line = `your work in ${first}`;
  if (!line) return '';
  return `I'm writing to you directly because of ${line}${coOk ? ` at ${co}` : ''}.`;
}
function approvedWhy(x) {
  const n = String(x.note); let last = null;
  for (const m of n.matchAll(/Why (approved|removed)(?: \[(\w+)\])? by (\S+?) on (\d{4}-\d{2}-\d{2})(?:: ([^|]*))?/g)) last = m[1] === 'approved' ? { h: m[2], by: m[3], date: m[4], text: (m[5] || '').trim() } : null;
  return last && last.text ? last : null;
}
const whyFor = (x, on) => (on && approvedWhy(x) ? approvedWhy(x).text : roleLine(x));

// ---------- 0.1.27: email templates by sector ----------
const SECTORS = [
  ['bank', 'Banks & fintech', /\bbank|banque|fintech|financ|payment|\bpay\b|insurance|takaful|invest|capital|credit|exchange|leasing|بنك|مصرف/i],
  ['energy', 'Energy, marine & ports', /petro|\boil\b|\bgas\b|energy|marine|maritime|\bports?\b|shipping|logistic|offshore|naval|\beni\b|\bbp\b|shell|apache|maersk|dp ?world|\bsuez canal (container|authority)|بترول|موانئ|بحري|طاقة|غاز/i],
  ['tech', 'Telecom & technology', /telecom|vodafone|orange|etisalat|\be&|\bdu\b|huawei|microsoft|google|cisco|\bibm\b|oracle|siemens|schneider|technolog|software|digital|cloud|systems|\bwe\b|اتصالات|تكنولوجيا/i],
  ['csr', 'Companies with CSR programs', /./],
];
const TPL_NAME = { lghi: 'How have you been?', lgform: 'Tell us what you think', lgjoin: 'Join us again', lgother: 'Try another competition', lgfu: 'Follow-up', lgre: 'Second follow-up', judge: 'Judges', fuj: 'Follow-up (judges)', repj: 'Second follow-up (judges)', thxj: 'Thank-you (judges)', bank: 'Banks & fintech', energy: 'Energy, marine & ports', tech: 'Telecom & technology', csr: 'Companies with CSR programs', part: 'Participants (schools & universities)', partprev: 'Participants who took part last year', fu: 'Follow-up (partners)', fup: 'Follow-up (participants)', fu2: 'Second follow-up (partners)', rep: 'Second follow-up (participants)', re: 'Thank-you (partners)', thxp: 'Thank-you (participants)' };
function sectorOf(x) { if (!x.sponsor) return 'part'; const t = `${x.org} ${x.email.split('@')[1] || ''}`; return SECTORS.find(([, , re]) => re.test(t))[0]; }

// ---- Replies: read them from Gmail, keep a short summary, tag how interested they sound ----
const AUTO_RE = /out of (the )?office|automatic reply|auto[- ]?reply|autoreply|away from (the )?office|on (annual |sick |maternity )?leave|limited access to (my )?e-?mail|currently (away|travell?ing|out)|will be back|رد تلقائي|خارج المكتب|في إجازة|اجازة/i;
const INTEREST = [
  ['Not now', /not (interested|at this time|this year|a fit|in a position)|fall(s)? outside|outside (of )?our (current )?(scope|focus|strategy|priorities|plan)|(does not|doesn'?t|do not|don'?t) (align|fit|match)|not (align|aligned) with|regret to|no budget|budget (is )?(already )?(allocated|closed|exhausted)|unfortunately|we (will|must|have to) (pass|decline)|decline|unable to|can'?t (support|sponsor)|maybe next year|مش (مهتمين|مناسب|السنة دي)|للأسف|نعتذر|لا نستطيع|الميزانية/i],
  ['Interested', /interest|(further|to) discuss|discuss (the |a |this )?(potential |possible )?(collaboration|partnership|sponsorship|opportunity)|let'?s (talk|meet|schedule)|happy to (discuss|meet|connect|talk)|please (share|send)|send (us |me )?(the |more )?(deck|details|proposal|pack|package|info)|book a (call|meeting)|available (on|for|next)|set up a (call|meeting)|sounds (good|great)|we('d| would) (love|like) to|مهتم|ابعت(وا)?( لنا| لي)? (التفاصيل|الباكدج|العرض)|نحدد (ميعاد|موعد)|نتقابل|نتكلم/i],
  ['Maybe', /later|next (quarter|month)|forward(ed)? (this |it )?to|loop(ing)? in|colleague|right person|get back to you|review (it|this|internally)|let me check|more information|question|كمان شوية|هنرجعلك|هنراجع|زميل/i],
];
function replyTag(r) { const t = `${r.subject} ${r.snippet}`; if (r.auto || AUTO_RE.test(t)) return 'Auto-reply'; for (const [k, re] of INTEREST) if (re.test(t)) return k; return 'Maybe'; }
const clean = (t) => String(t).replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/[|"\n\r]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 200);
// Latest reply saved in the note: { tag, date, text }
function lastReply(c) { const m = [...cn(c).matchAll(/Reply \((Interested|Maybe|Not now|Auto-reply)\) on (\d{4}-\d{2}-\d{2}): ([^|]*)/g)]; const l = m[m.length - 1]; return l ? { tag: l[1], date: new Date(l[2]), text: cleanReply(l[3]) || l[3].trim() } : null; }
const REPLY_C = { Interested: ['#E3F3E8', '#1F6B3A'], Maybe: ['#FBF3E2', '#7A4B00'], 'Not now': ['#FBE3DF', '#8A2A1F'], 'Auto-reply': ['#EEF0F0', '#4B5457'] };
let checkingReplies = false;
setTimeout(() => checkReplies(true), 30000); setInterval(() => checkReplies(true), 3 * 60 * 1000);
async function checkReplies(silent) {
  if (checkingReplies || !S.tabs || !S.user) return; checkingReplies = true;
  const aiFresh = [];
  try {
    const pool = silent ? [...PROJECTS.flatMap((p) => contactsOf(p)), ...legSent()] : contactsOf(projById(S.pid));
    // Only people I emailed: the reply lands in my Gmail
    const mine = pool.filter((x) => ['اتبعت', 'رد', 'مهتم'].includes(x.status) && history(x).some((h) => h.by === S.user.email));
    if (!mine.length) { if (!silent) toast('No emails sent from your account to check yet.'); return; }
    if (!silent) toast('Checking Gmail for replies…');
    const inbox = async (list, acct) => {
      const em = [...new Set(list.filter((x) => !x.noEmail).map((x) => x.email))]; const sent = list.filter((x) => x.status === 'اتبعت' && !x.noEmail).map((x) => x.email);
      if (!em.length || (acct === 'olo' && !S.olo)) return { r: [], b: [] };
      return { r: await W.replies(em, acct), b: sent.length ? await W.bounces(sent, acct) : [] };
    };
    const a1 = await inbox(mine.filter((x) => x.p.id !== 'olo')); const a2 = await inbox(mine.filter((x) => x.p.id === 'olo'), 'olo');
    const replies = [...a1.r, ...a2.r]; const bounced = [...a1.b, ...a2.b];
    const today = new Date().toISOString().slice(0, 10);
    let real = 0, auto = 0; const newR = [], newB = [];
    for (const x of mine) {
      if (bounced.includes(x.email.toLowerCase()) && !/BOUNCED/.test(cn(x))) { await setRow({ tab: x.p.tab, row: x.row, email: x.email, status: x.status, base: x.note, note: `${x.note} | BOUNCED ${today}` }); newB.push(x); continue; }
      const since = (sentDate(x) || history(x).slice(-1)[0]?.date || new Date(0)).getTime();
      const iso = (t) => new Date(t).toISOString().slice(0, 10);
      const seen = lastReply(x) ? iso(lastReply(x).date) : '';
      // 0.1.37: a reply saved by an older version as just "Dear @" is read again from Gmail, so its text and tag come out right.
      const broken = !!lastReply(x) && lastReply(x).tag !== 'Auto-reply' && (lastReply(x).text.length < 15 || /^(dear|hi|hello|hey)\b[\s@.,:]*$/i.test(lastReply(x).text));
      const fresh = replies.filter((r) => r.email === x.email.toLowerCase() && r.date >= since && (iso(r.date) > seen || (iso(r.date) === seen && broken && replyTag(r) !== 'Auto-reply') || (lastReply(x)?.tag === 'Auto-reply' && iso(r.date) === seen && replyTag(r) !== 'Auto-reply'))).sort((p, q) => p.date - q.date);
      if (!fresh.length) continue;
      const pick = [...fresh].reverse().find((r) => replyTag(r) !== 'Auto-reply') || fresh[fresh.length - 1];
      const tag = replyTag(pick); const day = iso(pick.date);
      const to = history(x).slice(-1)[0]?.by || S.user.email;
      const rtxt = cleanReply(pick.snippet) || clean(pick.snippet), rfrom = pick.from && !/\(from \S+@/.test(rtxt) ? ` (from ${pick.from})` : '';
      const note = `${x.note} | Reply (${tag}) on ${day}: ${rtxt}${rfrom}${tag === 'Auto-reply' ? '' : ` | Replied to ${to} on ${day}`}`;
      const status = tag !== 'Auto-reply' && x.status === 'اتبعت' ? 'رد' : x.status;
      await setRow({ tab: x.p.tab, row: x.row, email: x.email, status, base: x.note, note });
      if (tag === 'Auto-reply') auto++; else { real++; newR.push(x); }
      if (tag !== 'Auto-reply' && !x.p.lg) aiFresh.push({ y: x, id: pick.id, acct: x.p.id === 'olo' ? 'olo' : undefined });
    }
    if (real || auto || newB.length) await sync(true);
    const bSay = newB.length ? `${newB.length === 1 ? 'An email bounced and moved to Needs review' : `${newB.length} emails bounced and moved to Needs review`}: ${sayWhere(newB)}` : '';
    if (real) toast(`${real === 1 ? 'New reply from ' : `${real} new replies: `}${sayWhere(newR)}${auto ? ` (${auto} auto-repl${auto === 1 ? 'y' : 'ies'} ignored)` : ''}.${bSay ? ` ${bSay}.` : ''}`, 14000, () => openPlace(newR));
    else if (bSay) toast(`${bSay}.`, 14000, () => openPlace(newB, 'review'));
    else if (!silent) toast(auto ? 'Only auto-replies (out of office) so far — still waiting.' : 'No replies yet.', 5000);
  } catch (err) {
    // 0.1.37: an automatic check that fails says so (at most once every 30 minutes), instead of stopping without a word.
    if (!silent || !S.replyErrAt || Date.now() - S.replyErrAt > 30 * 60 * 1000) { S.replyErrAt = Date.now(); toast(`Checking replies failed: ${err.message}`, 8000); }
  } finally { checkingReplies = false; aiSweep(aiFresh); }
}
// ---------- 0.1.40: replies read by AI ----------
// Gemini reads the whole reply: the tag, what they ask for, a suggested answer and the project file that fits.
// All of it is kept in the sheet, columns L to O, so Orion can read it and write موافق or مرفوض in column O.
// Nothing goes out by itself: an answer is sent when someone presses Send here, or when column O says موافق.
const AI_ST = { wait: 'مستني موافقة', ok: 'موافق', no: 'مرفوض', going: 'بيتبعت', sent: 'اتبعت' };
const AI_MISSING = 'مش موجود في فولدر المشروع:';
const AI_C = { [AI_ST.wait]: ['#FBF3E2', '#7A4B00', 'Waiting for approval'], [AI_ST.ok]: ['#E3F3E8', '#1F6B3A', 'Approved'], [AI_ST.no]: ['#FBE3DF', '#8A2A1F', 'Rejected'], [AI_ST.going]: ['#EEF2F8', '#2E58A6', 'Sending…'], [AI_ST.sent]: ['#E3EBF8', '#1F3F7A', 'Sent'] };
// 0.1.43: the AI columns are found by their header names in each tab (like the Apps Script does), not by fixed letters,
// because some tabs have extra columns before them (SeaPerch North Africa: L and M hold the old ratings).
const AI_HEAD = ['الطلب', 'الرد المقترح', 'الملف المقترح', 'حالة الموافقة', 'تاريخ الرد'];
const AI_COLS = new WeakMap();
function aiCols(tab) {
  const rows = S.tabs?.[tab] || []; const head = rows[0] || [];
  let c = AI_COLS.get(head); if (c) return c;
  c = AI_HEAD.map((h) => head.findIndex((v) => String(v || '').trim() === h));
  if (c.slice(0, 4).every((i) => i < 0)) c = [11, 12, 13, 14, -1]; // a tab with no AI columns yet: where the first write puts them
  AI_COLS.set(head, c); return c;
}
// 0.1.44: an answer left on "sending" (the app closed at that moment) goes back to waiting for approval after 15 minutes,
// so its Send button works again. The first time this computer saw it on "sending" is kept on this computer.
const GOING_KEY = 'wasel.goingSince';
function goingStale(y) {
  let m = {}; try { m = JSON.parse(localStorage.getItem(GOING_KEY) || '{}'); } catch {}
  const k = `${y.p.tab}|${y.row}`; if (!m[k]) { m[k] = Date.now(); try { localStorage.setItem(GOING_KEY, JSON.stringify(m)); } catch {} }
  return Date.now() - m[k] > 15 * 60 * 1000;
}
const aiOf = (y) => { const r = (S.tabs?.[y.p.tab] || [])[y.row - 1] || []; const c = aiCols(y.p.tab); const v = (i) => (c[i] >= 0 ? String(r[c[i]] || '') : ''); const o = { request: v(0).trim(), reply: v(1), file: v(2).trim(), approval: v(3).trim(), replyAt: v(4).trim() }; if (o.approval === 'بيتبعت' && goingStale(y)) { o.approval = 'مستني موافقة'; o.stale = true; } return o; };
// Keeps this computer's copy of the sheet in step after a write, by header name.
function aiPut(y, k, val) { const row = (S.tabs?.[y.p.tab] || [])[y.row - 1]; const i = aiCols(y.p.tab)[{ request: 0, reply: 1, file: 2, approval: 3, replyAt: 4 }[k]]; if (row && i >= 0) row[i] = val; }
// 0.1.43: the suggested file is written as its Drive link (GIE projects). A file name still works, and so does a link
// Orion writes, as long as the file sits in the project's folder (Application > Wasel > PDF > project).
const driveIdOf = (v) => { const m = String(v || '').match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:[^#]*&)?id=)([\w-]{10,})/); return m ? m[1] : ''; };
const driveLink = (id) => `https://drive.google.com/file/d/${id}/view`;
// What a file cell should say for a file name from the project's list: the link, or the name for 3olomngy (its files aren't on Drive).
function fileCell(p, name, list) { if (!name || p.id === 'olo' || name.startsWith(AI_MISSING)) return name || ''; const f = (list || []).find((z) => z.name === name); return f && f.id ? driveLink(f.id) : name; }
// The name to show for a file cell (a link shows its file's name when the file is in the project's folder).
function fileLabel(p, v) { const id = driveIdOf(v); if (!id) return v || ''; const f = ((PFILES[p.id] || {}).list || []).find((z) => z.id === id); return f ? f.name : 'Drive file'; }
// Whose Gmail the reply came to: that Wasel reads it and answers it.
const replyTo = (y) => { const m = [...cn(y).matchAll(/Replied to (\S+?) on /g)]; return m.length ? m[m.length - 1][1] : history(y).slice(-1)[0]?.by || ''; };
const myBox = (y) => (y.p.id === 'olo' ? S.olo?.email || '' : S.user?.email || '').toLowerCase();
const isMine = (y) => { const to = replyTo(y).toLowerCase(); const me = myBox(y); return !!me && (to === me || (y.p.id !== 'olo' && (S.sendas || []).some((a) => a.email.toLowerCase() === to))); };
// The project's files on Drive (Application > Wasel > PDF > project). 3olomngy uses the files set in Settings.
const PFILES = {};
async function projectFiles(p) {
  const c = PFILES[p.id]; if (c && Date.now() - c.at < 10 * 60 * 1000) return c.list;
  try {
    const list = p.id === 'olo' ? (await W.oloFiles()).map((f) => ({ name: f.name, olo: true })) : await W.driveFiles({ pid: p.id, name: p.name, tab: p.tab });
    PFILES[p.id] = { at: Date.now(), list: list || [] }; return PFILES[p.id].list;
  } catch { return c ? c.list : []; }
}
async function fileData(p, name) {
  name = String(name || '').trim();
  if (!name || name.startsWith(AI_MISSING)) return null;
  if (p.id === 'olo') { const f = (await W.oloFileData()).find((z) => z.name === name); if (!f) throw new Error(`The file "${name}" is not in the 3olomngy files (Settings).`); return f; }
  // 0.1.43: a Drive link (written by Wasel or by Orion). The Apps Script only hands over files inside the project folders.
  const id = driveIdOf(name);
  if (id) { try { return await W.driveFile(id); } catch (err) { throw new Error(/not found|no item|access denied/i.test(err.message) ? 'The linked file is not in the project\'s folder on Drive (Application > Wasel > PDF). Put it there first.' : err.message); } }
  let f = (await projectFiles(p)).find((z) => z.name === name);
  if (!f) { delete PFILES[p.id]; f = (await projectFiles(p)).find((z) => z.name === name); } // a file added in the last 10 minutes
  if (!f) throw new Error(`The file "${name}" is no longer in the project's Drive folder.`);
  return W.driveFile(f.id);
}
const textHtml = (t) => String(t || '').trim().split(/\n\s*\n/).map((para) => `<p>${esc(para.trim()).replace(/\n/g, '<br>')}</p>`).join('');
let aiBusy = false; const aiQueue = []; const aiTried = new Set();
// The same row again after a sync (by its row number, so a judge row stays the judge row).
const rowAt = (y) => contactsOf(projById(y.p.id) || y.p).find((z) => z.row === y.row && z.email.toLowerCase() === y.email.toLowerCase());
// After a reply check: new replies first, then (once) every older reply that has no suggestion yet.
async function aiSweep(fresh) {
  for (const f of fresh || []) if (!aiQueue.some((q) => q.y.p.id === f.y.p.id && q.y.row === f.y.row)) aiQueue.push(f);
  if (aiBusy || !S.tabs || !S.user) return; aiBusy = true;
  const doneY = []; let done = 0;
  try {
    const st = await W.aiStatus().catch(() => ({ on: false }));
    if (st.on) {
      // The one-time pass over replies that came before 0.1.40 (and any that were missed): rows with a reply and an empty column O.
      const backfill = async () => {
        const old = PROJECTS.flatMap((p) => contactsOf(p)).filter((y) => !isTestRow(y) && !y.bounced && lastReply(y) && lastReply(y).tag !== 'Auto-reply' && !aiOf(y).approval && !aiTried.has(`${y.p.id}|${y.row}`) && (isMine(y) || isOwner()));
        const mineL = old.filter(isMine);
        const ids = {};
        for (const acct of ['', 'olo']) {
          const em = [...new Set(mineL.filter((y) => (y.p.id === 'olo') === (acct === 'olo')).map((y) => y.email))];
          if (!em.length || (acct === 'olo' && !S.olo)) continue;
          try { for (const r of await W.replies(em, acct || undefined)) if (!r.auto && (!ids[r.email] || r.date > ids[r.email].date)) ids[r.email] = r; } catch {}
        }
        for (const y of old.slice(0, 60)) { const r = isMine(y) ? ids[y.email.toLowerCase()] : null; aiQueue.push({ y, id: r && r.date >= lastReply(y).date.getTime() - 864e5 ? r.id : '', acct: y.p.id === 'olo' ? 'olo' : undefined }); }
      };
      // New replies first, then the older ones in the same pass.
      for (let pass = 0; pass < 2; pass++) {
        if (pass === 1) { if (aiQueue.length) break; await backfill(); }
        let off = false;
        while (aiQueue.length) {
          const j = aiQueue.shift(); const y = rowAt(j.y) || j.y; aiTried.add(`${y.p.id}|${y.row}`);
          if ((await aiRead(y, j)) === null) { aiQueue.unshift(j); aiTried.delete(`${y.p.id}|${y.row}`); off = true; break; } // the AI is off for now (limit used up)
          done++; doneY.push(y);
        }
        if (off) break;
      }
    }
    // Orion's approvals arrive in the sheet: read it again before sending them.
    try { S.tabs = await loadTabs(); IDX = null; if (document.activeElement?.id !== 'aireply') render(); } catch {}
    await aiTidyPending();
    await aiSendApproved();
  } catch (err) { console.warn('ai', err); }
  finally { aiBusy = false; }
  if (done) { await sync(true); toast(`${done === 1 ? 'A suggested reply is' : `${done} suggested replies are`} ready: ${sayWhere(doneY)}.`, 12000, () => openPlace(doneY)); }
}
// 0.1.43: a reply that was already answered by hand (from Gmail) gets no suggested answer, and an approved answer
// isn't sent on top of it. Checked in the Gmail that got the reply: the latest real reply, then anything we sent after it.
const acctOf = (y) => (y.p.id === 'olo' ? 'olo' : undefined);
async function latestReplyAt(y) { const r = await W.replies([y.email], acctOf(y)); let t = 0; for (const z of r || []) if (!z.auto && z.date > t) t = z.date; return t; }
async function answeredByHand(y) {
  if (!isMine(y) || /^tel:/.test(y.email)) return false;
  const at = await latestReplyAt(y); if (!at) return false;
  return W.answered({ email: y.email, since: at, acct: acctOf(y) });
}
// Marks the row as answered: no suggestion waits for approval, so Orion has nothing to approve twice.
async function markAnswered(y) {
  const note = String(((S.tabs[y.p.tab] || [])[y.row - 1] || [])[9] || y.note);
  await W.setAi({ tab: y.p.tab, row: y.row, email: y.email, fields: { reply: '', file: '', approval: AI_ST.sent, ...(replyDay(y) ? { replyAt: replyDay(y) } : {}) }, note: `${note}${note ? ' | ' : ''}Answered by hand in Gmail (no suggested answer sent), seen by ${S.user?.email} on ${today10()}` });
  aiPut(y, 'reply', ''); aiPut(y, 'file', ''); aiPut(y, 'approval', AI_ST.sent);
}
// The day of the latest reply, exactly as the note has it (yyyy-mm-dd).
const replyDay = (y) => { const r = lastReply(y); return r && !isNaN(r.date) ? r.date.toISOString().slice(0, 10) : ''; };
// Reads one reply. Returns true when the suggestion is saved, false when skipped, null when the AI can't answer now.
async function aiRead(y, j) {
  const lr = lastReply(y); if (!lr || lr.tag === 'Auto-reply') return false;
  if (aiOf(y).approval === AI_ST.going) return false;
  let text = '';
  if (j.id) { try { text = await W.mailText(j.id, j.acct); } catch {} }
  if (!text) text = lr.text || '';
  if (text.trim().length < 3) return false;
  try { if (await answeredByHand(y)) { await markAnswered(y); return false; } } catch (err) { console.warn('answered check', err); }
  const flist = await projectFiles(y.p); const files = flist.map((f) => f.name);
  const o = await W.aiClassify({ project: y.p.name, hint: [y.p.hint, y.p.highlight].filter(Boolean).join('. '), side: sideOf(y), name: y.name, first: firstName(y.name), role: y.role, org: cleanOrg(y.org) || y.org, text, files, me: y.p.id === 'olo' ? 'Mohammad Essam' : S.user?.name || '', olo: y.p.id === 'olo' }).catch(() => null);
  if (!o) return null;
  const file = o.file ? fileCell(y.p, o.file, flist) : o.missing ? `${AI_MISSING} ${o.missing}` : '';
  // The tag follows the AI, unless someone set it by hand after this reply.
  const note = String(((S.tabs[y.p.tab] || [])[y.row - 1] || [])[9] || y.note);
  const i = note.lastIndexOf('Reply (');
  let nextNote = null, status = y.status;
  if (i >= 0 && !/Tag set to /.test(note.slice(i)) && o.tag !== lr.tag) {
    nextNote = note.slice(0, i) + note.slice(i).replace(/^Reply \((Interested|Maybe|Not now)\)/, `Reply (${o.tag})`);
    status = o.tag === 'Interested' && history(y).length ? 'مهتم' : y.status === 'مهتم' ? 'رد' : y.status;
  }
  if (nextNote !== null && status !== y.status) await setRow({ tab: y.p.tab, row: y.row, email: y.email, status, note: nextNote });
  await W.setAi({ tab: y.p.tab, row: y.row, email: /^tel:/.test(y.email) ? '' : y.email, fields: { request: o.request || 'مفيش طلب', reply: o.reply, file, approval: AI_ST.wait, replyAt: replyDay(y) }, ...(nextNote !== null && status === y.status ? { note: nextNote } : {}) });
  return true;
}
// 0.1.44: when a colleague answered for the person, the reply line ends with "(from colleague@…)": the answer goes to them.
function replyFromAddr(y) { const m = [...cn(y).matchAll(/Reply \((?:Interested|Maybe|Not now)\) on \d{4}-\d{2}-\d{2}: ([^|]*)/g)]; const l = m[m.length - 1]; const f = l && l[1].match(/\(from ([^\s()]+@[^\s()]+)\)\s*$/); return f ? f[1] : ''; }
// Sends one suggested answer in the same conversation, with the file. by: 'me' (Send pressed) or 'orion' (column O said موافق).
async function aiSend(y, edit, by) {
  const a = aiOf(y); const reply = edit && edit.reply !== undefined ? edit.reply : a.reply; const file = edit && edit.file !== undefined ? edit.file : a.file;
  if (!reply.trim()) throw new Error('The reply is empty.');
  const base = { tab: y.p.tab, row: y.row, email: y.email };
  // 0.1.43: answered by hand in Gmail since the reply came: nothing more goes out.
  if (await answeredByHand(y).catch(() => false)) { await markAnswered(y); throw new Error('ALREADY_ANSWERED'); }
  await W.setAi({ ...base, fields: { reply, file: file || '', approval: AI_ST.going }, expect: by === 'orion' ? [AI_ST.ok] : [a.stale ? AI_ST.going : a.approval] });
  let att = null;
  try {
    att = await fileData(y.p, file);
    const to = replyTo(y); const alias = y.p.id !== 'olo' && to && to.toLowerCase() !== (S.user?.email || '').toLowerCase() ? (S.sendas || []).find((z) => z.email.toLowerCase() === to.toLowerCase()) : null;
    await W.send({ to: replyFromAddr(y) || y.email, subject: `Re: ${y.p.name}`, html: emailHtml(withSig(textHtml(reply), [y.p.id])), ...(att ? { attachment: att } : {}), reply: true, ...(y.p.id === 'olo' ? { acct: 'olo', ...(oloCc() ? { cc: oloCc() } : {}) } : alias ? { from: alias.email, fromName: alias.name || '' } : {}) });
  } catch (err) {
    await W.setAi({ ...base, fields: { approval: by === 'orion' ? AI_ST.ok : a.approval || AI_ST.wait } }).catch(() => {});
    throw err;
  }
  const note = String(((S.tabs[y.p.tab] || [])[y.row - 1] || [])[9] || y.note);
  await W.setAi({ ...base, fields: { approval: AI_ST.sent }, note: `${note}${note ? ' | ' : ''}Answer sent by ${S.user?.email}${by === 'orion' ? ' (approved in the sheet)' : ''}${att && att.name ? ` with ${att.name}` : ''} on ${today10()}` });
}
// 0.1.43: once per Wasel session, suggestions still waiting for approval are checked against Gmail: one answered by hand
// since the reply is closed, so Orion never approves a second answer. Rows with a suggestion and no reply day get it.
const aiChecked = new Set();
async function aiTidyPending() {
  const rows = PROJECTS.flatMap((p) => contactsOf(p)).filter((y) => !isTestRow(y) && isMine(y) && !aiChecked.has(`${y.p.id}|${y.row}`) && aiOf(y).approval);
  const closed = [];
  for (const y of rows.slice(0, 40)) {
    aiChecked.add(`${y.p.id}|${y.row}`);
    const a = aiOf(y);
    try {
      if (a.approval === AI_ST.wait && (await answeredByHand(y))) { await markAnswered(y); closed.push(y); continue; }
      if (!a.replyAt && replyDay(y)) { await W.setAi({ tab: y.p.tab, row: y.row, email: y.email, fields: { replyAt: replyDay(y) } }); aiPut(y, 'replyAt', replyDay(y)); }
    } catch (err) { console.warn('ai tidy', err); if (isLimitErr(err.message)) break; }
  }
  if (closed.length) toast(`${closed.length === 1 ? 'Suggested answer' : `${closed.length} suggested answers`} closed, you had already answered in Gmail: ${sayWhere(closed)}.`, 12000, () => openPlace(closed));
}
// Answers approved in the sheet (Orion writes موافق) go out from the Wasel whose Gmail got the reply.
const aiFailedAt = {};
async function aiSendApproved() {
  const rows = PROJECTS.flatMap((p) => contactsOf(p)).filter((y) => aiOf(y).approval === AI_ST.ok && isMine(y) && !(aiFailedAt[`${y.p.id}|${y.row}`] > Date.now() - 30 * 60 * 1000));
  const sentA = [], handA = [];
  for (const y of rows) {
    try { await aiSend(y, null, 'orion'); sentA.push(y); }
    catch (err) { aiFailedAt[`${y.p.id}|${y.row}`] = Date.now(); if (err.message === 'ALREADY_ANSWERED') { handA.push(y); continue; } if (!/^APPROVAL_CHANGED/.test(err.message)) toast(`Approved answer not sent to ${whoAt(y)}: ${err.message}`, 12000, () => openPlace([y])); if (isLimitErr(err.message)) break; }
  }
  if (sentA.length || handA.length) await sync(true);
  const n = sentA.length, hand = handA.length;
  if (n || hand) toast(`${n ? `${n === 1 ? 'Approved answer sent to ' : `${n} approved answers sent: `}${sayWhere(sentA)}.` : ''}${n && hand ? ' ' : ''}${hand ? `${hand === 1 ? 'Approved answer' : `${hand} approved answers`} not sent, already answered by hand in Gmail: ${sayWhere(handA)}.` : ''}`, 12000, () => openPlace(n ? sentA : handA));
}
// Status rules: "Sent" only comes from a real send in Wasel; reply/interest only after a recorded send;
// a recorded send can't be undone (except the test row).
function statusBlock(c, k) {
  const h = history(c);
  if (k === 'اتبعت') return 'Set automatically when the email goes out from Wasel';
  if (k === 'لسه متبعتلوش') return h.length && !/TEST ROW/.test(String(c.note)) ? `Already emailed by ${h[h.length - 1].who} on ${fmtDate(h[h.length - 1].date)} — can't be undone` : '';
  return h.length ? '' : 'Send the email from Wasel first';
}
// Sends plus manual status marks, in order, for the Contact history panel.
function timeline(c) { return [...cn(c).matchAll(/(Answer sent|Sent|Follow-up|Replied|Marked [A-Za-z]+(?: [a-z]+)?) (?:by|to) (\S+?)(?: \(approved in the sheet\))?(?: with [^|]*?)? on (\d{4}-\d{2}-\d{2})/g)].map((m) => ({ type: m[1], by: m[2], who: m[2] === S.user?.email ? 'You' : shortName(m[2]), date: new Date(m[3]) })); }
const lastTouch = (c) => { const h = history(c); return h.length ? h[h.length - 1] : null; };
const followUps = (c) => (cn(c).match(/Follow-up by/g) || []).length;
const followUpDue = (c) => { const d = sentDate(c); return !!d && daysAgo(d) >= FOLLOW_UP_DAYS && !replyAnywhere(c) && !/Auto follow-up planned/.test(cn(c)); };

async function sync(silent) {
  // 0.1.44: the check every 3 minutes redraws only when the sheet changed, and never while an email is open.
  if (!silent) { S.loading = true; render(); }
  let changed = true;
  try {
    if (!S.lg.quick) legQuick(); await legAccess(); const tabs = await W.loadData(); const sig = JSON.stringify(tabs); changed = sig !== S.tabsSig; S.tabsSig = sig;
    if (await legRefresh()) changed = true;
    S.tabs = tabs;
    S.lastSync = new Date();
    if (S.gsig === undefined) W.signature().then((v) => { S.gsig = v || ''; render(); }).catch(() => { S.gsig = ''; });
    if (S.sendas === undefined) W.sendAs().then((v) => { S.sendas = v || []; render(); }).catch(() => { S.sendas = []; });
    if (!silent) toast('Synced.');
  } catch (e) {
    if (e.message === 'NO_SHEET') { S.view = 'settings'; toast('Add the data bridge link to start.'); }
    else if (e.message === 'NOT_SIGNED_IN') { S.user = null; S.view = 'login'; }
    else toast('Sync failed: ' + e.message, 6000);
  }
  S.loading = false; if (!silent || (changed && !S.compose)) render();
}

// ---------- layout pieces ----------
function topbar(active, crumb) {
  if (S.view === 'legacy' && S.lg.page === 'dash') active = 'dashboard';
  const c = S.country;
  // 0.1.54: the menu is the groups themselves. The country switch comes only after a group is chosen, and each group has its own Dashboard inside.
  const G = S.view === 'legacy' ? 'L' : S.group, inG = isOloUser() || (!!G && ['country', 'projects', 'project', 'dashboard', 'list', 'legacy'].includes(S.view));
  const nav = isOloUser() ? [['dashboard', 'Dashboard'], ['projects', 'Projects']].map(([v, l]) => `<button class="navlink ${active === v ? 'on' : ''}" data-go="${v}">${l}</button>`).join('')
    : `<button class="navlink ${S.view === 'start' ? 'on' : ''}" data-go="start">Home</button>` + GROUPS.filter(([k]) => sees(k)).map(([k, , side]) => `<button class="navlink ${inG && G === (side || 'L') ? 'on' : ''}" data-l="group" data-v="${k}">${side ? SEC_ONE[side][0] : 'Legacy'}</button>`).join('');
  const sw = ['EG', 'AE'].map((k) => `<button data-country="${k}" class="mono" style="height:28px;padding:0 10px;border-radius:7px;border:none;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;${c === k ? 'background:#fff;color:#1E2426;box-shadow:0 1px 2px rgba(0,0,0,.08)' : 'background:none;color:#6B7477'}">${flag(k, 16, 11)}${k}</button>`).join('');
  const time = S.lastSync ? S.lastSync.toTimeString().slice(0, 5) : '--:--';
  const initials = (S.user?.name || S.user?.email || '?').split(/\s+/).map((x) => x[0]).slice(0, 2).join('').toUpperCase();
  return `<header style="height:64px;flex-shrink:0;background:#fff;border-bottom:1px solid #E3E6E7;display:flex;align-items:center;justify-content:space-between;padding:0 24px">
<div style="display:flex;align-items:center;gap:14px;min-width:0">
<a data-go="${homeView()}" class="brand" style="display:flex;align-items:center;gap:10px;color:#1E2426">${logoMark(34)}${wordmark(20)}</a>
${!inG ? '' : `<span style="color:#B5BCBE">/</span><a ${S.view === 'legacy' ? 'data-l="page" data-v=""' : 'data-go="projects"'} style="color:#4B5457;font-size:14px;display:flex;align-items:center;gap:8px;cursor:pointer">${flag(c, 18, 12)}${REGION[c].name === 'United Arab Emirates' ? 'UAE' : 'Egypt'}</a>`}
${crumb ? `<span style="color:#B5BCBE">/</span><span style="font-size:14px;font-weight:600;white-space:nowrap">${esc(crumb)}</span>` : ''}
</div>
<nav style="display:flex;gap:4px">${nav}</nav>
<div style="display:flex;align-items:center;gap:12px">
${S.manualUpdate ? `<a class="btn btn-d" style="height:32px;font-size:13px;background:#2FA36B" href="${esc(S.manualUpdate.url)}" target="_blank" title="Download, open it, and drag Wasel to Applications">Download update · ${esc(S.manualUpdate.version)}</a>` : ''}
${S.update ? `<button class="btn btn-d" style="height:32px;font-size:13px;background:#2FA36B" data-action="install" title="Wasel closes, installs ${esc(S.update)} and opens again by itself">Restart to update · ${esc(S.update)}</button>` : ''}
${inG ? `<span class="seg" style="padding:3px">${sw}</span>` : ''}
<button data-action="sync" title="Sync now" class="syncbtn" style="display:flex;align-items:center;gap:8px;font-size:12px;color:#4B5457;background:none;border:none"><span class="led ${S.loading ? 'busy' : ''}"></span><span class="${S.loading ? 'spin' : 'spinhover'}" style="display:flex">${SYNC}</span><span class="mono">${S.loading ? 'SYNCING…' : 'SYNCED ' + time}</span></button>
<button data-go="settings" title="${esc(S.user?.email || '')}" style="width:34px;height:34px;border-radius:50%;background:#2E58A6;color:#fff;border:none;font-size:13px;font-weight:600;overflow:hidden;padding:0">${S.user?.picture ? `<img src="${esc(S.user.picture)}" style="width:100%;height:100%" alt="">` : initials}</button>
</div></header>`;
}

// ---------- views ----------
// A network of all projects (not tied to one country): project icons linked to a central hub.
// Login network: every project as a matching line icon in its own color, linked to the Wasel hub.
// Every 2 seconds a signal runs from the hub to one project, which lights up and shows its name.
function projectNetwork() {
  const W2 = 560, H2 = 370, cx = 280, cy = 175, n = PROJECTS.length, step = 2, cycle = n * step;
  const nodes = PROJECTS.map((p, i) => { const ang = (i / n) * Math.PI * 2 - Math.PI / 2; return { p, i, x: cx + Math.cos(ang) * 222, y: cy + Math.sin(ang) * 130 }; });
  const links = nodes.map(({ p, i, x, y }) => `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#2A3639" stroke-width="1.2"/>
<line class="pnsig" x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="${PCOLOR[p.id]}" stroke-width="2.2" stroke-linecap="round" pathLength="100" style="animation-delay:${i * step}s;animation-duration:${cycle}s"/>`).join('');
  const tiles = nodes.map(({ p, i, x, y }) => `<div class="pntile" style="position:absolute;left:${(x / W2) * 100}%;top:${(y / H2) * 100}%;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:5px;animation-delay:${i * step}s;animation-duration:${cycle}s">${logo(p, 52)}<span class="pnname" style="font-size:10.5px;color:#9AA3A6;white-space:nowrap">${esc(p.name.replace(' Challenge', ''))}</span></div>`).join('');
  return `<div style="position:relative;width:100%;height:100%"><svg width="100%" height="100%" viewBox="0 0 ${W2} ${H2}" preserveAspectRatio="none" aria-hidden="true" style="position:absolute;inset:0">${links}
<circle cx="${cx}" cy="${cy}" r="44" fill="none" stroke="#E0A940" stroke-opacity=".18" class="hub-ring"/></svg>
<div style="position:absolute;left:50%;top:${(cy / H2) * 100}%;transform:translate(-50%,-50%)">${logoMark(56)}</div>${tiles}</div>`;
}
function vLogin() {
  const caps = CAPTIONS.map((c) => `<div class="cap sg" style="font-size:44px;line-height:1.08;font-weight:700;letter-spacing:-1.4px;max-width:560px">${esc(c)}</div>`).join('');
  const google = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.2a5.3 5.3 0 0 1-2.3 3.5v2.9h3.7c2.2-2 3.4-5 3.4-8.5z"/><path fill="#34A853" d="M12 23.5c3.1 0 5.7-1 7.6-2.8l-3.7-2.9c-1 .7-2.3 1.1-3.9 1.1-3 0-5.5-2-6.4-4.7H1.8v3a11.5 11.5 0 0 0 10.2 6.3z"/><path fill="#FBBC05" d="M5.6 14.2a6.9 6.9 0 0 1 0-4.4v-3H1.8a11.5 11.5 0 0 0 0 10.4z"/><path fill="#EA4335" d="M12 4.8c1.7 0 3.2.6 4.4 1.7l3.3-3.3A11.5 11.5 0 0 0 1.8 6.8l3.8 3C6.5 6.9 9 4.8 12 4.8z"/></svg>';
  return `<div style="flex:1;display:flex;overflow:hidden;background:#fff">
<section style="width:54%;background:#151B1D;color:#fff;position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;padding:52px 60px 26px">
<svg width="100%" height="100%" style="position:absolute;inset:0;opacity:.5" aria-hidden="true"><defs><pattern id="d" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#2C3639"/></pattern></defs><rect width="100%" height="100%" fill="url(#d)"/>
<path class="trace" d="M0 610 H300 V500 H540 V360 H900" stroke="#2E58A6" stroke-width="1.5" fill="none"/><path class="trace" d="M0 680 H220 V580 H470 V450 H900" stroke="#E0A940" stroke-width="1.2" fill="none"/></svg>
<div style="position:relative;display:flex;align-items:center;gap:12px">${logoMark(44)}${wordmark(26, '#fff', true)}<span class="mono" style="margin-left:6px;font-size:11px;color:#7E898C;border:1px solid #2C3639;border-radius:6px;padding:3px 8px">by GIE</span></div>
<div style="position:relative;display:flex;flex-direction:column;gap:22px;margin-top:56px">
<div style="position:relative;height:120px">${caps}</div>
<div style="display:flex;gap:38px"><div><div class="mono" style="font-size:26px;font-weight:600;color:#E0A940">${PROJECTS.length}</div><div class="label" style="color:#7E898C">Projects</div></div><div><div class="mono" style="font-size:26px;font-weight:600;color:#8FB3EA">100%</div><div class="label" style="color:#7E898C">Verified partners</div></div><div><div class="mono" style="font-size:26px;font-weight:600">Weekly</div><div class="label" style="color:#7E898C">Fresh data</div></div></div></div>
<div style="position:relative;flex:1;min-height:180px;display:flex;align-items:center;justify-content:center;margin:18px 0 10px"><div style="width:100%;max-width:540px;height:100%;max-height:340px">${projectNetwork()}</div></div>
<div style="position:relative;display:flex;align-items:center;gap:16px">
<span style="width:46px;height:2px;background:linear-gradient(90deg,#E0A940,transparent)"></span>
<div style="display:flex;flex-direction:column;gap:3px"><span class="mono" style="font-size:10.5px;letter-spacing:2.5px;color:#7E898C">DEVELOPED BY</span><span class="sg gold" style="font-size:24px;font-weight:700;letter-spacing:.3px">Ahmed Emad</span></div></div>
</section>
<section class="grid-bg" style="flex:1;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden">
<div style="position:absolute;width:520px;height:520px;border-radius:50%;background:radial-gradient(circle,rgba(46,88,166,.10),transparent 65%);top:50%;left:50%;transform:translate(-50%,-50%)"></div>
<div class="card" style="position:relative;width:420px;padding:36px;display:flex;flex-direction:column;gap:24px;box-shadow:0 24px 60px rgba(21,27,29,.10);border-top:3px solid #E0A940">
<img src="assets/gie.png" alt="Global Innovation & Entrepreneurship" style="width:220px" data-action="gielogo">
<div><h1 class="sg" style="margin:0 0 8px;font-size:30px;letter-spacing:-.6px">Welcome back</h1><p style="margin:0;font-size:14.5px;color:#4B5457;line-height:1.55">Sign in with your GIE Google account. A browser tab opens to confirm, then you're in.</p></div>
<button class="btn btn-s" style="height:52px;font-size:15px;border-radius:12px" data-action="signin" ${S.loading ? 'disabled' : ''}>${google}${S.loading ? 'Waiting for Google…' : 'Continue with Google'}</button>
${S.oloAsk && !S.oloShow ? `<div style="display:flex;gap:8px"><input id="olopin" type="password" inputmode="numeric" autocomplete="off" maxlength="12" class="input" style="height:44px" placeholder="Password" aria-label="Password"><button class="btn btn-s" style="height:44px" data-action="olopin">OK</button></div>` : ''}
${S.oloClient && oloShown() ? `<button class="btn btn-s" style="height:44px;font-size:13.5px;border-radius:12px;gap:10px" data-action="signin-olo" ${S.loading ? 'disabled' : ''}><img src="assets/logos/olo.png" alt="" style="width:20px;height:20px;object-fit:contain;border-radius:4px">Sign in as 3olomngy</button>` : ''}
<div style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;color:#6B7477;border-top:1px solid #EEF0F0;padding-top:18px">
<span style="display:flex;align-items:center;gap:8px"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6B7477" stroke-width="2" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>Only GIE accounts <span class="mono" style="color:#1E2426">gie.xyz · gie.ae</span></span>
<span style="display:flex;align-items:center;gap:6px;font-size:12px;color:#6B7477">${ic('shield', 14, '#1F6B3A')}Secured by Google Workspace</span></div>
</div></section></div>`;
}

function countStats(c) {
  const list = inSec(byCountry(c).flatMap(contactsOf)).filter((x) => !secOn() || !x.bounced);
  return { n: uniqCount(list), nw: uniqCount(list.filter((x) => x.isNew)), dm: dmCount(list), orgs: new Set(list.map((x) => x.org.toLowerCase().trim())).size };
}
function vCountry() {
  const grp = !isOloUser() && GROUPS.find((g) => g[2] === S.group);
  const card = (code) => {
    const r = REGION[code]; const st = countStats(code); const ps = byCountry(code);
    const icons = ps.map((p) => `<span title="${esc(p.name)}" style="width:36px;height:36px;border-radius:9px;background:#F4F5F5;border:1px solid #E3E6E7;display:flex;align-items:center;justify-content:center">${icon(p.id, 18, '#1E2426')}</span>`).join('');
    return `<div class="card brk lift" data-country="${code}" data-then="projects" style="width:540px;overflow:hidden;display:flex;flex-direction:column">
<div class="hero-grid" style="position:relative;height:220px;background-color:${r.bg};overflow:hidden"><div class="scan"></div>
<div class="art" style="position:absolute;right:-20px;bottom:-6px;width:560px;height:200px">${r.art}</div>
<div style="position:absolute;left:24px;top:22px;display:flex;align-items:center;gap:10px">${flag(code, 36, 24)}<span class="mono" style="font-size:11px;color:${r.acc};letter-spacing:1.5px;border:1px solid ${r.acc}55;border-radius:5px;padding:3px 8px">${code} · ${ps.length} ${ps.length === 1 ? 'PROJECT' : 'PROJECTS'}</span></div></div>
<div style="padding:24px 28px;display:flex;flex-direction:column;gap:18px">
<div style="display:flex;justify-content:space-between;align-items:center"><div><div class="sg" style="font-size:30px;font-weight:700;letter-spacing:-.8px">${r.name}</div>${r.sub ? `<div style="font-size:14px;color:#4B5457;margin-top:4px">${r.sub}</div>` : ''}</div>
<span style="width:44px;height:44px;border-radius:50%;background:#1E2426;display:flex;align-items:center;justify-content:center"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></div>
<div style="display:flex;gap:8px">${icons}</div>
<div style="display:flex;gap:32px;border-top:1px dashed #D5DADB;padding-top:16px"><div><div class="mono" style="font-size:22px;font-weight:600">${ps.length}</div><div class="label">Projects</div></div><div><div class="mono" style="font-size:22px;font-weight:600">${S.tabs ? fmtNum(st.n) : '—'}</div><div class="label">${secOn() ? SEC_ONE[S.group][0] : 'Total'}</div></div><div><div class="mono" style="font-size:22px;font-weight:600;color:#1F6B3A">${S.tabs ? fmtNum(secOn() && S.group !== 'sponsor' ? st.orgs : st.dm) : '—'}</div><div class="label">${secOn() && S.group !== 'sponsor' ? 'Organizations' : 'Decision-makers'}</div></div><div><div class="mono" style="font-size:22px;font-weight:600;color:#C28A1E">${S.tabs ? (st.nw ? '+' + st.nw : '0') : '—'}</div><div class="label">New this month</div></div></div>
</div></div>`;
  };
  return `<div class="grid-bg" style="flex:1;display:flex;flex-direction:column;overflow:auto">${topbar('', '')}
<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:34px;padding:24px">
<div style="text-align:center"><div class="label">${grp ? esc(grp[1]) + ' · ' : ''}Choose a region</div><h1 class="sg" style="margin:12px 0 8px;font-size:42px;letter-spacing:-1.2px">Where are we working today?</h1><p style="margin:0;font-size:16px;color:#4B5457">${grp && GROUP_D[grp[0]] ? GROUP_D[grp[0]] : ((n, k) => (k > 1 ? `${n} projects across ${k === 2 ? 'two' : k} countries. Switch any time from the top bar.` : `${n === 1 ? 'Your project is' : `All ${n} projects are`} in one country.`))(PROJECTS.length, new Set(PROJECTS.map((p) => p.c)).size)}</p></div>
<div style="display:flex;gap:28px;flex-wrap:wrap;justify-content:center">${card('EG')}${card('AE')}</div>
<a data-go="dashboard" style="font-size:14px;font-weight:500">Or open the ${grp ? esc(grp[1].toLowerCase()) : 'all-projects'} dashboard →</a>
<div class="mono" style="font-size:11px;letter-spacing:2px;color:#9AA3A6">DEVELOPED BY <span style="color:#1E2426">AHMED EMAD</span></div></div></div>`;
}

function vProjects() {
  const c = S.country, r = REGION[c], ps = byCountry(c), st = countStats(c), sec = secOn(); if (sec) S.side = sec;
  const cards = ps.map((p) => {
    const list = inSec(contactsOf(p)).filter((x) => !sec || !x.bounced); const nw = list.filter((x) => x.isNew).length;
    return `<div class="card brk lift pcard" data-project="${p.id}" style="padding:20px;display:flex;flex-direction:column;gap:14px;--pc:${PCOLOR[p.id]};--pct:${tint(PCOLOR[p.id], 0.08)}">
<div style="display:flex;justify-content:space-between;align-items:flex-start">${logo(p, 60)}
<div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px"><span style="display:flex;align-items:center;gap:6px">${nw ? `<span class="new">+${nw} NEW</span>` : ''}${flag(c, 22, 15)}</span><span class="ptile" style="width:32px;height:32px;border-radius:8px;display:flex;align-items:center;justify-content:center">${icon(p.id, 18, PCOLOR[p.id])}</span></div></div>
<div><div class="sg" style="font-size:20px;font-weight:700">${esc(p.name)}</div><p style="margin:6px 0 0;font-size:13.5px;line-height:1.55;color:#4B5457;min-height:42px">${esc(p.hint)}</p></div>
${S.tabs && (!sec || sec === 'sponsor') ? `<div style="display:flex;align-items:center;justify-content:space-between;gap:10px"><span class="label" style="font-size:10px">Partner leads</span>${logoStrip(list, 6, 26)}</div>` : ''}
<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:4px 14px;border-top:1px dashed #E3E6E7;padding-top:12px"><span style="font-size:12.5px;color:#4B5457;white-space:nowrap">${!S.tabs ? '—' : sec && sec !== 'sponsor' ? `<b class="mono" style="color:#1E2426">${fmtNum(uniqCount(list))}</b> ${SEC_ONE[sec][1]}` : totalsLine(list)}</span>
<span style="font-size:12px;color:#4B5457;white-space:nowrap">${sec ? `<span class="mono" style="font-weight:600;color:#1E2426">${fmtNum(new Set(list.map((x) => x.org.toLowerCase().trim())).size)}</span> organizations</span></div></div>` : `<span class="mono" style="font-weight:600;color:#1E2426">${list.filter((x) => x.sponsor).length}</span> partners · <span class="mono" style="font-weight:600;color:#1E2426">${list.filter((x) => sideOf(x) === 'participant').length}</span> participants${p.judges ? ` · <span class="mono" style="font-weight:600;color:#1E2426">${list.filter((x) => x.judge).length}</span> judges` : ''}</span></div></div>`}`;
  }).join('');
  return `<div class="grid-bg" style="flex:1;display:flex;flex-direction:column;overflow:auto">${topbar('projects')}
<div class="hero-grid" style="position:relative;height:220px;flex-shrink:0;background-color:${r.bg};overflow:hidden;color:#fff"><div class="scan"></div>
<div class="art" style="position:absolute;right:40px;bottom:0;width:640px;height:230px">${r.art}</div>
<div style="position:absolute;left:40px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;gap:12px">
<div style="display:flex;align-items:center;gap:12px">${flag(c, 42, 28)}<span class="mono" style="font-size:11px;letter-spacing:1.6px;color:${r.acc}">${sec ? secName().toUpperCase() : 'REGION'} · ${c}</span></div>
<h1 class="sg" style="margin:0;font-size:40px;letter-spacing:-1px">${r.name}</h1>
<div style="display:flex;gap:24px;font-size:13px;color:#B7C0C2"><span><span class="mono" style="color:#fff;font-weight:600">${ps.length}</span> projects</span><span><span class="mono" style="color:#fff;font-weight:600">${S.tabs ? fmtNum(st.n) : '—'}</span> ${sec ? SEC_ONE[sec][1] : 'Total'}</span>${sec && sec !== 'sponsor' ? `<span><span class="mono" style="color:#9FE3C2;font-weight:600">${S.tabs ? fmtNum(st.orgs) : '—'}</span> organizations</span>` : `<span><span class="mono" style="color:#9FE3C2;font-weight:600">${S.tabs ? fmtNum(st.dm) : '—'}</span> Decision-makers</span>`}<span><span class="mono" style="color:${r.acc};font-weight:600">${st.nw ? '+' + st.nw : '0'}</span> new this month</span></div></div></div>
<main style="padding:24px 40px;display:flex;flex-direction:column;gap:18px"><div style="display:flex;align-items:center;justify-content:space-between;gap:14px"><span class="label">Pick a project</span>${secTabs('projects')}</div>
<div style="display:grid;grid-template-columns:repeat(${ps.length > 4 ? 3 : 4},minmax(0,1fr));gap:18px">${cards}</div></main></div>`;
}

// Header numbers open their list: replied / follow-up due / decision-makers
const PF = { replied: ['Replied', (x) => !!replyAnywhere(x)], due: ['Follow-up due', (x) => followUpDue(x)], dm: ['Decision-makers', (x) => x.sponsor && roleClass(x) === 'top'] };
function filtered(p, allRoles) {
  const q = S.q.toLowerCase();
  return contactsOf(p).filter((x) => (S.ptab === 'review' ? x.bounced : !x.bounced) && sideOf(x) === S.side && (!S.onlyNew || x.isNew) && (!S.lastF || (S.lastF === 'any' ? !!x.prevTag : x.prevTag === S.lastF)) && (!S.pf || PF[S.pf][1](x)) && (allRoles || S.showAll || S.pf || roleClass(x) !== 'out') && (!q || `${x.name} ${x.org} ${x.email} ${x.role}`.toLowerCase().includes(q))).sort((a, b) => S.byFit ? (b.fit?.score ?? -1) - (a.fit?.score ?? -1) : 0);
}
function vProject() {
  if (!sees(SIDE_SEC[S.side])) S.side = Object.keys(SIDE_SEC).find((k) => sees(SIDE_SEC[k])) || S.side;
  if (!isOloUser()) S.group = S.side; const sec = secOn(); if (sec && sec !== 'sponsor' && S.pf === 'dm') S.pf = '';
  const p = projById(S.pid);
  const list = inSec(contactsOf(p));
  const rows = filtered(p);
  const replied = list.filter((x) => !x.bounced && replyAnywhere(x)).length;
  const due = list.filter(followUpDue).length;
  const hidden = filtered(p, true).length - rows.length;
  const sideList = list.filter((x) => !x.bounced && sideOf(x) === S.side);
  const active = rows.find((x) => x.email === S.active) || rows[0];
  // Phone column: always on the participants side, on the sponsors side only when someone has a number.
  const showPh = S.side === 'participant' || rows.some((x) => x.phone);
  const GRID = showPh ? '32px 1.3fr 74px 1fr 1.5fr 124px 160px' : '32px 1.3fr 74px 1fr 1.5fr 160px';
  const body = S.ptab === 'pipeline' ? vPipeline(p, list.filter((x) => !x.bounced)) : S.ptab === 'results' ? vResults(p, list) : `
<div style="display:flex;gap:18px;flex:1;min-height:0">
<section class="card" style="flex:1;min-width:0;display:flex;flex-direction:column;overflow:hidden">
<div style="display:flex;align-items:center;justify-content:space-between;padding:12px 18px;border-bottom:1px solid #EEF0F0;gap:10px">
${sec ? `<b class="sg" style="font-size:15px;white-space:nowrap">${SEC_ONE[sec][0]} · ${fmtNum(uniqCount(sideList))}</b>` : `<div class="seg">${sees('S') ? `<button class="${S.side === 'sponsor' ? 'on' : ''}" data-side="sponsor">Partners · ${uniqCount(list.filter((x) => x.sponsor))}</button>` : ''}${sees('P') ? `<button class="${S.side === 'participant' ? 'on' : ''}" data-side="participant">Participants · ${list.filter((x) => sideOf(x) === 'participant').length}</button>` : ''}${p.judges && sees('J') ? `<button class="${S.side === 'judge' ? 'on' : ''}" data-side="judge">Judges · ${list.filter((x) => x.judge).length}</button>` : ''}</div>`}
<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:flex-end;min-width:0">${sideList.some((x) => x.prevTag) || S.lastF ? `<select id="lastf" class="input" style="height:34px;width:auto;font-size:12.5px" title="How they answered before this project was reset to Not sent"><option value="">Last edition: everyone</option>${[['any', 'Any reply'], ['Interested', 'Interested'], ['Maybe', 'Maybe'], ['Not now', 'Not now'], ['Not interested', 'Not interested']].map(([v, t]) => `<option value="${v}" ${S.lastF === v ? 'selected' : ''}>Last edition: ${t}</option>`).join('')}</select>` : ''}${S.side === 'sponsor' ? `<span style="font-size:12px;color:#4B5457;white-space:nowrap">${totalsLine(sideList)}</span>` : ''}${S.pf ? `<button class="fpill" data-action="clearpf" title="Show everyone">${esc(PF[S.pf][0])} ×</button>` : ''}${S.side === 'sponsor' && (hidden > 0 || S.showAll) && !S.pf ? `<button class="btn btn-s" style="height:34px;font-size:12.5px;${S.showAll ? 'background:#EEF0F0' : ''}" data-action="showall" title="People whose role is not right for sponsorship are hidden, not deleted">${S.showAll ? 'Hide wrong roles' : `Show all · ${hidden} hidden`}</button>` : ''}<button class="btn btn-p" style="height:34px;font-size:13px;white-space:nowrap" data-action="selnext" title="Picks the next people in this list (top to bottom) that nobody has emailed yet, up to ${BATCH}">Select next ${BATCH}</button><button class="btn btn-s" style="height:34px;font-size:13px;${S.onlyNew ? 'background:#FBF3E2;border-color:#E0A940' : ''}" data-action="onlynew">New only</button>
<input id="q" class="input" style="height:34px;width:250px" placeholder="Search name, company, email" value="${esc(S.q)}"></div></div>
<div class="label trow ${showPh ? 'hasph' : ''}" style="display:grid;grid-template-columns:${GRID};gap:12px;padding:10px 18px;border-bottom:1px solid #EEF0F0;font-size:10.5px"><input type="checkbox" data-action="selall" title="Select up to ${BATCH}" ${S.sel.size && (rows.every((x) => S.sel.has(x.email)) || S.sel.size >= batchCap()) ? 'checked' : ''}><span>Name</span><button class="fithead" data-action="byfit" title="Fit score: how well they match this project. Click to sort.">Fit ${S.byFit ? '↓' : '⇅'}</button><span class="c-org">Organization</span><span>Email</span>${showPh ? '<span>Phone</span>' : ''}<span>Outreach</span></div>
<div class="scroll" style="flex:1">${rows.slice(0, S.pageN || 150).map((x) => {
    const st = statusOf(x.status);
    return `<div class="row trow ${showPh ? 'hasph' : ''} ${S.sel.has(x.email) ? 'sel' : ''} ${active && active.email === x.email ? 'active' : ''}" data-contact="${esc(x.email)}" style="display:grid;grid-template-columns:${GRID};gap:12px;padding:11px 18px;align-items:center;font-size:13px;border-bottom:1px solid #F1F3F3">
<input type="checkbox" data-pick="${esc(x.email)}" ${S.sel.has(x.email) ? 'checked' : ''}>
<div style="min-width:0"><div class="nm" style="font-weight:600;display:flex;align-items:center;gap:8px">${esc(x.name || x.org)}${x.isNew ? '<span class="new">NEW</span>' : ''}</div><div style="font-size:12px;color:#6B7477;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:flex;align-items:center;gap:6px">${roleDot(x)}<span style="overflow:hidden;text-overflow:ellipsis">${esc(x.role)}</span></div>${alsoIn(x) ? `<div style="margin-top:3px;display:flex">${alsoIn(x)}</div>` : ''}${replyTagElsewhere(x)}<div class="org-inline" style="font-size:12px;color:#1E2426;font-weight:500">${esc(x.org)}</div></div>
<span data-fit="${esc(x.email)}">${fitCell(x)}</span>
<span class="c-org" style="display:flex;align-items:center;gap:10px;min-width:0">${orgLogo(x.email, x.org, 28)}<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.org)}</span></span>
<span class="c-email" style="display:flex;flex-direction:column;gap:5px;min-width:0"><span class="mono" style="font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${esc(x.email)}">${esc(x.noEmail ? x.phone : x.email)}</span>${x.date ? `<span class="upd" title="Email checked ${fmtDate(x.date)}${x.via ? ' with ' + esc(x.via) : ''}">${CHECK.replace(/14/g, '11')}<span>${x.date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>${x.via ? `<span class="sep"></span><span>${esc(x.via)}</span>` : ''}</span>` : ''}</span>
${showPh ? `<span class="mono" style="font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:${x.phone ? '#1E2426' : '#B7C0C2'}" title="${esc(x.phone)}">${x.phone ? esc(x.phone) : '—'}</span>` : ''}
<div style="display:flex;align-items:center;justify-content:space-between;gap:6px"><div style="display:flex;flex-direction:column;gap:3px;align-items:flex-start"><span class="chip" style="color:${st.c};background:${st.b};display:flex;align-items:center;gap:4px">${ic(STATUS_IC[x.status] || 'clock', 11)}${st.en}</span>${lastTouch(x) ? `<span style="font-size:11px;color:#4B5457;white-space:nowrap" title="${esc(lastTouch(x).by)}">by <b>${esc(lastTouch(x).who)}</b> · ${lastTouch(x).date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>` : ''}${followUpDue(x) ? `<span style="font-size:11px;color:#A86A00;display:flex;align-items:center;gap:4px">${ic('clock', 11)}Follow-up due</span>` : ''}</div>
<button class="quick" data-action="composeone" data-email="${esc(x.email)}" title="Email ${esc(firstName(x.name) || x.org)}">${ic('send', 14)}</button></div></div>`;
  }).join('') + (rows.length > (S.pageN || 150) ? `<div style="padding:14px;text-align:center"><button class="btn" data-action="morerows">Show ${Math.min(150, rows.length - (S.pageN || 150))} more of ${rows.length - (S.pageN || 150)}</button></div>` : '') || (S.ptab === 'review' ? emptyState('Nothing to review', 'No bounced emails. When Gmail reports a bounce, the contact moves here automatically.') : emptyState('No contacts match', 'Try another search, or turn off "New only".'))}</div>
</section>
${active ? vDetail(active) : ''}
</div>
${S.sel.size ? `<div class="selbar"><span class="mono" style="font-weight:600">${S.sel.size}</span><span>selected <span style="color:#8E999C">(max ${batchCap()})</span></span><span style="width:1px;height:20px;background:#3A4548"></span>
<button class="btn btn-p" style="height:34px;font-size:13px" data-action="compose">${ic('send', 14, '#fff')}Email ${S.sel.size}</button>${WA_TPL[p.id] && S.side === 'participant' ? `<button class="btn" style="height:34px;font-size:13px;background:#1F8F55;color:#fff;border:none" data-action="wasend">${ic('send', 14, '#fff')}WhatsApp ${S.sel.size}</button>` : ''}
<button class="btn" style="height:34px;font-size:13px;background:none;color:#C9D1D3;border:1px solid #3A4548" data-action="clearsel">Clear</button></div>` : ''}`;
  return `<div class="pview pv-${p.id}" style="flex:1;display:flex;flex-direction:column;overflow:hidden;--pc:${PCOLOR[p.id]};--pct:${tint(PCOLOR[p.id], 0.07)};--pct2:${tint(PCOLOR[p.id], 0.14)}">${topbar('projects', p.name)}
<main style="flex:1;min-height:0;padding:22px 28px;display:flex;flex-direction:column;gap:16px">
<div class="phead">
<div class="phead-pattern"></div>
<div class="phead-mark${SCENES[p.id] ? ' scene' : ''}">${SCENES[p.id] ? SCENES[p.id] : A.emblems[p.id] ? `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${A.emblems[p.id].replace(/class="acc"/g, '')}</svg>` : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">${A.icons[p.id]}</svg>`}</div>
<div class="phead-logo">${logo(p, 72)}</div>
<div style="flex:1;min-width:0;position:relative"><div class="mono" style="display:flex;align-items:center;gap:8px;font-size:11px;letter-spacing:1.5px;color:rgba(255,255,255,.7)">${flag(p.c, 18, 12)} ${REGION[p.c].name.toUpperCase()} <span class="pchip">${ic('layers', 12, 'currentColor')} ${sec ? SEC_ONE[sec][0].toUpperCase() : 'PROJECT'}</span></div><h1 class="sg" style="margin:8px 0 4px;font-size:30px;letter-spacing:-.7px;color:#fff">${esc(p.name)}</h1><p style="margin:0;font-size:13.5px;color:rgba(255,255,255,.72);max-width:560px">${esc(p.hint)}</p></div>
<div class="pstats">
<button data-pf="" title="Everyone in this project"><div class="mono">${sec ? fmtNum(uniqCount(sideList)) : list.length}</div><div>${sec ? SEC_ONE[sec][0] : 'Contacts'}</div></button>
${sec && sec !== 'sponsor' ? '' : `<button data-pf="dm" title="People in decision-making roles"><div class="mono" style="color:#B8F0CF">${dmCount(list)}</div><div>Decision-makers</div></button>`}
<button data-pf="new" title="Added in the last ${NEW_DAYS} days"><div class="mono" style="color:#F3D58A">${((n) => (n ? '+' + n : '0'))(list.filter((x) => x.isNew).length)}</div><div>New</div></button>
<button data-pf="replied" title="Replied (in this or another project)"><div class="mono" style="color:#9FE3C2">${replied}</div><div>Replied</div></button>
<button data-pf="due" title="No reply after ${FOLLOW_UP_DAYS} days"><div class="mono" style="color:#FFC58A">${due}</div><div>Follow-up</div></button></div>
<div style="display:flex;flex-direction:column;gap:8px;position:relative"><button class="btn pbtn" data-action="compose" ${S.sel.size ? '' : 'disabled'}>${ic('send', 15, 'currentColor')}Email ${S.sel.size || ''} selected</button><button class="btn pbtn2" data-action="replies">${SYNC}Check replies</button>${WA_TPL[p.id] ? `<button class="btn pbtn2" data-action="waopen" title="This project's WhatsApp number">${ic('send', 14, waReady(p.id) ? '#25D366' : 'currentColor')}${waReady(p.id) ? 'WhatsApp linked' : 'Link WhatsApp'}</button>` : ''}</div></div>
<div class="tabs"><button class="${S.ptab === 'contacts' ? 'on' : ''}" data-ptab="contacts">${ic('users', 14)} Contacts</button><button class="${S.ptab === 'pipeline' ? 'on' : ''}" data-ptab="pipeline">${ic('pipe', 14)} ${sec && sec !== 'sponsor' ? 'Pipeline' : 'Partner pipeline'}</button><button class="${S.ptab === 'results' ? 'on' : ''}" data-ptab="results">${ic('star', 14)} Results</button><button class="${S.ptab === 'review' ? 'on' : ''}" data-ptab="review">${ic('flag', 14)} Needs review${list.filter((x) => x.bounced).length ? ` <span class="mono" style="font-size:11px;background:#FBE3DF;color:#8A2A1F;padding:1px 6px;border-radius:4px">${list.filter((x) => x.bounced).length}</span>` : ''}</button>
<span style="margin-left:auto;display:flex;align-items:center;gap:8px;font-size:12px;color:#4B5457;padding-right:4px">${sec ? `<a data-go="dashboard" style="font-weight:600;margin-right:10px;white-space:nowrap">${SEC_ONE[sec][0]} dashboard →</a>` : ''}${CHECK}<span><b>${list.filter((x) => !x.bounced).length}</b> verified · newest check <b>${(() => { const ds = list.map((x) => x.date).filter(Boolean); return ds.length ? fmtDate(new Date(Math.max(...ds))) : '—'; })()}</b></span></span></div>
${body}</main></div>`;
}
// Small line icons used across the app
const IC = {
  mail: '<path d="M3 6h18v12H3z"/><path d="M3 7l9 6 9-6"/>',
  send: '<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>',
  reply: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 6 6v3"/>',
  star: '<path d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1.1 6.2L12 17.4 6.4 20.3l1.1-6.2L3 9.7l6.2-.9z"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  shield: '<path d="M12 3l7 3v5c0 5-3 8.3-7 10-4-1.7-7-5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
  pipe: '<path d="M4 6h16M4 12h10M4 18h6"/>',
  flag: '<path d="M5 21V4h11l-2 4 2 4H5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
};
const ic = (k, size = 14, color = 'currentColor', sw = 2) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;
const STATUS_IC = { 'لسه متبعتلوش': 'clock', 'اتبعت': 'send', 'رد': 'reply', 'مهتم': 'star', 'مش مهتم': 'x' };

function vDetail(x) {
  const others = PROJECTS.filter((p) => p.id !== x.p.id && contactsOf(p).some((y) => y.email.toLowerCase() === x.email.toLowerCase()));
  const badge = x.bounced ? ['Bounced', '#FBE3DF', '#8A2A1F'] : x.date && daysAgo(x.date) > 30 ? ['Re-check due', '#FBEED5', '#7A4B00'] : ['Verified · fresh', '#E3F3E8', '#1F6B3A'];
  const row = (l, v) => `<div style="display:flex;justify-content:space-between;gap:10px;font-size:12.5px;align-items:center"><span style="color:#6B7477">${l}</span><span style="font-weight:600;text-align:right">${v}</span></div>`;
  const statusBtns = Object.keys(STATUS).map((k) => { const on = k === x.status; const why = on ? '' : statusBlock(x, k); return `<button class="chip stat${why ? ' locked' : ''}" data-status="${esc(k)}" ${why ? 'disabled' : ''} title="${esc(why || STATUS[k].en)}" style="display:flex;align-items:center;gap:5px;border:1px solid ${on ? STATUS[k].c : '#E3E6E7'};color:${STATUS[k].c};background:${on ? STATUS[k].b : '#fff'};cursor:${why ? 'not-allowed' : 'pointer'};padding:5px 8px">${ic(why ? 'lock' : STATUS_IC[k], 12)}${STATUS[k].en}</button>`; }).join('');
  const due = followUpDue(x);
  return `<aside class="card pside" style="width:320px;flex-shrink:0;display:flex;flex-direction:column;overflow:hidden">
<div class="scroll" style="flex:1;padding:16px 18px;display:flex;flex-direction:column;gap:12px">
<div style="display:flex;align-items:center;gap:12px">${orgLogo(x.email, x.org, 42)}
<div style="min-width:0"><div style="font-weight:700;font-size:15px;display:flex;gap:8px;align-items:center">${esc(x.name || x.org)}${x.isNew ? '<span class="new">NEW</span>' : ''}</div><div style="font-size:12px;color:#6B7477;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(x.role)}</div></div></div>
<div style="display:flex;gap:6px;flex-wrap:wrap">
${/^https?:\/\//.test(x.source) ? `<a class="pill" href="${esc(x.source)}" target="_blank" title="${esc(x.source)}">${/linkedin\.com/.test(x.source) ? LINKEDIN.replace(/16/g, '14') + 'LinkedIn' : `<img src="${favicon(hostOf(x.source))}" alt="" style="width:14px;height:14px">${esc(hostOf(x.source))}`}<span style="color:#9AA3A6;display:flex">${EXT}</span></a>` : ''}
${!GENERIC_MAIL.includes(x.email.split('@')[1]) ? `<a class="pill" href="https://${esc(x.email.split('@')[1])}" target="_blank"><img src="${favicon(x.email.split('@')[1])}" alt="" style="width:14px;height:14px">${esc(x.org.length > 18 ? x.email.split('@')[1] : x.org)}<span style="color:#9AA3A6;display:flex">${EXT}</span></a>` : ''}
</div>
<div class="evi" style="display:flex;flex-direction:column;gap:8px;border:1px solid #E3E6E7;border-radius:12px;padding:12px;position:relative;overflow:hidden">
<div style="display:flex;justify-content:space-between;align-items:center"><span class="label" style="font-size:10px;display:flex;align-items:center;gap:6px;color:#1F6B3A">${ic('shield', 13, '#1F6B3A')}Evidence</span><span class="chip" style="background:${badge[1]};color:${badge[2]}">${badge[0]}</span></div>
<div class="mono" style="font-size:12px;display:flex;gap:8px;align-items:center;word-break:break-all">${CHECK}${esc(x.noEmail ? x.phone : x.email)}</div>
${x.date ? row('Last updated', `${fmtDate(x.date)} <span style="color:#6B7477;font-weight:400">· ${Math.max(0, Math.round(daysAgo(x.date)))}d</span>`) : ''}
${x.via ? row('Found with', esc(x.via) + (x.grade ? ' · ' + esc(x.grade) : '')) : ''}
${/linkedin\.com/.test(x.source) ? row('Role proof', 'LinkedIn ✓') : ''}
${x.date ? row('Next re-check', fmtDate(new Date(x.date.getTime() + 30 * 864e5))) : ''}
</div>
${(() => { const h = timeline(x); return h.length ? `<div style="border:1px solid #E3E6E7;border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:8px"><span class="label" style="font-size:10px;display:flex;align-items:center;gap:6px">${ic('mail', 13)}Contact history</span>${h.map((t) => `<div style="display:flex;align-items:center;gap:8px;font-size:12.5px"><span style="width:8px;height:8px;border-radius:50%;background:${t.type === 'Replied' ? '#1F7A8C' : t.type === 'Sent' ? '#2E58A6' : t.type === 'Follow-up' ? '#C28A1E' : '#8A9396'}"></span><span style="flex:1"><b>${esc(t.who)}</b> ${t.type === 'Replied' ? 'got a reply from ' + esc((x.name || x.org).split(' ')[0]) : t.type === 'Sent' ? 'sent the first email' : t.type === 'Follow-up' ? 'sent a follow-up' : t.type === 'Answer sent' ? 'sent the answer to their reply' : 'marked it ' + esc(t.type.replace('Marked ', ''))}</span><span class="mono" style="font-size:11px;color:#6B7477">${fmtDate(t.date)}</span></div>`).join('')}</div>` : `<div style="display:flex;align-items:center;gap:8px;font-size:12.5px;color:#1F6B3A;background:#EEF7F1;border-radius:10px;padding:9px 12px">${ic('info', 14, '#1F6B3A')}Nobody on the team has emailed this person yet.</div>`; })()}
${(() => { const r = replyAnywhere(x); if (!r || r.p.id === x.p.id) return ''; const c = REPLY_C[r.tag] || REPLY_C.Maybe; return `<div style="border:1px solid #E3E6E7;border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:8px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span class="label" style="font-size:10px">Replied in ${esc(r.p.name)}</span><span class="chip" style="background:${c[0]};color:${c[1]};font-weight:700">${r.tag}</span></div>${r.text ? `<div style="font-size:12.5px;line-height:1.5;background:#F7F8F8;border-radius:8px;padding:9px 10px">${quoteText(r.text)}</div>` : ''}<div style="font-size:11.5px;color:#6B7477">No follow-up needed here: they already replied.</div></div>`; })()}
${(() => { const r = lastReply(x); if (!r) return ''; const c = REPLY_C[r.tag]; return `<div style="border:1px solid #E3E6E7;border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:8px"><div style="display:flex;justify-content:space-between;align-items:center"><span class="label" style="font-size:10px;display:flex;align-items:center;gap:6px">${ic('mail', 13)}Latest reply</span><span class="chip" style="background:${c[0]};color:${c[1]};font-weight:700">${r.tag}</span></div>${r.tag !== 'Auto-reply' && aiOf(x).request ? `<div style="font-size:12.5px;direction:rtl;text-align:right;color:#1E2426">${esc(aiOf(x).request)}</div>` : ''}${r.tag !== 'Auto-reply' ? `<button class="btn btn-s" style="height:30px;font-size:12px;align-self:flex-start" data-action="aiopen" data-em="${esc(x.email)}" data-row="${x.row}">${aiOf(x).reply ? (aiOf(x).approval === AI_ST.sent ? 'Answer sent · view' : 'Suggested answer') : 'Answer'}</button>` : ''}<div style="font-size:12.5px;line-height:1.5;color:#1E2426;background:#F7F8F8;border-radius:8px;padding:9px 10px">${quoteText(r.text)}</div><div style="display:flex;justify-content:space-between;align-items:center;font-size:11.5px;color:#6B7477"><span>${fmtDate(r.date)}${r.tag === 'Auto-reply' ? ' · not counted as a reply' : ''}</span><a href="https://mail.google.com/mail/u/0/#search/${encodeURIComponent('from:' + x.email)}" target="_blank" style="color:#0E7C9B">Open in Gmail ↗</a></div></div>`; })()}
${due ? `<div style="display:flex;align-items:center;gap:10px;background:#FBF3E2;border-radius:10px;padding:10px 12px;font-size:12.5px;color:#7A4B00">${ic('clock', 16, '#A86A00')}<span style="flex:1">No reply for ${Math.round(daysAgo(sentDate(x)))} days${followUps(x) ? ` · ${followUps(x)} follow-up${followUps(x) > 1 ? 's' : ''} sent` : ''}</span><button class="btn btn-s" style="height:30px;font-size:12px;padding:0 10px" data-action="followup" data-email="${esc(x.email)}">Follow up</button></div>` : ''}
${others.length ? `<div style="display:flex;align-items:center;gap:10px;background:#F3F7FD;border-radius:10px;padding:10px 12px;font-size:12.5px;color:#1F3F7A">${ic('layers', 16, '#2E58A6')}<span style="flex:1">Lead in ${others.length + 1} projects</span><button class="btn btn-s" style="height:30px;font-size:12px;padding:0 10px" data-action="groupoffer" data-email="${esc(x.email)}" data-pids="${[x.p.id, ...others.map((p) => p.id)].join(',')}">Group offer</button></div>` : ''}
${x.fit ? `<div class="fitbox" data-fit="${esc(x.email)}" title="Open the Fit window" style="border:1px solid #E3E6E7;border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:8px;cursor:pointer"><div style="display:flex;justify-content:space-between;align-items:center"><span class="label" style="font-size:10px;display:flex;align-items:center;gap:6px">${ic('star', 13)}Why they fit${approvedWhy(x) ? ' · <span style="color:#1F6B3A">✓ reason in email</span>' : ''}</span><span class="mono" style="font-size:20px;font-weight:700;color:${fitColor(x.fit.score)[1]}">${x.fit.score}<span style="font-size:11px;color:#9AA3A6">/100</span></span></div><div style="height:4px;background:#EEF0F0;border-radius:2px"><div style="height:100%;width:${x.fit.score}%;background:${fitColor(x.fit.score)[1]};border-radius:2px"></div></div>${x.fit.reasons.map((r) => `<div style="display:flex;gap:8px;font-size:12.5px;line-height:1.45;align-items:flex-start">${CHECK}<span style="flex:1">${esc(r.text)}${r.url ? ` <a href="${esc(r.url)}" target="_blank" style="color:#0E7C9B;white-space:nowrap">${esc(hostOf(r.url))} ↗</a>` : ''}</span></div>`).join('')}</div>` : ''}
${x.why ? `<details><summary class="label" style="font-size:10px;cursor:pointer">Why them</summary><div dir="auto" style="font-size:12.5px;color:#4B5457;line-height:1.5;margin-top:6px">${esc(x.why)}</div></details>` : ''}
${x.note ? `<details><summary class="label" style="font-size:10px;cursor:pointer">Notes & history</summary><div dir="auto" style="font-size:12px;color:#6B7477;line-height:1.5;margin-top:6px">${esc(x.note)}</div></details>` : ''}
${x.phone ? row('Phone', `<span class="mono">${esc(x.phone)}</span>`) : ''}
</div>
<div style="border-top:1px solid #EEF0F0;padding:12px 18px;display:flex;flex-direction:column;gap:10px;background:#FCFCFC">
<div style="display:flex;flex-wrap:wrap;gap:5px">${statusBtns}</div>
<div style="font-size:11px;color:#6B7477;display:flex;gap:5px;align-items:center">${ic('lock', 11, '#6B7477')}Sent is marked only when the email goes out from Wasel.</div>
<button class="btn btn-p" data-action="composeone" data-email="${esc(x.email)}">${ic('send', 15, '#fff')}Write to ${esc(firstName(x.name) || x.org)}</button>
</div></aside>`;
}
// ---------- 0.1.33: campaign results per project (sent / failed / replies) ----------
const waSent = (c) => /WhatsApp (first|follow-up|reminder) by/.test(cn(c));
const touched = (c) => history(c).length > 0 || waSent(c) || c.bounced;
function resultRows(p, list) {
  const L = list.filter((x) => sideOf(x) === S.side && touched(x));
  const out = L.map((x) => { const r = replyAnywhere(x); return { x, r, state: x.bounced ? 'failed' : r ? 'replied' : 'none' }; });
  const f = S.rf || 'all';
  return { all: out, rows: f === 'all' ? out : out.filter((o) => o.state === f) };
}
function vResults(p, list) {
  const { all: A, rows } = resultRows(p, list);
  const n = (st) => A.filter((o) => o.state === st).length;
  const delivered = A.length - n('failed');
  const rate = delivered ? Math.round((n('replied') / delivered) * 100) : 0;
  const tag = (t) => A.filter((o) => o.r && o.r.tag === t).length;
  const fups = A.reduce((s2, o) => s2 + followUps(o.x), 0);
  const card = (label, v, sub, col) => `<div class="card" style="padding:16px 18px;flex:1;min-width:130px"><div style="font-size:12px;color:#6B7477">${label}</div><div class="mono" style="font-size:26px;font-weight:700;color:${col || '#10232B'};margin-top:4px">${v}</div><div style="font-size:11.5px;color:#6B7477;margin-top:2px">${sub || ''}</div></div>`;
  const f = S.rf || 'all';
  const filt = [['all', 'All'], ['replied', 'Replied'], ['none', 'No reply'], ['failed', 'Failed']].map(([k, t]) => `<button class="${f === k ? 'on' : ''}" data-rf="${k}">${t}</button>`).join('');
  const rowHtml = rows.slice(0, 300).map((o) => {
    const x = o.x; const t = lastTouch(x);
    const ch = [history(x).length ? 'Email' : '', waSent(x) ? 'WhatsApp' : ''].filter(Boolean).map((c) => `<span class="chip" style="background:#EEF2F8;color:#2E58A6;font-size:11px">${c}</span>`).join(' ');
    const st = o.state === 'failed' ? '<span class="chip" style="background:#FBE3DF;color:#8A2A1F">Failed</span>'
      : o.r ? `<span class="chip" style="background:${(REPLY_C[o.r.tag] || REPLY_C.Maybe)[0]};color:${(REPLY_C[o.r.tag] || REPLY_C.Maybe)[1]}">${esc(o.r.tag)}</span>`
      : '<span class="chip" style="background:#EEF0F0;color:#4B5457">No reply</span>';
    return `<div class="row lrow" data-goto="${p.id}|${esc(x.email)}" style="grid-template-columns:1.4fr 1fr 130px 110px"><div style="display:flex;gap:10px;align-items:center;min-width:0">${orgLogo(x.email, x.org, 30)}<div style="min-width:0"><div style="font-weight:600;font-size:13.5px">${esc(x.name || x.org)}</div><div style="font-size:12px;color:#6B7477;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(x.org)}${x.role ? ' · ' + esc(x.role) : ''}</div></div></div><div style="display:flex;gap:5px;flex-wrap:wrap">${ch}</div><div style="font-size:12.5px;color:#4B5457">${t ? fmtDate(t.date) : ''}</div><div style="text-align:right">${st}</div></div>`;
  }).join('');
  return `<section class="card" style="flex:1;min-width:0;overflow:auto;padding:18px;display:flex;flex-direction:column;gap:16px">
<div style="display:flex;gap:10px;align-items:center;justify-content:space-between">${secOn() ? `<b class="sg" style="font-size:16px">${SEC_ONE[S.group][0]}: who answered?</b>` : `<div class="seg"><button class="${S.side === 'sponsor' ? 'on' : ''}" data-side="sponsor">Partners</button><button class="${S.side === 'participant' ? 'on' : ''}" data-side="participant">Participants</button>${p.judges ? `<button class="${S.side === 'judge' ? 'on' : ''}" data-side="judge">Judges</button>` : ''}</div>`}<button class="btn btn-s" style="height:34px;font-size:12.5px" data-action="exportres">Export CSV</button></div>
<div style="display:flex;gap:12px;flex-wrap:wrap">${card('Contacted', fmtNum(A.length), `${fmtNum(A.filter((o) => history(o.x).length).length)} by email · ${fmtNum(A.filter((o) => waSent(o.x)).length)} by WhatsApp`)}${card('Replied', fmtNum(n('replied')), `${rate}% of delivered`, '#1F7A8C')}${card('No reply yet', fmtNum(n('none')), `${fmtNum(fups)} follow-ups sent`, '#A86A00')}${card('Failed', fmtNum(n('failed')), 'Bounced emails', '#8A2A1F')}</div>
<div style="display:flex;gap:14px;font-size:12.5px;color:#4B5457"><span><b class="mono" style="color:#1F6B3A">${tag('Interested')}</b> Interested</span><span><b class="mono" style="color:#7A4B00">${tag('Maybe')}</b> Maybe</span><span><b class="mono" style="color:#8A2A1F">${tag('Not now')}</b> Not now</span></div>
<div class="wfilt">${filt}</div>
<div>${rowHtml || emptyState('Nothing here yet', 'People show up here after the first email or WhatsApp message goes out.')}${rows.length > 300 ? `<div style="padding:14px 4px;font-size:12.5px;color:#6B7477">Showing 300 of ${fmtNum(rows.length)}. Export CSV to get everyone.</div>` : ''}</div></section>`;
}
function exportResults(p) {
  const { rows } = resultRows(p, contactsOf(p));
  const q = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
  const head = ['Company', 'Name', 'Role', 'Email / phone', 'Channels', 'Last sent', 'Follow-ups', 'Result', 'Reply tag', 'Reply'];
  const lines = rows.map((o) => { const x = o.x; const t = lastTouch(x); return [x.org, x.name, x.role, x.noEmail ? x.phone : x.email, [history(x).length ? 'Email' : '', waSent(x) ? 'WhatsApp' : ''].filter(Boolean).join(' + '), t ? t.date.toISOString().slice(0, 10) : '', followUps(x), o.state === 'failed' ? 'Failed' : o.r ? 'Replied' : 'No reply', o.r ? o.r.tag : '', o.r ? o.r.text : ''].map(q).join(','); });
  const blob = new Blob(['\ufeff' + [head.map(q).join(','), ...lines].join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = `${p.name.replace(/[^A-Za-z0-9]+/g, '-')}-results-${S.side}-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function vPipeline(p, list) {
  const sp = secOn() ? list.filter((x) => sideOf(x) === S.group) : list.filter((x) => x.sponsor);
  const groups = [
    ['Ready to contact', '#2E58A6', 'Verified email, not contacted yet. Start with the newest.', sp.filter((x) => x.status === 'لسه متبعتلوش' && !replyAnywhere(x) && (S.showAll || roleClass(x) !== 'out')).sort((a, b) => (b.date || 0) - (a.date || 0))],
    ['Follow up', '#C28A1E', `Everyone we emailed who hasn't replied yet (in any project). "Due" = ${FOLLOW_UP_DAYS}+ days with no reply.`, sp.filter((x) => x.status === 'اتبعت' && !replyAnywhere(x)).sort((a, b) => (sentDate(b) || 0) - (sentDate(a) || 0))],
    ['Warm', '#1F7A8C', 'Replied here or in another project. Click a name to read the reply.', sp.filter((x) => x.status !== 'مش مهتم' && !isTestRow(x) && replyAnywhere(x) && (!S.warmF || replyAnywhere(x).tag === S.warmF))],
  ];
  const orgCount = {};
  sp.forEach((x) => { orgCount[x.org] = (orgCount[x.org] || 0) + 1; });
  const multi = Object.entries(orgCount).filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const col = ([t, c, d, items]) => `<section class="card scroll" style="padding:18px;display:flex;flex-direction:column;min-height:0">
<div style="display:flex;justify-content:space-between"><span style="display:flex;align-items:center;gap:8px"><span style="width:10px;height:10px;border-radius:3px;background:${c}"></span><span class="sg" style="font-size:18px;font-weight:700">${t}</span></span><span class="mono" style="font-size:12px;color:#6B7477">${String(items.length).padStart(2, '0')}</span></div>
<p style="margin:6px 0 8px;font-size:12.5px;color:#4B5457">${d}</p>${t === 'Warm' ? `<div class="wfilt">${['', 'Interested', 'Maybe', 'Not now'].map((k) => `<button class="${(S.warmF || '') === k ? 'on' : ''}" data-warmf="${k}">${k || 'All'}</button>`).join('')}</div>` : ''}${t === 'Follow up' && items.some(followUpDue) ? `<button class="btn btn-s" style="height:32px;font-size:12.5px;margin-bottom:6px;border-color:#EBD9B0;color:#7A4B00" data-action="followupall">${ic('send', 13)}Follow up all due (${items.filter(followUpDue).length})</button>` : ''}
${items.slice(0, 60).map((x) => `<div class="row" ${t === 'Warm' ? `data-warm="${esc(x.email)}"` : `data-open="${esc(x.email)}"`} style="padding:10px 0;border-bottom:1px solid #F1F3F3;display:flex;gap:10px;align-items:flex-start">${orgLogo(x.email, x.org, 30)}<div style="min-width:0;flex:1"><div style="font-size:14px;font-weight:600;display:flex;gap:8px;align-items:center">${esc(x.org)}${x.isNew ? '<span class="new">NEW</span>' : ''}${t === 'Follow up' && followUpDue(x) ? '<span class="chip" style="background:#FBEED5;color:#7A4B00">due</span>' : ''}${t === 'Warm' && replyAnywhere(x) ? `<span class="chip" style="background:${REPLY_C[replyAnywhere(x).tag][0]};color:${REPLY_C[replyAnywhere(x).tag][1]}">${replyAnywhere(x).tag}</span>` : ''}</div>${t === 'Warm' && replyAnywhere(x) && replyAnywhere(x).p.id !== x.p.id ? `<div style="margin-top:4px"><span class="chip" style="background:${tint(PCOLOR[replyAnywhere(x).p.id], 0.12)};color:${PCOLOR[replyAnywhere(x).p.id]};font-size:11px">Replied in ${esc(replyAnywhere(x).p.name)}</span></div>` : ''}${t !== 'Ready to contact' && lastTouch(x) ? `<div style="margin-top:4px"><span class="chip" style="background:#EEF2F8;color:#2E58A6;font-size:11px">Sent ${lastTouch(x).date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} · ${esc(lastTouch(x).who)}</span></div>` : ''}<div style="font-size:12px;color:#6B7477;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(x.name)} · ${esc(x.role)}</div></div></div>`).join('') || emptyState('Nothing here yet', t === 'Warm' ? 'Replies will show up here after you click "Check replies".' : 'All clear for now.')}</section>`;
  return `<div style="display:grid;grid-template-columns:1fr 1fr 1fr 280px;gap:16px;flex:1;min-height:0">${groups.map(col).join('')}
<aside class="card" style="padding:18px;display:flex;flex-direction:column;gap:8px"><span class="label">Companies with 2+ contacts</span>
<p style="margin:0 0 6px;font-size:12.5px;color:#4B5457;line-height:1.5">Email one person first so the company doesn't get several cold emails.</p>
${multi.map(([o, n]) => `<div style="display:flex;justify-content:space-between;font-size:13px;padding:6px 0;border-bottom:1px solid #F1F3F3"><span>${esc(o)}</span><span class="mono" style="font-weight:600">${n}</span></div>`).join('') || '<span style="font-size:13px;color:#6B7477">None.</span>'}
<div style="margin-top:auto;font-size:12px;color:#6B7477;line-height:1.5">Replies are checked automatically every 10 minutes.</div></aside></div>`;
}

function ring(pct, size = 120, color = '#2FA36B') {
  const r = size / 2 - 9, c = 2 * Math.PI * r, off = c * (1 - pct / 100);
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#EEF0F0" stroke-width="10"/><circle class="ringarc" cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${off}" transform="rotate(-90 ${size / 2} ${size / 2})" style="--c:${c};--o:${off}"/></svg>`;
}
// 0.1.47: the same page for every section. Inside a section it counts only that section's people.
const DUE_L = () => ({ sponsor: 'Partner follow-ups due', participant: 'Participant follow-ups due', judge: 'Judge follow-ups due' })[secOn() || 'sponsor'];
const dueIn = (l) => l.filter((x) => (secOn() ? sideOf(x) === S.group : x.sponsor) && followUpDue(x));
function vDashboard() {
  const sec = secOn(), one1 = SEC_ONE[sec] || ['Contacts', 'contacts'], dm = !sec || sec === 'sponsor'; const orgN = (l) => new Set(l.map((x) => (x.org || '').toLowerCase().trim()).filter(Boolean)).size; const list = inSec(all());
  const good = list.filter((x) => !x.bounced);
  const uniq = (arr) => new Set(arr.map((x) => x.email.toLowerCase())).size;
  const fresh = uniq(good.filter((x) => x.date && daysAgo(x.date) <= 30));
  const healthPct = good.length ? Math.round((fresh / uniq(good)) * 100) : 0;
  const sent = uniqCount(list.filter((x) => history(x).length || x.status !== 'لسه متبعتلوش'));
  const replied = uniqCount(good.filter((x) => replyAnywhere(x)));
  const due = uniqCount(dueIn(good));
  const newCount = uniq(list.filter((x) => x.isNew));
  const bounced = list.length - good.length;
  const viaCount = {}; good.forEach((x) => { const k = x.via || 'Other'; viaCount[k] = (viaCount[k] || 0) + 1; });
  const name = firstName(S.user?.name) || '';
  const hour = new Date().getHours();
  const tile = (k, label, val, sub, color, action) => `<div class="card dtile brk ${action ? 'click' : ''}" ${action || ''} style="--tc:${color}"><span class="dic">${ic(k, 18, color)}</span><div><div class="mono dnum">${val}</div><div class="dlab">${label}</div><div class="dsub">${sub}</div></div></div>`;
  const projTiles = PROJECTS.filter((p) => sec !== 'judge' || p.judges).map((p) => {
    const l = inSec(contactsOf(p)).filter((x) => !x.bounced); const sp = l.filter((x) => x.sponsor).length; const contacted = l.filter((x) => x.status !== 'لسه متبعتلوش').length; const nw = l.filter((x) => x.isNew).length;
    const pct = l.length ? Math.round((contacted / l.length) * 100) : 0;
    return `<div class="card lift dproj" data-project="${p.id}" style="--pc:${PCOLOR[p.id]};--pct:${tint(PCOLOR[p.id], 0.09)}">
<div style="display:flex;align-items:center;gap:10px">${logo(p, 38)}<div style="min-width:0;flex:1"><div style="font-weight:700;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.name)}</div><div style="font-size:11.5px;color:#6B7477;display:flex;align-items:center;gap:6px;white-space:nowrap">${flag(p.c, 14, 10)}<span class="mono">${l.length}</span> ${sec ? 'people' : 'Total'} · <span class="mono" style="color:#1F6B3A">${dm ? dmCount(l) : orgN(l)}</span> ${dm ? 'DM' : 'orgs'}</div></div>${nw ? `<span class="new">+${nw}</span>` : ''}</div>
<div style="display:flex;align-items:center;gap:8px;margin-top:12px"><div class="dbar"><div style="width:${Math.max(pct, 1)}%"></div></div><span class="mono" style="font-size:11px;color:#6B7477;width:34px;text-align:right">${pct}%</span></div>
<div style="font-size:11px;color:#6B7477;margin-top:4px;display:flex;justify-content:space-between"><span>contacted</span><span>${sec ? `<span class="mono">${contacted}</span> of ${l.length}` : `<span class="mono">${sp}</span> partners`}</span></div></div>`;
  }).join('');
  const seenR = new Set(); const recent = list.filter((x) => x.isNew && (sec || x.sponsor) && !seenR.has(x.email) && seenR.add(x.email)).sort((a2, b2) => b2.date - a2.date).slice(0, 6);
  const srcRows = Object.entries(viaCount).sort((a2, b2) => b2[1] - a2[1]).slice(0, 4).map(([k, n]) => `<div style="display:flex;align-items:center;gap:10px;font-size:12.5px"><span style="width:70px">${esc(k)}</span><div class="dbar" style="--pc:#1F7A8C;height:6px"><div style="width:${(n / Math.max(1, good.length)) * 100}%"></div></div><span class="mono" style="width:40px;text-align:right">${fmtNum(n)}</span></div>`).join('');
  return `<div class="dash grid-bg" style="flex:1;display:flex;flex-direction:column;overflow:auto">${topbar('dashboard', sec ? secName() : '')}
<main style="flex:1;padding:26px 32px 40px;display:flex;flex-direction:column;gap:22px;max-width:1500px;width:100%;margin:0 auto;box-sizing:border-box">
${secOn() ? `<div style="display:flex">${secTabs('dashboard')}</div>` : ''}<div class="dhero">
<div style="position:absolute;left:38%;right:300px;top:-20px;bottom:-20px;opacity:.4;pointer-events:none;z-index:0">${fleetScene(PROJECTS.map((p) => p.id), '#E0A940', 520, 200, 2)}</div>
<div style="position:relative;z-index:1"><div class="mono" style="font-size:11px;letter-spacing:1.5px;color:#9AA3A6">${new Date().toDateString().toUpperCase()}${sec ? ` · ${secName().toUpperCase()}` : ''}</div>
<h1 class="sg" style="margin:8px 0 6px;font-size:32px;letter-spacing:-.8px;color:#fff">Good ${hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'}${name ? ', ' + esc(name) : ''}</h1>
<div style="font-size:14px;color:#B7C0C2">${due ? `<b style="color:#E0A940">${due} ${sec === 'participant' ? 'participant' : sec === 'judge' ? 'judge' : 'partner'} follow-up${due > 1 ? 's' : ''}</b> waiting · ` : ''}<b style="color:#fff">${newCount}</b> new verified contacts in the last 30 days · ${replied} repl${replied === 1 ? 'y' : 'ies'}</div></div>
<div style="position:relative;z-index:1;display:flex;gap:10px"><span class="mono dchip">SENT TODAY ${S.settings.sentToday || 0}/${S.settings.dailyLimit || 40}</span><button class="btn" style="background:#fff;color:#1E2426;border:none" data-action="sync"><span class="${S.loading ? 'spin' : ''}" style="display:flex">${SYNC}</span>Sync</button></div>
</div>
<div class="dgrid4">
${tile('users', sec ? one1[0] : 'Verified contacts', fmtNum(uniq(good)), dm ? `Total · <b style="color:#1F6B3A">${fmtNum(dmCount(good))}</b> Decision-makers` : `From <b style="color:#1F6B3A">${fmtNum(orgN(good))}</b> organizations`, '#2E58A6', 'data-list="all"')}
${tile('star', 'New, last 30 days', newCount ? '+' + newCount : '0', `${dm ? `${fmtNum(dmCount(good.filter((x) => x.isNew)))} Decision-makers · ` : ''}NEW for ${NEW_DAYS} days`, '#C28A1E', 'data-list="new"')}
${tile('clock', DUE_L(), due, `${sec ? one1[0] : 'Partners'} with no reply after ${FOLLOW_UP_DAYS} days`, '#A86A00', 'data-list="followups"')}
${tile('reply', 'Replies', replied, `All time · from ${sent} people emailed`, '#1F7A8C', 'data-list="replies"')}
</div>
<div><div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:12px"><span class="sg" style="font-size:18px;font-weight:700">Projects</span><span style="font-size:12.5px;color:#6B7477">Click a project to open it</span></div>
<div class="dgrid5">${projTiles}</div></div>
<div class="dgrid2">
<section class="card" style="padding:22px;display:flex;gap:26px;align-items:center">
<div style="position:relative;width:130px;height:130px;flex-shrink:0">${ring(healthPct, 130)}<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center"><span class="mono" style="font-size:28px;font-weight:600;color:#1F6B3A">${healthPct}%</span><span style="font-size:10.5px;color:#6B7477">fresh</span></div></div>
<div style="flex:1;display:flex;flex-direction:column;gap:10px"><div><div class="sg" style="font-size:17px;font-weight:700;display:flex;align-items:center;gap:8px">${ic('shield', 18, '#1F6B3A')}Data health</div><div style="font-size:12.5px;color:#6B7477;margin-top:4px">${dm ? 'Every partner contact has a verified work email with written proof.' : `The ${one1[1]} you can reach now, and where they came from.`}</div></div>
<div style="display:flex;gap:16px;font-size:12.5px"><span><b class="mono">${fmtNum(uniq(good))}</b> verified contacts</span><span style="color:#A86A00"><b class="mono">${uniq(good) - fresh}</b> re-check due</span><span style="color:#8A2A1F"><b class="mono">${bounced}</b> bounced</span></div>
<div style="display:flex;flex-direction:column;gap:6px;margin-top:2px">${srcRows}</div></div></section>
<section class="card" style="padding:22px;display:flex;flex-direction:column;gap:6px"><div style="display:flex;justify-content:space-between;align-items:baseline"><span class="sg" style="font-size:17px;font-weight:700">Newest ${sec ? one1[1] : 'partners'}</span><span style="font-size:12px;color:#6B7477">added this month</span></div>
${recent.map((x) => `<div class="row" data-goto="${x.p.id}|${esc(x.email)}" style="display:flex;gap:12px;align-items:center;padding:9px 6px;border-radius:10px">${orgLogo(x.email, x.org, 32)}<div style="flex:1;min-width:0"><div style="font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(x.org)}</div><div style="font-size:12px;color:#6B7477;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(x.name)} · ${esc(x.role)}</div></div><span class="chip" style="background:${tint(PCOLOR[x.p.id], 0.1)};color:${PCOLOR[x.p.id]};white-space:nowrap">${esc(x.p.name)}</span></div>`).join('') || emptyState('No new contacts yet', 'New verified contacts added this month will show up here.')}
</section></div>
</main></div>`;
}

// ---------- 0.1.27: small windows (Fit, Warm reply) ----------
// 0.1.40: the same person's row on the same side (a judge stays a judge when they are also a sponsor).
const sameRow = (x) => x.p.lg ? contactsOf(x.p).find((y) => y.key === x.key) : contactsOf(x.p).find((y) => y.email.toLowerCase() === x.email.toLowerCase() && sideOf(y) === sideOf(x));
const findRow = (pid, email) => contactsOf(projById(pid)).find((y) => y.email.toLowerCase() === String(email).toLowerCase());
const today10 = () => new Date().toISOString().slice(0, 10);
// Save a line in the shared notes (column J) without changing the status.
async function addNote(x, line, statusOverride) {
  const row = S.tabs[x.p.tab][x.row - 1]; const before = [row[8], row[9]];
  row[9] = `${row[9] ? row[9] + ' | ' : ''}${line}`; if (statusOverride) row[8] = statusOverride; render();
  try { await setRow({ tab: x.p.tab, row: x.row, email: x.email, status: row[8] || x.status, note: row[9] }); toast('Saved for the whole team.', 1500); }
  catch (err) { row[8] = before[0]; row[9] = before[1]; render(); toast('Not saved: ' + err.message, 5000); }
}
const proofKey = (x, i) => `${x.p.id}|${x.email}|${i}`;
function vFitPop() {
  const x = findRow(S.fitPop.pid, S.fitPop.email); if (!x) return '';
  const f = x.fit; const ok = approvedWhy(x); const sc = f ? f.score : 0; const col = fitColor(sc);
  const reasons = (f ? f.reasons : []).map((r, i) => {
    const h = hashText(r.text); const used = ok && ok.h === h; const opened = S.opened.has(proofKey(x, i));
    const editing = S.fitPop.edit === i;
    const btn = !r.url ? (r.own ? '<span class="muted" title="From our own files, so there is no public link. It stays out of emails">From our records</span>' : `<span class="muted" title="No proof link, so it can't go in an email">No proof link</span>`)
      : used ? `<span class="chip" style="background:#E3F3E8;color:#1F6B3A">✓ In the email</span><button class="lnk" data-whyoff="1">Remove</button>`
      : `<button class="btn btn-s" style="height:28px;font-size:12px;padding:0 10px" data-whyuse="${i}" ${opened ? '' : 'disabled'} title="${opened ? 'Write the sentence that goes in the email' : 'Open the proof link first and check it'}">Use in email</button>`;
    return `<div class="fitr"><div style="display:flex;gap:8px;align-items:flex-start">${CHECK}<div style="flex:1;font-size:13px;line-height:1.5">${esc(r.text)}${r.url ? `<div><a href="${esc(r.url)}" target="_blank" data-proof="${esc(proofKey(x, i))}" style="color:#0E7C9B;font-size:12px">${opened ? '✓ Opened · ' : 'Open proof · '}${esc(hostOf(r.url))} ↗</a></div>` : ''}</div><div style="display:flex;gap:6px;align-items:center;flex-shrink:0">${btn}</div></div>
${editing ? `<div style="margin-top:8px;display:flex;flex-direction:column;gap:6px"><label class="label" style="font-size:10px">Sentence for the email (check every word against the proof)</label><textarea id="whytext" class="input" style="height:70px;padding:8px;resize:vertical">${esc(S.fitPop.draft || '')}</textarea><div style="display:flex;gap:6px;justify-content:flex-end"><button class="btn btn-s" style="height:30px;font-size:12px" data-action="whycancel">Cancel</button><button class="btn btn-p" style="height:30px;font-size:12px" data-whysave="${i}">I checked the proof · Save</button></div></div>` : ''}</div>`;
  }).join('') || '<div style="font-size:13px;color:#6B7477">No reasons yet. The weekly data task adds them with proof links.</div>';
  return `<div class="overlay pop" data-action="closepop"><div class="card popcard" style="width:560px">
<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px"><div style="display:flex;gap:12px;align-items:center">${orgLogo(x.email, x.org, 40)}<div><div style="font-weight:700;font-size:15px">${esc(x.name || x.org)}</div><div style="font-size:12px;color:#6B7477">${esc(x.role)} · ${esc(x.org)}</div></div></div><button class="xbtn" data-action="closepop" title="Close">${ic('x', 16)}</button></div>
<div style="display:flex;align-items:center;gap:14px;margin-top:16px"><span class="mono" style="font-size:34px;font-weight:700;color:${col[1]}">${f ? sc : '—'}<span style="font-size:13px;color:#9AA3A6">/100</span></span><div style="flex:1"><div style="height:6px;background:#EEF0F0;border-radius:3px"><div style="height:100%;width:${sc}%;background:${col[1]};border-radius:3px"></div></div><div style="font-size:12px;color:#6B7477;margin-top:6px">Fit for ${esc(x.p.name)}${f && f.rejected ? ' · <b style="color:#8A2A1F">marked "Not a fit"</b>' : ''}</div></div></div>
<div class="label" style="font-size:10px;margin-top:16px">Why they fit</div>
<div style="display:flex;flex-direction:column;gap:2px;margin-top:6px">${reasons}</div>
<div style="font-size:11.5px;color:#6B7477;margin-top:12px;line-height:1.5">${ic('lock', 11, '#6B7477')} A reason goes in an email only after someone opens its proof and saves the sentence. Without that, the email uses the person's role from LinkedIn.</div>
<div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;border-top:1px solid #EEF0F0;padding-top:12px">${f && f.rejected ? '<span></span>' : `<button class="btn btn-s" style="height:32px;font-size:12.5px;color:#8A2A1F;border-color:#F0C9C2" data-action="notfit">Not a fit</button>`}<button class="btn btn-p" style="height:32px;font-size:12.5px" data-action="closepop">Done</button></div></div></div>`;
}
// 0.1.40: under the tag, what they ask for, the suggested answer (editable), the file and the Send button.
function aiCard(y) {
  const a = aiOf(y); const W0 = S.warmPop || {};
  if (!a.approval && !a.reply) {
    return `<div style="margin-top:14px;font-size:12.5px;color:#6B7477;display:flex;justify-content:space-between;align-items:center;gap:10px"><span>${W0.reading ? 'Reading the reply…' : 'No suggested answer yet.'}</span>${W0.reading ? '' : `<button class="btn btn-s" style="height:30px;font-size:12px" data-action="airead">Suggest an answer</button>`}</div>`;
  }
  const c = AI_C[a.approval] || AI_C[AI_ST.wait];
  const list = (PFILES[y.p.id] || {}).list; if (!list && !W0.loadingFiles) { W0.loadingFiles = true; projectFiles(y.p).then(() => { if (S.warmPop === W0) render(); }); }
  const file = W0.file !== undefined ? W0.file : a.file; const missing = file.startsWith(AI_MISSING);
  // 0.1.43: GIE projects keep the file's Drive link in the sheet; the list shows names. A name or a link from Orion still shows.
  const opts = [['', 'No file'], ...(list || []).map((f) => [fileCell(y.p, f.name, list), f.name])];
  const cur = missing ? '' : file; const curId = driveIdOf(cur);
  const sel = cur ? (opts.find(([v, t]) => v === cur || t === cur || (curId && driveIdOf(v) === curId)) || [cur])[0] : '';
  if (cur && !opts.some(([v]) => v === sel)) opts.push([cur, `${fileLabel(y.p, cur) === 'Drive file' ? 'Drive file' : fileLabel(y.p, cur)} (not in the folder)`]);
  const sent = a.approval === AI_ST.sent, going = a.approval === AI_ST.going;
  const mine = isMine(y); const who = replyTo(y);
  return `<div style="margin-top:12px;display:flex;flex-direction:column;gap:6px">
${a.request ? `<div style="font-size:13px;color:#1E2426;direction:rtl;text-align:right;background:#F7F8F8;border-radius:8px;padding:7px 10px">${esc(a.request)}</div>` : ''}
<div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px"><span class="label" style="font-size:10px">Suggested answer</span><span class="chip" style="background:${c[0]};color:${c[1]}">${c[2]}</span></div>
<textarea id="aireply" class="input" style="height:150px;padding:9px 10px;resize:vertical;font-size:12.5px;line-height:1.5" ${sent || going ? 'disabled' : ''}>${esc(W0.draft !== undefined ? W0.draft : a.reply)}</textarea>
<span class="label" style="font-size:10px;margin-top:4px">File</span>
${missing ? `<div style="font-size:12px;color:#8A2A1F;direction:rtl;text-align:right">${esc(file)}</div>` : ''}
<select id="aifile" class="input" style="height:34px;font-size:12.5px" ${sent || going ? 'disabled' : ''}>${opts.map(([v, t]) => `<option value="${esc(v)}" ${v === sel ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>
${sent ? '' : mine ? `<div style="display:flex;justify-content:flex-end;margin-top:4px"><button class="btn btn-p" style="height:32px;font-size:12.5px" data-action="aisend" ${going || W0.sending ? 'disabled' : ''}>${ic('send', 13, 'currentColor')}${W0.sending ? 'Sending…' : 'Send answer'}</button></div>` : `<div style="font-size:11.5px;color:#6B7477">This reply came to ${esc(shortName(who))}, so the answer goes from their Wasel.</div>`}
</div>`;
}
function vWarmPop() {
  const x = findRow(S.warmPop.pid, S.warmPop.email); if (!x) return '';
  const r = replyAnywhere(x); if (!r) return '';
  const c = REPLY_C[r.tag] || REPLY_C.Maybe;
  return `<div class="overlay pop" data-action="closepop"><div class="card popcard" style="width:480px">
<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px"><div style="display:flex;gap:12px;align-items:center">${orgLogo(x.email, x.org, 40)}<div><div style="font-weight:700;font-size:15px">${esc(x.name || x.org)}</div><div style="font-size:12px;color:#6B7477">${esc(x.role)} · ${esc(x.org)}</div></div></div><button class="xbtn" data-action="closepop" title="Close">${ic('x', 16)}</button></div>
<div style="display:flex;gap:8px;align-items:center;margin-top:14px;flex-wrap:wrap"><span class="chip" style="background:${c[0]};color:${c[1]};font-weight:700">${esc(r.tag)}</span>${r.p.id !== x.p.id ? `<span class="chip" style="background:${tint(PCOLOR[r.p.id], 0.12)};color:${PCOLOR[r.p.id]}">Replied in ${esc(r.p.name)}</span>` : ''}${r.date ? `<span style="font-size:12px;color:#6B7477">${fmtDate(r.date)}</span>` : ''}</div>
<div style="font-size:13.5px;line-height:1.6;color:#1E2426;background:#F7F8F8;border-radius:10px;padding:12px 14px;margin-top:10px">${r.text ? `${quoteText(r.text)}` : '<span style="color:#6B7477">The reply text isn\'t saved yet. Open it in Gmail.</span>'}</div>
<div class="label" style="font-size:10px;margin-top:14px">Change the tag</div>
<div style="display:flex;gap:6px;margin-top:6px">${['Interested', 'Maybe', 'Not now'].map((k) => `<button class="chip" data-settag="${k}" style="cursor:pointer;padding:6px 10px;border:1px solid ${k === r.tag ? REPLY_C[k][1] : '#E3E6E7'};background:${k === r.tag ? REPLY_C[k][0] : '#fff'};color:${REPLY_C[k][1]}">${k}</button>`).join('')}</div>
${aiCard(r.y)}
<div style="display:flex;justify-content:space-between;align-items:center;margin-top:16px;border-top:1px solid #EEF0F0;padding-top:12px"><a href="https://mail.google.com/mail/u/0/#search/${encodeURIComponent('from:' + x.email)}" target="_blank" style="color:#0E7C9B;font-size:12.5px">Open in Gmail ↗</a><span style="display:flex;gap:8px"><button class="btn btn-s" style="height:32px;font-size:12.5px" data-action="warmopen">Open contact</button><button class="btn btn-p" style="height:32px;font-size:12.5px" data-action="closepop">Close</button></span></div></div></div>`;
}
// Change a reply's tag: the latest "Reply (TAG)" in the row where the reply was saved.
async function setReplyTag(x, tag) {
  const r = replyAnywhere(x); if (!r) return; const y = r.y;
  const row = S.tabs[y.p.tab][y.row - 1]; const note = String(row[9] || '');
  const i = note.lastIndexOf('Reply (');
  let next = i >= 0 ? note.slice(0, i) + note.slice(i).replace(/^Reply \((Interested|Maybe|Not now|Auto-reply)\)/, `Reply (${tag})`) : `${note}${note ? ' | ' : ''}Reply (${tag}) on ${today10()}: `;
  next += ` | Tag set to ${tag} by ${S.user?.email} on ${today10()}`;
  const status = tag === 'Interested' && history(y).length ? 'مهتم' : y.status === 'مهتم' ? 'رد' : y.status;
  const before = [row[8], row[9]]; row[8] = status; row[9] = next; render();
  try { await setRow({ tab: y.p.tab, row: y.row, email: y.email, status, note: next }); toast('Tag saved for the whole team.', 1500); }
  catch (err) { row[8] = before[0]; row[9] = before[1]; render(); toast('Not saved: ' + err.message, 5000); }
}

// ---------- 0.1.27: lists behind the dashboard numbers ----------
const LISTS = { replies: 'Replies', followups: 'Follow-ups due', new: 'New, last 30 days', all: 'Verified contacts' };
function vList() {
  const k = S.list, sec = secOn(); const everyone = inSec(all()).filter((x) => !x.bounced);
  const seen = new Set(); const one = (arr) => arr.filter((x) => { const e = x.email.toLowerCase(); if (seen.has(e)) return false; seen.add(e); return true; });
  const q = S.q.toLowerCase(); const match = (x) => !q || `${x.name} ${x.org} ${x.email} ${x.role} ${x.p.name}`.toLowerCase().includes(q);
  let head = '', body = '';
  const projChips = (x) => rowsOf(x.email).map((y) => `<span class="chip" style="background:${tint(PCOLOR[y.p.id], 0.1)};color:${PCOLOR[y.p.id]};white-space:nowrap">${esc(y.p.name)}</span>`).join('');
  const person = (x) => `<div style="display:flex;gap:10px;align-items:center;min-width:0">${orgLogo(x.email, x.org, 32)}<div style="min-width:0"><div style="font-weight:600;font-size:13.5px;display:flex;gap:6px;align-items:center">${esc(x.name || x.org)}${roleDot(x)}</div><div style="font-size:12px;color:#6B7477;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(x.role)} · ${esc(x.org)}</div></div></div>`;
  if (k === 'replies') {
    const reps = one(everyone.filter((x) => !isTestRow(x) && replyAnywhere(x))).map((x) => replyAnywhere(x)).filter((r) => (!S.tagF || r.tag === S.tagF) && match(r.y)).sort((a, b) => (b.date || 0) - (a.date || 0));
    head = `<div class="wfilt">${['', 'Interested', 'Maybe', 'Not now'].map((t) => `<button class="${(S.tagF || '') === t ? 'on' : ''}" data-tagf="${t}">${t || 'All'}</button>`).join('')}</div>`;
    body = reps.map((r) => { const c = REPLY_C[r.tag] || REPLY_C.Maybe; const to = (cn(r.y).match(/Replied to (\S+?) on/g) || []).slice(-1)[0]; return `<div class="row lrow" data-goto="${r.p.id}|${esc(r.y.email)}" style="grid-template-columns:1.2fr 1.6fr 120px">${person(r.y)}<div style="min-width:0"><div class="mono" style="font-size:12px;color:#4B5457">${esc(r.y.email)}</div><div style="font-size:12.5px;color:#1E2426;margin-top:3px;line-height:1.45">${r.text ? `${quoteText(r.text)}` : '<span style="color:#6B7477">Reply text not saved yet</span>'}</div>${aiOf(r.y).request ? `<div style="margin-top:4px"><span dir="rtl" style="font-size:12px;color:#1E2426;background:#F1F3F3;border-radius:6px;padding:2px 8px">${esc(aiOf(r.y).request)}</span></div>` : ''}<div style="display:flex;gap:6px;margin-top:5px;flex-wrap:wrap"><span class="chip" style="background:${tint(PCOLOR[r.p.id], 0.1)};color:${PCOLOR[r.p.id]}">${esc(r.p.name)}</span>${to ? `<span style="font-size:11.5px;color:#6B7477">to ${esc(shortName(to.replace(/Replied to | on/g, '')))}</span>` : ''}</div></div><div style="display:flex;flex-direction:column;align-items:flex-end;gap:5px"><span class="chip" style="background:${c[0]};color:${c[1]};font-weight:700">${esc(r.tag)}</span><span style="font-size:11.5px;color:#6B7477">${r.date ? fmtDate(r.date) : ''}</span></div></div>`; }).join('');
    if (!body) body = emptyState('No replies yet', 'Replies show up here automatically, from every project.');
  } else if (k === 'followups') {
    const due = one(dueIn(everyone).filter(match).sort((a, b) => sentDate(a) - sentDate(b)));
    const byP = PROJECTS.map((p) => [p, due.filter((x) => x.p.id === p.id)]).filter(([, l]) => l.length);
    body = byP.map(([p, l]) => `<div class="lgroup"><div style="display:flex;justify-content:space-between;align-items:center;padding:12px 18px;background:${tint(PCOLOR[p.id], 0.06)}"><span style="display:flex;gap:10px;align-items:center">${logo(p, 28)}<b style="font-size:14px">${esc(p.name)}</b><span class="mono" style="font-size:12px;color:#6B7477">${l.length}</span></span><button class="btn btn-s" style="height:30px;font-size:12px;border-color:#EBD9B0;color:#7A4B00" data-fuall="${p.id}">${ic('send', 13)}Follow up all (${l.length})</button></div>
${l.map((x) => { const t = lastTouch(x); return `<div class="row lrow" data-goto="${p.id}|${esc(x.email)}" style="grid-template-columns:1.3fr 1fr 150px">${person(x)}<div style="font-size:12.5px;color:#4B5457">Sent ${t ? fmtDate(t.date) + ' · ' + esc(t.who) : ''}<div style="font-size:11.5px;color:#6B7477">${followUps(x) ? followUps(x) + ' follow-up' + (followUps(x) > 1 ? 's' : '') + ' sent' : 'No follow-up yet'}</div></div><div style="text-align:right"><span class="chip" style="background:#FBEED5;color:#7A4B00">${Math.round(daysAgo(sentDate(x)))} days</span></div></div>`; }).join('')}</div>`).join('') || emptyState('No follow-ups due', `People show up here ${FOLLOW_UP_DAYS} days after an email with no reply.`);
  } else {
    const l = one(everyone.filter((x) => (k === 'new' ? x.isNew : true) && match(x)).sort((a, b) => (b.date || 0) - (a.date || 0)));
    head = `<span style="font-size:12.5px;color:#4B5457">${!sec || sec === 'sponsor' ? totalsLine(l) : `<b class="mono" style="color:#1E2426">${fmtNum(l.length)}</b> ${SEC_ONE[sec][1]}`}</span>`;
    body = l.slice(0, 400).map((x) => `<div class="row lrow" data-goto="${x.p.id}|${esc(x.email)}" style="grid-template-columns:1.3fr 1fr 1.3fr">${person(x)}<span class="mono" style="font-size:12px;color:#4B5457;overflow:hidden;text-overflow:ellipsis">${esc(x.noEmail ? x.phone : x.email)}</span><div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end">${projChips(x)}</div></div>`).join('') + (l.length > 400 ? `<div style="padding:14px 18px;font-size:12.5px;color:#6B7477">Showing 400 of ${fmtNum(l.length)}. Search to narrow it down.</div>` : '') || emptyState('Nobody here yet', 'Try another search.');
  }
  return `<div class="grid-bg" style="flex:1;display:flex;flex-direction:column;overflow:hidden">${topbar('dashboard', `${sec ? secName() + ' · ' : ''}${LISTS[k]}`)}
<main style="flex:1;min-height:0;padding:22px 32px;display:flex;flex-direction:column;gap:14px;max-width:1300px;width:100%;margin:0 auto;box-sizing:border-box">
<div style="display:flex;align-items:center;justify-content:space-between;gap:14px"><div style="display:flex;align-items:center;gap:12px"><button class="btn btn-s" style="height:34px" data-go="dashboard">← Dashboard</button><h1 class="sg" style="margin:0;font-size:26px;letter-spacing:-.5px">${LISTS[k]}</h1><span style="font-size:12.5px;color:#6B7477">${sec ? secName() + ', all projects' : 'All projects'}</span></div>
<div style="display:flex;gap:10px;align-items:center">${head}<input id="q" class="input" style="height:34px;width:240px" placeholder="Search name, company, project" value="${esc(S.q)}"></div></div>
<section class="card scroll" style="flex:1;min-height:0">${body}</section></main></div>`;
}

// ---------- compose ----------
// The editor is rich text. Gold "auto" chips are filled in for each person when sending.
const FIELDS = [['first', 'First name'], ['full', 'Full name'], ['company', 'Company'], ['why', 'Why you'], ['me', 'Your name']];
// 0.1.45: Legacy emails fill in the person's own past: the line about when they joined, their team and the year.
const FIELDS_LG = [['first', 'First name'], ['full', 'Full name'], ['past', 'Their participation'], ['team', 'Team'], ['pyear', 'Year they joined'], ['company', 'School / university'], ['link', 'The link'], ['other', 'Other competition'], ['ohint', 'What it is about'], ['site', 'Its website'], ['me', 'Your name']];
const isLg = (C) => !!C && String((C.pids || [])[0]).startsWith('lg-');
const FIELD_LABEL = Object.fromEntries([...FIELDS_LG, ...FIELDS]);
const chip = (k) => `<span class="tok" data-tok="${k}" contenteditable="false" title="${k === 'why' ? 'A line about this person: their role, or a reason someone approved in the Fit window' : 'Filled in automatically for each person'}">${FIELD_LABEL[k]}</span>`;
// Legacy has four ready emails to choose from (30 Dec 2026). Three of them carry a link the sender pastes in once.
const LG_TPL = {
  lghi: { t: 'How have you been?', d: 'We remember you, and we want to hear what you have achieved since', s: 'How have you been since {PROJECT}?',
    b: `<p>Dear ${chip('first')},</p><p>${chip('past')} We still remember you and what you built with us in {PROJECT}, and we would love to know how you are doing.</p><p>What have you achieved since then? A new job, a startup, another award, or a project you are proud of: tell us about it, big or small.</p><p><b>From the heroes of yesterday to the heroes of tomorrow: your success is the story we are proudest to tell.</b></p><p>Just reply to this email with a few lines. A photo is welcome too, and with your permission we would love to share your story with the students who come after you.</p><p>Best regards,</p>` },
  lgform: { t: 'Tell us what you think', d: 'Thank them, and ask them to fill in a feedback form', s: 'Your opinion can shape the next {PROJECT}',
    b: `<p>Dear ${chip('first')},</p><p>${chip('past')} Thank you for the effort and the ideas you brought to {PROJECT}.</p><p><b>You have lived the experience, so nobody can tell us how to make it better than you.</b> We would be grateful if you could share your honest opinion in this short form:</p><p>${chip('link')}</p><p>We read every answer, and what you tell us goes straight into planning the next edition.</p><p>Thank you for helping the next teams have an even better experience.</p><p>Best regards,</p>` },
  lgjoin: { t: 'Join us again', d: 'Thank them, and invite them to the next edition', s: 'You are invited to join {PROJECT} again',
    b: `<p>Dear ${chip('first')},</p><p>${chip('past')} It was a wonderful participation, and we are still proud to have had you with us.</p><p><b>We would be very happy to see you in {PROJECT} again this coming edition.</b> {HINT}</p><p>You can see all the details and register here:</p><p>${chip('link')}</p><p>If you know a friend or a team who would enjoy it, please pass this invitation on. And if you have any question, just reply to this email.</p><p>Best regards,</p>` },
  lgother: { t: 'Try another competition', d: 'Because of what they achieved, invite them to a different competition of ours', s: 'After {PROJECT}, an invitation to [Other competition]',
    b: `<p>Dear ${chip('first')},</p><p>${chip('past')} We are proud of what you achieved with us in {PROJECT}.</p><p><b>That is why we thought of you for another of our competitions, one we believe would suit you well: ${chip('other')}.</b></p><p>${chip('ohint')}</p><p>Read more about it: ${chip('site')}<br>Register here: ${chip('link')}</p><p>You already know how to turn an idea into something real, and we would love to see what you do with this one. If you have any question, just reply to this email.</p><p>Best regards,</p>` },
};
const LG_LINK = { lgform: ['Feedback form link', 'Fill in the feedback form'], lgjoin: ['Registration link', 'See the details and register'], lgother: ['Registration link', 'Register now'] };
// "Try another competition": the competition the sender picks, never the one these people came from. Its two links are kept for next time.
const LG_SITE = { spna: 'https://seaperchnorthafrica.org' };
const lgOthers = (C) => { const p = projById(C.pids[0]); return PROJECTS.filter((q) => q.id !== p.base && q.id !== 'olo'); };
const lgOther = (C) => (C.tpl === 'lgother' && lgOthers(C).find((q) => q.id === C.other)) || null;
function lgOtherPick(C, id) { const v = (S.settings.lgOther || {})[id] || {}; C.other = id; C.site = v.site || LG_SITE[id] || ''; C.links.lgother = v.reg || LG_SITE[id] || ''; }
// The follow-ups answer the first email, whichever of the four it was.
const LG_FU = { s: 'Re: {PROJECT}', b: `<p>Dear ${chip('first')},</p><p>I just wanted to make sure our last email reached you. It would mean a lot to us at <b>{PROJECT}</b> to hear from you.</p><p>Everything you need is in the message below, and you can simply reply here.</p><p>Best regards,</p>` };
const LG_RE = { s: 'Re: {PROJECT}', b: `<p>Dear ${chip('first')},</p><p>One last note from the <b>{PROJECT}</b> team. If now is not a good time, no problem at all: you are always part of our family, and you can write to us whenever you like.</p><p>Best regards,</p>` };
const LG_KEYS = Object.keys(LG_TPL);
const lgLinkOk = (u) => /^https?:\/\/[^\s"'<>]+\.[^\s"'<>]{2,}$/i.test(String(u || '').trim());
const lgLinkOf = (C, k) => String((C.links || {})[k] || '').trim();
// Choosing a link once keeps it for this program, for the next send.
function lgLinkSave(C, k) { const m = { ...(S.settings.lgLinks || {}), [`${C.pids[0]}|${k}`]: lgLinkOf(C, k) }; S.settings.lgLinks = m; W.setSettings({ lgLinks: m }); }
const STD_SUBJECT = 'Partnership invitation: [Company] x {PROJECT}';
const PART_SUBJECT = 'Invitation to take part in {PROJECT}';
const MULTI_SUBJECT = 'STEM partnership opportunities with GIE';
const FU_SUBJECT = 'Re: Partnership invitation: [Company] x {PROJECT}';
const FU_BODY = `<p>Dear ${chip('first')},</p><p>Following up on my note from a few days ago, in case it got buried. We're lining up partners for the coming edition of <b>{PROJECT}</b>, and ${chip('company')} would be a great fit.</p><p>Would a quick meeting work for you? Pick any time that suits you and I'll send you the invite link, or share your number if you'd prefer a call.</p><p>Best regards,</p>`;
// Sponsors who never replied get a thank-you 30 days after the first email (approved 9 Dec). It is not a close:
// it thanks them, says we are still interested in this or any other program, and leaves the door open.
const RE_SUBJECT = 'Re: Partnership invitation: [Company] x {PROJECT}';
const RE_BODY = `<p>Dear ${chip('first')},</p><p>Thank you for your time since my note about <b>{PROJECT}</b>. We're still very much interested in working with ${chip('company')}, whether on this edition or any of our other competitions and programs.</p><p>We're building a strong group of partners, and we'd be honoured to have ${chip('company')} among them.<!--PACK--></p><p>If anything catches your interest, I'd be glad to set up a quick meeting whenever suits you. I'll send you the invite link, or share your number if you'd prefer a call.</p><p>Best regards,</p>`;
// 0.1.36: sponsors get a second follow-up (7 days after the first one) before the 30-day thank-you.
const FU2_BODY = `<p>Dear ${chip('first')},</p><p>Just a short note to bring <b>{PROJECT}</b> back to the top of your inbox. We'd still love to have ${chip('company')} with us this edition, and I'm happy to share any details that would help.<!--PACK--></p><p>Would a quick meeting work for you? Pick any time that suits you and I'll send you the invite link, or share your number if you'd prefer a call.</p><p>Best regards,</p>`;
// 0.1.36: participants also get a thank-you 30 days after the first email if they never replied. Not a close.
const THXP_SUBJECT = 'Re: Invitation to take part in {PROJECT}';
const THXP_BODY = `<p>Dear ${chip('first')},</p><p>Thank you for your time since my note about <b>{PROJECT}</b>. We'd still be very happy to have a team from ${chip('company')} with us, in this edition or any of our other competitions, and I'm glad to send the details whenever it suits you.</p><p>If anything catches your interest, I'd be glad to set up a quick meeting whenever suits you. I'll send you the invite link, or share your number if you'd prefer a call.</p><p>Best regards,</p>`;
// Participants (schools, centres, universities): no personal name needed; the greeting stays general.
const FUP_SUBJECT = 'Following up: {PROJECT}';
const FUP_BODY = `<p>Dear ${chip('first')},</p><p>A quick follow-up on my note about <b>{PROJECT}</b>, to make sure it reached the right person. I'd be glad to send the dates and help you register a team.</p><p>If it's easier, just reply here with any questions.</p><p>Best regards,</p>`;
const REP_SUBJECT = 'Checking in: {PROJECT}';
const REP_BODY = `<p>Dear ${chip('first')},</p><p>I'm checking in once more about <b>{PROJECT}</b>. If this isn't the right time, no problem at all. And if someone else handles competitions at your organization, I'd be grateful if you could pass this along.</p><p>Best regards,</p>`;
// SeaPerch North Africa 2027 has its own approved wording (dates, early-bird, handbook). The early-bird lines drop out after 1 Jan 2027.
const SPNA_URL = '<a href="https://seaperchnorthafrica.org">https://seaperchnorthafrica.org</a>';
// 0.1.40: a short video about the competition, in the participants' first email.
const SPNA_VIDEO = 'https://www.instagram.com/reel/DhA9fw_gGWb/';
// 0.1.55: a second one, about the questions people ask.
const SPNA_VIDEO2 = 'https://www.instagram.com/reel/Dhk3riPHIDf/';
const spnaTpl = () => {
  const early = Date.now() < Date.parse('2027-01-02T00:00:00+02:00');
  const hb = ' The participants guide (PDF) is attached.';
  const sOpen = early ? 'SeaPerch North Africa 2027 is open: early-bird pricing ends January 1' : 'SeaPerch North Africa 2027 is open for registration';
  const facts = `<p>Students design, build and pilot their own underwater robots. The regional final takes place in Cairo in March, and the winning teams qualify for the International SeaPerch Challenge in the USA on June 5\u20136.</p>${early ? '<p>\uD83C\uDF81 Early-bird discount until January 1.</p>' : ''}<p>\uD83D\uDC49 ${SPNA_URL}</p><p>\uD83C\uDFA5 Watch a short video about the competition: ${lnk(SPNA_VIDEO)}</p><p>\uD83C\uDFA5 Your questions about the competition, answered: ${lnk(SPNA_VIDEO2)}</p><p>${hb.trim() ? hb.trim() + ' ' : ''}Many schools enter more than one team, and I'm happy to help you plan that.</p><p>Best regards,</p>`;
  return {
    part: { s: sOpen, b: `<p>Dear SeaPerch Coach,</p><p><b>Registration for the 8th edition of SeaPerch North Africa is now open, and we'd love to see your students in the pool this year.</b></p>${facts}` },
    partprev: { s: sOpen, b: `<p>Dear SeaPerch Coach,</p><p>It was great having your team with us last season, and we'd love to have you back for the 8th edition.</p><p><b>Registration for SeaPerch North Africa 2027 is now open, and we'd love to see your students in the pool again.</b></p>${facts}` },
    fup: { s: 'Re: ' + sOpen, b: `<p>Dear SeaPerch Coach,</p><p>A quick follow-up on my note from a few days ago, to make sure it reached the right person. ${early ? 'Early-bird registration for SeaPerch North Africa 2027 is open until January 1.' : 'Registration for SeaPerch North Africa 2027 is open.'} Registration and details are here: ${SPNA_URL}</p><p>If it's easier, reply to this email with any questions and I'll help you get a team registered.</p><p>Best regards,</p>` },
    rep: { s: 'SeaPerch North Africa 2027: still room for your team', b: `<p>Dear SeaPerch Coach,</p><p>I'm checking in once more about SeaPerch North Africa 2027. Registration is still open, the regional final takes place in Cairo in March, and the winning teams qualify for the international challenge in the USA on June 5\u20136.</p><p>If this isn't the right time, no problem at all. And if someone else at your school handles robotics or STEM competitions, I'd be grateful if you could pass this along: ${SPNA_URL}</p><p>Best regards,</p>` },
    thxp: { s: 'Re: ' + sOpen, b: `<p>Dear SeaPerch Coach,</p><p>Thank you for your time since my note about SeaPerch North Africa 2027. We'd still be very happy to see your students in the pool, this edition or in any of our other competitions. Registration and details are here: ${SPNA_URL}</p><p>If anything catches your interest, I'd be glad to set up a quick meeting whenever suits you. I'll send you the invite link, or share your number if you'd prefer a call.</p><p>Best regards,</p>` },
    fu: { s: 'Re: Partnership invitation: [Company] x SeaPerch North Africa', b: `<p>Dear ${chip('first')},</p><p>Following up on my note from a few days ago, in case it got buried. We're lining up partners for the 2027 edition, and ${chip('company')} would be a great fit<!--SECTOR-->.<!--PACK--></p><p>Would a quick meeting work for you? Pick any time that suits you and I'll send you the invite link, or share your number if you'd prefer a call.</p><p>Best regards,</p>` },
  };
};
const INTRO = `<p>I'm with Global Innovation &amp; Entrepreneurship (GIE), and we run <b>{PROJECT}</b>. {HINT}</p>`;
// Sponsors (approved 11 Dec): the role line, then straight away what we ask for and what they get,
// one short proof about the program, the attachments, then one question. About 100 words.
const GAIN = {
  bank: 'youth impact with real numbers for your ESG report, and your name in front of the engineers, analysts and founders you will be hiring in a few years',
  energy: "your name on the program where the region's next engineers learn to build, and STEM impact you can put in your CSR and ESG report",
  tech: 'an early link to students who want to work in technology, visibility with schools, universities and government partners, and STEM impact you can report',
  csr: 'a CSR program that is already running and proven: your budget reaches students directly, your brand is on every stage, and you get clear results for your CSR and ESG report',
};
const ASKGAIN = (g) => `<p><b>We'd like ${chip('company')} to sponsor {PROJECT} this coming edition. In return, you get ${g}.</b></p><p>{HINT}<!--ATT--></p>`;
const ASK = `<p>Would you be open to a quick meeting at a time that suits you? Just let me know when works best and I'll send you the invite link. If you'd prefer a phone call, share your number and I'll call you.</p><p>Best regards,</p>`;
const OPEN = `<p>Dear ${chip('first')},</p><p>${chip('why')}</p>`;
// One standard email per sector. The app picks one for each person; the sender can pick another.
const TPL = {
  bank: `${OPEN}${ASKGAIN(GAIN.bank)}${ASK}`,
  energy: `${OPEN}${ASKGAIN(GAIN.energy)}${ASK}`,
  tech: `${OPEN}${ASKGAIN(GAIN.tech)}${ASK}`,
  csr: `${OPEN}${ASKGAIN(GAIN.csr)}${ASK}`,
  part: `<p>Dear ${chip('first')},</p><p><b>We'd like a team from ${chip('company')} to compete in {PROJECT} this year.</b> {HINT}</p><p>I'm with Global Innovation &amp; Entrepreneurship (GIE), the organizer, and I'd be glad to send you the dates and how to register.</p><p>Would you be open to a quick meeting at a time that suits you? Just let me know when works best and I'll send you the invite link. If you'd prefer a phone call, share your number and I'll call you.</p><p>Best regards,</p>`,
  lghi: LG_TPL.lghi.b, lgform: LG_TPL.lgform.b, lgjoin: LG_TPL.lgjoin.b, lgother: LG_TPL.lgother.b, lgfu: LG_FU.b, lgre: LG_RE.b,
  fu: FU_BODY,
  re: RE_BODY,
  fu2: FU2_BODY,
  fup: FUP_BODY,
  rep: REP_BODY,
  thxp: THXP_BODY,
};
// Arab FinTech Challenge sponsors get their own wording, from the 2027 sponsorship packages.
const afcTpl = () => {
  const s = '[Company] x Arab FinTech Challenge 2027';
  const b = `${OPEN}<p><b>We'd like ${chip('company')} to sponsor the Arab FinTech Challenge 2027. In return, you meet the 10 best early-stage fintech ideas in the Arab region before investors do, with the first right to pilot or invest in the winner.</b></p><p>The 5th edition is planned for September 2027 at the Jordan FinTech Festival. In 2026, 50 teams from 7 countries applied, and the finalists pitched to judges from banks, regulators and investors.<!--ATT--></p>${ASK}`;
  return { bank: { s, b }, energy: { s, b }, tech: { s, b }, csr: { s, b } };
};
// 0.1.40: 3olomngy's attached files and clips link, changed in Settings by the 3olomngy account.
const OLO_LINK_DEFAULT = 'https://linktr.ee/mohammad.essam.saad';
const OLO_FILES_DEFAULT = [{ name: '3olomngy-Science-Show-Portfolio.pdf', label: 'Science Show Portfolio', src: 'pack' }, { name: '3olomngy-STEM-Workshops-Catalogue.pdf', label: 'STEM Workshops Catalogue', src: 'pack' }];
const oloFileList = () => (S.oloFiles || (Array.isArray(S.settings.oloFiles) ? S.settings.oloFiles : OLO_FILES_DEFAULT));
const oloLink = () => (S.settings.oloLink === undefined ? OLO_LINK_DEFAULT : String(S.settings.oloLink || ''));
function oloMore() {
  const names = joinNames(oloFileList().map((f) => `<b>${esc(f.label)}</b>`)); const l = oloLink();
  const clips = l ? `<a href="${esc(l)}">our live show clips</a>` : '';
  if (names && clips) return `You can explore our full details in the attached ${names}, or check out ${clips}.`;
  if (names) return `You can explore our full details in the attached ${names}.`;
  return clips ? `You can check out ${clips}.` : '';
}
const OLO_TPL_V = 1; // bump when the 3olomngy emails change, so an old saved copy doesn't hide the new text
const SPNA_TPL_V = 2; // bump when the SeaPerch participants' first email changes, so a saved copy doesn't hide the new text
// 3olomngy Science Show: school decision-makers. Its own voice, no GIE wording, links or card.
const oloTpl = () => {
  // 0.1.40: the first email is Mohammad Essam's own text (his Google Doc "Email 3olomngy"). The sentence about the
  // attached files and the clips link follows the files and link set in Settings.
  const s = 'Interactive Science Shows & STEM Workshops for [Company]';
  const b = `<p>Dear ${chip('first')},</p><p>${chip('why')}</p><p>I am Mohammad Essam, founder of <b>3olomngy (The Science Guy)</b>\u2014an edutainment platform bringing science to life for students across Egypt.</p><p>We offer tailored, curriculum-aligned experiences for your school:</p><ul><li><b>Live Science Shows</b></li><li><b>Hands-On STEM Workshops</b></li><li><b>Full STEM Days &amp; Science Fair Setups</b></li><li><b>After-School Clubs &amp; Camps</b></li></ul><p>{OLOMORE}</p><p>If you\u2019d like to set up a quick call, check availability, or inquire about pricing, simply reply to this email or call/WhatsApp me at <b>+20 111 143 6187</b>.</p><p>Looking forward to hearing from you soon.</p><p>Warm regards,</p>`;
  const fs = 'Re: A live science show for [Company]';
  const fb = `<p>Dear ${chip('first')},</p><p>A quick follow-up on my note about bringing the 3olomngy Science Show to ${chip('company')}, to make sure it reached the right person. The portfolio is attached to my first email.</p><p>Would a quick meeting work for you? Pick any time that suits you and I'll send you the invite link, or share your number if you'd prefer a call.</p><p>Best regards,</p>`;
  const rb = `<p>Dear ${chip('first')},</p><p>I'm checking in once more about a science show for ${chip('company')}. If this isn't the right time, no problem at all. And if someone else plans student activities at your school, I'd be grateful if you could pass this along.</p><p>Best regards,</p>`;
  const tb = `<p>Dear ${chip('first')},</p><p>Thank you for your time since my note about the 3olomngy Science Show. We'd still love to bring it to ${chip('company')}, this year or whenever it suits your school's calendar.</p><p>If anything catches your interest, I'd be glad to set up a quick meeting whenever suits you. I'll send you the invite link, or share your number if you'd prefer a call.</p><p>Best regards,</p>`;
  return { part: { s, b }, partprev: { s, b }, fup: { s: fs, b: fb }, rep: { s: fs, b: rb }, thxp: { s: fs, b: tb } };
};
// One sponsor email per project: the ask and what they get first, then the project's own proof.
const SP_EMAIL = {
  spna: { s: '[Company] x SeaPerch North Africa 2027', n: 'SeaPerch North Africa 2027', g: "your name on North Africa's underwater robotics competition, and STEM impact you can put in your CSR and ESG report", f: 'Students design, build and pilot their own underwater robots. The regional final is in Cairo in March, and the winning teams go on to the International SeaPerch Challenge in the USA on June 5–6.' },
  gr: { s: '[Company] x Ground Robotics', n: 'Ground Robotics', g: 'your name on a robotics competition with real-world stakes, and an early link to the engineers who build these robots', f: 'School teams design and program ground robots to clear real challenge courses. The program includes Minesweepers, the first international outdoor robotics competition on humanitarian demining, with IEEE RAS as technical partner.' },
  dt: { s: '[Company] x Deep Tech Geeks', n: 'Deep Tech Geeks', g: 'early access to students building hardware, biotech and advanced-computing ideas, with your name next to the program’s national backers', f: 'Deep Tech Geeks is a builder program with 6 deep-tech tracks. It is sponsored by the Academy of Scientific Research and Technology, with the Ministry of Education and Misr El Kheir Foundation.' },
  aiiot: { s: '[Company] x Egypt AI & IoT', n: 'Egypt AI & IoT', g: 'your brand in front of hundreds of teams building AI and connected-device prototypes, in a national competition', f: 'It is organized by the Ministry of Education and the NTRA. The 10th edition drew 350+ university projects and 400 STEM-school projects.' },
  fanni: { s: '[Company] x Fanni Mobtaker', n: 'Fanni Mobtaker', g: "a direct line to Egypt's best technical and vocational students, the technicians your industry will need, and impact you can report", f: "Running since 2020, Fanni Mobtaker is Egypt's leading platform for vocational innovation, backed by the Academy of Scientific Research and Technology. Students turn practical skills into working inventions." },
  safe: { s: '[Company] x Safe AI Cup', n: 'the Safe AI Cup', g: "your name on the UAE's competition for safe and responsible AI, next to past sponsors DP World and The Walt Disney Company", f: 'Students build AI that is useful and responsible, judged on safety as much as performance. The 2026 edition ran in partnership with the UAE Cyber Security Council.' },
  nasa: { s: '[Company] x NASA Space Apps UAE', n: 'NASA Space Apps UAE', g: "your brand on the UAE edition of NASA's global hackathon, and a first look at students who solve problems with real space data", f: "In 2024, a UAE team from this program won NASA's global Most Inspirational Team award. The program runs 7 local hackathons across 2 countries." },
  hack: { s: '[Company] x UAE Hackathon', n: 'the UAE Hackathon', g: 'your name on the national hackathon launched by the TDRA, and a front-row view of the talent working on national challenges', f: "It is now in its 9th edition, with 18,000+ participants since 2018. Teams prototype solutions to national challenges using government open data." },
  spwa: { s: '[Company] x SeaPerch West Asia', n: 'SeaPerch West Asia', g: 'your name on the underwater robotics program for schools across West Asia, and STEM impact you can put in your CSR and ESG report', f: 'Students build and pilot their own underwater robots, ending in a live pool final. The winning team qualifies for the International SeaPerch Challenge in Maryland, USA, and the 2026 finals were hosted by Sharjah Maritime Academy.' },
  // 0.1.40: facts from GIE's release for the 8th edition (Jan 2026). j = the line asking for a judge from the company.
  uaeaiiot: { s: '[Company] x UAE AI & IoT Challenge', n: 'the UAE AI & IoT Challenge', g: "your brand in front of the UAE's high school, university and startup teams building AI and IoT solutions, and tech and youth impact you can report", f: 'It runs with the Robotics and Automation Society UAE across all seven Emirates, in three tracks: high school, graduation projects and startups. Its first seven editions brought together 3,500+ participants and 120 startups.', j: `We'd also love to have someone from ${chip('company')} on the judging panel, to represent the company and see the projects up close. Is there someone you'd like to nominate?` },
};
// 0.1.40: judges (UAE AI & IoT). An invitation, then a follow-up, a last check-in and a thank-you, like the other emails.
const JUDGE_TPL = {
  uaeaiiot: () => {
    const s = 'Invitation to judge the UAE AI & IoT Challenge'; const rs = 'Re: ' + s;
    return {
      judge: { s, b: `<p>Dear ${chip('first')},</p><p>${chip('why')}</p><p><b>I'm with Global Innovation &amp; Entrepreneurship (GIE), and we'd be honored to have you on the judging panel of the UAE AI &amp; IoT Challenge.</b></p><p>The challenge runs with the Robotics and Automation Society UAE across all seven Emirates. High school students, university teams with their graduation projects, and early-stage startups build AI and IoT solutions, and the top teams go on to represent the UAE at the regional Arab IoT &amp; AI Challenge.</p><p>As a judge, you would review the finalists' projects and hear their pitches. Your experience would help these young innovators take their ideas further, and we'll share the date and the full details with you.</p><p>Would you be open to joining us? A short reply is all it takes, and I'll send you everything you need.</p><p>Best regards,</p>` },
      fuj: { s: rs, b: `<p>Dear ${chip('first')},</p><p>A quick follow-up on my invitation to join the judging panel of the UAE AI &amp; IoT Challenge, in case it got buried. Your experience would mean a lot to the students and startups taking part.</p><p>Would you be open to it? A short reply is enough, and I'll send you the details.</p><p>Best regards,</p>` },
      repj: { s: rs, b: `<p>Dear ${chip('first')},</p><p>I'm checking in once more about judging the UAE AI &amp; IoT Challenge. If the timing doesn't work, no problem at all. And if a colleague of yours would be a good fit for the panel, I'd be grateful for an introduction.</p><p>Best regards,</p>` },
      thxj: { s: rs, b: `<p>Dear ${chip('first')},</p><p>Thank you for your time since my note about the UAE AI &amp; IoT Challenge judging panel. If you'd like to join this edition or a future one, just reply to this email and I'll share the details.</p><p>Best regards,</p>` },
    };
  },
};
// Judge emails for the other projects (UAE AI & IoT keeps its own text above).
for (const p of PROJECTS) {
  if (p.id === 'olo' || JUDGE_TPL[p.id]) continue;
  JUDGE_TPL[p.id] = () => {
    const n = esc(p.name); const the = `the ${n}`; const subject = `Invitation to judge the ${p.name}`; const rs = 'Re: ' + subject;
    return {
      judge: { s: subject, b: `<p>Dear ${chip('first')},</p><p>${chip('why')}</p><p><b>I'm with Global Innovation &amp; Entrepreneurship (GIE), and we'd be honored to have you on the judging panel of ${the}.</b></p><p>${esc(p.hint)}</p><p>As a judge, you would review the teams' work and give them your feedback. We'll share the date and the full details with you.</p><p>Would you be open to joining us? A short reply is all it takes.</p><p>Best regards,</p>` },
      fuj: { s: rs, b: `<p>Dear ${chip('first')},</p><p>A quick follow-up on my invitation to join the judging panel of ${the}, in case it got buried.</p><p>Would you be open to it? A short reply is enough, and I'll send you the details.</p><p>Best regards,</p>` },
      repj: { s: rs, b: `<p>Dear ${chip('first')},</p><p>I'm checking in once more about judging ${the}. If the timing doesn't work, no problem at all. And if a colleague of yours would be a good fit, I'd be grateful for an introduction.</p><p>Best regards,</p>` },
      thxj: { s: rs, b: `<p>Dear ${chip('first')},</p><p>Thank you for your time since my note about judging ${the}. If you'd like to join this edition or a future one, just reply to this email.</p><p>Best regards,</p>` },
    };
  };
}
const spTpl = (id) => { const o = SP_EMAIL[id]; if (!o) return {}; const x = { s: o.s, b: `${OPEN}<p><b>We'd like ${chip('company')} to sponsor ${o.n} this coming edition. In return, you get ${o.g}.</b></p><p>${o.f}<!--ATT--></p>${o.j ? `<p>${o.j}</p>` : ''}${ASK}` }; return { bank: x, energy: x, tech: x, csr: x, ...(JUDGE_TPL[id] ? JUDGE_TPL[id]() : {}) }; };
const TPL_KEYS = ['bank', 'energy', 'tech', 'csr', 'part', 'partprev'];
const joinNames = (ns) => (ns.length < 2 ? ns[0] || '' : ns.slice(0, -1).join(', ') + ' and ' + ns[ns.length - 1]);
// With 2+ projects the programs get their own rows in the email, so the hint line stays empty.
const projText = (pids) => { const ps = pids.map((id) => projById(id)).filter(Boolean); return { name: esc(joinNames(ps.map((p) => p.name))), hint: ps.length === 1 ? esc(ps[0].hint + (proofOf(ps[0]) ? ' ' + proofOf(ps[0]) : '')) : '' }; };
// The project's strongest fact (e.g. official qualifier for the USA finals), as a sentence.
function proofOf(p) { const h = String(p.highlight || '').replace(/^\s*\d+(st|nd|rd|th) edition\s*·\s*/i, '').trim(); return h ? h[0].toUpperCase() + h.slice(1).replace(/\.?$/, '.') : ''; }
function subjectRich(t) { let h = esc(t || ''); for (const [k, v] of Object.entries({ '[First name]': 'first', '[Full name]': 'full', '[Company]': 'company', '[Your name]': 'me', '[Other competition]': 'other' })) h = h.split(esc(k)).join(chip(v)); return h; }
const pjSpan = (k, html) => `<span class="pj" data-k="${k}" contenteditable="false" title="Changes with the project you pick">${html}</span>`;
function fillProject(h, pids) { const pt = projText(pids); return h.replace(/{PROJECT}/g, pjSpan('name', pt.name)).replace(/{HINT}/g, pjSpan('hint', pt.hint)).replace(/{OLOMORE}/g, `<span class="pj" data-k="olomore" contenteditable="false" title="Follows the files and link in Settings">${oloMore()}</span>`); }
// Put the right project text into every project span (and turn back into placeholders for saving)
function swapProjectSpans(html, pids, toPlaceholders) {
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html'); const root = doc.body.firstChild; const pt = projText(pids);
  root.querySelectorAll('.pj').forEach((el) => { if (toPlaceholders) el.replaceWith(doc.createTextNode(el.dataset.k === 'olomore' ? '{OLOMORE}' : el.dataset.k === 'hint' ? '{HINT}' : '{PROJECT}')); else el.innerHTML = el.dataset.k === 'olomore' ? oloMore() : el.dataset.k === 'hint' ? pt.hint : pt.name; });
  return root.innerHTML;
}
// Replace chips with this person's values. Returns HTML (or plain text for subjects).
// In the preview the "why" line is highlighted; the real email has no highlight.
function merge(html, x, plain, why = '', mark = false) {
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html'); const root = doc.body.firstChild;
  const val = { ...(x.p && x.p.lg ? { team: x.team || 'your team', pyear: x.pyear || 'a past edition', past: legPast(x) } : {}), first: (x.shared ? '' : firstName(x.p && x.p.lg ? WNORM.callName(x.name) : x.name)) || 'team', full: x.name || '', company: cleanOrg(x.org) || x.org || (x.p && x.p.lg ? 'your side' : ''), me: S.user?.name || '', why: typeof why === 'string' ? why : '' };
  root.querySelectorAll('.tok').forEach((t) => {
    if (t.dataset.tok === 'why' && mark && why) { const sp = doc.createElement('span'); sp.className = 'whymark'; sp.title = approvedWhy(x) && why === approvedWhy(x).text ? 'Approved reason (only shown here, not in the email)' : 'Role line from LinkedIn (only highlighted here)'; sp.textContent = why; t.replaceWith(sp); return; }
    if (t.dataset.tok === 'other' || t.dataset.tok === 'ohint') { const o = why && why.other; if (o) t.replaceWith(doc.createTextNode(t.dataset.tok === 'other' ? o.name : [o.hint, proofOf(o)].filter(Boolean).join(' '))); else if (mark && !plain) { const sp = doc.createElement('span'); sp.className = 'nolink'; sp.textContent = t.dataset.tok === 'other' ? 'the competition you choose' : 'What it is about will be here'; t.replaceWith(sp); } else t.replaceWith(doc.createTextNode(t.dataset.tok === 'other' ? 'another competition' : '')); return; }
    if (t.dataset.tok === 'site') { const u = why && why.site; if (u && !plain) { const a = doc.createElement('a'); a.href = u; a.textContent = 'Visit the website'; a.style.cssText = 'color:#0E7C9B;font-weight:bold'; t.replaceWith(a); } else if (mark && !plain) { const sp = doc.createElement('span'); sp.className = 'nolink'; sp.textContent = 'The website link will be here'; t.replaceWith(sp); } else t.replaceWith(doc.createTextNode(u || '')); return; }
    if (t.dataset.tok === 'link') { const u = why && why.link; if (u && !plain) { const a = doc.createElement('a'); a.href = u; a.textContent = why.label; a.style.cssText = 'color:#0E7C9B;font-weight:bold'; t.replaceWith(a); } else if (mark && !plain) { const sp = doc.createElement('span'); sp.className = 'nolink'; sp.textContent = 'Your link will be here'; t.replaceWith(sp); } else t.replaceWith(doc.createTextNode(u || '')); return; }
    t.replaceWith(doc.createTextNode(val[t.dataset.tok] ?? ''));
  });
  root.querySelectorAll('.pj').forEach((t) => { const f = doc.createDocumentFragment(); while (t.firstChild) f.appendChild(t.firstChild); t.replaceWith(f); });
  root.querySelectorAll('p').forEach((el) => { if (!el.textContent.trim() && !el.querySelector('img,br,table')) el.remove(); });
  return plain ? root.textContent.replace(/\s+/g, ' ').trim() : root.innerHTML;
}
// Signature: the person's real Gmail signature; if they have none, a GIE signature from Settings.
const SIG_TITLES = ['Project Manager', 'Project Coordinator', 'Partnerships Manager', 'Program Manager', 'Managing Director'];
function sigHtml() {
  if (S.gsig) return S.gsig;
  const st = S.settings || {};
  if (!st.sigTitle) return S.user?.name ? `<div style="font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.5;color:#1E2426"><b>${esc(S.user.name)}</b><br><span style="color:#0E7C9B;font-weight:bold">Global Innovation &amp; Entrepreneurship (GIE)</span></div>` : '';
  return `<div style="font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.5;color:#1E2426"><b>${esc(S.user?.name || '')}</b><br><span style="color:#4B5457">${esc(st.sigTitle)}</span><br><span style="color:#0E7C9B;font-weight:bold">Global Innovation &amp; Entrepreneurship (GIE)</span><br>${st.sigPhone ? esc(st.sigPhone) + ' · ' : ''}<a href="mailto:${esc(S.user?.email || '')}" style="color:#0E7C9B">${esc(S.user?.email || '')}</a> · <a href="https://gie.xyz" style="color:#0E7C9B">gie.xyz</a></div>`;
}
// 0.1.40: the signature from Mohammad Essam's Google Doc.
const oloSig = () => `<div style="font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.5;color:#1E2426"><b>Mohammad Essam</b><br><span style="color:#E2231A;font-weight:bold">Founder, 3olomngy \u2013 The Science Guy</span><br>Phone / WhatsApp: +20 111 143 6187<br>Email: <a href="mailto:essam3olomngy@gmail.com" style="color:#4B5457;text-decoration:none">essam3olomngy@gmail.com</a></div>`;
const withSig = (inner, pids) => { const g = (pids || []).includes('olo') ? oloSig() : sigHtml(); return g ? `${inner}<br><div>--</div>${g}` : inner; };
// GIE in numbers and what partners gain. Email-safe tables, inline styles. (Project numbers sit in the header.)
const GAINS = [['Visibility', 'Your brand in front of students, schools, universities and government partners.'], ['Talent', 'An early look at the region\'s most promising engineers and innovators.'], ['Impact', 'Measurable STEM and youth impact for your CSR and ESG reporting.']];
const GIE_FACTS = [['15', 'years building innovation programs'], ['90+', 'government, academic and industry partners'], ['3', 'offices: Dubai HQ, Egypt, KSA']];
function factsCard() {
  const attached = !!(S.compose && S.compose.attachment);
  const legacyOn = !!(S.compose && S.compose.legacy);
  const cell = ([n, l]) => `<td valign="top" style="padding:14px 12px;width:33%"><div style="font-family:Georgia,'Times New Roman',serif;font-size:26px;font-weight:bold;color:#B8862B;line-height:1">${n}</div><div style="font-size:12px;color:#5B6568;line-height:1.4;margin-top:6px">${l}</div></td>`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;background:#F6F8F8;border:1px solid #E6EAEB;border-radius:12px;margin:22px 0 18px;font-family:Arial,Helvetica,sans-serif">
<tr><td style="padding:16px 16px 0"><div style="font-size:11px;letter-spacing:2px;color:#0E7C9B;font-weight:bold">WHAT PARTNERS GAIN</div></td></tr>
<tr><td style="padding:0 4px 6px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${GAINS.map(([t, d]) => `<td valign="top" style="padding:10px 12px;width:33%"><div style="font-size:14px;font-weight:bold;color:#151B1D;border-top:2px solid #E0A940;padding-top:8px">${t}</div><div style="font-size:12px;color:#5B6568;line-height:1.45;margin-top:4px">${d}</div></td>`).join('')}</tr></table></td></tr>
<tr><td style="padding:4px 16px 0"><div style="font-size:11px;letter-spacing:2px;color:#0E7C9B;font-weight:bold">WHO YOU'D BE WORKING WITH</div></td></tr>
<tr><td style="padding:0 4px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${GIE_FACTS.map(cell).join('')}</tr></table></td></tr>
<tr><td style="padding:4px 16px 16px;font-size:12.5px;color:#4B5457"><span style="color:#B8862B;font-weight:bold">&#9656;</span> ${attached ? 'Packages, benefits and options are detailed in the <b>attached partner pack</b>.' : 'Packages, benefits and options are detailed in our <b>partner pack</b>, which we would be glad to share.'}${legacyOn ? ' The <b>attached legacy deck</b> shows a sample of the organizations in our network, such as Vodafone, Intel, UNDP, USAID, IEEE, Orascom Construction, Misr El Kheir and the Arab Academy for Science, Technology and Maritime Transport, and the partners behind the program.' : ''}</td></tr>
</table>`;
}
// Logos: the app shows its own files; a sent email carries them inline (cid), so they show without loading anything.
const LOGO_WH = { afc: [2501, 904], aiiot: [700, 254], dt: [342, 135], fanni: [421, 229], gr: [600, 482], hack: [1472, 392], nasa: [1148, 320], safe: [1609, 740], spna: [1501, 349], spwa: [1000, 188], olo: [800, 246] };
function logoBox(p, h, maxW) { const [w0, h0] = LOGO_WH[p.id] || [1, 1]; if (w0 / h0 < 1.6) h = Math.round(h * 1.35); let w = Math.round((h * w0) / h0); if (w > maxW) { w = maxW; h = Math.round((maxW * h0) / w0); } return { w, h }; }
const logoImg = (p, forSend, h, maxW, alt) => { const b = logoBox(p, h, maxW); return `<img src="${esc(logoSrc(p, forSend))}" alt="${esc(alt)}" width="${b.w}" height="${b.h}" style="display:block;width:${b.w}px;height:${b.h}px;max-width:${b.w}px;border:0">`; };
const logoSrc = (p, forSend) => (forSend ? `cid:logo-${p.logo.split('/').pop()}` : p.logo);
const editionOf = (p) => p.edition || '';
const numbersOf = (p) => (p.stats || []).filter(([n, l]) => !(p.edition && /edition/i.test(l))).map(([n, l]) => `<b style="color:#151B1D">${esc(n)}</b> ${esc(l)}`).join(' &nbsp;·&nbsp; ');
// Look B (one project): thin strip in the project's colour, logo, edition, and the numbers on one quiet line.
function headerB(p, forSend) {
  const c = PCOLOR[p.id] || '#0E7C9B';
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:0 0 20px;font-family:Arial,Helvetica,sans-serif">
<tr><td colspan="2" height="3" style="background:${c};font-size:0;line-height:0">&nbsp;</td></tr>
<tr><td width="1" valign="middle" style="padding:14px 16px 14px 0">${logoImg(p, forSend, 40, 150, p.name)}</td>
<td valign="middle" style="padding:14px 0">${editionOf(p) ? `<div style="font-size:10.5px;letter-spacing:1.6px;color:${c};font-weight:bold;text-transform:uppercase">${esc(editionOf(p))}</div>` : ''}<div style="font-size:16px;font-weight:bold;color:#151B1D;margin-top:2px">${esc(p.name)}</div>${numbersOf(p) ? `<div style="font-size:12.5px;color:#5B6568;margin-top:4px">${numbersOf(p)}</div>` : ''}</td></tr>
<tr><td colspan="2" height="1" style="background:#E6EAEB;font-size:0;line-height:0">&nbsp;</td></tr></table>`;
}
// Several projects in one email: a strip of their colours on top, and one row per project.
const multiBand = (ps) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin-bottom:20px"><tr>${ps.map((p) => `<td height="3" style="background:${PCOLOR[p.id] || '#0E7C9B'};font-size:0;line-height:0">&nbsp;</td>`).join('')}</tr></table>`;
function programRows(ps, forSend) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:16px 0 18px;font-family:Arial,Helvetica,sans-serif;border-top:1px solid #E6EAEB">${ps.map((p) => { const c = PCOLOR[p.id] || '#0E7C9B'; const k = (p.stats || [])[p.key || 0] || ['', '']; return `<tr><td width="1" valign="middle" style="padding:10px 14px 10px 0;border-bottom:1px solid #E6EAEB">${logoImg(p, forSend, 30, 96, '')}</td><td valign="middle" style="padding:10px 0;border-bottom:1px solid #E6EAEB"><div style="font-size:14px;font-weight:bold;color:#151B1D">${esc(p.name)}</div><div style="font-size:12px;color:#5B6568;margin-top:2px">${esc(p.tag || '')}</div></td><td valign="middle" align="right" style="padding:10px 0 10px 12px;border-bottom:1px solid #E6EAEB;white-space:nowrap"><div style="font-family:Georgia,'Times New Roman',serif;font-size:18px;font-weight:bold;color:${c};line-height:1">${esc(k[0])}</div><div style="font-size:11px;color:#5B6568;margin-top:3px">${esc(k[1])}</div></td></tr>`; }).join('')}</table>`;
}
// The whole email: header (look B, or the multi-project strip), the message, the program rows / numbers card.
function emailDoc(inner, pids, withCard, forSend) {
  if (pids.includes('olo')) return noCard(inner);
  const ps = pids.map((id) => projById(id)).filter(Boolean); const multi = ps.length > 1;
  const block = (multi ? programRows(ps, forSend) : '') + (withCard ? factsCard() : '');
  return `${multi ? multiBand(ps) : ps[0] ? headerB(ps[0], forSend) : ''}${block ? placeBlock(inner, block) : noCard(inner)}`;
}
// The block sits after the line that introduces it, or just above the sign-off, or at the end.
function placeBlock(inner, block) {
  const lead = String(inner).match(/[^<>]*:\s*<\/p>/);
  if (lead) { const i = lead.index + lead[0].length; return inner.slice(0, i) + block + inner.slice(i); }
  const m = String(inner).match(/<p>\s*(?:Best regards|Kind regards|Warm regards|Regards|Many thanks|Thanks|Thank you)[^<]*<\/p>\s*$/i);
  return m ? inner.slice(0, m.index) + block + inner.slice(m.index) : inner + block;
}
// Without a block, drop the line that introduces it.
const noCard = (inner) => String(inner).replace(/<p>\s*(Here is a short look at what we offer|What a partnership gives you):\s*<\/p>/g, '').replace(/\s*(Here is a short look at what we offer|What a partnership gives you):/g, '');
const emailHtml = (inner) => `<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.6;color:#1E2426;max-width:640px">${inner}</div>`;
const stripSignoff = (h) => String(h).replace(/(Best regards,)\s*<br>\s*<span class="tok"[^>]*data-tok="me"[^>]*>[^<]*<\/span>\s*(<br>\s*GIE\s*)?(?=<\/p>)/i, '$1')
  .replace(/(<p>\s*(?:Best regards|Kind regards|Warm regards|Regards),?\s*<\/p>)\s*<p>\s*<span class="tok"[^>]*data-tok="me"[^>]*>[^<]*<\/span>\s*(?:<br>\s*GIE\s*)?<\/p>/i, '$1');

// Company links (approved 9 Dec): each on its own line with a label. Sponsors get both, participants the portfolio only.
// They sit at the end of the message, before the meeting ask, and appear once in a combined email.
const PORTFOLIO_URL = 'https://drive.google.com/file/d/1gg-GxZcfYHDMVV_zrCJvPyL8bZf6KzZn/view?usp=drivesdk';
const IMPACT_URL = 'https://gie.xyz/gie-impact-report/';
const lnk = (u) => `<a href="${u}" style="color:#0E7C9B">${u}</a>`;
const PROFILE_PDF = 'GIE-Company-Profile-2026.pdf';
const linksHtml = (sponsor, profileAttached) => `<p>${sponsor && profileAttached ? '' : `Company portfolio: ${lnk(PORTFOLIO_URL)}`}${sponsor ? `${profileAttached ? '' : '<br>'}Impact record: ${lnk(IMPACT_URL)}` : ''}</p>`;
const addLinks = (inner, sponsor, profileAttached) => putLinks(inner, linksHtml(sponsor, profileAttached));
function putLinks(inner, block) {
  const h = String(inner);
  const so = h.match(/<p>\s*(?:Best regards|Kind regards|Warm regards|Regards|Many thanks|Thanks|Thank you)[^<]*<\/p>\s*$/i);
  const end = so ? so.index : h.length;
  // The meeting ask stays last: the links go just above the paragraph that asks for it.
  const paras = [...h.slice(0, end).matchAll(/<p>(?:(?!<\/p>).)*<\/p>/gs)];
  const last = paras[paras.length - 1];
  const at = last && /\?/.test(last[0]) && /(meeting|minutes|call|questions|let me know)/i.test(last[0]) ? last.index : end;
  return h.slice(0, at) + block + h.slice(at);
}
// 0.1.55: judges and potential participants: two links the sender may add to the first email, the competition's website and the
// registration form. An empty box adds nothing. Kept per competition; the form apart for judges and for participants.
const xlinkOn = (C) => !C.followup && !isLg(C) && !isOlo(C) && (C.to.every((x) => x.judge) || C.to.every((x) => !x.sponsor && !x.judge));
const xlinkKey = (C) => [...C.pids].sort().join('+');
const xlinkForm = (C) => (C.to[0] && C.to[0].judge ? 'judge' : 'part');
function xlinkOf(C) { if (!C.xl) { const v = (S.settings.xlinks || {})[xlinkKey(C)] || {}; C.xl = { site: v.site || '', form: v[xlinkForm(C)] || '' }; } return C.xl; }
function xlinkAdd(C, inner) {
  if (!xlinkOn(C)) return inner; const v = xlinkOf(C); const l = [['Competition website', v.site], ['Registration form', v.form]].filter(([, u]) => lgLinkOk(u)).map(([t, u]) => `${t}: ${lnk(esc(u.trim()))}`);
  return l.length ? putLinks(inner, `<p>${l.join('<br>')}</p>`) : inner;
}
const XL_BOX = [['site', 'c-xsite', 'Competition website'], ['form', 'c-xform', 'Registration form']];
const xlinkBad = (u) => !!String(u || '').trim() && !lgLinkOk(u);
// A badly written link stops the send; an empty one never does.
function xlinkStop(C) {
  if (!xlinkOn(C)) return false; const v = xlinkOf(C);
  for (const [k, id, t] of XL_BOX) if (xlinkBad(v[k])) { toast(`The ${t.toLowerCase()} link is not complete. It should start with https://. Fix it or empty the box. Nothing was sent.`, 8000); const el = document.getElementById(id); if (el) el.focus(); return true; }
  const key = xlinkKey(C), was = (S.settings.xlinks || {})[key] || {}, now = { ...was, site: v.site.trim(), [xlinkForm(C)]: v.form.trim() };
  if (JSON.stringify(now) !== JSON.stringify(was)) { S.settings.xlinks = { ...(S.settings.xlinks || {}), [key]: now }; W.setSettings({ xlinks: S.settings.xlinks }); }
  return false;
}
const xlinkBoxes = (C) => (xlinkOn(C) ? XL_BOX.map(([k, id, t]) => `<div style="display:flex;gap:8px;align-items:center"><label class="label" for="${id}" style="font-size:10px;width:140px">${t}</label><input id="${id}" class="input ${xlinkBad(xlinkOf(C)[k]) ? 'need' : ''}" style="flex:1;height:34px;font-size:13px" placeholder="Optional: paste the link here (https://…)" value="${esc(xlinkOf(C)[k])}"></div>`).join('') : '');
// ---- templates per person ----
const projTpl = (pids) => (pids && pids.length === 1 ? (pids[0] === 'spna' ? { ...spnaTpl(), ...spTpl('spna') } : pids[0] === 'afc' ? { ...afcTpl(), ...JUDGE_TPL.afc() } : pids[0] === 'olo' ? oloTpl() : spTpl(pids[0])) : {});
const stdBody = (k, pids) => { const o = projTpl(pids)[k]; return o ? o.b : (k === 'partprev' ? TPL.part : TPL[k] || TPL.csr); };
const SUBJ = { fu: FU_SUBJECT, re: RE_SUBJECT, fu2: FU_SUBJECT, thxp: THXP_SUBJECT, fup: FUP_SUBJECT, rep: REP_SUBJECT, part: PART_SUBJECT, partprev: PART_SUBJECT, lghi: LG_TPL.lghi.s, lgform: LG_TPL.lgform.s, lgjoin: LG_TPL.lgjoin.s, lgother: LG_TPL.lgother.s, lgfu: LG_FU.s, lgre: LG_RE.s };
const stdSubject = (k, pids) => { const o = projTpl(pids)[k]; return o ? o.s : SUBJ[k] || STD_SUBJECT; };
const TPL_V = 9; // bump when the standard emails change, so old saved copies don't hide the new text
// 0.1.55: an edit is kept for its own competition (combined emails apart), so it never shows in another one.
// Edits saved by older versions did not say which competition they came from: they are left aside (settings tpl and tplS).
const tplKey = (k, pids) => `${[...(pids || [])].sort().join('+')}|${k}`;
const tplVer = (k, pids) => [TPL_V, (pids || []).includes('olo') ? OLO_TPL_V : 0, (pids || []).includes('spna') && (k === 'part' || k === 'partprev') ? SPNA_TPL_V : 0].join('.');
const savedTpl = (k, pids) => { const t = (S.settings.tplBy || {})[tplKey(k, pids)]; return t && t.v === tplVer(k, pids) ? t : {}; };
const savedBody = (k, pids) => savedTpl(k, pids).b || stdBody(k, pids);
const savedSubject = (k, pids) => savedTpl(k, pids).s || subjectRich(stdSubject(k, pids));
const prevYear = (x) => !x.sponsor && x.p.id === 'spna' && /\(2025\)/.test(x.role);
const keyOf = (C, x) => { if (x.judge && JUDGE_TPL[x.p.id]) return C.stage === 'thx' ? 'thxj' : C.stage === 're' ? 'repj' : C.followup ? 'fuj' : 'judge'; if (x.p && x.p.lg && C.followup) return C.stage === 're' ? 'lgre' : 'lgfu'; if (C.stage === 'thx') return x.sponsor ? 're' : 'thxp'; if (C.stage === 're') return x.sponsor ? 'fu2' : 'rep'; if (C.followup) return x.sponsor ? 'fu' : 'fup'; if (C.tpl === 'auto') { if (x.p.lg) return 'lghi'; const k = sectorOf(x); return k === 'part' && prevYear(x) ? 'partprev' : k; } return C.tpl; };
function bodyFor(C, k) { if (!(k in C.bodies)) C.bodies[k] = fillProject(stripSignoff(savedBody(k, C.pids)), C.pids); return C.bodies[k]; }
function subjFor(C, k) { if (!(k in C.subjects)) C.subjects[k] = fillProject(savedSubject(k, C.pids), C.pids); return C.subjects[k]; }
// Combine: a sponsor who is also a lead (not emailed yet) in other projects gets one email covering all of them.
const mergeRows = (C, x) => (C.followup || !x.sponsor ? [] : elsewhere(x).filter((y) => y.sponsor && !y.bounced && y.status === 'لسه متبعتلوش' && !C.pids.includes(y.p.id) && !C.mergeOff.has(`${x.email}|${y.p.id}`)));
const mergeExtra = (C, x) => mergeRows(C, x).map((y) => y.p.id);
// "Why you" picked inside the email: reasons whose proof was opened, turned into one sentence the sender can edit.
const lowerFirst = (t) => (AR.test(t) ? t : t[0].toLowerCase() + t.slice(1));
function whySentence(x, idxs) { const rs = idxs.map((i) => x.fit.reasons[i].text.replace(/[.\s]+$/, '')).map(lowerFirst); return `I came across ${x.org}'s work (${joinNames(rs)}), and thought of you.`; }
const whyPicked = (C, x) => C.whySel[x.email] || [];
// The line this person gets: a reason picked here, else one approved earlier, else the role line.
function whyOf(C, x) { if (!C.why) return roleLine(x); const t = (C.whyText[x.email] || '').trim(); if (whyPicked(C, x).length && t) return t; return whyFor(x, true); }
const hasReason = (C, x) => C.why && ((whyPicked(C, x).length && (C.whyText[x.email] || '').trim()) || approvedWhy(x));
const pidsFor = (C, x) => (C.merge ? [...new Set([...C.pids, ...mergeExtra(C, x)])] : C.pids);
// Emailed before from another project (date, project, who)
const sentElsewhere = (x) => elsewhere(x).map((y) => ({ y, t: lastTouch(y) })).filter((o) => o.t);
// One sentence naming what is attached to a first sponsor email.
function attLine(C, ps) { const l = []; if (C.attachment) l.push(ps.length === 1 && ps[0] === 'afc' ? 'our sponsorship packages' : 'our partner pack'); if (C.profile) l.push('our company profile'); return l.length ? ` I've attached ${joinNames(l)}.` : ''; }
function emailFor(C, x, preview) {
  const k = keyOf(C, x); const ps = pidsFor(C, x);
  const subj = ps.length > 1 ? C.subjMulti : swapProjectSpans(subjFor(C, k), ps);
  const body = swapProjectSpans(bodyFor(C, k), ps);
  const oth = isLg(C) ? lgOther(C) : null, LV = { link: C.followup || !lgLinkOk(lgLinkOf(C, k)) ? '' : lgLinkOf(C, k), label: (LG_LINK[k] || ['', 'Open the link'])[1], other: oth, site: oth && lgLinkOk(C.site) ? C.site.trim() : '' };
  const sw = { bank: 'banking and finance', energy: 'energy and marine', tech: 'technology' }[sectorOf(x)];
  const inner = merge(body, x, false, isLg(C) ? LV : C.followup ? '' : whyOf(C, x), preview).replace('<!--SECTOR-->', sw ? ` given your work in ${sw}` : '').replace('<!--ATT-->', attLine(C, ps)).replace('<!--PACK-->', C.attachment ? (C.legacy ? ' The partner pack and legacy deck are attached again for convenience.' : ' The partner pack is attached again for convenience.') : (C.legacy ? ' The legacy deck is attached again for convenience.' : ''));
  const subject = oth && C.followup ? 'Re: ' + merge(swapProjectSpans(subjFor(C, 'lgother'), ps), x, true, LV) : merge(subj, x, true, isLg(C) ? LV : '');
  return { k, pids: ps, doc: oth ? [oth.id] : ps, subject, inner: ps.includes('olo') ? inner.replace(/<p>Dear team,<\/p>/, '<p>Dear Team,</p>') : x.judge || isLg(C) ? xlinkAdd(C, inner) : addLinks(xlinkAdd(C, inner), !!x.sponsor, !!(x.sponsor && C.profile)) };
}
const curKey = (C) => keyOf(C, C.to[C.cur] || C.to[0]);
function openCompose(emails, pids, followup, fromPid) {
  { const lp = projById(fromPid || S.pid); if (lp && lp.lg && !(S.lg.live && S.lg.live[lp.lg] && legLoaded(lp))) { if (!S.lg.freshErr) toast('Checking the latest list…', 4000); legFresh(lp).then(() => openCompose(emails, pids, followup, fromPid)).catch((e) => toast(e.message, 6000)); return; } }
  const p = projById(fromPid || S.pid);
  let to = contactsOf(p).filter((x) => emails.includes(x.email));
  // 0.1.40: someone who is both a sponsor and a judge here gets the email of the side being looked at, once.
  { const one = new Map(); for (const x of to) { const c = one.get(x.email); if (!c || (sideOf(c) !== S.side && sideOf(x) === S.side)) one.set(x.email, x); } to = [...one.values()]; }
  const noMail = to.filter((x) => x.noEmail).length;
  if (noMail) { to = to.filter((x) => !x.noEmail); toast(`${noMail} ${noMail === 1 ? 'has' : 'have'} no email, only a phone number. Use WhatsApp for them.`, 6000); }
  // First emails never go to someone the team already contacted
  if (!followup) {
    const done = to.filter((x) => x.status !== 'لسه متبعتلوش');
    if (done.length) { to = to.filter((x) => x.status === 'لسه متبعتلوش'); const t = lastTouch(done[0]); toast(`${done.length} skipped: already contacted${t ? ` (e.g. by ${t.who} on ${fmtDate(t.date)})` : ''}. Use Follow up for them.`, 6000); }
  }
  if (!to.length) return;
  if (followup) {
    const mine = (S.user?.email || '').toLowerCase();
    const theirs = to.map((x) => ({ x, t: lastTouch(x) })).filter((o) => o.t && o.t.by.toLowerCase() !== mine);
    if (theirs.length) {
      const o = theirs[0]; const d = Math.max(0, Math.round(daysAgo(o.t.date)));
      const msg = theirs.length === 1 ? `${o.t.who} emailed ${o.x.name || o.x.org} ${d ? d + ' day' + (d > 1 ? 's' : '') + ' ago' : 'today'}. Send a follow-up anyway?` : `${theirs.length} of these people were emailed by teammates (e.g. ${o.t.who} → ${o.x.name || o.x.org}). Send follow-ups anyway?`;
      if (!confirm(msg)) return;
    }
  }
  const ids = pids && pids.length ? pids : [p.id];
  const aud = to.every((x) => x.sponsor) ? 'sp' : 'pt';
  const saved = ((S.settings.sendFrom || {})[`${ids[0]}|${aud}`]) || '';
  S.compose = { aud, from: saved, auto: !followup, fuDays: 3, reDays: 7, thx: !(p && p.lg), followup: !!followup, pids: ids, to, tpl: p && p.lg && !followup ? 'lghi' : 'auto', links: Object.fromEntries(Object.keys(LG_LINK).map((k) => [k, (S.settings.lgLinks || {})[`${ids[0]}|${k}`] || ''])), bodies: {}, subjects: {}, subjMulti: subjectRich(MULTI_SUBJECT), dirty: new Set(), cur: 0, why: true, whySel: {}, whyText: {}, mergeOff: new Set(), card: to.every((x) => x.sponsor), merge: false, attachment: null, sending: false, done: 0 };
  render();
  autoPack();
}
// The files an email carries: 3olomngy's own set, or the pack, legacy deck and company profile.
const attsOf = (C) => (isOlo(C) && !C.followup ? { attachment: (C.oloAtt || [])[0] || null, attachment2: (C.oloAtt || [])[1] || null, attachment3: (C.oloAtt || [])[2] || null } : { attachment: C.attachment, attachment2: C.legacy, attachment3: C.profile });
// Each project's partner pack is attached automatically to sponsor emails, and its participants guide to participant emails.
async function autoPack() {
  const C = S.compose; if (!C || !W.pack) return;
  // 0.1.38: follow-ups and thank-yous go without attachments; the files went with the first email.
  if (C.followup) return;
  // 0.1.40: 3olomngy goes with the files set in Settings (all of them, as they are now).
  if (isOlo(C)) { C.attachment = null; C.legacy = null; C.profile = null; try { const fs = await W.oloFileData(); if (S.compose === C) { C.oloAtt = fs; render(); } } catch (err) { toast(err.message, 6000); } return; }
  const p = C.pids.length === 1 && projById(C.pids[0]);
  // The project's legacy deck (logos of past partners) goes next to the partner pack in sponsor emails.
  const wantLegacy = p && C.to.every((x) => x.sponsor) ? (p.legacy || null) : null;
  if (!wantLegacy) { if (C.autoLegacy) { C.legacy = null; C.autoLegacy = false; render(); } }
  else if (!C.noLegacy && !(C.legacy && C.legacy.name === wantLegacy)) { try { const f = await W.pack(wantLegacy); if (f && S.compose === C) { C.legacy = f; C.autoLegacy = true; render(); } } catch {} }
  // The company profile (PDF) goes with every sponsor email, in every project.
  if (C.to.every((x) => x.sponsor) && !C.noProfile && !isOlo(C)) { if (!C.profile) { try { const f = await W.pack(PROFILE_PDF); if (f && S.compose === C) { C.profile = f; render(); } } catch {} } }
  else if (C.profile) { C.profile = null; render(); }
  const want = !p ? null : C.to.every((x) => x.sponsor) ? (p.pack || null) : C.to.every((x) => !x.sponsor && !x.judge) ? (p.guide || null) : null;
  if (!want) { if (C.autoPack) { C.attachment = null; C.autoPack = false; render(); } return; }
  if (C.autoPack && C.attachment && C.attachment.name === want) return;
  if (C.attachment && !C.autoPack) return;
  if (C.noAuto) return;
  try { const f = await W.pack(want); if (f && S.compose === C) { C.attachment = f; C.autoPack = true; render(); } } catch {}
}
function setProjects(ids) {
  const C = S.compose; if (!ids.length) return;
  readEditors();
  for (const k of Object.keys(C.bodies)) C.bodies[k] = swapProjectSpans(C.bodies[k], ids);
  for (const k of Object.keys(C.subjects)) C.subjects[k] = swapProjectSpans(C.subjects[k], ids);
  C.pids = ids; C.xl = null; C.pickProj = false; render(); autoPack();
}
// An email that needs a link never goes out without one.
function lgNoLink(C) { if (!isLg(C) || C.followup) return false; const k = curKey(C);
  if (k === 'lgother') { const all = bodyFor(C, k), site = /data-tok="site"/.test(all), reg = /data-tok="link"/.test(all); const stop = (t, id) => { toast(`${t} Nothing was sent.`, 6000); const el = document.getElementById(id); if (el) el.focus(); return true; }; if (!lgOther(C)) return stop('Choose the competition first.', 'c-other'); if (site && !lgLinkOk(C.site)) return stop('Paste its website link first.', 'c-site'); if (reg && !lgLinkOk(lgLinkOf(C, k))) return stop('Paste the registration link first.', 'c-link');
    const m = { ...(S.settings.lgOther || {}), [C.other]: { site: String(C.site || '').trim(), reg: lgLinkOf(C, k) } }; S.settings.lgOther = m; W.setSettings({ lgOther: m }); return false; }
  if (/data-tok="(other|ohint|site)"/.test(bodyFor(C, k) + subjFor(C, k))) { toast('This text names another competition. Choose "Try another competition", or remove that part. Nothing was sent.', 7000); return true; }
  const needs = /data-tok="link"/.test(bodyFor(C, k)); if (!needs) return false; if (LG_LINK[k] && lgLinkOk(lgLinkOf(C, k))) { lgLinkSave(C, k); return false; } toast(LG_LINK[k] ? `Paste the ${LG_LINK[k][0].toLowerCase()} first. Nothing was sent.` : 'This email has no link. Remove "The link" from the text, or choose another email.', 6000); const el = document.getElementById('c-link'); if (el) el.focus(); return true; }
function readEditors() {
  const C = S.compose; if (!C) return; const s = document.getElementById('c-subject'), b = document.getElementById('c-body'); const k = curKey(C);
  if (s) { if (C.pids.length > 1) C.subjMulti = s.innerHTML; else C.subjects[k] = s.innerHTML; }
  if (b) C.bodies[k] = b.innerHTML;
}
function previewHtml(C, x) { const e = emailFor(C, x, true); return emailDoc(e.inner, e.doc, C.card !== false, false); }
function refreshPreview() {
  const C = S.compose; if (!C) return; const x = C.to[C.cur] || C.to[0];
  const ps = document.getElementById('pv-subject'), pb = document.getElementById('pv-body');
  if (ps) ps.textContent = emailFor(C, x, true).subject; if (pb) pb.innerHTML = previewHtml(C, x);
}
function vCompose() {
  const C = S.compose; const x = C.to[C.cur] || C.to[0]; const k = curKey(C);
  const left = (S.settings.dailyLimit || 40) - (S.settings.sentToday || 0);
  // Chosen projects as removable chips; the rest behind "+ Add project"
  const projChips = C.pids.map((id) => { const q = projById(id); const c = PCOLOR[id]; return `<span class="pchipc" style="--c:${c};--ct:${tint(c, 0.1)}">${logo(q, 20)}${esc(q.name)}${C.pids.length > 1 ? `<button data-projx="${id}" title="Remove">×</button>` : ''}</span>`; }).join('');
  const addMenu = C.pickProj ? `<div class="pmenu">${['EG', 'AE'].map((c) => `<div class="label" style="font-size:9.5px;padding:6px 10px 2px;display:flex;align-items:center;gap:6px">${flag(c, 14, 10)}${REGION[c].name}</div>${byCountry(c).filter((q) => !C.pids.includes(q.id) && q.id !== 'olo').map((q) => `<button data-proj="${q.id}"><span style="width:8px;height:8px;border-radius:2px;background:${PCOLOR[q.id]}"></span>${esc(q.name)}</button>`).join('')}`).join('')}</div>` : '';
  // One compact row per person (two lines): name, then role and company; on the right their top project with its Fit, and +N for the rest.
  const projsOf = (y) => { const own = { p: y.p, fit: y.fit }; const more = C.followup ? [] : elsewhere(y).filter((z) => z.sponsor && !z.bounced && z.status === 'لسه متبعتلوش' && !C.pids.includes(z.p.id)); return [own, ...more].sort((m, n) => ((n.fit && n.fit.score) || 0) - ((m.fit && m.fit.score) || 0)); };
  const shortP = (q) => q.name.replace(/^SeaPerch /, 'SP ').replace(/ Challenge$/, '');
  const recips = C.to.map((y, i) => { const ok = !C.followup && hasReason(C, y); const ps = projsOf(y); const top = ps[0]; const open = (C.openRow || new Set()).has(y.email); const extra = ps.length - 1;
    return `<div class="rrow ${i === C.cur ? 'on' : ''}" data-rcp="${i}" title="${esc(y.email)} · ${esc(TPL_NAME[keyOf(C, y)])}"><div class="rmain"><div class="rn">${ok ? '<span class="whyok">✓</span>' : ''}${esc(y.name || y.org)}</div><div class="rs">${esc([y.role, y.org].filter(Boolean).join(' · '))}</div></div><div class="rproj"><span class="rtop" style="--c:${PCOLOR[top.p.id]}">${esc(shortP(top.p))}${top.p.lg ? '' : `<i>${top.fit ? top.fit.score : '—'}</i>`}</span>${extra ? `<button class="rmore ${open ? 'on' : ''}" data-rx="${esc(y.email)}" title="${extra} more project${extra > 1 ? 's' : ''}">+${extra}</button>` : ''}</div></div>${open ? `<div class="rdet">${ps.slice(0).filter((o) => o.p.id !== y.p.id).map((o) => { const off = C.mergeOff.has(`${y.email}|${o.p.id}`); return `<span class="mchip ${C.merge && off ? 'off' : ''}" style="--c:${PCOLOR[o.p.id]}">${esc(o.p.name)}<i>Fit ${o.fit ? o.fit.score : '—'}</i>${C.merge ? `<button data-mx="${esc(y.email)}|${o.p.id}" title="${off ? 'Add back' : 'Leave this project out'}">${off ? '+' : '×'}</button>` : ''}</span>`; }).join('')}</div>` : ''}`; }).join('');
  const lgPick = isLg(C) && !C.followup ? `<div class="lgtp" role="radiogroup" aria-label="Which email?">${LG_KEYS.map((t) => `<button role="radio" aria-checked="${C.tpl === t}" class="${C.tpl === t ? 'on' : ''}" data-lgtpl="${t}"><b>${LG_TPL[t].t}</b><span>${LG_TPL[t].d}</span></button>`).join('')}</div>${k === 'lgother' ? `<div style="display:flex;gap:8px;align-items:center"><span class="label" style="font-size:10px;width:64px">Invite to</span><select id="c-other" class="input ${lgOther(C) ? '' : 'need'}" style="flex:1;height:38px;font-size:13.5px" aria-label="Which competition?"><option value="">Choose the competition</option>${[projById(C.pids[0]).c, projById(C.pids[0]).c === 'EG' ? 'AE' : 'EG'].map((c) => `<optgroup label="${esc(REGION[c].name)}">${lgOthers(C).filter((q) => q.c === c).map((q) => `<option value="${q.id}" ${C.other === q.id ? 'selected' : ''}>${esc(q.name)}</option>`).join('')}</optgroup>`).join('')}</select></div><div style="display:flex;gap:8px;align-items:center"><span class="label" style="font-size:10px;width:64px">Website</span><input id="c-site" class="input ${lgLinkOk(C.site) ? '' : 'need'}" style="flex:1;height:36px;font-size:13px" placeholder="Its website: paste it here (https://…)" aria-label="Website link" value="${esc(C.site || '')}"></div>` : ''}${LG_LINK[k] ? `<div style="display:flex;gap:8px;align-items:center"><span class="label" style="font-size:10px;width:64px">${k === 'lgother' ? 'Register' : 'Link'}</span><input id="c-link" class="input ${lgLinkOk(lgLinkOf(C, k)) ? '' : 'need'}" style="flex:1;height:36px;font-size:13px" placeholder="${LG_LINK[k][0]}: paste it here (https://…)" aria-label="${LG_LINK[k][0]}" value="${esc(lgLinkOf(C, k))}"></div>` : ''}` : '';
  const tplSel = C.followup ? `<select class="input tplsel" disabled><option>Follow-up</option></select>` : `<select id="c-tpl" class="input tplsel" title="Email template"><option value="auto" ${C.tpl === 'auto' ? 'selected' : ''}>Auto · matched to each person's sector</option>${TPL_KEYS.map((t) => `<option value="${t}" ${C.tpl === t ? 'selected' : ''}>${TPL_NAME[t]}</option>`).join('')}</select>`;
  const tb = (cmd, html, title, val) => `<button class="tbtn" data-cmd="${cmd}" ${val ? `data-val="${val}"` : ''} title="${title}">${html}</button>`;
  const toolbar = `<div class="toolbar">
<select class="tsel" data-cmd="fontName" title="Font">${['Arial', 'Helvetica', 'Georgia', 'Verdana', 'Tahoma', 'Times New Roman', 'Trebuchet MS'].map((f) => `<option style="font-family:${f}">${f}</option>`).join('')}</select>
<select class="tsel" data-cmd="fontSize" title="Size"><option value="2">Small</option><option value="3" selected>Normal</option><option value="4">Large</option><option value="5">Huge</option></select>
<span class="tdiv"></span>${tb('bold', '<b>B</b>', 'Bold (Ctrl+B)')}${tb('italic', '<i>I</i>', 'Italic (Ctrl+I)')}${tb('underline', '<u>U</u>', 'Underline (Ctrl+U)')}
<label class="tbtn" title="Text color" style="position:relative">A<span style="position:absolute;left:7px;right:7px;bottom:5px;height:3px;background:#2E58A6;border-radius:2px"></span><input type="color" data-cmd="foreColor" value="#2E58A6" style="position:absolute;inset:0;opacity:0;cursor:pointer"></label>
<span class="tdiv"></span>${tb('insertUnorderedList', '•≡', 'Bullet list')}${tb('insertOrderedList', '1.', 'Numbered list')}${tb('justifyLeft', '⇤', 'Align left')}${tb('justifyCenter', '↔', 'Center')}
${tb('createLink', '🔗', 'Add link')}${tb('removeFormat', '⨯', 'Clear formatting')}
<span style="margin-left:auto;display:flex;gap:4px;align-items:center;${isLg(C) ? 'flex-wrap:wrap;justify-content:flex-end' : ''}">${(isLg(C) ? FIELDS_LG.filter(([f]) => (f === 'link' ? !!LG_LINK[k] : !['other', 'ohint', 'site'].includes(f) || k === 'lgother')) : FIELDS).filter(([f]) => f !== 'why' || !C.followup).map(([f, l]) => `<button class="tokbtn" data-insert="${f}" title="Insert: ${l}">⚡ ${l}</button>`).join('')}</span></div>`;
  // Warnings: emailed before from another project; people who could get one combined email
  const prev = C.followup ? [] : C.to.map((y) => ({ y, o: sentElsewhere(y) })).filter((r) => r.o.length);
  const canMerge = C.followup ? [] : C.to.filter((y) => mergeExtra(C, y).length);
  const warn = `${prev.length ? `<div class="cwarn">${ic('info', 15, '#8A2A1F')}<div><b>Emailed before from another project:</b> ${prev.slice(0, 4).map((r) => `${esc(firstName(r.y.name) || r.y.org)} (${esc(r.o[0].t.who)}, ${fmtDate(r.o[0].t.date)}, ${esc(r.o[0].y.p.name)})`).join(' · ')}${prev.length > 4 ? ` · +${prev.length - 4} more` : ''}</div></div>` : ''}
${canMerge.length || (C.merge && C.mergeOff.size) ? `<div class="cmb">${ic('layers', 16, '#1F3F7A')}<div style="flex:1;min-width:0"><b>${canMerge.length} ${canMerge.length === 1 ? 'person is' : 'people are'} in more than one project</b><span>${C.to.length - canMerge.length} other${C.to.length - canMerge.length === 1 ? '' : 's'} get one email as usual${C.merge ? ' · tap +N on a person to leave a project out' : ''}</span></div><div class="seg"><button class="${C.merge ? 'on' : ''}" data-action="mergeon">Combine into one</button><button class="${C.merge ? '' : 'on'}" data-action="mergeoff">Separate emails</button></div></div>` : ''}`;
  const opt = (key, label, on, hint) => `<button class="optrow" data-action="${key}" title="${esc(hint)}"><span><b>${label}</b><span>${esc(hint)}</span></span><span class="sw ${on ? 'on' : ''}"><i></i></span></button>`;
  const options = C.opts ? `<div class="omenu scroll">
${isLg(C) ? '' : opt('togglecard', 'Numbers card', C.card !== false, 'GIE in numbers and what partners gain, under your message')}
${C.followup || isLg(C) ? '' : opt('togglewhy', 'Why you', C.why, 'On: approved reasons where they exist, role line for the rest. Off: role line for everyone')}
${canMerge.length ? opt('togglemerge', 'Combine projects', C.merge, 'One email per person for all their projects') : ''}
${C.followup ? '' : opt('toggleauto', 'Auto follow-up', C.auto, C.auto ? `After ${C.fuDays} days if there is no reply, from ${isOlo(C) ? `the 3olomngy Gmail (confirm once in the browser tab that opens, signed in as ${oloFrom() || 'that Gmail'})` : 'your Gmail'}, even when your computer is off` : 'No automatic follow-up')}
${!C.followup && C.auto ? `<div class="optrow" style="cursor:default"><span><b>Follow-up after</b><span>Working days only (not Fri or Sat)</span></span><span style="display:flex;gap:6px;align-items:center"><input id="c-fud" type="number" min="1" max="60" class="input" style="width:60px;height:30px" value="${C.fuDays}"> days</span></div>
<div class="optrow" style="cursor:default"><span><b>Then a second follow-up</b><span>After the first follow-up, only if there is still no reply</span></span><select id="c-red" class="input" style="height:30px;width:130px">${[[0, 'Off'], [7, 'After 7 days'], [14, 'After 14 days']].map(([v, l]) => `<option value="${v}" ${C.reDays === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
${isLg(C) ? '' : `<div class="optrow" style="cursor:default"><span><b>Then a thank-you</b><span>30 days after the first email, only if there is no reply</span></span><select id="c-thx" class="input" style="height:30px;width:130px">${[[0, 'Off'], [1, 'On']].map(([v, l]) => `<option value="${v}" ${(C.thx ? 1 : 0) === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>`}` : ''}
${isOlo(C) && !C.followup ? `<div class="optrow" style="cursor:default"><span><b>Files</b><span>${(C.oloAtt || []).length ? esc((C.oloAtt || []).map((f) => f.name).join(' · ')) : 'No files'} · change them in Settings</span></span></div>` : ''}<div class="optrow ofile" style="cursor:default${isOlo(C) && !C.followup ? ';display:none' : ''}"><span><b>${isLg(C) ? 'Attachment' : 'Partner pack'}</b><span title="${esc((C.attachment || {}).name || '')}">${C.attachment ? esc(C.attachment.name) + (C.autoPack ? ' · added automatically' : '') : isLg(C) ? 'Nothing attached. Add a PDF if you want to' : 'No attachment'}</span></span><span style="display:flex;gap:6px">${C.attachment ? `<button class="btn btn-s" style="height:28px;font-size:12px;padding:0 10px" data-action="viewatt" data-att="attachment">View</button><button class="btn btn-s" style="height:28px;font-size:12px;padding:0 10px" data-action="saveatt" data-att="attachment">Save</button>` : ''}<button class="btn btn-s" style="height:28px;font-size:12px;padding:0 10px" data-action="attach">${C.attachment ? 'Change' : 'Attach PDF'}</button>${C.attachment ? '<button class="btn btn-s" style="height:28px;font-size:12px;padding:0 10px" data-action="unattach">Remove</button>' : ''}</span></div>${C.legacy ? `<div class="optrow ofile" style="cursor:default"><span><b>Legacy deck</b><span title="${esc(C.legacy.name)}">${esc(C.legacy.name)}${C.autoLegacy ? ' · added automatically' : ''}</span></span><span style="display:flex;gap:6px"><button class="btn btn-s" style="height:28px;font-size:12px;padding:0 10px" data-action="viewatt" data-att="legacy">View</button><button class="btn btn-s" style="height:28px;font-size:12px;padding:0 10px" data-action="saveatt" data-att="legacy">Save</button><button class="btn btn-s" style="height:28px;font-size:12px;padding:0 10px" data-action="changelegacy">Change</button><button class="btn btn-s" style="height:28px;font-size:12px;padding:0 10px" data-action="unlegacy">Remove</button></span></div>` : ''}${C.profile ? `<div class="optrow ofile" style="cursor:default"><span><b>Company profile</b><span title="${esc(C.profile.name)}">${esc(C.profile.name)}</span></span><span style="display:flex;gap:6px"><button class="btn btn-s" style="height:28px;font-size:12px;padding:0 10px" data-action="viewatt" data-att="profile">View</button><button class="btn btn-s" style="height:28px;font-size:12px;padding:0 10px" data-action="saveatt" data-att="profile">Save</button><button class="btn btn-s" style="height:28px;font-size:12px;padding:0 10px" data-action="changeprofile">Change</button><button class="btn btn-s" style="height:28px;font-size:12px;padding:0 10px" data-action="unprofile">Remove</button></span></div>` : ''}
<button class="optrow" data-action="schedopen"><span><b>Schedule</b><span>Pick a day and time; it goes out even if your computer is off</span></span>${ic('clock', 16)}</button></div>` : '';
  const xs = sentElsewhere(x);
  return `<div class="overlay" style="padding-top:24px"><div class="card compose" style="width:1180px;max-height:calc(100vh - 54px);display:flex;flex-direction:column;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.25)">
<div style="display:flex;justify-content:space-between;align-items:center;padding:14px 20px;border-bottom:1px solid #EEF0F0;gap:16px">
<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;min-width:0"><span class="sg" style="font-size:18px;font-weight:700;white-space:nowrap">${C.followup ? 'Follow up with' : 'Send to'} ${C.to.length} ${C.to.length === 1 ? 'person' : 'people'}</span><span class="dlim ${left < C.to.length ? 'low' : ''}" title="Emails sent today from your account, out of the daily limit">Daily limit ${S.settings.sentToday || 0}/${S.settings.dailyLimit || 40}</span>${projChips}${C.followup || isOlo(C) || isLg(C) ? '' : `<span style="position:relative"><button class="addp" data-action="addproj">+ Add project</button>${addMenu}</span>`}</div>
${C.sending ? `<button class="btn btn-s" data-action="bgclose" title="Close this screen. Sending goes on in the background.">Done</button>` : `<button class="btn btn-s" data-action="closecompose">Close</button>`}</div>
<div style="display:grid;grid-template-columns:1.05fr 1fr;flex:1;min-height:0">
<div class="scroll" style="padding:14px 20px;display:flex;flex-direction:column;gap:10px;border-right:1px solid #EEF0F0">
${warn}
<div style="display:flex;flex-direction:column;gap:6px"><span class="label" style="font-size:10px">To · click a name to preview their email${!C.followup && C.why && !isLg(C) ? ' · <span class="whyok">✓</span> = approved reason' : ''}</span><div class="rlist">${recips}</div><span style="font-size:11.5px;color:#6B7477">Showing ${Math.min(3, C.to.length)} of ${C.to.length}${C.to.length > 3 ? ' · scroll for the rest' : ''}</span></div>
${isOlo(C) ? `<div style="display:flex;gap:8px;align-items:center"><span class="label" style="font-size:10px;width:64px">From</span>${oloAlias() ? `<span style="font-size:13px">${esc(oloAlias().email)}${oloCc() ? ` · CC ${esc(oloCc())}` : ''}</span>` : '<span style="font-size:13px;color:#B3261E">Sign in with the 3olomngy Gmail in Settings before sending.</span>'}</div>` : fromList(C).length > 1 ? `<div style="display:flex;gap:8px;align-items:center"><span class="label" style="font-size:10px;width:64px">From</span><select id="c-from" class="input tplsel" title="Which address the email is sent from"${C.sending ? ' disabled' : ''}>${fromList(C).map((a) => `<option value="${esc(a.email)}" ${(C.from || primaryFrom()) === a.email ? 'selected' : ''}>${esc(a.name ? a.name + ' · ' : '')}${esc(a.email)}</option>`).join('')}</select></div>` : ''}
${lgPick || ''}<div style="display:flex;gap:8px;align-items:center${lgPick ? ';justify-content:flex-end;margin-bottom:-4px' : ''}">${lgPick ? '' : `<span class="label" style="font-size:10px;width:64px">Template</span>${tplSel}`}${!C.followup && C.tpl === 'auto' ? `<span style="font-size:12px;color:#6B7477;white-space:nowrap">Editing: <b>${esc(TPL_NAME[k])}</b></span>` : ''}<button class="lnk" data-action="tplreset" title="Back to the standard text of this template">${lgPick ? 'Reset this email to its standard text' : 'Reset'}</button></div>
<div style="display:flex;gap:8px;align-items:center"><span class="label" style="font-size:10px;width:64px">Subject</span><div id="c-subject" class="rte rte-line" style="flex:1" contenteditable="true" spellcheck="true">${C.pids.length > 1 ? C.subjMulti : subjFor(C, k)}</div></div>
${xlinkBoxes(C)}
<div class="rte-wrap">${toolbar}<div id="c-body" class="rte" contenteditable="true" spellcheck="true">${bodyFor(C, k)}</div></div>
<div style="font-size:11.5px;color:#6B7477">${ic('info', 12, '#7A4B00')} Gold tags fill in by themselves for each person. ${C.followup ? '' : isLg(C) ? '<b>Their participation</b> = one sentence with the year, the team and the result we have for this person.' : '<b>Why you</b> = their role from LinkedIn, or a reason someone approved in the Fit window.'}</div>
</div>
<div class="scroll" style="padding:14px 20px;display:flex;flex-direction:column;gap:10px;background:#FAFBFB">
${C.followup || isLg(C) ? '' : whyPanel(C, x)}
<span class="label">Preview · exactly what ${esc(x.name || x.org)} receives${!C.followup ? ` · ${esc(TPL_NAME[k])}` : ''}</span>
<div class="card" style="padding:18px;font-size:14px;line-height:1.6"><div style="font-size:12px;color:#6B7477;margin-bottom:4px">${isOlo(C) ? `From: ${esc(oloFrom())} · ` : fromList(C).length > 1 ? `From: ${esc(fromList(C).some((a) => a.email === C.from) ? C.from : primaryFrom())} · ` : ''}To: ${esc(x.email)}${isOlo(C) ? (C.oloAtt || []).map((f) => ` · 📎 ${esc(f.name)}`).join('') : ''}${C.attachment ? ` · 📎 ${esc(C.attachment.name)}` : ''}${C.legacy ? ` · 📎 ${esc(C.legacy.name)}` : ''}${C.profile && x.sponsor ? ` · 📎 ${esc(C.profile.name)}` : ''}</div><div id="pv-subject" style="font-weight:600;margin-bottom:12px;padding-bottom:10px;border-bottom:1px solid #EEF0F0">${esc(emailFor(C, x, true).subject)}</div><div id="pv-body" class="pv">${previewHtml(C, x)}</div>${sigHtml() ? `<div style="margin-top:14px;padding-top:10px;border-top:1px dashed #E3E6E7"><div style="font-size:10.5px;color:#9AA3A6;letter-spacing:.06em;text-transform:uppercase;margin-bottom:6px">${S.gsig ? 'Your Gmail signature' : 'Your signature'}</div>${sigHtml()}</div>` : `<div style="margin-top:14px;font-size:12px;color:#A86A00">No signature yet: add one in Settings (your Gmail signature, or pick your role).</div>`}</div>
${xs.length ? `<div style="font-size:12px;color:#8A2A1F">${ic('info', 12, '#8A2A1F')} ${esc(firstName(x.name) || x.org)} was emailed by ${esc(xs[0].t.who)} on ${fmtDate(xs[0].t.date)} from ${esc(xs[0].y.p.name)}.</div>` : ''}
<div style="font-size:12px;color:#4B5457;display:flex;flex-direction:column;gap:4px">
<div>${isLg(C) ? `${ic('info', 12, '#7A4B00')} These emails come from past registrations and were not checked again. Some may no longer work` : `${CHECK} All ${C.to.length} emails are verified`} · ${left >= C.to.length ? CHECK : '⚠️'} ${left} sends left today (limit ${S.settings.dailyLimit || 40})</div>
${C.followup ? `<div>${ic('mail', 12)} Follow-up to people the team already emailed</div>` : `<div>${CHECK} Nobody on the team has emailed ${C.to.length > 1 ? 'these people' : 'this person'} from this project yet</div>`}
<div style="color:#6B7477">Each person gets their own email, one by one, from your Gmail.</div></div>
</div></div>
<div style="display:flex;justify-content:space-between;align-items:center;padding:12px 20px;border-top:1px solid #EEF0F0;position:relative"><span class="mono" style="font-size:12px;color:#4B5457">${C.sending ? `Sending ${C.done}/${C.to.length}…` : `${isLg(C) ? '' : C.card !== false ? 'Numbers card on · ' : 'Numbers card off · '}${C.followup || isLg(C) ? '' : `Why you ${C.why ? `on (${C.to.filter((y) => hasReason(C, y)).length}/${C.to.length} reasons)` : 'off'} · `}${((n) => (n ? `${n} attachment${n === 1 ? '' : 's'}` : 'No attachment'))(Object.values(attsOf(C)).filter(Boolean).length)}${!C.followup && C.auto ? ` · Auto follow-up in ${C.fuDays}d${C.reDays ? ' + 2nd follow-up' : ''}${C.thx ? ' + thank-you at 30d' : ''}` : ''}`}</span>
<div style="display:flex;gap:8px;align-items:center">${C.scheduling ? `<input id="c-when" type="datetime-local" class="input" style="height:38px;width:220px" value="${esc(C.when || defaultWhen())}" min="${esc(localNow())}"><button class="btn btn-s" data-action="schedcancel">Cancel</button><button class="btn btn-p" data-action="schedule" ${C.sending ? 'disabled' : ''}>${ic('clock', 15, '#fff')}Schedule ${Math.min(C.to.length, 40)}</button>` : `<span style="position:relative"><button class="btn btn-s" data-action="opts" ${C.sending ? 'disabled' : ''}>⚙ Options ▾</button>${options}</span><button class="btn btn-p" data-action="send" ${C.sending || left <= 0 || (S.bg && S.bg.running) ? 'disabled' : ''} ${S.bg && S.bg.running && !C.sending ? `title="Another send is running (${S.bg.done}/${S.bg.total})"` : ''}>${ic('send', 15, '#fff')}Send ${Math.min(C.to.length, Math.max(left, 0))} email${C.to.length > 1 ? 's' : ''}</button>`}</div></div>
</div></div>`;
}
// ---------- send-from address ----------
// People can send as a project's address (added once in Gmail > Send mail as). The choice is remembered per project and audience.
const primaryFrom = () => ((S.sendas || []).find((a) => a.primary) || {}).email || '';
// The 3olomngy address sends 3olomngy emails only, and stays out of the From list everywhere else.
const isOlo = (C) => !!C && (C.pids || []).includes('olo');
// The 3olomngy Gmail is its own signed-in account (Settings), used for 3olomngy emails only.
const oloFrom = () => String(S.olo?.email || '').toLowerCase();
const oloAlias = () => (S.olo ? { email: S.olo.email, name: S.olo.name || '', primary: false } : null);
const fromList = (C) => (S.sendas || []).filter((a) => (isOlo(C) ? a.email.toLowerCase() === oloFrom() : a.email.toLowerCase() !== oloFrom()));
const fromObj = (C) => { if (isOlo(C)) return { acct: 'olo', ...(oloCc() ? { cc: oloCc() } : {}) }; const a = fromList(C).find((z) => z.email === C.from); return a && !a.primary ? { from: a.email, fromName: a.name || '' } : {}; };
const OLO_EMAIL_RE = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/;
const oloCc = () => { const v = String(S.settings.oloCc || '').trim(); return OLO_EMAIL_RE.test(v) ? v : ''; };
function oloBlocked(C) { if (!isOlo(C) || oloAlias()) return false; toast('Sign in with the 3olomngy Gmail in Settings first. Nothing was sent.', 6000); return true; }
function rememberFrom(C) { const sendFrom = { ...(S.settings.sendFrom || {}), [`${C.pids[0]}|${C.aud}`]: C.from }; S.settings.sendFrom = sendFrom; W.setSettings({ sendFrom }); }
// ---------- WhatsApp ----------
// Each project with approved WhatsApp texts uses its own number, linked once by QR (project header or Settings).
// The sheet is the record: each message adds "WhatsApp first|follow-up|reminder by <email> on <date>" to column J,
// so the whole team sees it, the daily limit counts everyone, and nobody gets the same message twice.
const WA_DAILY = 20, WA_FU_DAYS = 3, WA_RE_DAYS = 7;
// Every WhatsApp message goes out in Arabic, with the English underneath. The participants guide link goes in the first message (new teams and last year's teams).
const WA_GUIDE_URL = 'https://drive.google.com/file/d/1U6gKy4NZoPuGg71dHRQBvB_3ezHNkwM6/view?usp=drivesdk';
const WA_STOP = 'لو مش حابين توصلكم رسايل تانية ابعتولنا "لا" وهنشيل الرقم.\nIf you would rather not get more messages, reply "No" and we will remove your number.';
const WA_TPL = {
  spna: () => {
    const e = Date.now() < Date.parse('2027-01-02T00:00:00+02:00'); const L = '👇 https://seaperchnorthafrica.org';
    const two = (ar, en) => `${ar}\n\n${en}`;
    const G = `\n\n📄 دليل المسابقة (PDF): ${WA_GUIDE_URL}\nرد علينا لو وصلك الدليل 🙏\n\n📄 Competition guide (PDF): ${WA_GUIDE_URL}\nReply to let us know you received it 🙏`;
    return {
      first: two(
        `أهلاً بحضرتك 👋 مستقبل ولادنا بيتبني من النهاردة 🌟 مسابقة SeaPerch North Africa 2027 بيصمم فيها الطالب روبوت تحت الماية ويبنيه ويشغّله بنفسه، وبيتعلم معاها هندسة وشغل فريق وثقة في النفس 🤖🌊 أكتر من 5,500 طالب شاركوا قبل كده. النهائي في القاهرة في مارس، والفرق الفايزة بتسافر أمريكا في يونيو 🇺🇸 ${e ? 'خصم التسجيل المبكر لحد 1 يناير ⏳ ' : ''}${L}`,
        `Hello 👋 Our children's future is built from today 🌟 In SeaPerch North Africa 2027, students design, build and pilot their own underwater robot, and learn engineering, teamwork and confidence along the way 🤖🌊 More than 5,500 students have taken part before. The final is in Cairo in March, and the winning teams travel to the USA in June 🇺🇸 ${e ? 'Early-bird discount until January 1 ⏳ ' : ''}${L}`) + G,
      prev: two(
        `أهلاً بحضرتك 👋 سي بيرش رجعت! 🌊🤖 كنا مبسوطين جدًا بفريقكم السنة اللي فاتت، وعارفين قد إيه التجربة دي بتفرق مع الطلاب 💙 النسخة الثامنة 2027 فتحت: النهائي في القاهرة في مارس، والفرق الفايزة بتسافر أمريكا في يونيو 🇺🇸 ${e ? 'وفيه خصم للتسجيل المبكر لحد 1 يناير ⏳ ' : ''}التسجيل ${L}`,
        `Hello 👋 SeaPerch is back! 🌊🤖 We loved having your team last year, and we know how much this experience means to students 💙 The 8th edition, 2027, is now open: the final is in Cairo in March, and the winning teams travel to the USA in June 🇺🇸 ${e ? 'Early-bird discount until January 1 ⏳ ' : ''}Register ${L}`) + G,
      fu: [
        two(`أهلاً بحضرتك 👋 فرصة قد ما بتبان صغيرة بتفرق في مستقبل الطالب 🌟 SeaPerch بيخلّيه يبني روبوت بإيده ويتعلم شغل الفريق من دلوقتي 🤖 ${e ? 'خصم التسجيل المبكر فاضل عليه أيام ⏳ ' : ''}${L}`,
            `Hello 👋 An opportunity that looks small can shape a student's future 🌟 SeaPerch lets them build a robot with their own hands and learn teamwork from now 🤖 ${e ? 'Only a few days left on the early-bird discount ⏳ ' : ''}${L}`),
        two(`أهلاً بحضرتك 👋 تخيل ابنك أو طالبكم واقف في النهائي بروبوت صممه وبناه بنفسه 🤖🌊 ${e ? 'التسجيل المبكر لحد 1 يناير' : 'التسجيل مفتوح'} ${L}`,
            `Hello 👋 Imagine your child or student standing in the final with a robot they designed and built themselves 🤖🌊 ${e ? 'Early-bird registration until January 1' : 'Registration is open'} ${L}`),
        two(`أهلاً بحضرتك 👋 فريقكم ممكن يبقى واحد من الفرق اللي بتسافر أمريكا في يونيو 🇺🇸 البداية بتسجيل فريق في SeaPerch North Africa 2027${e ? '، والخصم المبكر لحد 1 يناير ⏳' : ''} ${L}`,
            `Hello 👋 Your team could be one of the teams travelling to the USA in June 🇺🇸 It starts by registering a team in SeaPerch North Africa 2027${e ? ', with the early-bird discount until January 1 ⏳' : ''} ${L}`),
      ],
      re: two(
        `أهلاً بحضرتك 👋 بنراجع مع المدارس والسناتر المهتمة 🌊 لسه فيه فرصة تدخلوا فريق في SeaPerch North Africa 2027، تجربة بيبني فيها الطلاب مهارات هتفضل معاهم 🤖 النهائي في القاهرة في مارس، وأمريكا في يونيو 🇺🇸 لو عندكم أي سؤال ابعتولنا هنا ${L}`,
        `Hello 👋 We are checking in with interested schools and centres 🌊 There is still a chance to enter a team in SeaPerch North Africa 2027, an experience where students build skills that stay with them 🤖 The final is in Cairo in March, and the USA in June 🇺🇸 If you have any questions, message us here ${L}`),
    };
  },
};
function waText(x, stage) {
  const t = WA_TPL[x.p.id](); const b = stage === 'first' ? (prevYear(x) ? t.prev : t.first) : stage === 'fu' ? t.fu[x.row % t.fu.length] : t.re;
  return `${b}\n\n${WA_STOP}`;
}
// tel: the country a local number belongs to, when it is not the project's region (Arab FinTech sits under the UAE, its people wrote Egyptian numbers).
const telOf = (p) => (p && (p.tel || p.c)) || '';
// First number in column F, in international form without "+" (Egypt 20, UAE 971).
function waPhone(x) {
  let d = String(x.phone || '').split(/[\/,;|]|\bor\b|او|أو/)[0].replace(/[^\d+]/g, '');
  if (d.startsWith('+')) d = d.slice(1); else if (d.startsWith('00')) d = d.slice(2);
  else if (d.startsWith('0')) d = (telOf(x.p) === 'AE' ? '971' : '20') + d.slice(1);
  else if (telOf(x.p) === 'EG' && /^1\d{9}$/.test(d)) d = '20' + d;
  return /^\d{10,15}$/.test(d) ? d : '';
}
const WA_RE = /WhatsApp (first|follow-up|reminder) by \S+ on (\d{4}-\d{2}-\d{2})/g;
function waLog(x) {
  const n = cn(x); const o = { first: null, fu: null, re: null };
  for (const m of n.matchAll(WA_RE)) o[{ first: 'first', 'follow-up': 'fu', reminder: 're' }[m[1]]] = m[2];
  o.replied = /WhatsApp reply seen/.test(n); o.stop = /WhatsApp opt-out/.test(n); o.invalid = /WhatsApp: no account/.test(n);
  return o;
}
const waToday = (p) => { const d = ymd(new Date()); let k = 0; for (const x of contactsOf(p)) for (const m of String(x.note).matchAll(WA_RE)) if (m[2] === d) k++; return k; };
function waHours() {
  const f = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', weekday: 'short', hour: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map((q) => [q.type, q.value]));
  const h = Number(f.hour); return !['Fri', 'Sat'].includes(f.weekday) && h >= 10 && h < 17;
}
const waReady = (pid) => (S.wa || {})[pid] === 'ready';
function waCheck(p) { if (!WA_TPL[p.id]) return; W.waStatus({ pid: p.id, title: p.name }).then((v) => { S.wa = { ...(S.wa || {}), [p.id]: v }; render(); }).catch(() => {}); }
// Sends one job at a time. Before each one the sheet is read again, so two computers never send the same message.
async function waRun(jobs, label, auto) {
  if (S.waBusy) { toast('WhatsApp is already sending. Wait for it to finish.'); return; }
  S.waBusy = true; let sent = 0, skipped = 0, stop = ''; const sentX = [];
  try {
    for (let i = 0; i < jobs.length; i++) {
      const j = jobs[i];
      if (auto && (!S.settings.waAuto || !waHours())) break;
      try { S.tabs = await loadTabs(); } catch {}
      const x = contactsOf(j.p).find((y) => y.email.toLowerCase() === j.email.toLowerCase());
      if (!x || !waPhone(x)) { skipped++; continue; }
      const L = waLog(x);
      const done = L.stop || L.invalid || L.replied || (j.stage === 'first' ? !!L.first : j.stage === 'fu' ? !L.first || !!L.fu : !L.fu || !!L.re) || (j.stage !== 'first' && replyAnywhere(x));
      if (done) { skipped++; continue; }
      if (waToday(j.p) >= WA_DAILY) { stop = `Today's limit of ${WA_DAILY} WhatsApp messages for ${j.p.name} is reached. The rest go on the next working day.`; break; }
      toast(`WhatsApp ${i + 1} of ${jobs.length}: ${x.org || x.name}… Keep Wasel open.`, 120000);
      let r;
      try { r = await W.waSend({ pid: j.p.id, title: j.p.name, phone: waPhone(x), text: waText(x, j.stage), check: j.stage !== 'first' }); }
      catch (e) {
        if (e.message === 'NOT_LINKED') { S.wa = { ...(S.wa || {}), [j.p.id]: 'qr' }; stop = `WhatsApp for ${j.p.name} is not linked. Press "Link WhatsApp" and scan the QR code.`; break; }
        if (/limit/i.test(e.message)) { stop = e.message; break; }
        console.warn('WhatsApp', e); skipped++; continue;
      }
      const day = ymd(new Date());
      const add = r.status === 'sent' ? `WhatsApp ${{ first: 'first', fu: 'follow-up', re: 'reminder' }[j.stage]} by ${S.user?.email} on ${day}`
        : r.status === 'replied' ? `WhatsApp reply seen on ${day}${/^\s*(لا|لأ|لاء|no|stop)\s*[.!]*\s*$/i.test(r.last || '') ? ` | WhatsApp opt-out on ${day}` : ''}`
        : `WhatsApp: no account on this number (${day})`;
      try { await setRow({ tab: x.p.tab, row: x.row, email: x.email, status: x.status, base: x.note, note: `${x.note ? x.note + ' | ' : ''}${add}` }); } catch (e) { console.warn('WhatsApp note', e); }
      if (r.status === 'sent') { sent++; sentX.push(x); if (i < jobs.length - 1) await new Promise((res) => setTimeout(res, 35000 + Math.random() * 40000)); } else skipped++;
    }
  } finally { S.waBusy = false; }
  await sync(true);
  toast(stop || `${label}: ${sent} WhatsApp message${sent === 1 ? '' : 's'} sent${skipped ? `, ${skipped} skipped (replied, already sent or no WhatsApp)` : ''} · Potential participants, ${(jobs[0] || {}).p ? jobs[0].p.name : ''}.`, 12000, jobs[0] && sentX.length ? () => openPlace(sentX) : undefined);
}
// Automatic follow-ups: only while Wasel is open, 10:00-17:00 Cairo time, not Friday or Saturday.
// Anything that came due while the computer was off goes out the next time it runs.
async function waAuto() {
  if (!S.user || !S.settings.waAuto || S.waBusy || !S.tabs || !waHours()) return;
  for (const p of PROJECTS.filter((q) => WA_TPL[q.id])) {
    let st; try { st = await W.waStatus({ pid: p.id, title: p.name }); } catch { continue; }
    S.wa = { ...(S.wa || {}), [p.id]: st }; if (st !== 'ready') continue;
    const left = WA_DAILY - waToday(p); if (left <= 0) continue;
    const jobs = [];
    for (const x of contactsOf(p)) {
      if (x.sponsor || !waPhone(x)) continue;
      const L = waLog(x); if (L.stop || L.invalid || L.replied || replyAnywhere(x)) continue;
      if (L.first && !L.fu && daysAgo(new Date(L.first)) >= WA_FU_DAYS) jobs.push({ p, email: x.email, stage: 'fu' });
      else if (L.fu && !L.re && daysAgo(new Date(L.fu)) >= WA_RE_DAYS) jobs.push({ p, email: x.email, stage: 're' });
    }
    if (jobs.length) await waRun(jobs.slice(0, left), 'Automatic WhatsApp follow-ups', true);
  }
}
// 0.1.36: 3olomngy sends from its own Gmail, which the Wasel Scheduler can't reach. So Wasel tells you when its
// follow-up, second follow-up or thank-you is due (or overdue, the next time you open it) and sends them when you press
// "Send now", in the same conversation as the first email. Only for first emails sent from this version on.
// Anyone who replied (checked in Gmail right before each email) gets nothing more.
const OLO_AUTO_FROM = '2026-12-13';
const OLO_LAB = { fu: 'Auto follow-up', re: 'Auto second follow-up', thx: 'Auto thank-you' };
const oloStepDay = (note, lab) => { const r = String(note || '').match(new RegExp(`(?:^|\\| )${lab} sent on (\\d{4}-\\d{2}-\\d{2})`)); return r ? new Date(`${r[1]}T10:00:00`) : null; };
function oloStage(x) {
  if (x.status !== 'اتبعت' || x.bounced || x.noEmail || replyAnywhere(x)) return '';
  const m = String(x.note || '').match(/\bSent by \S+ on (\d{4}-\d{2}-\d{2})/);
  if (!m || m[1] < OLO_AUTO_FROM || oloStepDay(x.note, OLO_LAB.thx)) return '';
  if (/Auto follow-up planned/.test(String(x.note || ''))) return ''; // 0.1.43: the Scheduler sends this person's follow-ups
  const first = new Date(`${m[1]}T10:00:00`), f1 = oloStepDay(x.note, OLO_LAB.fu), f2 = oloStepDay(x.note, OLO_LAB.re), now = Date.now();
  if (!f1) return now >= nextWorkday(first, 3).getTime() ? 'fu' : '';
  if (!f2) return now >= nextWorkday(f1, 7).getTime() ? 're' : '';
  return now >= Math.max(nextWorkday(first, 30).getTime(), nextWorkday(f2, 3).getTime()) ? 'thx' : '';
}
const oloProject = () => ALL_PROJECTS.find((q) => q.id === 'olo');
function oloDue() { const p = oloProject(); if (!p || !S.tabs) return []; try { return contactsOf(p).map((x) => ({ x, stage: oloStage(x) })).filter((j) => j.stage); } catch { return []; } }
// Runs when Wasel opens and every 10 minutes: shows the reminder once a day (or again after "Later" the next time Wasel opens).
async function oloCheck() {
  if (!S.user || !S.olo || S.oloBusy || S.oloPop || S.compose || S.bgDone) return;
  const today = ymd(new Date());
  // 0.1.43: first emails sent before this version have no automatic follow-ups yet: offer once a day to schedule them.
  const un = S.settings.schedulerUrl ? oloUnplanned() : [];
  if (un.length && S.oloPlanLater !== today) { S.oloPop = { plan: un.length }; render(); return; }
  const due = oloDue(); if (!due.length) return;
  if (S.oloLater === today) return;
  S.oloPop = { n: due.length, fu: due.filter((j) => j.stage === 'fu').length, re: due.filter((j) => j.stage === 're').length, thx: due.filter((j) => j.stage === 'thx').length };
  if (S.oloNotified !== today) { S.oloNotified = today; W.notify({ title: 'Wasel: 3olomngy emails are due', body: `${due.length} follow-up email${due.length === 1 ? '' : 's'} are waiting. Open Wasel and press Send now.` }).catch(() => {}); }
  render();
}
function vOloPop() {
  const d = S.oloPop; const part = (k, l) => (d[k] ? `<li><b>${d[k]}</b> ${l}</li>` : '');
  if (d.plan) return `<div class="overlay pop"><div class="card" style="width:480px;max-width:92vw;padding:22px 24px;display:flex;flex-direction:column;gap:12px">
<div class="sg" style="font-size:18px;font-weight:700">Schedule the 3olomngy follow-ups</div>
<div style="font-size:14px;line-height:1.55"><b>${d.plan}</b> 3olomngy email${d.plan === 1 ? '' : 's'} went out before automatic follow-ups were ready. Wasel can schedule them now: a follow-up 3 days after the first email, a second one 7 days later and a thank-you after 30 days, from the 3olomngy Gmail, even when your computer is off.</div>
<div style="font-size:12.5px;color:#6B7477">Anyone who replied is skipped. A browser tab opens once: confirm there, signed in as ${esc(oloFrom() || 'the 3olomngy Gmail')}.</div>
<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:4px"><button class="btn btn-s" data-action="oloplanlater">Later</button><button class="btn btn-p" data-action="oloplan">Schedule (${d.plan})</button></div></div></div>`;
  return `<div class="overlay pop"><div class="card" style="width:480px;max-width:92vw;padding:22px 24px;display:flex;flex-direction:column;gap:12px">
<div class="sg" style="font-size:18px;font-weight:700">3olomngy emails are due</div>
<div style="font-size:14px;line-height:1.55"><b>${d.n}</b> email${d.n === 1 ? '' : 's'} should go out from the 3olomngy Gmail, in the same conversation as the first email:</div>
<ul style="margin:0 0 0 18px;font-size:13.5px">${part('fu', 'follow-up (3 days after the first email)')}${part('re', 'second follow-up (7 days after the first follow-up)')}${part('thx', 'thank-you (30 days after the first email)')}</ul>
<div style="font-size:12.5px;color:#6B7477">Anyone who replied is skipped. Sending goes on in the background, even if you close this window.</div>
<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:4px"><button class="btn btn-s" data-action="ololater">Later</button><button class="btn btn-p" data-action="olosend">Send now (${d.n})</button></div></div></div>`;
}
// 0.1.43: 3olomngy first emails (sent from 13 Dec) with no follow-up planned in the Scheduler and none sent from Wasel yet.
function oloUnplanned() {
  const p = oloProject(); if (!p || !S.tabs) return [];
  try {
    return contactsOf(p).filter((x) => {
      const note = String(x.note || '');
      if (x.status !== 'اتبعت' || x.bounced || x.noEmail || replyAnywhere(x) || /Auto follow-up planned/.test(note) || oloStepDay(note, OLO_LAB.fu)) return false;
      const m = note.match(/\bSent by \S+ on (\d{4}-\d{2}-\d{2})/); return !!m && m[1] >= OLO_AUTO_FROM;
    });
  } catch { return []; }
}
// Saves their follow-up drafts in the 3olomngy Gmail (in the first email's conversation) and opens the Scheduler once per send day.
async function oloPlanOld() {
  S.oloPop = null; render();
  if (S.oloBusy) return; S.oloBusy = true;
  let n = 0, tabs = 0, failed = false;
  try {
    try { S.tabs = await loadTabs(); IDX = null; } catch {}
    const groups = {};
    for (const x of oloUnplanned()) { const d = String(x.note).match(/\bSent by \S+ on (\d{4}-\d{2}-\d{2})/)[1]; (groups[d] = groups[d] || []).push(x); }
    for (const [day, xs] of Object.entries(groups)) {
      const first = new Date(`${day}T10:00:00`).getTime();
      const C = { pids: ['olo'], to: [], followup: false, auto: true, fuDays: 3, reDays: 7, thx: true, bodies: {}, subjects: {}, merge: false, why: false, card: false, attachment: null, legacy: null, profile: null, cur: 0, dirty: new Set(), whySel: {}, whyText: {}, mergeOff: new Set(), tpl: 'auto' };
      const plan = newPlan(C, first);
      // A step whose day has passed goes out on the next working day at 10:00, and the later steps keep their gaps.
      const soon = nextWorkday(new Date(), 1).getTime();
      if (plan.fuAt < Date.now() + 10 * 60 * 1000) plan.fuAt = soon;
      if (plan.reAt <= plan.fuAt) plan.reAt = nextWorkday(plan.fuAt, 7).getTime();
      plan.thAt = Math.max(nextWorkday(first, 30).getTime(), nextWorkday(plan.reAt, 3).getTime());
      for (const x of xs.slice(0, 40)) {
        const planned = await planAutoFor(C, plan, x, ['olo'], null);
        if (!planned) { failed = true; continue; }
        try { await setRow({ tab: x.p.tab, row: x.row, email: x.email, status: x.status, base: x.note, note: `${x.note}${planned}` }); n++; } catch (err) { console.warn('3olomngy plan note', err); failed = true; }
      }
      if (openPlan(plan, [], 0, true)) tabs++;
    }
  } finally { S.oloBusy = false; }
  await sync(true);
  const msg = n ? `3olomngy: follow-ups planned for ${n} ${n === 1 ? 'person' : 'people'}. Confirm in the browser tab${tabs === 1 ? '' : 's'} that opened, signed in as ${oloFrom() || 'the 3olomngy Gmail'}.${failed ? ' Some could not be planned; Wasel will remind you about them.' : ''}` : 'Nothing could be scheduled. Sign in with the 3olomngy Gmail in Settings and try again.';
  toast(msg, 10000);
}
async function oloSend() {
  S.oloPop = null; render();
  if (S.oloBusy) return;
  const p = oloProject(); if (!p) return;
  S.oloBusy = true; let sent = 0, skipped = 0, stopped = '';
  toast('Sending 3olomngy follow-ups in the background…', 6000);
  try {
    const jobs = oloDue();
    for (const [i, j0] of jobs.entries()) {
      try { const r = await W.replies([j0.x.email], 'olo'); if ((r || []).some((z) => !z.auto)) { skipped++; continue; } } catch { skipped++; continue; }
      // The sheet is read again, so two computers never send the same step.
      try { S.tabs = await loadTabs(); IDX = null; } catch { skipped++; continue; }
      const x = contactsOf(p).find((y) => y.email.toLowerCase() === j0.x.email.toLowerCase());
      const stage = x ? oloStage(x) : '';
      if (!x || stage !== j0.stage) { skipped++; continue; }
      const C = { pids: ['olo'], to: [x], followup: true, stage, bodies: {}, subjects: {}, merge: false, why: false, card: false, attachment: null, legacy: null, profile: null, cur: 0, dirty: new Set(), whySel: {}, whyText: {}, mergeOff: new Set(), tpl: 'auto' };
      try {
        const e = emailFor(C, x, false);
        await W.send({ to: x.email, subject: e.subject, html: emailHtml(withSig(emailDoc(e.inner, e.doc, false, true), e.pids)), ...fromObj(C), reply: true });
      } catch (err) { console.warn('3olomngy follow-up', err); if (isLimitErr(err.message)) { stopped = err.message; break; } skipped++; continue; }
      sent++;
      try { await setRow({ tab: x.p.tab, row: x.row, email: x.email, status: x.status, base: x.note, note: `${x.note ? x.note + ' | ' : ''}${OLO_LAB[stage]} sent on ${ymd(new Date())}` }); } catch (err) { console.warn('3olomngy note', err); }
      if (i < jobs.length - 1) await new Promise((r) => setTimeout(r, 8000 + Math.random() * 7000));
    }
  } finally { S.oloBusy = false; }
  await sync(true);
  const msg = stopped || `3olomngy: ${sent} follow-up email${sent === 1 ? '' : 's'} sent${skipped ? `, ${skipped} skipped (replied or already sent)` : ''}.`;
  toast(msg, 9000); W.notify({ title: 'Wasel: 3olomngy', body: msg }).catch(() => {});
}
// ---------- automatic follow-up and reminder ----------
// For each first email, two more drafts wait in the sender's Gmail (follow-up, then a reminder). The Wasel Scheduler
// sends them on working days and deletes them if the person has replied in the meantime.
const ymd = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
function nextWorkday(base, days) { const d = new Date(base); d.setDate(d.getDate() + days); while ([5, 6].includes(d.getDay())) d.setDate(d.getDate() + 1); d.setHours(10, 0, 0, 0); return d; }
async function stageDraft(C, x, pids, stage, thread) {
  if (oloBlocked(C)) return;
  const Cs = { ...C, followup: true, stage, bodies: {}, subjects: {}, merge: false, why: false, card: false, attachment: null, legacy: null, profile: null, to: [x], pids, cur: 0, dirty: new Set() };
  const e = emailFor(Cs, x, false);
  // 0.1.36: answers the first email, so the whole sequence stays in one conversation.
  return W.draft({ to: x.email, subject: e.subject, html: emailHtml(withSig(emailDoc(e.inner, e.doc, false, true), e.pids)), attachment: Cs.attachment, attachment2: Cs.legacy, attachment3: Cs.profile, ...fromObj(C), ...(thread ? { thread } : { reply: true }) });
}
// Drafts for one person. Returns the note text to save, or '' when it could not be planned.
// 0.1.36 (all projects, sponsors and participants): follow-up, second follow-up, then a thank-you 30 days after the first email.
async function planAutoFor(C, plan, x, pids, thread) {
  try {
    plan.fu.push(await stageDraft(C, x, pids, 'fu', thread));
    if (plan.reAt) plan.re.push(await stageDraft(C, x, pids, 're', thread));
    if (plan.thAt) plan.th.push(await stageDraft(C, x, pids, 'thx', thread));
    return ` | Auto follow-up planned for ${ymd(new Date(plan.fuAt))}${plan.reAt ? `, a second follow-up on ${ymd(new Date(plan.reAt))}` : ''}${plan.thAt ? ` and a thank-you on ${ymd(new Date(plan.thAt))}` : ''}`;
  } catch (e) { plan.err = e; return ''; }
}
const newPlan = (C, base) => {
  const fuAt = nextWorkday(base, C.fuDays).getTime();
  const reAt = C.reDays > 0 ? nextWorkday(fuAt, C.reDays).getTime() : 0;
  // The thank-you is 30 days after the first email, and always after the follow-ups.
  const thAt = C.thx ? Math.max(nextWorkday(base, 30).getTime(), nextWorkday(reAt || fuAt, 3).getTime()) : 0;
  return { fu: [], re: [], th: [], fuAt, reAt, thAt, since: base, err: null };
};
// One tab opens the Scheduler with every job; the person confirms once.
// 0.1.43: 3olomngy uses the same Scheduler. Its tab opens through Google's account chooser on the public link of the same
// script, so it runs as the 3olomngy Gmail and sends that Gmail's drafts, even when the computer is off.
const oloSchedUrl = () => String(S.settings.schedulerUrl || '').replace(/^https:\/\/script\.google\.com\/a\/macros\/[^/]+\//, 'https://script.google.com/macros/');
const schedLink = (u, olo) => (olo ? `https://accounts.google.com/AccountChooser?Email=${encodeURIComponent(oloFrom() || 'essam3olomngy@gmail.com')}&continue=${encodeURIComponent(u)}` : u);
function openPlan(plan, firstIds, firstAt, olo) {
  if (!plan.fu.length) return false;
  const q = new URLSearchParams();
  if (firstIds && firstIds.length) { q.set('ids', firstIds.join(',')); q.set('at', String(firstAt)); }
  q.set('fu', plan.fu.join(',')); q.set('fuat', String(plan.fuAt));
  if (plan.re.length) { q.set('re', plan.re.join(',')); q.set('reat', String(plan.reAt)); }
  if (plan.th.length) { q.set('th', plan.th.join(',')); q.set('that', String(plan.thAt)); }
  q.set('since', String(plan.since));
  W.openExternal(schedLink(`${olo ? oloSchedUrl() : S.settings.schedulerUrl}?${q.toString()}`, olo));
  return true;
}
// ---------- scheduled sending ----------
// Each email is saved as a draft in the sender's own Gmail; the Wasel Scheduler (a Google script that runs
// as that person) sends the drafts at the chosen time, even if the computer is off.
const pad2 = (n) => String(n).padStart(2, '0');
const localStamp = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
const localNow = () => localStamp(new Date());
function defaultWhen() { const d = new Date(); d.setDate(d.getDate() + 1); while ([5, 6].includes(d.getDay())) d.setDate(d.getDate() + 1); d.setHours(10, 0, 0, 0); return localStamp(d); }
function whyPanel(C, x) {
  const n = C.to.filter((y) => hasReason(C, y)).length;
  // 0.1.37: the panel is closed by default; the arrow opens it.
  const open = !!S.whyOpen;
  const head = `<div data-action="whytoggle" style="display:flex;justify-content:space-between;align-items:center;gap:10px;cursor:pointer"><span class="label" style="font-size:10px;display:flex;gap:6px;align-items:center"><span style="display:inline-block;width:12px;font-size:12px;color:#4B5457">${open ? '▾' : '▸'}</span>${ic('star', 13)}Why you · ${esc(firstName(x.name) || x.org)}</span><span style="font-size:12px;color:#4B5457"><b>${n}</b> of ${C.to.length} have a reason${C.why ? '' : ' · <b style="color:#8A2A1F">Why you is off</b>'}</span></div>`;
  if (!open) return `<div class="whyp">${head}</div>`;
  if (!C.why) return `<div class="whyp">${head}<div style="font-size:12.5px;color:#6B7477">Everyone gets the line from their role. Turn Why you on under Options to use reasons.</div></div>`;
  const rs = x.fit && !x.fit.rejected ? x.fit.reasons : [];
  const sel = whyPicked(C, x); const ok = approvedWhy(x);
  const rows = rs.map((r, i) => { const opened = S.opened.has(proofKey(x, i)); const on = sel.includes(i); return `<div class="whyr"><button class="wbox ${on ? 'on' : ''}" data-whypick="${i}" ${r.url && opened ? '' : 'disabled'} title="${!r.url ? (r.own ? 'From our own files, so there is no public link. It stays out of emails' : 'No proof link, so it can\'t go in an email') : opened ? 'Use this reason' : 'Open the proof first'}">${on ? '✓' : ''}</button><div style="flex:1;min-width:0"><div style="font-size:12.5px;line-height:1.45">${esc(r.text)}</div>${r.url ? `<a href="${esc(r.url)}" target="_blank" data-proof="${esc(proofKey(x, i))}" style="font-size:11.5px;color:#0E7C9B">${opened ? '✓ Opened · ' : 'Open proof · '}${esc(hostOf(r.url))} ↗</a>` : `<span class="muted">${r.own ? 'From our records' : 'No proof link'}</span>`}</div></div>`; }).join('');
  return `<div class="whyp">${head}
${rs.length ? `<div style="font-size:11.5px;color:#6B7477">Open a proof, check it, then tick the reasons to use (one or more).</div>${rows}` : `<div style="font-size:12.5px;color:#6B7477">No Fit reasons for ${esc(firstName(x.name) || x.org)} yet, so the email uses their role.</div>`}
${sel.length ? `<label class="label" style="font-size:10px">Sentence in the email (edit freely)</label><textarea id="c-why" class="input" style="height:64px;padding:8px;resize:vertical;font-size:13px">${esc(C.whyText[x.email] || '')}</textarea>` : ok ? `<div style="font-size:12px;color:#1F6B3A;background:#EEF7F1;border-radius:8px;padding:8px 10px">✓ Approved earlier by ${esc(shortName(ok.by))}: “${esc(ok.text)}”</div>` : `<div style="font-size:12px;color:#6B7477">Nothing ticked: ${esc(firstName(x.name) || x.org)} gets the role line.</div>`}</div>`;
}
// A reason picked in the email is saved with the send, so the team sees it was checked.
function whyNote(C, x) {
  const sel = whyPicked(C, x); const t = (C.whyText[x.email] || '').replace(/[|\n\r]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!C.why || !sel.length || !t) return '';
  return `Why approved [${hashText(x.fit.reasons[sel[0]].text)}] by ${S.user?.email} on ${today10()}: ${t} | `;
}
// Save the templates the sender edited (per competition and sector), so next time they start from their version.
function saveTemplates(C) {
  if (!C.dirty.size) return; const by = { ...(S.settings.tplBy || {}) }, one = C.pids.length === 1;
  for (const k of C.dirty) {
    const key = tplKey(k, C.pids); if (C.std && C.std.has(k)) { delete by[key]; continue; } // back to the standard text: nothing to keep
    by[key] = { v: tplVer(k, C.pids), ...(C.bodies[k] ? { b: swapProjectSpans(C.bodies[k], C.pids, true) } : {}), ...(one && C.subjects[k] ? { s: swapProjectSpans(C.subjects[k], C.pids, true) } : {}) };
  }
  S.settings.tplBy = by; W.setSettings({ tplBy: by });
}
// 0.1.44: right before each email, the server holds the row for this sender for 5 minutes, only if it is still "not sent"
// (or, for a follow-up, still "sent" with no newer follow-up and no reply). A teammate sending to the same person then skips them.
const fuCount = (x) => (cn(x).match(/Follow-up by /g) || []).length;
async function claimRow(C, x) {
  if (/^tel:/.test(x.email || '')) return true;
  try { const r = await W.claim({ tab: x.p.tab, row: x.row, email: x.email, followup: !!C.followup, fu: fuCount(x) }); return !r || r.ok !== false; }
  catch (e) { return !/changed|taken|replied|followed/i.test(String(e.message)); }
}
// 0.1.44: "Auto follow-up planned" is written only after the Scheduler tab opened with the drafts, never before.
async function notePlanned(list) {
  for (const { y, text } of list) { const cur = rowAt(y) || y; try { await setRow({ tab: y.p.tab, row: y.row, email: y.email, status: cur.status, base: cur.note, note: `${cur.note}${text}` }); } catch (e) { console.warn('plan note', e); } }
}
// Before the first emails go out: warn about people emailed before from another project.
function confirmElsewhere(C) {
  if (C.followup) return true;
  const prev = C.to.map((y) => ({ y, o: sentElsewhere(y) })).filter((r) => r.o.length);
  if (!prev.length) return true;
  const r = prev[0];
  return confirm(prev.length === 1 ? `${r.y.name || r.y.org} was already emailed on ${fmtDate(r.o[0].t.date)} from ${r.o[0].y.p.name} (by ${r.o[0].t.who}). Send this email anyway?` : `${prev.length} of these people were already emailed from another project (e.g. ${r.y.name || r.y.org}, ${fmtDate(r.o[0].t.date)}, ${r.o[0].y.p.name}). Send anyway?`);
}
async function scheduleAll() {
  if (oloBlocked(S.compose)) return;
  if (isOlo(S.compose)) { toast('Scheduled sending is not ready for 3olomngy yet. Use Send now.', 6000); return; }
  const C = S.compose; readEditors(); if (lgNoLink(C)) return; if (xlinkStop(C)) return;
  const whenEl = document.getElementById('c-when'); C.when = whenEl ? whenEl.value : C.when;
  const at = new Date(C.when);
  if (!C.when || isNaN(at) || at.getTime() < Date.now() + 60000) return toast('Pick a time at least a minute from now.', 4000);
  if (!S.settings.schedulerUrl) return toast('The scheduler is not set up yet. Ask Ahmed.', 5000);
  if (!confirmElsewhere(C)) return;
  saveTemplates(C);
  C.sending = true; render();
  try { S.tabs = await loadTabs(); IDX = null; } catch {}
  const day = localStamp(at).slice(0, 10), hm = `${pad2(at.getHours())}:${pad2(at.getMinutes())}`;
  const fresh = C.to.map((x) => sameRow(x) || x).slice(0, 40);
  const ids = [], plannedRows = []; let skipped = 0; const plan = newPlan(C, at.getTime()); const useAuto = C.auto && !C.followup && !!S.settings.schedulerUrl && !isOlo(C);
  for (const x of fresh) {
    if (!C.followup && x.status !== 'لسه متبعتلوش') { skipped++; continue; }
    if (!(await claimRow(C, x))) { skipped++; continue; }
    try {
      const e = emailFor(C, x, false);
      const dr = await W.draft({ to: x.email, subject: e.subject, html: emailHtml(withSig(emailDoc(e.inner, e.doc, C.card !== false, true), e.pids)), ...attsOf(C), ...fromObj(C), ...(C.followup ? { reply: true } : { full: true }) });
      ids.push(typeof dr === 'object' && dr ? dr.id : dr);
      const planned = useAuto ? await planAutoFor(C, plan, x, e.pids, dr && dr.thread) : '';
      for (const pid of e.pids) {
        const y = pid === x.p.id ? sameRow(x) || findRow(pid, x.email) : findRow(pid, x.email);
        if (y) { await setRow({ tab: y.p.tab, row: y.row, email: y.email, status: 'اتبعت', base: y.note, note: `${y.note ? y.note + ' | ' : ''}${y.p.id === x.p.id ? whyNote(C, x) : ''}${C.followup ? 'Follow-up' : 'Sent'} by ${S.user?.email} on ${day} (scheduled ${hm})` }); if (planned && y.p.id === x.p.id) plannedRows.push({ y, text: planned }); }
      }
      C.done++; render();
    } catch (e) {
      if (/SIGN_IN_AGAIN/.test(e.message)) { toast('Please sign in again once so Wasel can schedule emails for you.', 7000); await W.signOut(); S.user = null; S.compose = null; render(); return; }
      toast(e.message, 6000); break;
    }
  }
  const opened0 = ids.length ? openPlan(plan, ids, at.getTime()) : false;
  if (opened0) await notePlanned(plannedRows);
  if (ids.length && !opened0) W.openExternal(`${S.settings.schedulerUrl}?ids=${encodeURIComponent(ids.join(','))}&at=${at.getTime()}`);
  toast(ids.length ? `${ids.length} email${ids.length === 1 ? '' : 's'} scheduled for ${fmtDate(at)}, ${hm}${plan.fu.length ? `, with an automatic follow-up on ${fmtDate(new Date(plan.fuAt))}` : ''}. Confirm once in the browser tab that opened.${plan.err ? ' The automatic follow-up could not be set up: sign in again once and retry.' : ''}${skipped ? ` ${skipped} skipped: already emailed.` : ''} ${sayWhere(fresh)}.` : 'Nothing to schedule.', 14000, ids.length ? () => openPlace(fresh) : undefined);
  S.compose = null; S.sel.clear();
  await sync(true);
}
// 0.1.34: a send runs in the background. "Done" closes this screen and sending goes on;
// the count shows at the bottom and next to the clock. One send at a time.
// Each step is logged on this computer, so a send that stops halfway can be reported and finished.
const isLimitErr = (m) => /Daily limit|SIGN_IN_AGAIN|sign in again|invalid_grant/i.test(String(m));
function bgProgress() { const b = S.bg; W.batchProgress(b && b.running ? { running: true, done: b.done, total: b.total } : { running: false }).catch(() => {}); }
async function sendAll() {
  if (oloBlocked(S.compose)) return;
  if (S.bg && S.bg.running) return toast(`Another send is still running (${S.bg.done}/${S.bg.total}). Wait for it to finish.`, 5000);
  const C = S.compose; readEditors();
  if (lgNoLink(C) || xlinkStop(C)) return;
  if (!confirmElsewhere(C)) return;
  saveTemplates(C);
  C.sending = true; render();
  const today = new Date().toISOString().slice(0, 10);
  // Re-check the shared sheet right before sending, in case a teammate just emailed someone
  try { S.tabs = await loadTabs(); IDX = null; } catch {}
  const plan = newPlan(C, Date.now()), plannedRows = []; const useAuto = C.auto && !C.followup && !!S.settings.schedulerUrl;
  const fresh = C.to.map((x) => sameRow(x) || x);
  const todo = fresh.filter((x) => C.followup || x.status === 'لسه متبعتلوش');
  const skipped = fresh.length - todo.length;
  const bg = S.bg = { running: true, total: todo.length, done: 0, failed: [], noSheet: [] };
  const log = { startedAt: Date.now(), followup: !!C.followup, pids: C.pids, fromPid: (todo[0] || fresh[0] || C.to[0])?.p?.id, by: S.user?.email, place: (todo[0] || fresh[0]) ? placeOf(todo[0] || fresh[0]) : '', people: todo.map((x) => ({ email: x.email, name: x.name || x.org, state: 'pending' })) };
  try { await W.batchSave(log); } catch {}
  bgProgress(); bgTick(C);
  let streak = 0;
  for (const [i, x] of todo.entries()) {
    const row = log.people[i];
    if (!(await claimRow(C, x))) { row.state = 'skipped'; bg.taken = (bg.taken || 0) + 1; try { await W.batchSave(log); } catch {} continue; }
    try {
      const e = emailFor(C, x, false);
      const sent = await W.send({ to: x.email, subject: e.subject, html: emailHtml(withSig(emailDoc(e.inner, e.doc, C.card !== false, true), e.pids)), ...attsOf(C), ...fromObj(C), ...(C.followup ? { reply: true } : {}) });
      row.state = 'sent'; row.t = Date.now(); log.lastAt = row.t; bg.done++; C.done = bg.done; streak = 0;
      try {
        const planned = useAuto ? await planAutoFor(C, plan, x, e.pids, sent && sent.thread) : '';
        for (const pid of e.pids) {
          const y = pid === x.p.id ? sameRow(x) || findRow(pid, x.email) : findRow(pid, x.email);
          if (y) { await setRow({ tab: y.p.tab, row: y.row, email: y.email, status: 'اتبعت', base: y.note, note: `${y.note ? y.note + ' | ' : ''}${y.p.id === x.p.id ? whyNote(C, x) : ''}${C.followup ? 'Follow-up' : 'Sent'} by ${S.user?.email} on ${today}` }); if (planned && y.p.id === x.p.id) plannedRows.push({ y, text: planned }); }
        }
      } catch (err) { bg.noSheet.push(x.name || x.org); row.sheetErr = err.message; }
    } catch (err) {
      row.state = 'failed'; row.err = err.message; bg.failed.push({ name: x.name || x.org, email: x.email, err: err.message });
      // Stop when nothing more can go out today, or three in a row fail (usually the connection).
      if (isLimitErr(err.message) || ++streak >= 3) { log.stop = err.message; try { await W.batchSave(log); } catch {} break; }
    }
    try { await W.batchSave(log); } catch {}
    bgProgress(); bgTick(C);
    if (i < todo.length - 1) await new Promise((r) => setTimeout(r, 4000 + Math.random() * 4000));
  }
  bg.running = false; bgProgress();
  try { S.settings = await W.getSettings(); } catch {}
  const opened = openPlan(plan, [], 0, isOlo(C));
  if (opened) await notePlanned(plannedRows);
  const left = log.people.filter((r) => r.state === 'pending');
  // Done: one notice with what was sent, what failed and who is left, until it is closed.
  S.bgDone = { sent: bg.done, total: bg.total, failed: bg.failed, noSheet: bg.noSheet, left: left.map((r) => ({ name: r.name, email: r.email })), stop: log.stop || '', pids: log.pids, fromPid: log.fromPid, place: log.place, followup: log.followup, skipped: skipped + (bg.taken || 0),
    extra: `${opened ? ` An automatic follow-up is set for ${fmtDate(new Date(plan.fuAt))}: confirm once in the browser tab that opened${isOlo(C) ? `, signed in as ${oloFrom() || 'the 3olomngy Gmail'}` : ''}.` : ''}${plan.err ? ' The automatic follow-up could not be set up: sign in again once and send the next batch.' : ''}` };
  try { await W.batchClear(); } catch {}
  W.notify({ title: 'Wasel: Done', body: `Sent ${bg.done} of ${bg.total}${log.place ? ` · ${log.place}` : ''}.${bg.failed.length ? ` ${bg.failed.length} failed.` : ''}${left.length ? ` ${left.length} not sent yet.` : ''}` }).catch(() => {});
  if (S.compose === C) { S.compose = null; S.sel.clear(); }
  S.bg = null;
  await sync(true);
}
// Only the send screen is redrawn while it is open; otherwise just the count at the bottom changes,
// so whatever the person is typing elsewhere is left alone.
function bgTick(C) {
  if (S.compose === C) return render();
  const el = document.getElementById('bgcount');
  if (el) el.textContent = `SENDING ${S.bg.done}/${S.bg.total}`; else if (!S.compose) render();
}
// "Done" on the send screen: the screen closes and sending goes on.
function bgClose() { S.compose = null; S.sel.clear(); render(); toast('Sending goes on in the background. The count is at the bottom of the window.', 5000); }

// The notice when a send ends, and the report of a send that stopped while Wasel was closed.
function nameList(l, max = 12) { return l.slice(0, max).map((r) => `<li>${esc(r.name || r.email)}${r.err ? ` <span style="color:#A33">· ${esc(r.err)}</span>` : ''}</li>`).join('') + (l.length > max ? `<li>and ${l.length - max} more</li>` : ''); }
function vBgDone() {
  const d = S.bgDone; const left = d.left.length;
  const why = d.report ? d.why : d.stop ? `It stopped: ${d.stop}` : '';
  return `<div class="overlay pop"><div class="card" style="width:520px;max-width:92vw;padding:22px 24px;display:flex;flex-direction:column;gap:12px">
<div class="sg" style="font-size:18px;font-weight:700">${d.report ? 'Your last send did not finish' : 'Done'}</div>
<div style="font-size:14px;line-height:1.55">Sent <b>${d.sent} of ${d.total}</b>${d.followup ? ' follow-ups' : ''}${d.place ? ` · ${esc(d.place)}` : ''}.${d.failed.length ? ` <b>${d.failed.length}</b> failed.` : ''}${left ? ` <b>${left}</b> not sent yet.` : ''}${d.skipped ? ` ${d.skipped} skipped: a teammate already emailed them.` : ''}${d.lastAt ? ` Last email went out ${fmtDate(new Date(d.lastAt))}, ${new Date(d.lastAt).toTimeString().slice(0, 5)}.` : ''}${d.extra || ''}</div>
${why ? `<div style="font-size:13px;color:#7A4B00;background:#FFF7E6;border-radius:8px;padding:8px 12px">${esc(why)}</div>` : ''}
${d.noSheet && d.noSheet.length ? `<div style="font-size:13px;color:#A33">${d.noSheet.length} ${d.noSheet.length === 1 ? 'was' : 'were'} sent but not written to the sheet: ${esc(d.noSheet.join(', '))}. Mark them as Sent so nobody emails them twice.</div>` : ''}
${d.failed.length ? `<div><div class="label" style="font-size:10px">Failed</div><ul style="margin:4px 0 0 18px;font-size:13px">${nameList(d.failed)}</ul></div>` : ''}
${left ? `<div><div class="label" style="font-size:10px">Not sent yet</div><ul style="margin:4px 0 0 18px;font-size:13px">${nameList(d.left)}</ul></div>` : ''}
<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:4px"><button class="btn btn-s" data-action="bgdoneok">OK</button>${left || d.failed.length ? `<button class="btn btn-p" data-action="bgrest">Send the rest (${left + d.failed.length})</button>` : ''}</div></div></div>`;
}
async function checkUnfinished() {
  let log = null; try { log = await W.batchGet(); } catch {}
  if (!log || log.endedAt || !log.people) return;
  const sent = log.people.filter((r) => r.state === 'sent');
  const failed = log.people.filter((r) => r.state === 'failed');
  const left = log.people.filter((r) => r.state === 'pending');
  const why = log.stop ? `It stopped: ${log.stop}` : log.sleptAt ? 'The computer went to sleep while sending.' : log.shutdownAt ? 'The computer was shut down while sending.' : log.quitAt ? 'Wasel was closed while sending.' : 'Wasel was closed or the computer went to sleep while sending.';
  S.bgDone = { report: true, why, sent: sent.length, total: log.people.length, failed: failed.map((r) => ({ name: r.name, email: r.email, err: r.err })), left: left.map((r) => ({ name: r.name, email: r.email })), lastAt: log.lastAt, pids: log.pids, fromPid: log.fromPid, followup: log.followup };
  try { await W.batchClear(); } catch {}
  render();
}
// ---------- settings ----------
// 0.1.34: project data (owner only): Excel export and "Reset to Not sent" for a new edition.
// The backend checks the owner too; this card only hides the buttons from everyone else.
const OWNER_EMAIL = 'ahmed.emad@gie.xyz';
const isOwner = () => String(S.user?.email || '').toLowerCase() === OWNER_EMAIL;
const PD_SIDES = [['participant', 'Participants'], ['sponsor', 'Partners'], ['all', 'Both']];
const pdState = () => ({ pid: S.pd?.pid || PROJECTS[0]?.id, side: S.pd?.side || 'participant' });
// Same rule as the backend: a row counts when its status isn't Not sent, or this edition's note has a send, reply, bounce or WhatsApp.
function resetCount(p, side) {
  const rows = S.tabs?.[p.tab] || []; let n = 0;
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i]; if (!r || !r[1]) continue;
    const sp = String(r[0] || '').trim() === 'سبونسر'; if (side !== 'all' && (side === 'sponsor') !== sp) continue;
    const st = String(r[8] || '').trim() || 'لسه متبعتلوش';
    if (st !== 'لسه متبعتلوش' || /(Sent|Follow-up) by |Reply \(|BOUNCED|WhatsApp (first|follow-up|reminder) by/.test(cycleOf(r[9]))) n++;
  }
  return n;
}
function projectDataCard() {
  const { pid, side } = pdState(); const p = projById(pid);
  const n = p ? resetCount(p, side) : 0;
  return `<div class="card" style="padding:22px;display:flex;flex-direction:column;gap:12px"><span class="label">Project data · only you see this</span>
<p style="margin:0;font-size:13.5px;color:#4B5457;line-height:1.5">Download a project as an Excel file, or start a new edition: everyone you contacted goes back to Not sent. Nothing is deleted: the history stays in the notes, and "Last edition" in the project shows how each person answered before.</p>
<div style="display:flex;gap:10px;flex-wrap:wrap"><select id="pd-proj" class="input" style="flex:2;min-width:220px">${PROJECTS.map((q) => `<option value="${q.id}" ${q.id === pid ? 'selected' : ''}>${esc(q.name)}</option>`).join('')}</select><select id="pd-side" class="input" style="flex:1;min-width:150px">${PD_SIDES.map(([v, t]) => `<option value="${v}" ${v === side ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><button class="btn btn-s" data-action="pdexport">Export Excel</button><button class="btn btn-s" data-action="pdreset" ${n ? '' : 'disabled'} style="${n ? 'color:#8A2A1F;border-color:#E9B8B0' : ''}">Reset to Not sent${n ? ` · ${n}` : ''}</button><span style="font-size:12px;color:#6B7477">${n ? `${n} ${n === 1 ? 'person' : 'people'} contacted in this edition` : 'Nobody to reset: everyone is Not sent'}</span></div></div>`;
}
function oloCard() {
  if (!isOloUser()) return '';
  const st = S.settings;
  if (!S.oloFiles && !S.oloFilesBusy) { S.oloFilesBusy = true; W.oloFiles().then((l) => { S.oloFiles = l; render(); }).catch(() => {}).finally(() => { S.oloFilesBusy = false; }); }
  const fs = oloFileList(); const mb = (n) => (n ? `${(n / 1048576).toFixed(1)} MB` : '');
  const total = fs.reduce((n, f) => n + (f.size || 0), 0);
  const rows = fs.map((f, i) => `<div style="display:flex;gap:10px;align-items:center;justify-content:space-between;border:1px solid #EEF0F0;border-radius:10px;padding:8px 12px"><span style="min-width:0;font-size:13px"><b>${esc(f.label)}</b><span style="color:#6B7477"> · ${esc(f.name)}${f.size ? ' · ' + mb(f.size) : ''}</span></span><span style="display:flex;gap:6px;flex-shrink:0"><button class="btn btn-s" style="height:28px;font-size:12px;padding:0 10px" data-action="oloreplace" data-i="${i}">Replace</button><button class="btn btn-s" style="height:28px;font-size:12px;padding:0 10px" data-action="oloremove" data-i="${i}">Remove</button></span></div>`).join('') || '<div style="font-size:13px;color:#6B7477">No files. 3olomngy emails go without attachments.</div>';
  return `<div class="card" style="padding:22px;display:flex;flex-direction:column;gap:12px"><div class="label">3olomngy Science Show</div><div style="font-size:13.5px;color:#4B5457;line-height:1.5">3olomngy emails go from this account, and its replies show here.</div>
<div style="display:flex;gap:10px;align-items:center"><span class="label" style="font-size:10px;width:72px">CC</span><input id="olo-cc" class="input" style="flex:1" placeholder="optional: gets a copy of every 3olomngy email" value="${esc(st.oloCc || '')}"><button class="btn btn-s" data-action="olosave">Save</button></div>
<div style="border-top:1px solid #EEF0F0;padding-top:12px;display:flex;flex-direction:column;gap:8px"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px"><span class="label" style="font-size:10px">Email files</span><span style="font-size:12px;color:#6B7477">${fs.length} of 3 files${total ? ' · ' + mb(total) + ' together' : ''}</span></div>
<div style="font-size:12.5px;color:#6B7477;line-height:1.5">Every first 3olomngy email goes with these files, and the email names them. Up to 3 PDFs, under 20 MB together.</div>
${rows}
<div style="display:flex;gap:8px;align-items:center"><button class="btn btn-s" data-action="oloadd" ${fs.length >= 3 ? 'disabled' : ''}>Add a file</button><button class="lnk" data-action="oloreset" title="The portfolio and the workshops catalogue that come with Wasel">Back to the original 2 files</button></div></div>
<div style="display:flex;gap:10px;align-items:center"><span class="label" style="font-size:10px;width:72px">Clips link</span><input id="olo-link" class="input" style="flex:1" placeholder="https://… (the link behind &quot;our live show clips&quot;)" value="${esc(oloLink())}"><button class="btn btn-s" data-action="ololink">Save</button></div></div>`;
}
function oloCardOld() {
  const on = !!S.settings.showOlo; const st = S.settings;
  return `<div class="card" style="padding:22px;display:flex;flex-direction:column;gap:12px"><div style="display:flex;justify-content:space-between;align-items:center;gap:20px"><div><div class="label">3olomngy Science Show</div><div style="margin-top:6px;font-size:13.5px;color:#4B5457;line-height:1.5">Shows the 3olomngy section on the home screen. Its emails go only from the 3olomngy Gmail you sign in with here, and its replies are checked there. That account is never used for other projects.</div></div>
<button class="btn ${on ? 'btn-p' : 'btn-s'}" data-action="olotoggle">${on ? 'On' : 'Off'}</button></div>
${on ? `<div style="display:flex;gap:10px;align-items:center;justify-content:space-between;border-top:1px solid #EEF0F0;padding-top:12px">${S.olo ? `<span style="font-size:13.5px"><span style="color:#1F8F55">✓</span> Signed in as <b>${esc(S.olo.email)}</b></span><button class="btn btn-s" data-action="olosignout">Sign out</button>` : `<span style="font-size:13.5px;color:#4B5457">No 3olomngy Gmail yet.</span><button class="btn btn-p" data-action="olosignin">Sign in with the 3olomngy Gmail</button>`}</div>
<div style="display:flex;gap:10px;align-items:center"><span class="label" style="font-size:10px;width:72px">CC</span><input id="olo-cc" class="input" style="flex:1" placeholder="optional: gets a copy of every 3olomngy email" value="${esc(st.oloCc || '')}"><button class="btn btn-s" data-action="olosave">Save</button></div>` : ''}</div>`;
}
function vSettings() {
  return `<div class="grid-bg" style="flex:1;display:flex;flex-direction:column;overflow:auto">${S.user ? topbar('') : ''}
<main style="max-width:720px;width:100%;margin:40px auto;display:flex;flex-direction:column;gap:18px">
<h1 class="sg" style="margin:0;font-size:30px">Settings</h1>
<div class="card" style="padding:22px;display:flex;flex-direction:column;gap:10px"><span class="label">Data bridge</span>
<p style="margin:0;font-size:13.5px;color:#4B5457">The link of the Wasel data bridge (ends with /exec). The contacts sheet itself stays private.</p>
<input id="sheet" class="input" placeholder="https://script.google.com/macros/s/…/exec" value="${esc(S.settings.bridgeUrl || '')}">
<div><button class="btn btn-p" data-action="savesheet">Save and sync</button></div></div>
<div class="card" style="padding:22px;display:flex;flex-direction:column;gap:10px"><span class="label">Email signature</span>
${S.gsig ? `<p style="margin:0;font-size:13.5px;color:#4B5457">Wasel adds your Gmail signature to every email. To change it, edit it in Gmail settings, then press Refresh.</p><div style="border:1px solid #E3E6E7;border-radius:10px;padding:14px;background:#fff">${S.gsig}</div>` : `<p style="margin:0;font-size:13.5px;color:#4B5457">${S.gsig === undefined ? 'Checking your Gmail signature…' : 'You have no signature in Gmail. Pick your role and Wasel will add a GIE signature for you.'}</p>
<div style="display:flex;gap:10px;flex-wrap:wrap"><select id="sigTitle" class="input" style="flex:1;min-width:200px"><option value="">Choose your role…</option>${SIG_TITLES.map((t) => `<option ${S.settings.sigTitle === t ? 'selected' : ''}>${t}</option>`).join('')}</select><input id="sigPhone" class="input" style="flex:1;min-width:180px" placeholder="Phone (optional)" value="${esc(S.settings.sigPhone || '')}"></div>
${sigHtml() ? `<div style="border:1px solid #E3E6E7;border-radius:10px;padding:14px;background:#fff">${sigHtml()}</div>` : ''}`}
<div style="display:flex;gap:8px">${S.gsig ? '' : '<button class="btn btn-p" data-action="savesig">Save signature</button>'}<button class="btn btn-s" data-action="refreshsig">Refresh from Gmail</button></div></div>
${oloCard()}
${isOwner() ? accessLink() + seenLink() + projectDataCard() : ''}
<div class="card" style="padding:22px;display:flex;justify-content:space-between;align-items:center"><div><div class="label">Account</div><div style="margin-top:6px;font-size:14px">${esc(S.user?.email || '')}</div></div><button class="btn btn-s" data-action="signout">Sign out</button></div>
<div class="card" style="padding:22px;display:flex;flex-direction:column;gap:12px"><div style="display:flex;justify-content:space-between;align-items:center;gap:20px"><div><div class="label">WhatsApp follow-ups</div><div style="margin-top:6px;font-size:13.5px;color:#4B5457;line-height:1.5">After the first WhatsApp message, a follow-up after ${WA_FU_DAYS} days and a reminder ${WA_RE_DAYS} days later, only to people who haven't replied on WhatsApp or email. Sent 10:00 to 17:00 Cairo time, not on Friday or Saturday, at most ${WA_DAILY} a day per number, and only while Wasel is open. Anything missed goes out when you open Wasel again.</div></div>
<button class="btn ${S.settings.waAuto ? 'btn-p' : 'btn-s'}" data-action="waauto">${S.settings.waAuto ? 'On' : 'Off'}</button></div>
${PROJECTS.filter((p) => WA_TPL[p.id]).map((p) => `<div style="display:flex;align-items:center;gap:10px;border-top:1px solid #EEF0F0;padding-top:10px"><span style="flex:1;font-size:13.5px"><b>${esc(p.name)}</b> · ${waReady(p.id) ? '<span style="color:#1F8F55">Linked</span>' : 'Not linked'}</span><button class="btn btn-s" data-action="waopen" data-pid="${p.id}">${waReady(p.id) ? 'Open' : 'Link'}</button>${waReady(p.id) ? `<button class="btn btn-s" data-action="waunlink" data-pid="${p.id}">Unlink</button>` : ''}</div>`).join('')}</div>
<div class="card" style="padding:22px;display:flex;justify-content:space-between;align-items:center;gap:20px"><div><div class="label">Beta versions</div><div style="margin-top:6px;font-size:13.5px;color:#4B5457;line-height:1.5">Get new versions first to test them. Leave this off for the team: they only get versions you've approved.</div></div>
<button class="btn ${S.settings.beta ? 'btn-p' : 'btn-s'}" data-action="beta">${S.settings.beta ? 'On' : 'Off'}</button></div>
<div class="mono" style="font-size:12px;color:#6B7477">Wasel GIE v${esc(S.settings.version || '')} · ${S.settings.beta ? 'beta channel' : 'stable channel'} · Developed by Ahmed Emad</div>
</main></div>`;
}

// ---------- render & events ----------
function vWelcome() {
  const feats = [['shield', 'Verified contacts', 'Every partner contact has a real work email, with proof.'], ['send', 'Emails that write themselves', 'Gold tags fill in each person\'s details for you.'], ['clock', 'Fresh every week', 'New partners added and old ones re-checked.']];
  return `<div style="flex:1;background:#151B1D;color:#fff;position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center">
<div style="position:absolute;inset:0;opacity:.55">${fleetScene(PROJECTS.map((p) => p.id), '#E0A940', 1440, 900, 4)}</div>
<div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,rgba(21,27,29,.35),#151B1D 70%)"></div>
<div style="position:relative;display:flex;flex-direction:column;align-items:center;gap:22px;text-align:center;max-width:760px;padding:20px">
<div style="display:flex;align-items:center;gap:14px">${logoMark(64)}${wordmark(46, '#fff', true)}</div>
<h1 class="sg wl" style="margin:0;font-size:34px;letter-spacing:-.8px;animation-delay:.6s">Welcome to Wasel</h1>
<p class="wl" style="margin:0;font-size:16px;color:#B7C0C2;line-height:1.6;animation-delay:.75s">GIE's outreach hub: the right sponsor, the right person, with proof. Here's what it does for you.</p>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:6px">${feats.map(([k, t, d], i) => `<div class="wl" style="animation-delay:${0.9 + i * 0.15}s;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);border-radius:14px;padding:16px;text-align:left"><span style="width:34px;height:34px;border-radius:9px;background:rgba(224,169,64,.14);display:flex;align-items:center;justify-content:center;margin-bottom:10px">${ic(k, 18, '#E0A940')}</span><div style="font-weight:700;font-size:14px">${t}</div><div style="font-size:12.5px;color:#9AA3A6;margin-top:4px;line-height:1.5">${d}</div></div>`).join('')}</div>
<button class="btn wl" data-action="welcomed" style="animation-delay:1.4s;height:50px;padding:0 28px;font-size:15px;background:#E0A940;color:#151B1D;border:none;margin-top:6px">Get started →</button>
<div class="mono wl" style="animation-delay:1.6s;font-size:11px;letter-spacing:2.5px;color:#7E898C">DEVELOPED BY <span style="color:#E0A940">AHMED EMAD</span></div></div></div>`;
}
// Opening: the projects fly in and gather round the W, with real loading progress underneath.
function vSplash() {
  const n = PROJECTS.length;
  const tiles = PROJECTS.map((p, i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / n; const ex = Math.cos(a), ey = Math.sin(a);
    return `<div class="sptile" style="--ex:${(ex * 560).toFixed(0)}px;--ey:${(ey * 340).toFixed(0)}px;--x:${(ex * 230).toFixed(0)}px;--y:${(ey * 175).toFixed(0)}px;animation-delay:${(i * 0.06).toFixed(2)}s">${logo(p, 64)}<span>${esc(p.name.replace(' Challenge', ''))}</span></div>`; }).join('');
  const lines = PROJECTS.map((p, i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / n; return `<line x1="300" y1="220" x2="${(300 + Math.cos(a) * 190).toFixed(0)}" y2="${(220 + Math.sin(a) * 145).toFixed(0)}" stroke="${PCOLOR[p.id]}" stroke-width="1.6" stroke-dasharray="3 6" class="spline" style="animation-delay:${(1.1 + i * 0.05).toFixed(2)}s"/>`; }).join('');
  return `<div style="flex:1;background:radial-gradient(circle at 50% 42%,#1F282B,#121718 70%);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;overflow:hidden">
<div style="position:relative;width:600px;height:440px">
<svg width="600" height="440" style="position:absolute;inset:0" aria-hidden="true">${lines}</svg>
<div class="sphub" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)">${logoMark(96)}</div>
<div style="position:absolute;left:50%;top:50%">${tiles}</div></div>
<div class="spname" style="display:flex;flex-direction:column;align-items:center;gap:10px;margin-top:6px">${wordmark(42, '#fff')}
<div style="font-size:15px;color:#9AA3A6" dir="rtl">وَاصِل · بنوصّلك بالشخص الصح</div>
<div style="width:220px;height:3px;background:#2C3639;border-radius:2px;overflow:hidden;margin-top:6px"><div class="bar" style="background:#E0A940"></div></div>
<div class="mono" style="font-size:11.5px;color:#7E898C;letter-spacing:1px">${S.user ? 'Loading ' + n + ' projects…' : 'Starting…'}</div></div>
<div class="mono" style="position:absolute;bottom:26px;font-size:12px;letter-spacing:2px;color:#9AA3A6">DEVELOPED BY <span style="color:#E0A940">AHMED EMAD</span></div></div>`;
}
// Numbers count up when a screen opens
function countUp() {
  document.querySelectorAll('.mono').forEach((el) => {
    if (el.children.length || el.classList.contains('yr') || !/^[+]?[\d,]+%?$/.test(el.textContent.trim())) return;
    const txt = el.textContent.trim(); const target = parseInt(txt.replace(/[^\d]/g, ''), 10); if (!target || target < 5) return;
    const pre = txt.startsWith('+') ? '+' : '', suf = txt.endsWith('%') ? '%' : '';
    const t0 = performance.now(), dur = 700;
    const step = (t) => { const k = Math.min(1, (t - t0) / dur); const v = Math.round(target * (1 - Math.pow(1 - k, 3))); el.textContent = pre + fmtNum(v) + suf; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}
// The Options menu stays inside the send window and scrolls with the wheel; it opens at its first row.
function fitMenu() { const m = document.querySelector('.omenu'), c = m && m.closest('.compose'); if (m) m.style.maxHeight = `${Math.max(200, m.parentElement.getBoundingClientRect().bottom - 46 - c.getBoundingClientRect().top - 10)}px`; }
window.addEventListener('resize', fitMenu);
function render() {
  IDX = null; syncProjects();
  const focusId = document.activeElement?.id; const caret = document.activeElement?.selectionStart;
  let html;
  if (S.splash) html = vSplash();
  else if (S.settings.welcomed === false || (S.settingsLoaded && !S.settings.welcomed)) html = vWelcome();
  else if (!S.user) html = vLogin();
  else if (S.loading && !S.tabs) html = vLoading();
  else html = ({ ...legViews(), country: vCountry, projects: vProjects, project: vProject, dashboard: vDashboard, settings: vSettings, list: vList }[S.view] || (isOloUser() ? vCountry : vStart))();
  if (S.user && !S.splash && S.settings.welcomed) html += footer();
  html += legPops();
  if (S.compose) html += vCompose();
  else if (S.bgDone) html += vBgDone();
  else if (S.oloPop) html += vOloPop();
  else if (S.fitPop) html += vFitPop();
  else if (S.warmPop) html += vWarmPop();
  const viewKey = (S.splash ? 's' : '') + (S.user ? S.view + ':' + (S.pid || '') + ':' + S.ptab + ':' + (S.view === 'list' ? S.list : '') + legKey() : 'login') + (S.loading && !S.tabs ? ':load' : '');
  const keep = viewKey === render.last ? [...$app.querySelectorAll('.scroll')].map((e) => e.scrollTop) : null, keepY = window.scrollY;
  $app.innerHTML = html; fitMenu();
  if (keep) { [...$app.querySelectorAll('.scroll')].forEach((e, i) => { if (keep[i]) e.scrollTop = keep[i]; }); window.scrollTo(0, keepY); }
  if (viewKey !== render.last) { $app.classList.remove('enter'); void $app.offsetWidth; $app.classList.add('enter'); countUp(); render.last = viewKey; }
  if (S.scrollTo) { const r = [...document.querySelectorAll('[data-contact]')].find((e) => e.dataset.contact === S.scrollTo); if (r) r.scrollIntoView({ block: 'center' }); S.scrollTo = null; }
  if (focusId) { const el = document.getElementById(focusId); if (el) { el.focus(); try { el.setSelectionRange(caret, caret); } catch {} } }
}

document.addEventListener('error', (e) => { const img = e.target; if (img && img.classList && img.classList.contains('flogo')) { if (Number(img.dataset.i) < 0) { img.dataset.i = -1; delete logoCache[img.dataset.d]; img.dataset.i = '0'; img.src = LOGO_SRC[0](img.dataset.d)[0]; return; } nextLogo(img); } }, true);
// Remember where the caret was in the editors so toolbar buttons act there
let lastEditor = null, lastRange = null;
document.addEventListener('selectionchange', () => { const s = window.getSelection(); if (!s.rangeCount) return; const n = s.anchorNode; const ed = n && (n.nodeType === 1 ? n : n.parentElement)?.closest?.('.rte'); if (ed) { lastEditor = ed; lastRange = s.getRangeAt(0).cloneRange(); } });
function restoreSel() { if (!lastRange) return; const s = window.getSelection(); s.removeAllRanges(); s.addRange(lastRange); }
function oloPin() { const v = (document.getElementById('olopin') || {}).value || ''; S.oloAsk = false; if (v.trim() === OLO_PIN) S.oloShow = true; else toast('Wrong password.'); render(); }
document.addEventListener('keydown', (e) => { if (e.target.id === 'olopin' && e.key === 'Enter') oloPin(); });
document.addEventListener('keydown', (e) => { if (e.target.id === 'c-subject' && e.key === 'Enter') e.preventDefault(); });
document.addEventListener('mousedown', (e) => { if (e.target.closest('.tbtn,.tokbtn')) e.preventDefault(); });
$app.addEventListener('change', (e) => {
  if (e.target.id === 'c-other' && S.compose) { readEditors(); lgOtherPick(S.compose, e.target.value); render(); return; }
  // 0.1.40: an edited answer or file is kept in the sheet, so Orion sees the same text.
  if ((e.target.id === 'aireply' || e.target.id === 'aifile') && S.warmPop) {
    const P = S.warmPop; const x = findRow(P.pid, P.email); const r = x && replyAnywhere(x); if (!r) return; const y = r.y;
    if (e.target.id === 'aifile') P.file = e.target.value; else P.draft = e.target.value;
    W.setAi({ tab: y.p.tab, row: y.row, email: y.email, fields: e.target.id === 'aifile' ? { file: e.target.value } : { reply: e.target.value } }).then(() => aiPut(y, e.target.id === 'aifile' ? 'file' : 'reply', e.target.value)).catch((err) => toast('Edit not saved: ' + err.message, 5000));
    return;
  }
  if (e.target.id === 'lastf') { S.lastF = e.target.value; render(); return; }
  if (e.target.id === 'pd-proj' || e.target.id === 'pd-side') { S.pd = { ...(S.pd || {}), [e.target.id === 'pd-proj' ? 'pid' : 'side']: e.target.value }; render(); return; }
  if (e.target.id === 'oloFrom') { const v = e.target.value; W.setSettings({ oloFrom: v }); S.settings.oloFrom = v; render(); toast(v ? `3olomngy emails will go from ${v}.` : 'No 3olomngy address picked.'); return; }
  if (e.target.id === 'c-from' && S.compose) { readEditors(); S.compose.from = e.target.value; rememberFrom(S.compose); render(); return; }
  if (e.target.id === 'c-fud' && S.compose) { const v = Math.max(1, Math.min(60, parseInt(e.target.value, 10) || 3)); S.compose.fuDays = v; e.target.value = v; return; }
  if (e.target.id === 'c-red' && S.compose) { S.compose.reDays = Number(e.target.value) || 0; return; }
  if (e.target.id === 'c-thx' && S.compose) { S.compose.thx = e.target.value === '1'; return; }
  if (e.target.id === 'c-tpl' && S.compose) { readEditors(); S.compose.tpl = e.target.value; render(); return; }
  if (e.target.classList && e.target.classList.contains('tsel') && S.compose) { (lastEditor || document.getElementById('c-body')).focus(); restoreSel(); document.execCommand(e.target.dataset.cmd, false, e.target.value); readEditors(); refreshPreview(); return; }

});
$app.addEventListener('input', (e) => {
  if (e.target.id === 'aireply' && S.warmPop) { S.warmPop.draft = e.target.value; return; }
  if (e.target.id === 'q') { S.q = e.target.value; render(); }
  if (e.target.id === 'c-why' && S.compose) { const C = S.compose; const x = C.to[C.cur] || C.to[0]; C.whyText[x.email] = e.target.value; refreshPreview(); document.querySelectorAll('[data-rcp]').forEach((b) => {}); return; }
  if (e.target.id === 'c-site' && S.compose) { S.compose.site = e.target.value; e.target.classList.toggle('need', !lgLinkOk(e.target.value)); refreshPreview(); return; }
  if ((e.target.id === 'c-xsite' || e.target.id === 'c-xform') && S.compose) { xlinkOf(S.compose)[e.target.id === 'c-xsite' ? 'site' : 'form'] = e.target.value; e.target.classList.toggle('need', xlinkBad(e.target.value)); refreshPreview(); return; }
  if (e.target.id === 'c-link' && S.compose) { const C = S.compose, k = curKey(C); C.links[k] = e.target.value; e.target.classList.toggle('need', !lgLinkOk(e.target.value)); refreshPreview(); return; }
  if (e.target.id === 'c-subject' || e.target.id === 'c-body') { readEditors(); if (S.compose) { const k = curKey(S.compose); S.compose.dirty.add(k); if (S.compose.std) S.compose.std.delete(k); } refreshPreview(); }
  if (e.target.dataset && e.target.dataset.cmd === 'foreColor') { document.execCommand('foreColor', false, e.target.value); readEditors(); refreshPreview(); }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && (S.fitPop || S.warmPop)) { S.fitPop = null; S.warmPop = null; render(); } });
$app.addEventListener('click', async (e) => {
  // Close the Options / Add-project menus when clicking elsewhere
  if (S.compose && (S.compose.opts || S.compose.pickProj) && !e.target.closest('.omenu,.pmenu,[data-action="opts"],[data-action="addproj"]')) { readEditors(); S.compose.opts = false; S.compose.pickProj = false; render(); if (!e.target.closest('[data-action],[data-proj],[data-rcp],[data-projx]')) return; }
  const pj = e.target.closest('[data-proj]');
  if (pj && S.compose) { setProjects([...S.compose.pids, pj.dataset.proj]); return; }
  const px = e.target.closest('[data-projx]');
  if (px && S.compose) { setProjects(S.compose.pids.filter((q) => q !== px.dataset.projx)); return; }
  const rx = e.target.closest('[data-rx]');
  if (rx && S.compose) { readEditors(); const C = S.compose; C.openRow = C.openRow || new Set(); C.openRow.has(rx.dataset.rx) ? C.openRow.delete(rx.dataset.rx) : C.openRow.add(rx.dataset.rx); render(); return; }
  const rc = e.target.closest('[data-rcp]');
  const lt = e.target.closest('[data-lgtpl]'); if (lt && S.compose && !S.compose.sending) { readEditors(); S.compose.tpl = lt.dataset.lgtpl; render(); return; }
  if (rc && S.compose) { readEditors(); S.compose.cur = Number(rc.dataset.rcp); render(); return; }
  // Fit window
  const fc = e.target.closest('[data-fit]');
  if (fc && !S.compose) { e.stopPropagation(); S.fitPop = { pid: S.pid, email: fc.dataset.fit }; return render(); }
  const pr = e.target.closest('[data-proof]');
  if (pr) { S.opened.add(pr.dataset.proof); if (S.compose) readEditors(); setTimeout(render, 150); return; }
  const wp = e.target.closest('[data-whypick]');
  if (wp && S.compose) { const C = S.compose; readEditors(); const x = C.to[C.cur] || C.to[0]; const i = Number(wp.dataset.whypick); const cur = whyPicked(C, x); const next = cur.includes(i) ? cur.filter((k) => k !== i) : [...cur, i].sort((a, b) => a - b); C.whySel[x.email] = next; C.whyText[x.email] = next.length ? whySentence(x, next) : ''; render(); return; }
  const mx = e.target.closest('[data-mx]');
  if (mx && S.compose) { readEditors(); const k = mx.dataset.mx; S.compose.mergeOff.has(k) ? S.compose.mergeOff.delete(k) : S.compose.mergeOff.add(k); render(); return; }
  if (S.fitPop) {
    const x = findRow(S.fitPop.pid, S.fitPop.email);
    const use = e.target.closest('[data-whyuse]');
    if (use && x) { const r = x.fit.reasons[Number(use.dataset.whyuse)]; const t = r.text.replace(/\.$/, ''); S.fitPop.edit = Number(use.dataset.whyuse); S.fitPop.draft = `I came across ${t[0].toLowerCase() + t.slice(1)}, and thought of you.`; return render(); }
    const save = e.target.closest('[data-whysave]');
    if (save && x) { const txt = (document.getElementById('whytext')?.value || '').replace(/[|\n\r]+/g, ' ').replace(/\s+/g, ' ').trim(); if (txt.length < 15) return toast('Write the full sentence first.'); const r = x.fit.reasons[Number(save.dataset.whysave)]; S.fitPop.edit = null; return addNote(x, `Why approved [${hashText(r.text)}] by ${S.user?.email} on ${today10()}: ${txt}`); }
    if (e.target.closest('[data-whyoff]') && x) return addNote(x, `Why removed by ${S.user?.email} on ${today10()}`);
  }
  const st = e.target.closest('[data-settag]');
  if (st && S.warmPop) { const x = findRow(S.warmPop.pid, S.warmPop.email); if (x) setReplyTag(x, st.dataset.settag); return; }
  const ins = e.target.closest('[data-insert]');
  if (ins && S.compose) { e.preventDefault(); const ed = lastEditor || document.getElementById('c-body'); ed.focus(); restoreSel(); document.execCommand('insertHTML', false, chip(ins.dataset.insert) + '&nbsp;'); readEditors(); refreshPreview(); return; }
  const tbtn = e.target.closest('.tbtn[data-cmd]');
  if (tbtn && S.compose) { e.preventDefault(); const cmd = tbtn.dataset.cmd; (lastEditor || document.getElementById('c-body')).focus(); restoreSel(); if (cmd === 'createLink') { const u = prompt('Link address (https://…)'); if (u && /^https?:\/\//.test(u)) document.execCommand('createLink', false, u); } else document.execCommand(cmd, false, tbtn.dataset.val || null); readEditors(); refreshPreview(); return; }
  const t = e.target.closest('[data-go],[data-country],[data-project],[data-side],[data-ptab],[data-pick],[data-contact],[data-status],[data-action],[data-open],[data-goto],[data-warm],[data-warmf],[data-list],[data-tagf],[data-fuall],[data-pf],[data-rf]');
  if (!t) return;
  const d = t.dataset;
  if (d.action === 'closepop') { if (t.classList.contains('overlay') && e.target !== t) return; S.fitPop = null; S.warmPop = null; return render(); }
  if (d.warm !== undefined) { S.warmPop = { pid: S.pid, email: d.warm }; return render(); }
  if (d.warmf !== undefined) { S.warmF = d.warmf; return render(); }
  if (d.list) { S.view = 'list'; S.list = d.list; S.q = ''; S.tagF = ''; return render(); }
  if (d.tagf !== undefined) { S.tagF = d.tagf; return render(); }
  if (d.rf !== undefined) { S.rf = d.rf; return render(); }
  if (d.fuall) { const p = projById(d.fuall); if (secOn()) S.side = S.group; return openCompose(dueIn(contactsOf(p)).filter((x) => !x.bounced).map((x) => x.email), null, true, p.id); }
  if (d.pf !== undefined) { S.ptab = 'contacts'; S.q = ''; S.onlyNew = d.pf === 'new'; S.pf = d.pf === 'new' ? '' : d.pf; if (S.pf && !secOn()) S.side = 'sponsor'; S.sel.clear(); return render(); }
  if (d.pick) { e.stopPropagation(); if (S.sel.has(d.pick)) S.sel.delete(d.pick); else { const cap = batchCap(); if (S.sel.size >= cap) { toast(capMsg(cap), 6000); return render(); } S.sel.add(d.pick); } return render(); }
  if (d.go) { if (d.go === 'legacy') { S.lg.page = 'country'; S.group = 'L'; } if (d.go === 'projects' && !isOloUser() && !secOn()) { toast('Pick a section first: participants, partners or judges.', 3500); d.go = 'start'; } if (d.go === 'start') S.group = ''; if (d.go === 'dashboard' && !isOloUser() && (S.view === 'legacy' || S.group === 'L') && sees('L')) { S.lg.dash = S.view === 'legacy' && S.lg.page === 'people' ? S.lg.p : 'All'; S.lg.open = ''; S.lg.page = 'dash'; S.group = 'L'; S.view = 'legacy'; return render(); } S.view = d.go; return render(); }
  if (d.country) { S.country = d.country; if (S.view === 'legacy') { S.lg.page = ''; S.lg.open = ''; } if (S.view === 'start' && !isOloUser()) return render(); if (S.view === 'start') { S.view = 'projects'; return render(); } S.view = d.then || (S.view === 'project' || S.view === 'country' ? 'projects' : S.view); return render(); }
  if (d.project) { waCheck(projById(d.project) || {}); if (S.side === 'judge' && !(projById(d.project) || {}).judges) S.side = 'sponsor'; S.pid = d.project; S.view = 'project'; S.sel.clear(); S.active = null; S.q = ''; S.ptab = 'contacts'; S.pf = ''; S.onlyNew = false; S.showAll = false; S.warmF = ''; S.country = projById(d.project).c; return render(); }
  if (d.goto && d.goto.startsWith('lg-')) { const [pid, email] = d.goto.split('|'); return legOpenPerson(pid, email); }
  if (d.goto) { const [pid, email] = d.goto.split('|'); const x = findRow(pid, email); S.pid = pid; S.view = 'project'; S.country = projById(pid).c; S.active = email; S.ptab = 'contacts'; S.q = ''; S.pf = ''; S.onlyNew = false; S.showAll = true; if (x) S.side = sideOf(x); S.scrollTo = email; return render(); }
  if (d.side) { S.side = d.side; S.sel.clear(); S.active = null; return render(); }
  if (d.ptab) { S.ptab = d.ptab; return render(); }
  if (d.open) { const x = rowOn(contactsOf(projById(S.pid)), d.open); S.side = sideOf(x); S.active = d.open; S.ptab = 'contacts'; S.q = ''; S.onlyNew = false; S.scrollTo = d.open; return render(); }
  if (d.contact) { S.active = d.contact; return render(); }
  if (d.status) {
    const x = rowOn(contactsOf(projById(S.pid)), S.active) || filtered(projById(S.pid))[0];
    if (!x) return;
    // Update the screen right away, save in the background, undo if saving fails.
    const row = S.tabs[x.p.tab][x.row - 1]; const before = row[8];
    if (before === d.status) return;
    const why = statusBlock(x, d.status); if (why) return toast(why, 3500);
    const noteBefore = row[9] || '';
    const note = `${noteBefore ? noteBefore + ' | ' : ''}Marked ${STATUS[d.status].en} by ${S.user?.email} on ${new Date().toISOString().slice(0, 10)}`;
    row[8] = d.status; row[9] = note; render();
    setRow({ tab: x.p.tab, row: x.row, email: x.email, status: d.status, note })
      .then(() => toast('Saved for the whole team.', 1500))
      .catch((err) => { row[8] = before; row[9] = noteBefore; render(); toast('Not saved: ' + err.message, 5000); });
    return;
  }
  const a = d.action;
  // 0.1.37: the 3olomngy sign-in button is hidden; 5 clicks on the GIE logo show it (or this computer signed in as 3olomngy before).
  if (a === 'gielogo') { const now = Date.now(); S.logoClicks = (S.logoClicks || []).filter((t) => now - t < 3000).concat(now); if (S.logoClicks.length >= 5 && !S.oloShow) { S.oloAsk = true; S.logoClicks = []; render(); document.getElementById('olopin')?.focus(); } return; }
  if (a === 'olopin') { oloPin(); return; }
  if (a === 'signin' || a === 'signin-olo') {
    S.loading = true; render();
    try { S.user = await W.signIn(a === 'signin-olo'); S.settings = await W.getSettings(); try { S.olo = await W.oloSession(); } catch {} S.view = homeView(); S.loading = false; await sync(true); }
    catch (err) { S.loading = false; render(); toast(err.message, 6000); }
  }
  if (a === 'signout') { await W.signOut(); S.user = null; S.oloShow = false; S.oloAsk = false; legReset(); S.tabs = null; try { S.olo = await W.oloSession(); } catch { S.olo = null; } render(); }
  if (a === 'sync') sync();
  if (a === 'install') { const ok = await W.installUpdate(); if (ok !== false) toast('Installing… Wasel will open again in a few seconds.', 10000); }
  if (a === 'beta') { await W.setSettings({ beta: !S.settings.beta }); S.settings = await W.getSettings(); render(); W.checkUpdate(); toast(S.settings.beta ? 'Beta on: you will get test versions first.' : 'Beta off: stable versions only.'); }
  if (a === 'onlynew') { S.onlyNew = !S.onlyNew; render(); }
  if (a === 'byfit') { S.byFit = !S.byFit; render(); }
  if (a === 'clearsel') { S.sel.clear(); render(); }
  if (a === 'welcomed') { await W.setSettings({ welcomed: true }); S.settings = await W.getSettings(); S.settingsLoaded = true; render(); }
  if (a === 'selall') { const rows = filtered(projById(S.pid)); const allOn = rows.length && rows.every((x) => S.sel.has(x.email)); if (allOn || S.sel.size) { S.sel.clear(); return render(); } const cap = batchCap(); rows.slice(0, cap).forEach((x) => S.sel.add(x.email)); if (rows.length > cap) toast(capMsg(cap), 6000); render(); }
  if (a === 'selnext') { const rows = filtered(projById(S.pid)).filter(notSentYet); const cap = batchCap(); S.sel.clear(); if (cap <= 0) { toast(capMsg(cap), 6000); return render(); } if (!rows.length) { toast('Everyone in this list has been emailed already.'); return render(); } rows.slice(0, cap).forEach((x) => S.sel.add(x.email)); toast(`Selected the next ${S.sel.size} people nobody has emailed yet${rows.length > cap ? ` · ${rows.length - cap} still waiting after them` : ''}.`, 5000); render(); }
  if (a === 'compose') openCompose([...S.sel]);
  if (a === 'morerows') { S.pageN = (S.pageN || 150) + 150; render(); return; }
  if (a === 'waopen') { const p = projById(d.pid || S.pid); if (!p) return; await W.waOpen({ pid: p.id, title: p.name }); if (!waReady(p.id)) toast(`On the ${p.name} phone: WhatsApp → Linked devices → Link a device, then scan the code. Then press "Back to Wasel"; it keeps working in the background.`, 15000); [30, 60, 120].forEach((t) => setTimeout(() => waCheck(p), t * 1000)); }
  if (a === 'waunlink') { const p = projById(d.pid); if (!p || !confirm(`Unlink WhatsApp for ${p.name} on this computer?`)) return; await W.waUnlink({ pid: p.id }); S.wa = { ...(S.wa || {}), [p.id]: 'qr' }; render(); toast('Unlinked on this computer.'); }
  if (a === 'olotoggle') { await W.setSettings({ showOlo: !S.settings.showOlo }); S.settings = await W.getSettings(); render(); toast(S.settings.showOlo ? '3olomngy is on. Its section is on the home screen.' : '3olomngy is hidden.'); }
  if (a === 'olosave') { const cc = (document.getElementById('olo-cc')?.value || '').trim(); if (cc && !OLO_EMAIL_RE.test(cc)) { toast('The CC address looks wrong.'); return; } await W.setSettings({ oloCc: cc }); S.settings = await W.getSettings(); render(); toast(cc ? `Every 3olomngy email will copy ${cc}.` : 'No CC on 3olomngy emails.'); }
  if (a === 'oloadd' || a === 'oloreplace') { try { const l = await W.oloAddFile(a === 'oloreplace' ? Number(d.i) : undefined); if (l) { S.oloFiles = l; render(); toast(a === 'oloreplace' ? 'File replaced. The next 3olomngy email goes with it.' : 'File added. The next 3olomngy email goes with it.'); } } catch (err) { toast(err.message, 6000); } return; }
  if (a === 'oloremove') { const f = oloFileList()[Number(d.i)]; if (!f || !confirm(`Remove ${f.label} from 3olomngy emails?`)) return; try { S.oloFiles = await W.oloRemoveFile(Number(d.i)); render(); toast('Removed. The next 3olomngy email goes without it.'); } catch (err) { toast(err.message, 6000); } return; }
  if (a === 'oloreset') { if (!confirm('Go back to the portfolio and the workshops catalogue that come with Wasel?')) return; try { S.oloFiles = await W.oloResetFiles(); render(); toast('Back to the original 2 files.'); } catch (err) { toast(err.message, 6000); } return; }
  if (a === 'ololink') { const v = (document.getElementById('olo-link')?.value || '').trim(); if (v && !/^https:\/\/[^\s<>"]+\.[^\s<>"]+$/i.test(v)) { toast('The link should start with https://'); return; } await W.setSettings({ oloLink: v }); S.settings = await W.getSettings(); render(); toast(v ? 'Saved. The next 3olomngy email links to it.' : 'No clips link in 3olomngy emails.'); return; }
  if (a === 'olosignin') { toast('Finish signing in with the 3olomngy Gmail in your browser…', 8000); try { S.olo = await W.oloSignIn(); render(); toast(`3olomngy emails will go from ${S.olo.email}.`); } catch (e) { toast(e.message, 7000); } }
  if (a === 'olosignout') { await W.oloSignOut(); S.olo = null; render(); toast('The 3olomngy Gmail is signed out. 3olomngy emails stop until you sign in again.'); }
  if (a === 'waauto') { await W.setSettings({ waAuto: !S.settings.waAuto }); S.settings = await W.getSettings(); render(); toast(S.settings.waAuto ? 'WhatsApp follow-ups on. They go out while Wasel is open.' : 'WhatsApp follow-ups off.'); if (S.settings.waAuto) waAuto(); }
  if (a === 'wasend') {
    const p = projById(S.pid); if (!WA_TPL[p.id]) return;
    const ok = contactsOf(p).filter((x) => S.sel.has(x.email) && !x.sponsor && waPhone(x) && !waLog(x).first && !waLog(x).stop && !waLog(x).invalid);
    if (!ok.length) { toast('None of the selected have a phone number that was not messaged on WhatsApp yet.', 7000); return; }
    const left = WA_DAILY - waToday(p); if (left <= 0) { toast(`Today's limit of ${WA_DAILY} WhatsApp messages for ${p.name} is reached.`, 7000); return; }
    const go = ok.slice(0, left);
    if (!confirm(`Send the first WhatsApp message to ${go.length} ${go.length === 1 ? 'person' : 'people'} from the ${p.name} number?\n\nThey go one by one, about a minute apart. Keep Wasel open.${ok.length > left ? `\n${ok.length - left} more wait for tomorrow (limit ${WA_DAILY} a day).` : ''}${S.sel.size > ok.length ? `\n${S.sel.size - ok.length} skipped: no phone, already messaged, or asked to stop.` : ''}\n\nFirst message:\n${waText(go[0], 'first')}`)) return;
    S.sel.clear(); render(); waRun(go.map((x) => ({ p, email: x.email, stage: 'first' })), 'Done');
  }
  if (a === 'composeone') openCompose([d.email]);
  if (a === 'groupoffer') openCompose([d.email], d.pids.split(','));
  if (a === 'followup') openCompose([d.email], null, true);
  if (a === 'exportres') { const p = projById(S.pid); if (p) exportResults(p); return; }
  if (a === 'followupall') { const p = projById(S.pid); openCompose(inSec(contactsOf(p)).filter((x) => !x.bounced && followUpDue(x)).map((x) => x.email), null, true); }
  if (a === 'closecompose') { S.compose = null; render(); }
  if (a === 'bgclose') bgClose();
  if (a === 'bgdoneok') { S.bgDone = null; render(); }
  if (a === 'olosend') oloSend();
  if (a === 'oloplan') oloPlanOld();
  if (a === 'oloplanlater') { S.oloPop = null; S.oloPlanLater = ymd(new Date()); render(); toast('OK. Wasel will ask again tomorrow, and still reminds you when a follow-up is due.', 6000); }
  if (a === 'ololater') { S.oloPop = null; S.oloLater = ymd(new Date()); render(); toast('OK. Wasel will remind you the next time you open it.', 5000); }
  if (a === 'bgrest') { const d = S.bgDone; S.bgDone = null; render(); if (S.bg && S.bg.running) return toast('Another send is still running. Wait for it to finish.', 5000); openCompose([...d.left, ...d.failed].map((r) => r.email), d.pids, d.followup, d.fromPid); }
  if (a === 'clearpf') { S.pf = ''; render(); }
  if (a === 'showall') { S.showAll = !S.showAll; render(); }
  if (a === 'whycancel' && S.fitPop) { S.fitPop.edit = null; render(); }
  if (a === 'notfit' && S.fitPop) { const x = findRow(S.fitPop.pid, S.fitPop.email); if (x && confirm(`Mark ${x.name || x.org} as "Not a fit" for ${x.p.name}? Their Fit becomes 0. Nothing is deleted.`)) addNote(x, `Not a fit by ${S.user?.email} on ${today10()}`); }
  if (a === 'aiopen') { const x = contactsOf(projById(S.pid) || PROJECTS[0]).find((z) => z.row === Number(d.row) && z.email === d.em) || all().find((z) => z.email === d.em); if (x) { S.warmPop = { pid: x.p.id, email: x.email }; render(); } return; }
  if ((a === 'aisend' || a === 'airead') && S.warmPop) {
    const P = S.warmPop; const x = findRow(P.pid, P.email); const r = x && replyAnywhere(x); if (!r) return; const y = r.y;
    if (a === 'airead') {
      P.reading = true; render();
      try {
        let id = '';
        if (isMine(y)) { try { const rs = (await W.replies([y.email], y.p.id === 'olo' ? 'olo' : undefined)).filter((z) => !z.auto).sort((m, n) => n.date - m.date); id = rs[0] ? rs[0].id : ''; } catch {} }
        const ok = await aiRead(y, { id, acct: y.p.id === 'olo' ? 'olo' : undefined });
        if (ok === null) toast('The AI is not available right now (today\'s free limit or the internet). Try again later.', 6000);
        else if (ok) await sync(true);
      } catch (err) { toast('Could not read the reply: ' + err.message, 6000); }
      P.reading = false; return render();
    }
    const ta = document.getElementById('aireply'); const fs = document.getElementById('aifile');
    const edit = { reply: ta ? ta.value : P.draft, file: fs ? fs.value : P.file };
    P.sending = true; render();
    try { await aiSend(y, edit, 'me'); P.draft = undefined; P.file = undefined; toast(`Answer sent to ${y.name || y.org}.`, 4000); await sync(true); }
    catch (err) { toast(err.message === 'ALREADY_ANSWERED' ? `You already answered ${y.name || y.org} in Gmail, so nothing more was sent.` : /^APPROVAL_CHANGED/.test(err.message) ? 'Someone else is sending this answer right now. Sync to see it.' : 'Not sent: ' + err.message, 7000); if (err.message === 'ALREADY_ANSWERED') await sync(true); }
    P.sending = false; return render();
  }
  if (a === 'warmopen' && S.warmPop) { const em = S.warmPop.email; const x = findRow(S.warmPop.pid, em); S.warmPop = null; S.side = x ? sideOf(x) : S.side; S.active = em; S.ptab = 'contacts'; S.q = ''; S.pf = ''; S.onlyNew = false; S.showAll = true; S.scrollTo = em; render(); }
  if (a === 'opts' && S.compose) { readEditors(); S.compose.opts = !S.compose.opts; S.compose.pickProj = false; render(); }
  if (a === 'addproj' && S.compose) { readEditors(); S.compose.pickProj = !S.compose.pickProj; S.compose.opts = false; render(); }
  if (a === 'togglewhy' && S.compose) { readEditors(); S.compose.why = !S.compose.why; render(); }
  if ((a === 'mergeon' || a === 'mergeoff') && S.compose) { readEditors(); S.compose.merge = a === 'mergeon'; render(); }
  if (a === 'togglemerge' && S.compose) { readEditors(); S.compose.merge = !S.compose.merge; render(); }
  if ((a === 'viewatt' || a === 'saveatt') && S.compose) { const f = S.compose[t.dataset.att]; if (f) { try { await (a === 'viewatt' ? W.openFile(f) : W.saveFile(f)); } catch (err) { toast(err.message); } } return; }
  if (a === 'whytoggle') { S.whyOpen = !S.whyOpen; readEditors(); render(); return; }
  if (a === 'changelegacy' && S.compose) { try { const f = await W.pickFile(); if (f && f.warn) toast(f.warn, 9000); if (f) { S.compose.legacy = f; S.compose.autoLegacy = false; S.compose.noLegacy = true; render(); } } catch (err) { toast(err.message); } }
  if (a === 'changeprofile' && S.compose) { try { const f = await W.pickFile(); if (f && f.warn) toast(f.warn, 9000); if (f) { S.compose.profile = f; S.compose.noProfile = true; render(); } } catch (err) { toast(err.message); } }
  if (a === 'unprofile' && S.compose) { S.compose.profile = null; S.compose.noProfile = true; render(); }
  if (a === 'unlegacy' && S.compose) { S.compose.legacy = null; S.compose.autoLegacy = false; S.compose.noLegacy = true; render(); }
  if (a === 'unattach' && S.compose) { S.compose.attachment = null; S.compose.autoPack = false; S.compose.noAuto = true; render(); }
  if (a === 'tplreset' && S.compose) { const C = S.compose; const k = curKey(C); C.bodies[k] = fillProject(stripSignoff(stdBody(k, C.pids)), C.pids); C.subjects[k] = fillProject(subjectRich(stdSubject(k, C.pids)), C.pids); C.dirty.add(k); (C.std = C.std || new Set()).add(k); render(); toast('Back to the standard text.'); }
  if (a === 'attach') { try { const f = await W.pickFile(); if (f && f.warn) toast(f.warn, 9000); if (f) { S.compose.attachment = f; S.compose.autoPack = false; render(); } } catch (err) { toast(err.message); } }
  if (a === 'send') sendAll();
  if (a === 'schedopen' && S.compose) { readEditors(); S.compose.scheduling = true; S.compose.opts = false; render(); }
  if (a === 'schedcancel' && S.compose) { readEditors(); S.compose.scheduling = false; render(); }
  if (a === 'schedule' && S.compose) scheduleAll();
  if (a === 'toggleauto' && S.compose) { readEditors(); S.compose.auto = !S.compose.auto; render(); }
  if (a === 'togglecard' && S.compose) { readEditors(); S.compose.card = S.compose.card === false; render(); }
  if (a === 'savesig') { await W.setSettings({ sigTitle: document.getElementById('sigTitle').value, sigPhone: document.getElementById('sigPhone').value.trim() }); S.settings = await W.getSettings(); render(); toast('Signature saved.'); }
  if (a === 'refreshsig') { try { S.gsig = (await W.signature()) || ''; render(); toast(S.gsig ? 'Gmail signature loaded.' : 'No signature found in Gmail.'); } catch (err) { toast('Could not read Gmail: ' + err.message, 5000); } }
  if (a === 'pdexport' && isOwner()) {
    const { pid, side } = pdState(); const p = projById(pid); if (!p) return;
    try { const r = await W.exportProject({ tab: p.tab, side, name: p.name }); if (r && r.saved) toast(`Saved ${r.count} ${r.count === 1 ? 'row' : 'rows'} to ${r.file}.`); } catch (err) { toast(err.message, 6000); }
    return;
  }
  if (a === 'pdreset' && isOwner()) {
    const { pid, side } = pdState(); const p = projById(pid); if (!p) return;
    const n = resetCount(p, side); if (!n) return;
    const who = { participant: 'participants', sponsor: 'partners', all: 'people' }[side];
    if (!confirm(`Reset ${n} ${who} in ${p.name} to Not sent?\n\nThis starts a new edition: they can be emailed again. Nothing is deleted. Their history stays in the notes, and "Last edition" shows how they answered before.`)) return;
    try { const r = await W.resetProject({ tab: p.tab, side, expect: n }); toast(`${r.count} ${r.count === 1 ? 'person is' : 'people are'} back to Not sent in ${p.name}.`, 6000); await sync(true); } catch (err) { toast(err.message, 8000); }
    return;
  }
  if (a === 'savesheet') {
    const v = document.getElementById('sheet').value.trim();
    await W.setSettings({ bridgeUrl: v }); S.settings = await W.getSettings(); S.view = 'country'; sync();
  }
  if (a === 'replies') checkReplies(false);
});

W.onUpdateReady((v) => { S.update = v; render(); });
if (W.onManualUpdate) W.onManualUpdate((v) => { S.manualUpdate = v; render(); });

setTimeout(() => { S.splash = false; render(); }, 3800);
(async function start() {
  try { S.settings = await W.getSettings(); S.settingsLoaded = true; } catch {}
  try { S.oloClient = await W.hasOloClient(); } catch { S.oloClient = false; }
  try { S.user = await W.session(); } catch { S.user = null; }
  try { S.olo = await W.oloSession(); } catch {}
  if (S.user) { S.settings = await W.getSettings(); S.view = homeView(); render(); await sync(true); setInterval(() => sync(true), 3 * 60 * 1000); checkUnfinished(); }
  else render();
  setTimeout(waAuto, 90 * 1000); setInterval(waAuto, 10 * 60 * 1000);
  setTimeout(oloCheck, 20 * 1000); setInterval(oloCheck, 10 * 60 * 1000);
})();
