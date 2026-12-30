// The closest season for people whose list was saved without one (Underwater and Ground Robotics).
// It is used on the dashboard and in the Year filter, always shown as "about". The record itself still has no year, so no email ever names a guessed season.
// Where it comes from: the results published for each year. MATE Egypt 2022, 2023 and 2024 (rovegypt.com), SeaPerch North Africa 2023 and 2024 (seaperchnorthafrica.org).
// A MATE team that is in none of those results is older, so it goes to 2020 or 2021. Longer patterns come first.
const SEASON_TEAMS = [[/^robotech.*ranger/, '2022'], [/robotech/, '2022,2023'], [/robodiver/, '2023'], [/roben/, '2022,2024'], [/^mia|madeinalexandria/, '2022,2023,2024'], [/mvbee/, '2022'], [/crocomarine/, '2022,2024'], [/abydos/, '2022,2023,2024'], [/aquaphoton/, '2022,2023,2024'], [/invictus/, '2022'], [/torpedo/, '2022,2023'], [/sailfish/, '2022,2023,2024'], [/^assiutrobotics/, '2022'], [/squadx/, '2022'], [/^arrow/, '2022'], [/^oirov/, '2022,2024'], [/^matrix/, '2022'], [/overflow/, '2022,2023,2024'], [/^toxic/, '2022'], [/^turbo/, '2022'], [/^aquadiscovery/, '2022'], [/stingray/, '2023'], [/^orcas/, '2023'], [/^ejust/, '2023,2024'], [/hydrotron/, '2023,2024'], [/^eternal/, '2023'], [/vortexexplorer|vortexranger|aquamaster|themeg$/, '2024'], [/vortextitans/, '2020']];
const SEASON_ORGS = [[/ieeesuez|noor|ivystem|istemer|kenana|beginning/, '2024'], [/genius|robokid|jupiter|vortex|alfarouk|ibdaa/, '2023']];
// How a group without any published result is shared between seasons: like Egypt AI & IoT grew in the same years.
const SEASON_W = { 2020: 705, 2021: 1211, 2022: 976 };
const seasonHash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };
const seasonKey = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9\u0621-\u064a]/g, '');
const seasonPick = (l, s, even) => { let t = l.reduce((a, y) => a + (even ? 1 : SEASON_W[y]), 0) * seasonHash(s); for (const y of l) { t -= even ? 1 : SEASON_W[y]; if (t < 0) return y; } return l[l.length - 1]; };
function seasonOf(r, who) {
  const team = seasonKey(r.team), org = seasonKey(r.org), unit = team || (org && org !== 'notrecorded' ? org : '') || who; const find = (T, k) => { const m = k && T.find((x) => x[0].test(k)); return m ? m[1].split(',') : null; };
  if (r.year === 'Before 2023') return seasonPick(['2020', '2021', '2022'], unit);
  if (r.comp === 'SeaPerch') { const y = find(SEASON_ORGS, org); return y ? y[0] : seasonPick(['2020', '2021', '2022'], unit); }
  const y = find(SEASON_TEAMS, team);
  if (/2023 & before/i.test(r.src)) return y && y.includes('2022') ? '2022' : y && y.includes('2023') ? '2023' : seasonPick(['2020', '2021', '2022'], unit);
  return y ? seasonPick(y, who, true) : seasonPick(['2020', '2021'], unit);
}
// One closest season for a person: a dated season wins, so a guess never turns someone into a person who came back.
function legSeasons(code, people) {
  if (code !== 'UW' && code !== 'GR') return; for (const x of people) {
    const no = x.parts.filter((r) => !/^\d{4}$/.test(r.year)); if (!no.length) continue; const has = x.parts.map((r) => r.year).filter((y) => /^\d{4}$/.test(y)).sort(); const before = no.filter((r) => r.year === 'Before 2023');
    const lead = before[0] || no.find((r) => /2023 & before/i.test(r.src)) || no[0]; const y = before.length || !has.length ? seasonOf(lead, x.key) : has[0]; for (const r of no) r.est = r.year === 'Before 2023' || !has.length ? y : has[0];
  }
}
