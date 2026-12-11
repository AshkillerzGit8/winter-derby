// Validates data/league.js and data/matches.js.  Run:  node tools/check.js
// Exits with code 1 and a list of problems if anything is wrong.
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const ctx = { window: {} };
vm.createContext(ctx);
for (const f of ['data/league.js', 'data/matches.js']) {
  try { vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f }); }
  catch (e) { console.error(`✗ ${f} does not parse: ${e.message}`); process.exit(1); }
}
const L = ctx.window.WD_LEAGUE, M = ctx.window.WD_MATCHES, errs = [];
const clubs = new Set(L.clubs.map(c => c.id)), players = Object.fromEntries(L.players.map(p => [p.id, p]));
const ids = new Set();
const subs = L.subs || [], mds = new Set(L.season.matchdays.map(d => d.id));
for (const s of subs) {
  if (!mds.has(s.md)) errs.push(`sub ${s.in}/${s.out}: unknown matchday ${s.md}`);
  if (s.back ? (!players[s.back] || s.in || s.out) : ((s.in && !players[s.in]) || !players[s.out] || s.in === s.out)) errs.push(`sub MD${s.md}: bad in/out/back ${s.in}/${s.out}/${s.back}`);
  if (s.from && isNaN(Date.parse(s.from))) errs.push(`sub MD${s.md}: bad from time ${s.from}`);
}
// the club a player plays for in a matchday: the replaced player's club when subbing in (data/league.js subs)
const clubAt = (pid, md) => { const s = subs.find(x => x.md === md && x.in === pid); return s ? players[s.out]?.club : players[pid]?.club; };
for (const p of L.players) {
  if (!clubs.has(p.club)) errs.push(`player ${p.id}: unknown club ${p.club}`);
  if (!'GDMA'.includes(p.pos) || p.pos.length !== 1) errs.push(`player ${p.id}: pos must be G, D, M or A`);
  if (!L.elements[p.element]) errs.push(`player ${p.id}: unknown element ${p.element}`);
}
for (const m of M) {
  const t = `match ${m.id}`;
  if (ids.has(m.id)) errs.push(`${t}: duplicate id`); ids.add(m.id);
  if (!clubs.has(m.home) || !clubs.has(m.away) || m.home === m.away) errs.push(`${t}: bad home/away`);
  if (isNaN(new Date(m.kickoff))) errs.push(`${t}: bad kickoff`);
  if (!['scheduled', 'live', 'finished'].includes(m.status)) errs.push(`${t}: bad status ${m.status}`);
  if (m.status === 'finished' && !m.score) errs.push(`${t}: finished but no score`);
  if (m.score && (!Number.isInteger(m.score.home) || !Number.isInteger(m.score.away))) errs.push(`${t}: score must be whole numbers`);
  const side = s => s === 'home' ? m.home : m.away, other = s => s === 'home' ? m.away : m.home;
  for (const g of m.goals || []) {
    const p = players[g.player];
    if (!p) { errs.push(`${t}: unknown scorer ${g.player}`); continue; }
    if (!['home', 'away'].includes(g.team)) errs.push(`${t}: goal team must be home or away`);
    if (!g.og && clubAt(g.player, m.md) !== side(g.team)) errs.push(`${t}: ${g.player} does not play for ${side(g.team)}`);
    if (g.og && clubAt(g.player, m.md) !== other(g.team)) errs.push(`${t}: own goal by ${g.player} must be from ${other(g.team)}`);
    if (g.assist && (!players[g.assist] || clubAt(g.assist, m.md) !== side(g.team) || g.assist === g.player)) errs.push(`${t}: bad assist ${g.assist}`);
  }
  if ((m.goals || []).length && m.score) {
    const h = m.goals.filter(g => g.team === 'home').length, a = m.goals.filter(g => g.team === 'away').length;
    if (h !== m.score.home || a !== m.score.away) errs.push(`${t}: score ${m.score.home}-${m.score.away} but goals list says ${h}-${a}`);
  }
  for (const c of m.cards || []) {
    if (!players[c.player] || ![m.home, m.away].includes(clubAt(c.player, m.md))) errs.push(`${t}: bad card player ${c.player}`);
    if (!['Y', 'R'].includes(c.type)) errs.push(`${t}: card type must be Y or R`);
  }
  if (m.motm && (!players[m.motm] || ![m.home, m.away].includes(clubAt(m.motm, m.md)))) errs.push(`${t}: bad motm ${m.motm}`);
  for (const s of ['home', 'away']) if (m.gk?.[s] && clubAt(m.gk[s], m.md) !== side(s)) errs.push(`${t}: bad ${s} gk`);
}
if (errs.length) { console.error('✗ ' + errs.length + ' problem(s):\n  ' + errs.join('\n  ')); process.exit(1); }
const done = M.filter(m => m.status === 'finished').length;
console.log(`✓ Data OK · ${L.players.length} players · ${done}/${M.length} matches finished`);
