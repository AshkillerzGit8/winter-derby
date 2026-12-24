/* Winter Derby · site engine
   Reads data/league.js + data/matches.js, works out standings and stats, renders every view.
   You should not need to edit this file to update results. */
{
const L = window.WD_LEAGUE;
const M = (window.WD_MATCHES || []).slice().sort((a, b) => new Date(a.kickoff) - new Date(b.kickoff));
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = { get(k) { try { return sessionStorage.getItem(k) } catch { return null } }, set(k, v) { try { sessionStorage.setItem(k, v) } catch {} } };

/* Timed squad entries: a player with `entry` stays hidden until that moment.
   Preview a later date with ?preview=2026-12-16 in the URL (before the #). */
const NOW = Date.parse(new URLSearchParams(location.search).get('preview') || '') || Date.now();
const joinedBy = (p, t) => !p.entry || Date.parse(p.entry) <= t;
/* Substitutions by matchday (L.subs). SUB_IN = bench players (listed `in` for their own club): they only play when listed.
   A player lent to another club for a matchday keeps their normal appearances on the other matchdays. Marks show from the day after the previous matchday
   until midnight at the end of the day after this one (IST). */
const ALL = Object.fromEntries(L.players.map(p => [p.id, p]));
/* short matchday name: "MD1", or the matchday's `short` in data/league.js ("THE FINALE") */
const mdName = n => L.season.matchdays.find(d => d.id === n)?.short || 'MD' + n;
const SUBS = (L.subs || []).filter(s => !s.from || Date.parse(s.from) <= NOW), SUB_IN = new Set(SUBS.filter(s => s.in && ALL[s.in]?.club === ALL[s.out]?.club).map(s => s.in)), DAY = 864e5;
const mdT = n => Date.parse((L.season.matchdays.find(d => d.id === n)?.date || '') + 'T00:00:00+05:30');
const subWin = n => { const i = L.season.matchdays.findIndex(d => d.id === n), prev = L.season.matchdays[i - 1]; return [prev ? mdT(prev.id) + DAY : -Infinity, mdT(n) + 2 * DAY]; };
const subNow = SUBS.filter(s => { const [a, b] = subWin(s.md); return NOW >= a && NOW < b; });
const clubAt = (pid, md) => { const s = SUBS.find(x => x.md === md && x.in === pid); return s ? ALL[s.out]?.club : ALL[pid]?.club; };
const nextEntry = Math.min(...[...L.players.map(p => Date.parse(p.entry || '')), ...SUBS.flatMap(s => subWin(s.md)), ...(L.subs || []).map(s => Date.parse(s.from || ''))].filter(t => t > NOW));
L.players = L.players.filter(p => joinedBy(p, NOW));
if (nextEntry - NOW < 864e5) setTimeout(() => location.reload(), nextEntry - NOW + 1000); // page left open: show them on time
const FLAKES = '<span class="snow" aria-hidden="true">' + Array.from({ length: 10 }, (_, i) => `<i style="--x:${6 + i * 9.5}%;--d:${(i * 37) % 260}ms;--s:${3 + (i * 5) % 4}px;--dx:${(i % 2 ? 1 : -1) * (6 + i % 3 * 5)}px"></i>`).join('') + '</span>';
const CLUB = Object.fromEntries(L.clubs.map(c => [c.id, c]));
const PLAYER = Object.fromEntries(L.players.map(p => [p.id, p]));
const squad = id => L.players.filter(p => p.club === id && !p.inactive); // inactive: off the club page and default lineups, still on the Players tab
const isFin = m => m.status === 'finished' && m.score;
const isLive = m => m.status === 'live';
const TZ = 'Asia/Kolkata';
const fTime = iso => new Date(iso).toLocaleTimeString('en-IN', { timeZone: TZ, hour: 'numeric', minute: '2-digit', hour12: true }).replace(' ', ' ').toUpperCase();
const fDay = iso => new Date(iso).toLocaleDateString('en-GB', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' });
const crest = (id, cls = 'crest', size) => `<img class="${cls}" src="${esc(CLUB[id]?.crest)}" alt="${esc(CLUB[id]?.name)}"${size ? ` width="${size}" height="${size}"` : ''} loading="lazy">`;
/* default lineup: squad minus anyone subbed out that matchday, plus the subs coming in */
const lineupFor = (cid, m) => { const t = Date.parse(m.kickoff), today = SUBS.filter(s => s.md === m.md);
  return L.players.filter(p => joinedBy(p, t) && (today.some(s => s.in === p.id) ? clubAt(p.id, m.md) === cid : !SUB_IN.has(p.id) && p.club === cid && !p.inactive && !today.some(s => s.out === p.id))).map(p => p.id); };
const subMark = p => {
  const i = subNow.filter(s => s.in === p.id || s.back === p.id).sort((a, b) => b.md - a.md)[0];
  const o = subNow.filter(s => s.out === p.id).sort((a, b) => b.md - a.md)[0];
  if (i && !(o && o.md > i.md)) { const cid = i.back ? p.club : ALL[i.out]?.club; return `<em class="subm" title="${i.back ? 'Back' : 'Sub'} for ${esc(CLUB[cid]?.name)} · ${esc(mdName(i.md))}">SUB<i></i>${cid !== p.club ? crest(cid, 'screst') : ''}</em>`; }
  return o ? `<em class="subm out" title="Sits out ${esc(mdName(o.md))}"><i></i></em>` : '';
};
const pname = id => esc(PLAYER[id]?.name || id || '');
// "10th December" from a matchday's date
const mdDate = n => { const d = new Date((mdInfo(n).date || '') + 'T12:00:00+05:30'), day = d.getUTCDate(), sfx = [, 'st', 'nd', 'rd'][day % 100 >> 3 ^ 1 && day % 10] || 'th';
  return isNaN(d) ? mdInfo(n).label : `${day}${sfx} ${d.toLocaleDateString('en-GB', { month: 'long', timeZone: TZ })}`; };
const mdInfo = n => L.season.matchdays.find(d => d.id === n) || { label: 'Matchday ' + n, day: '' };

/* ============ computations ============ */
function standings(maxMd = 99) {
  const rows = Object.fromEntries(L.clubs.map(c => [c.id, { id: c.id, P: 0, W: 0, D: 0, L: 0, GF: 0, GA: 0, GD: 0, Pts: 0, form: [] }]));
  const pts = L.season.points;
  const played = M.filter(m => isFin(m) && m.md <= maxMd);
  for (const m of played) {
    const h = rows[m.home], a = rows[m.away], hs = +m.score.home, as = +m.score.away;
    if (!h || !a) continue;
    h.P++; a.P++; h.GF += hs; h.GA += as; a.GF += as; a.GA += hs;
    if (hs > as) { h.W++; a.L++; h.Pts += pts.win; a.Pts += pts.loss; h.form.push('W'); a.form.push('L'); }
    else if (hs < as) { a.W++; h.L++; a.Pts += pts.win; h.Pts += pts.loss; a.form.push('W'); h.form.push('L'); }
    else { h.D++; a.D++; h.Pts += pts.draw; a.Pts += pts.draw; h.form.push('D'); a.form.push('D'); }
  }
  const h2h = (x, y) => {
    let px = 0, py = 0;
    for (const m of played) {
      if (!((m.home === x && m.away === y) || (m.home === y && m.away === x))) continue;
      const sx = m.home === x ? m.score.home : m.score.away, sy = m.home === x ? m.score.away : m.score.home;
      if (sx > sy) px += 3; else if (sx < sy) py += 3; else { px++; py++; }
    }
    return py - px;
  };
  return Object.values(rows).map(r => (r.GD = r.GF - r.GA, r))
    .sort((a, b) => b.Pts - a.Pts || b.GD - a.GD || b.GF - a.GF || h2h(a.id, b.id) || CLUB[a.id].name.localeCompare(CLUB[b.id].name))
    .map((r, i) => (r.pos = i + 1, r));
}

function playerStats() {
  const S = Object.fromEntries(L.players.map(p => [p.id, { id: p.id, apps: 0, goals: 0, assists: 0, cs: 0, motm: 0, y: 0, r: 0, og: 0, log: [] }]));
  for (const m of M.filter(isFin)) {
    for (const side of ['home', 'away']) {
      const cid = m[side], opp = side === 'home' ? 'away' : 'home';
      const lineup = m.lineups?.[side] || lineupFor(cid, m);
      const sk = squad(cid).find(p => p.pos === 'G')?.id;
      const gk = m.gk?.[side] || (SUBS.find(s => s.md === m.md && s.out === sk)?.in ?? sk);
      for (const pid of lineup) {
        const s = S[pid]; if (!s) continue;
        s.apps++;
        const g = (m.goals || []).filter(x => x.player === pid && !x.og).length;
        const a = (m.goals || []).filter(x => x.assist === pid).length;
        const cs = pid === gk && +m.score[opp] === 0;
        if (cs) s.cs++;
        s.log.push({ m, side, g, a, cs, motm: m.motm === pid });
      }
    }
    for (const g of m.goals || []) {
      if (g.og) { if (S[g.player]) S[g.player].og++; continue; }
      if (S[g.player]) S[g.player].goals++;
      if (g.assist && S[g.assist]) S[g.assist].assists++;
    }
    for (const c of m.cards || []) if (S[c.player]) S[c.player][c.type === 'R' ? 'r' : 'y']++;
    if (m.motm && S[m.motm]) S[m.motm].motm++;
  }
  return S;
}

function clubStats() {
  const T = Object.fromEntries(standings().map(r => [r.id, r]));
  return L.clubs.map(c => {
    const r = T[c.id], ms = M.filter(m => isFin(m) && (m.home === c.id || m.away === c.id));
    let cs = 0, fts = 0, big = null, y = 0, red = 0;
    for (const m of ms) {
      const side = m.home === c.id ? 'home' : 'away', opp = side === 'home' ? 'away' : 'home';
      const f = +m.score[side], a = +m.score[opp];
      if (a === 0) cs++; if (f === 0) fts++;
      if (f > a && (!big || f - a > big.mg || (f - a === big.mg && f > big.f))) big = { mg: f - a, f, a, vs: m[opp] };
      for (const k of m.cards || []) if (clubAt(k.player, m.md) === c.id) k.type === 'R' ? red++ : y++;
    }
    return { id: c.id, ...r, cs, fts, big, y, red, avg: r.P ? r.GF / r.P : 0 };
  });
}

const PS = playerStats(), CS = clubStats(), TABLE = standings();
const lastFinished = [...M].reverse().find(isFin);
const nextMatch = M.find(m => isLive(m)) || M.find(m => !isFin(m));

/* ============ shared renderers ============ */
function matchCard(m, extraCls = '') {
  const fin = isFin(m), live = isLive(m) && m.score;
  const hs = m.score?.home, as = m.score?.away;
  const res = side => !fin ? '' : (hs === as ? '' : ((side === 'home') === (hs > as) ? ' win' : ' lose'));
  const tag = fin ? '<span class="tag ft">FT</span>' : isLive(m) ? '<span class="tag live"><i class="dot live"></i> LIVE</span>' : m.provisional ? '<span class="tag tbc">Order TBC</span>' : '';
  const row = side => `<div class="row${res(side)}">${crest(m[side])}<span class="n">${esc(CLUB[m[side]]?.name)}</span><span class="s">${fin || live ? esc(m.score[side]) : ''}</span></div>`;
  const scorers = side => (m.goals || []).filter(g => g.team === side).map(g => `${pname(g.player)}${g.og ? ' (OG)' : ''}${g.min ? ` ${esc(g.min)}′` : ''}`).join('<br>');
  const sc = (m.goals || []).length ? `<div class="scorers"><div>${scorers('home')}</div><div>${scorers('away')}</div></div>` : '';
  return `<article class="match glass sweep ${extraCls}" data-m="${esc(m.id)}" tabindex="0" role="button" aria-label="${esc(CLUB[m.home]?.name)} v ${esc(CLUB[m.away]?.name)}">
    <div class="top"><span>${esc(mdName(m.md))} · ${esc(fDay(m.kickoff))}</span><span class="rt">${tag}${!fin && !isLive(m) ? `<span class="ko">${esc(fTime(m.kickoff))}</span>` : ''}</span></div>
    ${row('home')}${row('away')}${sc}</article>`;
}

function tableHTML(rows, compact) {
  const form = f => { const l = f.slice(-5); return `<span class="form">${l.map(x => `<i class="${x}">${x}</i>`).join('')}${'<i class="x"></i>'.repeat(5 - l.length)}</span>`; };
  const gd = n => `<td class="gd ${n > 0 ? 'p' : n < 0 ? 'n' : ''}">${n > 0 ? '+' + n : n}</td>`;
  const anyPlayed = rows.some(r => r.P);
  return `<table class="tbl"><thead><tr><th class="pos">#</th><th class="l">Club</th><th>P</th>${compact ? '' : '<th class="hide-s">W</th><th class="hide-s">D</th><th class="hide-s">L</th><th class="hide-s">GF</th><th class="hide-s">GA</th>'}<th>GD</th><th>Pts</th><th class="${compact ? 'hide-s' : ''}">Form</th></tr></thead><tbody>
  ${rows.map(r => `<tr class="${anyPlayed && r.pos === 1 ? 'lead' : ''}"><td class="pos">${r.pos}</td><td class="l"><a class="club" href="#club-${esc(r.id)}">${crest(r.id)}<span>${esc(CLUB[r.id].name)}</span></a></td><td>${r.P}</td>
  ${compact ? '' : `<td class="hide-s">${r.W}</td><td class="hide-s">${r.D}</td><td class="hide-s">${r.L}</td><td class="hide-s">${r.GF}</td><td class="hide-s">${r.GA}</td>`}${gd(r.GD)}<td class="pts">${r.Pts}</td><td class="${compact ? 'hide-s' : ''}">${form(r.form)}</td></tr>`).join('')}</tbody></table>`;
}

function rank(list, key) {
  const sorted = list.slice().sort((a, b) => key(b) - key(a) || a.name.localeCompare(b.name));
  let prev = null, rk = 0;
  return sorted.map((x, i) => { const v = key(x); if (v !== prev) { rk = i + 1; prev = v; } return { ...x, v, rk }; });
}

function board(title, unit, items, opts = {}) {
  const top = items.filter(x => x.v > 0);
  if (!top.length) return `<div class="glass board rv"><h3>${esc(title)}<small>${esc(unit)}</small></h3><div class="empty">${esc(opts.empty || 'No numbers yet. The first ball is kicked on Thursday 10 December.')}</div></div>`;
  const max = top[0].v, fmt = opts.fmt || (v => v);
  const lead = top[0];
  const rows = top.slice(1, opts.n || 6);
  return `<div class="glass board sweep rv"><h3>${esc(title)}<small>${esc(unit)}</small></h3>
    <div class="leader">${crest(lead.club)}<div class="who"><b>${esc(lead.name)}${lead.mark || ''}</b><span>${esc(lead.sub)}</span></div><div class="v">${esc(fmt(lead.v))}</div></div>
    ${rows.map(x => `<div class="lrow"><span class="r">${x.rk}</span>${crest(x.club)}<span>${esc(x.name)}${x.mark || ''}</span><span class="v">${esc(fmt(x.v))}</span><div class="bar"><i data-w="${(x.v / max * 100).toFixed(1)}"></i></div></div>`).join('')}</div>`;
}

const playerItems = () => L.players.map(p => ({ ...p, ...PS[p.id], club: p.club, name: p.name, sub: CLUB[p.club].name, mark: subMark(p) }));
const clubItems = () => CS.map(c => ({ ...c, club: c.id, name: CLUB[c.id].name, sub: `${c.P} played` }));

function clubCard(c, i = 0) {
  const r = TABLE.find(t => t.id === c.id);
  return `<a class="glass ccard sweep rv" href="#club-${esc(c.id)}" style="--cc:${esc(c.colors.primary)};transition-delay:${i * 80}ms"><span class="halo"></span>${crest(c.id, 'crest', 150)}<h3>${esc(c.name)}</h3><p>Captain ${pname(c.captain)}</p>
    <div class="mini"><div><b>${r.pos}</b>POS</div><div><b>${r.P}</b>PLD</div><div><b>${r.Pts}</b>PTS</div></div></a>`;
}

function playerCard(p) {
  const s = PS[p.id], c = CLUB[p.club], el = L.elements[p.element] || L.elements.snow;
  return `<article class="glass pcard sweep rv${p.wildcard ? ' wild' : ''}" data-p="${esc(p.id)}" tabindex="0" role="button" style="--pc:${esc(c.colors.primary)}"><span class="bgc"></span><img class="crestbg" src="${esc(c.crest)}" alt="" loading="lazy">${p.wildcard ? '<span class="frost" aria-hidden="true"></span>' + FLAKES : ''}
    <div class="hd"><div class="pos">${esc(p.pos === 'A' ? 'ATT' : p.pos === 'M' ? 'MID' : p.pos === 'D' ? 'DEF' : 'GK')}<small>${esc(L.positions[p.pos])}</small></div><span class="el" style="background:${esc(el.color)}" title="${esc(el.label)}"><svg><use href="#el-${esc(p.element)}"/></svg></span></div>
    ${p.wildcard ? '<div class="wtag">WINTER WILDCARD</div>' : ''}<div class="nm">${esc(p.name)}${c.captain === p.id ? '<span class="cap">C</span>' : ''}${subMark(p)}</div>
    <div class="cl">${crest(p.club)}${esc(c.name)}</div>
    <div class="st"><div><b>${s.apps}</b><span>APP</span></div><div><b>${s.goals}</b><span>GLS</span></div><div><b>${p.pos === 'G' ? s.cs : s.assists}</b><span>${p.pos === 'G' ? 'CS' : 'AST'}</span></div><div><b>${s.motm}</b><span>MOTM</span></div></div></article>`;
}

/* ============ views ============ */
function renderHome() {
  // next match + countdown
  const nx = $('#next');
  if (nextMatch) {
    nx.innerHTML = `<div class="wrap"><div class="lbl">${isLive(nextMatch) ? '<i class="dot live"></i> LIVE NOW' : 'NEXT MATCH'}<b>${esc(mdInfo(nextMatch.md).label)} · ${esc(fDay(nextMatch.kickoff))}</b></div>
      <div class="vs"><span class="t">${crest(nextMatch.home)}${esc(CLUB[nextMatch.home].name)}</span><i>${isLive(nextMatch) && nextMatch.score ? esc(nextMatch.score.home + ' – ' + nextMatch.score.away) : esc(fTime(nextMatch.kickoff)) + ' IST'}</i><span class="t">${esc(CLUB[nextMatch.away].name)}${crest(nextMatch.away)}</span></div>
      <div class="clock" id="clock" aria-live="off"></div></div>`;
    const tick = () => {
      const ms = new Date(nextMatch.kickoff) - Date.now(), el = $('#clock'); if (!el) return;
      if (ms <= 0 || isLive(nextMatch)) { el.innerHTML = `<div style="min-width:auto;padding:10px 16px"><b style="font-size:24px">${isLive(nextMatch) ? 'ON NOW' : 'KICK-OFF'}</b></div>`; return; }
      const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, mi = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60;
      el.innerHTML = [[d, 'DAYS'], [h, 'HRS'], [mi, 'MIN'], [s, 'SEC']].map(([v, l]) => `<div><b>${String(v).padStart(2, '0')}</b><small>${l}</small></div>`).join('');
    };
    tick(); clearInterval(window.__wdTick); window.__wdTick = setInterval(tick, 1000);
  } else {
    const champ = TABLE[0];
    nx.innerHTML = `<div class="wrap"><div class="lbl">SEASON 1 CHAMPIONS<b>${esc(CLUB[champ.id].name)}</b></div><div class="vs"><span class="t">${crest(champ.id)}${champ.Pts} points · ${champ.W} wins · ${champ.GD > 0 ? '+' : ''}${champ.GD} GD</span></div><div></div></div>`;
  }
  const md = nextMatch ? nextMatch.md : (lastFinished?.md || 1);
  $('#stripLabel').textContent = `${mdInfo(md).label} · ${mdInfo(md).day}`;
  $('#homeStrip').innerHTML = M.filter(m => m.md === md).map(m => matchCard(m)).join('');
  $('#homeTable').innerHTML = tableHTML(TABLE, true);
  $('#homeScorers').outerHTML = `<div id="homeScorers">${board('Goals', 'GLS', rank(playerItems(), x => x.goals), { n: 5 })}</div>`;
  $('#homeClubs').innerHTML = L.clubs.map(clubCard).join('');
}

let mdSel = 'all', clubSel = 'all';
function renderMatches() {
  $('#mdTabs').innerHTML = [['all', 'All'], ...L.season.matchdays.map(d => [String(d.id), mdName(d.id)])].map(([v, t]) => `<button data-md="${v}" class="${mdSel === v ? 'on' : ''}">${esc(t)}</button>`).join('');
  $('#clubTabs').innerHTML = `<button data-club="all" class="${clubSel === 'all' ? 'on' : ''}">All clubs</button>` + L.clubs.map(c => `<button data-club="${esc(c.id)}" class="${clubSel === c.id ? 'on' : ''}" title="${esc(c.name)}">${crest(c.id)}<span class="sr">${esc(c.name)}</span></button>`).join('');
  const list = M.filter(m => (mdSel === 'all' || String(m.md) === mdSel) && (clubSel === 'all' || m.home === clubSel || m.away === clubSel));
  const groups = L.season.matchdays.map(d => ({ d, ms: list.filter(m => m.md === d.id) })).filter(g => g.ms.length);
  $('#matchList').innerHTML = groups.length ? groups.map(g => `<div class="mdgroup"><h3>${esc(g.d.label)} <small>${esc(g.d.day)}${g.ms.some(m => m.provisional) ? ' · fixture order to be confirmed' : ''}</small></h3><div class="mgrid">${g.ms.map(m => matchCard(m, 'rv')).join('')}</div></div>`).join('') : '<div class="empty">No matches for this filter.</div>';
}

let snap = 'live';
function renderStandings() {
  const mds = L.season.matchdays.filter(d => M.some(m => m.md === d.id && isFin(m)));
  $('#snapTabs').innerHTML = `<button data-snap="live" class="${snap === 'live' ? 'on' : ''}">Live table</button>` + L.season.matchdays.map(d => `<button data-snap="${d.id}" class="${snap === String(d.id) ? 'on' : ''}" ${mds.includes(d) ? '' : 'disabled style="opacity:.4;cursor:not-allowed"'}>${esc(mdName(d.id))}</button>`).join('');
  const rows = snap === 'live' ? TABLE : standings(+snap);
  const done = M.filter(isFin).length;
  $('#snapNote').textContent = snap === 'live' ? `${done} of ${M.length} matches played` : mdDate(+snap);
  $('#fullTable').innerHTML = tableHTML(rows, false);
  $('#legend').innerHTML = `<span><span class="form"><i class="W">W</i></span> Win</span><span><span class="form"><i class="D">D</i></span> Draw</span><span><span class="form"><i class="L">L</i></span> Loss</span><span>Tie-breakers: ${esc(L.season.tiebreakers.join(' → '))}</span>`;
  drawPosChart(mds);
}

function drawPosChart(mds) {
  const fig = $('#posChart');
  const draw = () => {
    const W = fig.clientWidth, H = fig.clientHeight || 300; if (!W) return;
    const pad = { l: 40, r: W < 520 ? 50 : 150, t: 24, b: 36 }, n = L.season.matchdays.length;
    const x = i => pad.l + i * (W - pad.l - pad.r) / n, y = p => pad.t + (p - 1) * (H - pad.t - pad.b) / 3;
    let g = `<g font-family="Barlow Condensed" font-size="14" fill="#6E7A72">`;
    for (let p = 1; p <= 4; p++) g += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y(p)}" y2="${y(p)}" stroke="rgba(242,242,242,.07)"/><text x="${pad.l - 14}" y="${y(p) + 5}" text-anchor="end">${p}</text>`;
    g += `<text x="${x(0)}" y="${H - 10}" text-anchor="middle">Start</text>`;
    L.season.matchdays.forEach((d, i) => g += `<text x="${x(i + 1)}" y="${H - 10}" text-anchor="middle">${esc(mdName(d.id))}</text>`);
    g += '</g>';
    if (!mds.length) {
      g += `<text x="${(pad.l + W - pad.r) / 2}" y="${H / 2}" text-anchor="middle" font-family="Teko" font-size="26" fill="#A4B5AA">The race starts on 10 December</text>`;
    } else {
      const series = L.clubs.map(c => ({ c, pts: [{ i: 0, p: L.clubs.indexOf(c) + 1 }, ...mds.map(d => ({ i: L.season.matchdays.indexOf(d) + 1, p: standings(d.id).find(r => r.id === c.id).pos }))] }));
      const start = standings(0); series.forEach(s => s.pts[0].p = start.find(r => r.id === s.c.id).pos);
      for (const s of series) {
        const col = s.c.colors.primary === '#020F59' ? s.c.colors.secondary : s.c.colors.primary;
        const d = s.pts.map((q, k) => `${k ? 'L' : 'M'}${x(q.i).toFixed(1)},${y(q.p).toFixed(1)}`).join('');
        g += `<path d="${d}" fill="none" stroke="${col}" stroke-width="3" stroke-linejoin="round" opacity=".9"/>`;
        s.pts.forEach(q => g += `<circle cx="${x(q.i)}" cy="${y(q.p)}" r="5" fill="#0D090D" stroke="${col}" stroke-width="2.5"/>`);
        const last = s.pts[s.pts.length - 1];
        g += `<image href="${esc(s.c.crest)}" x="${x(last.i) + 10}" y="${y(last.p) - 14}" width="28" height="28"/>`;
        if (W >= 520) g += `<text x="${x(last.i) + 44}" y="${y(last.p) + 6}" font-family="Teko" font-size="20" fill="#F2F2F2">${esc(s.c.name)}</text>`;
      }
    }
    fig.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="League position after each matchday">${g}</svg>`;
  };
  fig.__draw = draw; draw();
  if (!fig.__ro) { fig.__ro = new ResizeObserver(() => fig.__draw()); fig.__ro.observe(fig); }
}

function renderClubs() { $('#clubGrid').innerHTML = L.clubs.map(clubCard).join(''); }

function renderClub(id) {
  const c = CLUB[id]; if (!c) { location.hash = 'clubs'; return; }
  const r = TABLE.find(t => t.id === id), s = CS.find(x => x.id === id);
  const ms = M.filter(m => m.home === id || m.away === id);
  /* squad, plus players from other clubs coming in for this club on the current matchday:
     shown with SUB, a tag for their own club, and the position of the player they replace */
  const loans = subNow.filter(x => x.in && PLAYER[x.in] && ALL[x.out]?.club === id && PLAYER[x.in].club !== id).map(x => ({ ...PLAYER[x.in], pos: ALL[x.out].pos, loanFrom: PLAYER[x.in].club }));
  const sq = [...squad(id), ...loans].filter((p, i, a) => !p.hidden && a.findIndex(q => q.id === p.id) === i).sort((a, b) => 'GDMA'.indexOf(a.pos) - 'GDMA'.indexOf(b.pos));
  const big = s.big ? `${s.big.f}–${s.big.a} v ${CLUB[s.big.vs].short}` : '–';
  $('#v-club').innerHTML = `
  <div class="chero" style="--c1:${esc(c.colors.deep)};--c2:${esc(c.colors.primary)}"><div class="wrap">
    ${crest(id, 'crest big', 240)}
    <div><a class="back" href="#clubs">← All clubs</a><p class="kicker" style="color:var(--ink)">${r.pos}${['st', 'nd', 'rd', 'th'][Math.min(r.pos - 1, 3)]} in the table · ${r.Pts} pts</p>
      <h1 class="split" data-split>${esc(c.name.toUpperCase())}</h1>
      <div class="facts"><div><span>Captain</span>${pname(c.captain)}</div></div>
    </div></div></div>
  <div class="band"><div class="wrap cols">
    <div>
      <div class="glass panel rv" style="margin-bottom:20px"><h3>${esc(c.name)}</h3><p class="lead" style="margin:0">${esc(c.about)}</p>${c.quote ? `<blockquote class="cquote">“${esc(c.quote)}”<cite>${esc(c.quoteBy)}</cite></blockquote>` : ''}</div>
      <div class="glass panel rv"><h3>Squad</h3><div class="scroll"><table class="tbl"><thead><tr><th class="l">Player</th><th class="l">Pos</th><th>App</th><th>G</th><th>A</th><th class="hide-s">CS</th><th class="hide-s">MOTM</th></tr></thead><tbody>
      ${sq.map(p => { const st = PS[p.id], el = L.elements[p.element]; return `<tr data-p="${esc(p.id)}" style="cursor:pointer"><td class="l"><span class="club" style="font-size:20px"><span class="el" style="background:${esc(el.color)}" title="${esc(el.label)}"><svg><use href="#el-${esc(p.element)}"/></svg></span>${esc(p.name)}${c.captain === p.id ? ' <span class="tag" style="font-size:11px">C</span>' : ''}${p.loanFrom ? `${subMark({ ...p, club: id })} <span class="tag" style="font-size:11px" title="${esc(CLUB[p.loanFrom].name)} player">${esc(CLUB[p.loanFrom].short)}</span>` : subMark(p)}</span></td><td class="l" style="color:var(--mute)">${esc(L.positions[p.pos])}</td><td>${st.apps}</td><td>${st.goals}</td><td>${st.assists}</td><td class="hide-s">${st.cs}</td><td class="hide-s">${st.motm}</td></tr>`; }).join('')}
      </tbody></table></div></div>
    </div>
    <div class="glass panel rv"><h3>Club stats</h3><div class="tiles">
      ${[['Points', r.Pts, 1], ['Played', r.P], ['Won', r.W], ['Drawn', r.D], ['Lost', r.L], ['Scored', r.GF, 1], ['Conceded', r.GA], ['Goal diff', (r.GD > 0 ? '+' : '') + r.GD], ['Clean sheets', s.cs], ['Avg goals', s.avg.toFixed(1)], ['Failed to score', s.fts], ['Cards', s.y + s.red]].map(([l, v, hi]) => `<div class="tile${hi ? ' hi' : ''}"><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join('')}
      </div><p class="lead" style="font-size:15px;margin-top:14px">Biggest win: ${esc(big)}</p></div>
  </div></div>
  <div class="band" style="padding-top:0"><div class="wrap"><div class="sec-head"><div><p class="kicker"><i class="dot"></i>${esc(c.name)}</p><h2>Fixtures &amp; results</h2></div></div><div class="mgrid">${ms.map(m => matchCard(m, 'rv')).join('')}</div></div></div>`;
}

let pClub = 'all', pPos = 'all', pQ = '';
function renderPlayers() {
  $('#pClubTabs').innerHTML = `<button data-pc="all" class="${pClub === 'all' ? 'on' : ''}">All</button>` + L.clubs.map(c => `<button data-pc="${esc(c.id)}" class="${pClub === c.id ? 'on' : ''}" title="${esc(c.name)}">${crest(c.id)}<span class="sr">${esc(c.name)}</span></button>`).join('');
  $('#pPosTabs').innerHTML = [['all', 'All'], ['G', 'GK'], ['D', 'DEF'], ['M', 'MID'], ['A', 'ATT'], ['W', 'Wildcards']].map(([v, t]) => `<button data-pp="${v}" class="${pPos === v ? 'on' : ''}">${t}</button>`).join('');
  const list = L.players.filter(p => !p.hidden && (pClub === 'all' || p.club === pClub) && (pPos === 'all' || (pPos === 'W' ? p.wildcard : p.pos === pPos)) && p.name.toLowerCase().includes(pQ)).sort((a, b) => a.name.localeCompare(b.name));
  $('#playerGrid').innerHTML = list.length ? list.map(playerCard).join('') : '<div class="empty">No players match that search.</div>';
}

let statTab = 'players';
function renderStats() {
  $('#statTabs').innerHTML = [['players', 'Player stats'], ['clubs', 'Club stats']].map(([v, t]) => `<button data-st="${v}" class="${statTab === v ? 'on' : ''}">${t}</button>`).join('');
  const P = playerItems(), C = clubItems();
  const html = statTab === 'players' ? [
    board('Goals', 'GLS', rank(P, x => x.goals)),
    board('Assists', 'AST', rank(P, x => x.assists)),
    board('Goal contributions', 'G + A', rank(P, x => x.goals + x.assists)),
    board('Clean sheets', 'CS', rank(P.filter(p => p.pos === 'G' || p.cs), x => x.cs)),
    board('Man of the match', 'MOTM', rank(P, x => x.motm)),
    board('Yellow cards', 'YC', rank(P, x => x.y), { empty: 'No cards shown yet.' }),
    board('Red cards', 'RC', rank(P, x => x.r), { empty: 'No red cards. Long may it last.' })
  ] : [
    board('Points', 'PTS', rank(C, x => x.Pts)),
    board('Goals scored', 'GF', rank(C, x => x.GF)),
    board('Meanest defence', 'GA fewest', rank(C.filter(c => c.P), x => 100 - x.GA), { fmt: v => 100 - v, empty: 'Appears once clubs have played.' }),
    board('Goal difference', 'GD', rank(C, x => x.GD), { fmt: v => (v > 0 ? '+' : '') + v }),
    board('Wins', 'W', rank(C, x => x.W)),
    board('Clean sheets', 'CS', rank(C, x => x.cs)),
    board('Goals per match', 'AVG', rank(C, x => Math.round(x.avg * 10)), { fmt: v => (v / 10).toFixed(1) }),
    board('Discipline', 'cards', rank(C, x => x.y + x.red * 2), { empty: 'No cards shown yet.' })
  ];
  $('#statBoards').innerHTML = html.join('');
}

/* ============ modals ============ */
const modal = $('#modal'), mBody = $('#mBody');
let lastFocus = null;
function openModal(html, wild = false) { lastFocus = document.activeElement; mBody.innerHTML = html; mBody.parentNode.classList.toggle('wild', wild); modal.classList.add('open'); $('#mClose').focus(); observe(); }
function closeModal() { modal.classList.remove('open'); lastFocus?.focus?.(); }
$('#mClose').addEventListener('click', closeModal);
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('open')) closeModal(); });

function matchModal(id) {
  const m = M.find(x => x.id === id); if (!m) return;
  const fin = isFin(m) || (isLive(m) && m.score);
  const ev = [...(m.goals || []).map(g => ({ ...g, k: 'g' })), ...(m.cards || []).map(c => ({ ...c, k: 'c', team: clubAt(c.player, m.md) === m.home ? 'home' : 'away' }))].sort((a, b) => (a.min || 99) - (b.min || 99));
  const line = e => e.k === 'g' ? `⚽ ${pname(e.player)}${e.og ? ' (OG)' : ''}${e.assist ? `<small>Assist: ${pname(e.assist)}</small>` : ''}` : `<span class="card-${e.type === 'R' ? 'r' : 'y'}"></span>${pname(e.player)}`;
  openModal(`<p class="kicker"><i class="dot"></i>${esc(mdInfo(m.md).label)} · ${esc(fDay(m.kickoff))} · ${esc(fTime(m.kickoff))} IST</p>
    <div class="score-hd"><a href="#club-${esc(m.home)}">${crest(m.home)}<b>${esc(CLUB[m.home].name)}</b></a><div class="sc ${fin ? '' : 'pre'}">${fin ? `${esc(m.score.home)}–${esc(m.score.away)}` : 'VS'}</div><a href="#club-${esc(m.away)}">${crest(m.away)}<b>${esc(CLUB[m.away].name)}</b></a></div>
    ${ev.length ? `<ul class="events">${ev.map(e => `<li><div class="h">${e.team === 'home' ? line(e) : ''}</div><div class="m">${e.min ? esc(e.min) + '′' : '·'}</div><div>${e.team === 'away' ? line(e) : ''}</div></li>`).join('')}</ul>` : `<p class="lead">${fin ? 'No goal details were entered for this match.' : m.provisional ? 'Fixture order to be confirmed. Kick-off slot shown is provisional.' : 'Kick-off ' + esc(fTime(m.kickoff)) + ' IST.'}</p>`}
    ${m.motm ? `<p class="kicker" style="margin-top:18px;color:var(--gold)">★ Man of the match: ${pname(m.motm)}</p>` : ''}`);
}

function playerModal(id) {
  const p = PLAYER[id]; if (!p) return;
  const s = PS[id], c = CLUB[p.club], el = L.elements[p.element];
  const sched = SUBS.filter(x => x.back === id || (!x.in || PLAYER[x.in]) && PLAYER[x.out] && (x.in === id || (x.out === id && !SUBS.some(y => y.md === x.md && y.in === id)))).sort((a, b) => a.md - b.md)
    .map(x => x.back === id ? `${esc(mdName(x.md))}: back in` : x.in === id ? `${esc(mdName(x.md))}: in for ${pname(x.out)}${ALL[x.out].club !== p.club ? ' (' + esc(CLUB[ALL[x.out].club].name) + ')' : ''}` : `${esc(mdName(x.md))}: out${x.in ? ', ' + pname(x.in) + ' in' : ''}`);
  openModal(`${p.wildcard ? '<span class="frost" aria-hidden="true"></span>' + FLAKES : ''}<div style="display:flex;gap:18px;align-items:center;margin-bottom:18px">${crest(p.club, 'crest', 84)}<div><p class="kicker" style="margin:0">${esc(L.positions[p.pos])} · <span style="color:${esc(el.color === '#8A8F96' ? '#C9CDD2' : el.color)}">${esc(el.label)}</span></p><h2 style="font-size:52px;display:flex;flex-wrap:wrap;align-items:center;gap:6px 20px">${esc(p.name)}${c.captain === id ? ' <span class="tag" style="font-size:14px;vertical-align:middle">CAPTAIN</span>' : ''}${subMark(p)}${p.wildcard ? '<span class="wtag">WINTER WILDCARD</span>' : ''}</h2><a class="more" href="#club-${esc(p.club)}">${esc(c.name)}</a></div></div>
    ${sched.length ? `<p class="kicker subsched">Substitutions · ${sched.join(' · ')}</p>` : ''}
    <div class="tiles">${[['Apps', s.apps], ['Goals', s.goals, 1], ['Assists', s.assists, 1], ['G + A', s.goals + s.assists], ['Clean sheets', s.cs], ['MOTM', s.motm], ['Yellow', s.y], ['Red', s.r]].map(([l, v, hi]) => `<div class="tile${hi ? ' hi' : ''}"><b>${v}</b><span>${l}</span></div>`).join('')}</div>
    <h3 style="margin:22px 0 8px">Match log</h3>
    ${s.log.length ? `<div class="scroll"><table class="tbl"><thead><tr><th class="l">Match</th><th>Res</th><th>G</th><th>A</th></tr></thead><tbody>${s.log.map(l => { const opp = l.side === 'home' ? l.m.away : l.m.home, f = l.m.score[l.side], a = l.m.score[l.side === 'home' ? 'away' : 'home']; return `<tr><td class="l"><span class="club" style="font-size:18px">${crest(opp)}v ${esc(CLUB[opp].short)} <small style="color:var(--dim);font:500 13px var(--c)">${esc(mdName(l.m.md))}</small></span></td><td>${f}–${a}</td><td>${l.g}</td><td>${l.a}${l.motm ? ' ★' : ''}</td></tr>`; }).join('')}</tbody></table></div>` : '<div class="empty">No matches played yet.</div>'}`, !!p.wildcard);
}

document.addEventListener('click', e => {
  const t = e.target.closest('[data-m],[data-p],[data-md],[data-club],[data-snap],[data-pc],[data-pp],[data-st]');
  if (!t || t.disabled) return;
  const d = t.dataset;
  if (d.m) matchModal(d.m);
  else if (d.p) { if (modal.classList.contains('open')) closeModal(); playerModal(d.p); }
  else if (d.md) { mdSel = d.md; renderMatches(); observe(); }
  else if (d.club) { clubSel = d.club; renderMatches(); observe(); }
  else if (d.snap) { snap = d.snap; renderStandings(); observe(); }
  else if (d.pc) { pClub = d.pc; renderPlayers(); observe(); }
  else if (d.pp) { pPos = d.pp; renderPlayers(); observe(); }
  else if (d.st) { statTab = d.st; renderStats(); observe(); }
});
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button][data-m],[role=button][data-p]')) { e.preventDefault(); e.target.click(); } });
$('#pSearch').addEventListener('input', e => { pQ = e.target.value.trim().toLowerCase(); renderPlayers(); observe(); });

/* ============ motion helpers ============ */
function splitText(root = document) {
  for (const el of $$('[data-split]', root)) {
    if (el.dataset.done) continue; el.dataset.done = 1;
    let i = 0;
    el.innerHTML = el.textContent.split(' ').map(w => `<span class="wd">${[...w].map(ch => `<span class="ch" style="--i:${i++}">${esc(ch)}</span>`).join('')}</span>`).join(' ');
  }
}
function replaySplits(view) { for (const el of $$('.split', view)) { el.classList.remove('split', 'settled'); void el.offsetWidth; el.classList.add('split'); } }
/* when the last letter of a split title lands, drop its clip so the glow isn't cut into a box */
document.addEventListener('animationend', e => {
  if (e.animationName !== 'rise') return;
  const s = e.target.closest('.split');
  const chs = s ? s.querySelectorAll('.ch') : [];
  if (chs.length && e.target === chs[chs.length - 1]) s.classList.add('settled');
});
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(en => {
  if (!en.isIntersecting) return;
  en.target.classList.add('in'); io.unobserve(en.target);
  $$('.bar i', en.target).forEach(b => b.style.width = b.dataset.w + '%');
}), { threshold: .12, rootMargin: '0px 0px -40px 0px' }) : null;
function observe() {
  for (const el of $$('.rv:not(.in)')) io ? io.observe(el) : el.classList.add('in');
  if (!io || RM) $$('.bar i').forEach(b => b.style.width = b.dataset.w + '%');
}

/* home notice: its glow replays on hover and each time it scrolls into view */
const noteFx = el => { el.classList.remove('play'); void el.offsetWidth; el.classList.add('play'); };
const nio = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(en => en.isIntersecting && noteFx(en.target)), { threshold: .9 }) : null;
for (const n of $$('.note')) { n.addEventListener('mouseenter', () => noteFx(n)); nio?.observe(n); }

/* GoatCounter: one view per tab opened (#matches, #players …); it skips localhost on its own */
const gcCount = () => window.goatcounter?.count?.({ path: '/' + (location.hash || '#home'), title: document.title });
document.querySelector('script[data-goatcounter]')?.addEventListener('load', gcCount);

/* ============ router ============ */
const VIEWS = { home: renderHome, matches: renderMatches, standings: renderStandings, clubs: renderClubs, players: renderPlayers, stats: renderStats, music: () => {} };
function route() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'home';
  let v = h, arg;
  if (h.startsWith('club-')) { v = 'club'; arg = h.slice(5); }
  else if (h === 'wildcards') { v = 'players'; pPos = 'W'; pClub = 'all'; pQ = ''; $('#pSearch').value = ''; } // home notice: wildcard cards only
  else if (/^matches-md\d+$/.test(h)) { v = 'matches'; mdSel = h.slice(10); clubSel = 'all'; } // home notice: that matchday's matches
  else if (/^standings-md\d+$/.test(h)) { v = 'standings'; snap = h.slice(12); } // home notice: that matchday's table
  else if (!VIEWS[h]) v = 'home';
  if (modal.classList.contains('open')) closeModal();
  $$('.view').forEach(s => s.classList.toggle('on', s.id === 'v-' + v));
  $$('.menu a').forEach(a => a.classList.toggle('on', a.dataset.v === v || (v === 'club' && a.dataset.v === 'clubs')));
  v === 'club' ? renderClub(arg) : VIEWS[v]();
  const view = $('#v-' + v);
  splitText(view); replaySplits(view); observe();
  document.title = v === 'home' ? 'Winter Derby' : `${v === 'club' ? CLUB[arg]?.name || 'Club' : v[0].toUpperCase() + v.slice(1)} · Winter Derby`;
  $('#menu').classList.remove('open'); $('#burger').setAttribute('aria-expanded', 'false');
  scrollTo({ top: 0, behavior: 'instant' });
  gcCount();
}
addEventListener('hashchange', route);
$('#burger').addEventListener('click', () => { const o = $('#menu').classList.toggle('open'); $('#burger').setAttribute('aria-expanded', o); });

/* footer */
$('#footCrests').innerHTML = L.clubs.map(c => `<a href="#club-${esc(c.id)}" title="${esc(c.name)}">${crest(c.id)}</a>`).join('');
if (window.WD_UPDATED) $('#updated').textContent = 'Results updated ' + new Date(window.WD_UPDATED).toLocaleString('en-GB', { timeZone: TZ, day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) + ' IST.';

/* ============ hero slideshow ============
   Each photo stays fully on screen for HOLD_MS, then the next fades in over FADE_MS (match the .hs transition in style.css).
   Only the next photo is downloaded, a few seconds before its turn; it only advances while Home is on screen.
   Order is random: each visit starts on a random photo, and the order is reshuffled after every HERO_SHUFFLE_EVERY full rounds
   (never the same photo twice in a row at the changeover). */
const HERO_V = 2; // raise this after replacing a photo, so browsers fetch the new one
const HERO_IMGS = [1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14].map(n => `assets/img/${n}.jpg?v=${HERO_V}`);
const HOLD_MS = 10000, FADE_MS = 6000, HERO_SHUFFLE_EVERY = 2;
(() => {
  const bg = $('#heroBg'); if (!bg) return;
  const layers = $$('.hs', bg);
  const shuffle = avoid => {
    const a = HERO_IMGS.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; }
    if (a.length > 1 && a[0] === avoid) [a[0], a[1]] = [a[1], a[0]];
    return a;
  };
  let order = shuffle(), pos = 0, rounds = 0, cur = 0, pre = null, upcoming = null;
  layers[0].style.backgroundImage = `url("${order[0]}")`; // random first photo
  if (RM || HERO_IMGS.length < 2) return;
  const advance = () => { // step to the next photo; at the end of a round start again, reshuffling every HERO_SHUFFLE_EVERY rounds
    if (++pos >= order.length) { pos = 0; if (++rounds % HERO_SHUFFLE_EVERY === 0) order = shuffle(order[order.length - 1]); }
    return order[pos];
  };
  const preload = () => { upcoming = advance(); pre = new Image(); pre.src = upcoming; };
  function next() {
    if (document.hidden || !$('#v-home').classList.contains('on')) return setTimeout(next, 2000); // wait until Home is visible
    const show = () => {
      const nl = layers[1 - cur];
      nl.style.backgroundImage = `url("${upcoming}")`;
      nl.classList.add('on'); layers[cur].classList.remove('on');
      cur = 1 - cur;
      setTimeout(preload, FADE_MS);
      setTimeout(next, FADE_MS + HOLD_MS);
    };
    const skip = () => { preload(); setTimeout(next, 500); }; // missing or broken photo: move on to the one after
    if (pre.complete) return pre.naturalWidth ? show() : skip();
    pre.onload = show; pre.onerror = skip;
  }
  setTimeout(preload, HOLD_MS - 5000);
  setTimeout(next, HOLD_MS);
})();

/* ============ intro ============ */
const intro = $('#intro'), iVid = $('#introVid');
function endIntro() {
  if (intro.hidden) return;
  store.set('wdIntro', '1'); intro.classList.add('out');
  setTimeout(() => { intro.hidden = true; }, 900);
  replaySplits($('#v-home'));
}
const wantIntro = !RM && !store.get('wdIntro') && (!location.hash || location.hash === '#home');
route();
/* intro music: browsers usually block sound until the visitor interacts,
   so try to autoplay, else start on the first tap or the "Sound on" button */
const iAud = $('#introAud'), iSnd = $('#introSnd');
const SND_ON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>';
const SND_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3zm13.6 3 2.7-2.7-1.4-1.4-2.7 2.7-2.7-2.7-1.4 1.4 2.7 2.7-2.7 2.7 1.4 1.4 2.7-2.7 2.7 2.7 1.4-1.4z"/></svg>';
/* after the intro the music fades down to 15% and plays on to the end of the song */
const SND_BG = .15;
let sndMuted = false, sndAfter = false;
const sndSync = () => { const on = !iAud.paused; iSnd.innerHTML = on ? SND_ON + 'Mute' : SND_OFF + 'Sound on'; iSnd.setAttribute('aria-pressed', on); };
const sndPlay = () => iAud.play().catch(() => {});
const sndStop = () => { iAud.pause(); iSnd.hidden = true; }; // background music is over for this visit
function sndDuck() {
  sndAfter = true;
  if (iAud.paused) return sndStop();
  const v0 = iAud.volume, t0 = performance.now();
  const step = t => { const k = Math.min(1, (t - t0) / 1500); iAud.volume = v0 + (SND_BG - v0) * k; if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
['play', 'pause'].forEach(e => iAud.addEventListener(e, sndSync));
iAud.addEventListener('ended', sndStop);
iSnd.addEventListener('click', e => {
  e.stopPropagation(); sndMuted = !iAud.paused;
  if (sndMuted) return iAud.pause();
  if (sndAfter) iAud.volume = SND_BG;
  sndPlay();
});
intro.addEventListener('pointerdown', e => { if (!sndAfter && !sndMuted && iAud.paused && !e.target.closest('button')) sndPlay(); });
sndSync();

if (wantIntro) {
  intro.hidden = false; document.body.style.overflow = 'hidden';
  iSnd.hidden = false; iAud.volume = .8; sndPlay();
  let over = false;
  const done = () => { if (over) return; over = true; document.body.style.overflow = ''; sndDuck(); endIntro(); };
  iVid.addEventListener('ended', done);
  iVid.addEventListener('timeupdate', () => { if (iVid.currentTime > 6.6) done(); });
  $('#skip').addEventListener('click', done);
  iVid.play().catch(done);
  setTimeout(done, 11000);
}

/* ============ music: theme song players (one plays at a time) ============ */
(() => {
  const cards = $$('.theme'), fmt = s => isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00';
  const ICON = { play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>', pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>' };
  cards.forEach(card => {
    const a = $('audio', card), play = $('.tp-play', card), seek = $('.tp-seek', card), cur = $('.tp-cur', card), name = $('h2', card).textContent;
    const go = () => { sndStop(); cards.forEach(c => c !== card && $('audio', c).pause()); a.play().catch(() => {}); };
    const sync = () => { const on = !a.paused; play.innerHTML = on ? ICON.pause : ICON.play; play.setAttribute('aria-label', (on ? 'Pause ' : 'Play ') + name); card.classList.toggle('playing', on); };
    play.addEventListener('click', () => a.paused ? go() : a.pause());
    $('.tp-back', card).addEventListener('click', () => { a.currentTime = Math.max(0, a.currentTime - 10); });
    $('.tp-restart', card).addEventListener('click', () => { a.currentTime = 0; go(); });
    let dragging = false;
    seek.addEventListener('input', () => { dragging = true; cur.textContent = fmt(seek.value / 100 * a.duration); });
    seek.addEventListener('change', () => { if (isFinite(a.duration)) a.currentTime = seek.value / 100 * a.duration; dragging = false; });
    a.addEventListener('loadedmetadata', () => { $('.tp-dur', card).textContent = fmt(a.duration); });
    a.addEventListener('timeupdate', () => { if (dragging) return; cur.textContent = fmt(a.currentTime); if (a.duration) seek.value = a.currentTime / a.duration * 100; });
    ['play', 'pause', 'ended'].forEach(e => a.addEventListener(e, sync));
  });
})();

/* ============ snow ============ */
(() => {
  const cv = $('#snow'); if (RM || !cv.getContext) { cv.remove(); return; }
  const cx = cv.getContext('2d'); let W, H, F = [];
  const size = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; const n = Math.min(90, Math.round(W * H / 22000)); F = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.8 + .4, s: Math.random() * .5 + .2, w: Math.random() * 6.28, g: Math.random() < .12 })); };
  size(); addEventListener('resize', size);
  const loop = () => {
    if (!document.hidden) {
      cx.clearRect(0, 0, W, H);
      for (const f of F) {
        f.y += f.s; f.w += .01; f.x += Math.sin(f.w) * .3;
        if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; }
        cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.28);
        cx.fillStyle = f.g ? 'rgba(80,242,121,.8)' : 'rgba(242,242,242,.55)'; cx.fill();
      }
    }
    requestAnimationFrame(loop);
  };
  loop();
})();
}
