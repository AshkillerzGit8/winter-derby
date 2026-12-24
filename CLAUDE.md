# Winter Derby website: instructions for Claude Code

This folder is the Winter Derby Season 1 website (A.F.A, a free, friendly 4-club league).
It is a static site hosted on **GitHub Pages**. Pushing to `main` puts changes live in about a minute.
There is no build step and no package.json. Do not add frameworks, bundlers or dependencies.

## File map
| File | What it is | Edit? |
|---|---|---|
| `data/matches.js` | All 18 fixtures and results | **Yes: after every session** |
| `data/league.js` | Clubs, crests, colours, captains, players, positions | Only for squad or club changes |
| `index.html`, `css/style.css`, `js/app.js` | Site UI. Standings and all stats are worked out from the data files | Only when Ash asks for design or feature changes |
| `admin.html` | Browser admin that Ash can also use to publish results | Rarely |
| `tools/check.js` | Data validator | Run it. Only change it with a data-format change |
| `assets/` | Crests (SVG), logo, intro video, fonts, backgrounds | Add files only when asked |

Visitor counts: GoatCounter (script in `index.html`, one view per tab via `gcCount()` in app.js). Dashboard: https://winterderby.goatcounter.com. It is the only outside script; add no others.

## Updating results (the main job)

When Ash gives match results in any form ("FRU 2-1 NPF, Shubh scored 2, Harsh assisted one, Chaitanya for NPF, MOTM Shubh"):

1. `git pull` first, because Ash may also have published from `admin.html`.
2. Find the match in `data/matches.js` by matchday and the two clubs. Use the match id table below.
   If the clubs are listed the other way round from the file, keep the file's home/away and map the score to the right sides.
3. Set `"status": "finished"` (or `"live"` if he says it's still going), set `"score"`, and fill `goals`, `cards` and `motm`.
4. Set `window.WD_UPDATED` to the current time as an ISO string, e.g. `"2026-12-10T17:05:00.000Z"`.
5. Run `node tools/check.js`. It must print `✓ Data OK`. Fix any problem it lists.
6. Commit and push: `git add -A && git commit -m "Results: MD1 FRU 2-1 NPF" && git push`.
7. Reply with a short summary of what changed (scores, scorers) and the live URL. Mention anything you guessed.

Keep each match on **one line** of JSON, as the file does now. Don't reformat the file. Keep the header comment.

### Match object
```json
{"id":"md1-1","md":1,"kickoff":"2026-12-10T21:00:00+05:30","home":"frost-united","away":"north-pole-fc",
 "status":"finished","score":{"home":2,"away":1},
 "goals":[{"team":"home","player":"shubh","assist":"harsh","min":3,"og":false},
          {"team":"away","player":"chaitanya","assist":null,"min":null,"og":false}],
 "cards":[{"player":"dhruv","type":"Y","min":8}],
 "motm":"shubh"}
```
Rules:
- `team` is the side the goal **counts for** ("home"/"away"). For an own goal: `"og": true`, `team` is the side that benefits, and `player` is the defender from the **other** club.
- If goals are listed, the score must equal the count of goals per side. If Ash gives only a score with no scorers, set `score` and leave `goals: []`.
- `min` is optional (`null` if unknown). `assist` is `null` if none.
- `cards`: `type` is `"Y"` or `"R"`. `motm`: one player id or `null`.
- Optional `"gk": {"home":"<id>","away":"<id>"}` when someone other than the squad goalkeeper played in goal (clean sheets go to the keeper).
- Optional `"lineups": {"home":[ids],"away":[ids]}` when Ash says who actually played. Without it, every squad player gets an appearance.
- `"provisional": true` means the fixture order isn't confirmed. Remove it once Ash confirms the order or the match is played.

### Club ids
| id | Club | Short |
|---|---|---|
| `merry-mavricks` | Merry Mavricks | MMV |
| `grinchester-city` | Grinchester City | GRC |
| `frost-united` | Frost United | FRU |
| `north-pole-fc` | North Pole FC | NPF |

### Player ids (pos: G goalkeeper · D defender · M midfielder · A attacker; (C) = captain)
- **Merry Mavricks:** `vedant` A · `neel` M (C) · `rohan` A · `bhailu` D · `horace` G · `nihar` D (sub) · `leon` A · `sumedh` A (wildcard from 16 Dec, moved from North Pole FC)
- **Grinchester City:** `kartikey` D · `pratyakssh` A · `abhishek` M · `ashish` M (C) · `jay` G
- **Frost United:** `shubh` A · `dipanshu` G (C) · `anuraag` A · `harsh` M · `dhruv` D
- **North Pole FC:** `chaitanya` A · `aaditya` M (C) · `shourya` A (inactive) · `sharvil` D · `laksh` G · `manav` A (sub) · `parshv` A (wildcard from 11 Dec)

Spelling variants Ash may use: Pratyaksh → `pratyakssh`, Horase → `horace`, Anurag → `anuraag`, Shravil → `sharvil`, Aditya → `aaditya`.
If a name doesn't match anyone, **ask**. Don't guess between two players.

### Match ids (kick-offs IST, all three matchdays confirmed)
| MD1 · Thu 10 Dec | MD2 · Tue 15 Dec | MD3 · Wed 23 Dec |
|---|---|---|
| `md1-1` 9:00 FRU v NPF | `md2-1` 9:00 GRC v MMV | `md3-1` 9:00 FRU v MMV |
| `md1-2` 9:15 NPF v MMV | `md2-2` 9:15 NPF v GRC | `md3-2` 9:15 MMV v NPF |
| `md1-3` 9:30 GRC v FRU | `md2-3` 9:30 MMV v FRU | `md3-3` 9:30 GRC v NPF |
| `md1-4` 9:45 FRU v MMV | `md2-4` 9:45 MMV v NPF | `md3-4` 9:45 MMV v GRC |
| `md1-5` 10:00 GRC v NPF | `md2-5` 10:00 FRU v GRC | `md3-5` 10:00 NPF v FRU |
| `md1-6` 10:15 MMV v GRC | `md2-6` 10:15 NPF v FRU | `md3-6` 10:15 GRC v FRU |

If `data/matches.js` differs from this table (Ash may have re-ordered fixtures), **the file wins**.
If Ash changes the schedule, update `home`, `away` and `kickoff`. Keep the ids.

## Squad changes
Add or edit players in `data/league.js` → `players`:
`{ "id": "leon", "name": "Leon", "club": "merry-mavricks", "pos": "A", "element": "snow" }`
Elements: earth, water, fire, air, snow. Ids are lowercase, with no spaces, and never change once used in a match.
Captains are set per club (`captain: "<player id>"`).

Timed signings: add `entry: "2026-12-11T00:00:00+05:30"` and the player stays hidden on the site until then
(page reloads itself if left open). Without `lineups`, they only get appearances for matches after `entry`.
`wildcard: true` shows the WINTER WILDCARD label and the ice hover effect.
`inactive: true` takes a player off the club page, the admin squad lists and default lineups, but keeps them on the Players tab and in the data (Shourya, kept for a later move). Remove the flag to bring them back.
`hidden: true` takes a player off the Players tab and their club's squad list only. Their stats, lineups, sub lines and match events still count and still show on match pages and leaderboards (no one at the moment). Remove the flag to show them again.

Substitutions live in `data/league.js` → `subs`, one line per matchday swap: `{ md: 2, in: "leon", out: "rohan" }`.
`in` plays that matchday for `out`'s club (so Jay counts for Frost United on MD3 while his club stays Grinchester City).
A player listed as `in` for their own club (a bench player) only gets appearances on the matchdays they are listed for; a player lent to another club for one matchday keeps their normal appearances elsewhere. `out` sits out that matchday only. A line with no `in` (`{ md: 3, out: "shourya" }`) just sits a player out.
`{ md: 2, back: "vedant" }` gives a regular returning that matchday the SUB + green triangle (appearances unchanged). Add `from: "<ISO time>"` to any sub line to keep it off the site until then.
If the squad goalkeeper is subbed out, the player coming in gets the clean sheet. `lineups` in a match still overrides all of this.
The site shows SUB + a green triangle on the player coming in and a red triangle on the one going out,
from the day after the previous matchday until midnight at the end of the day after this one.
Goals, assists, cards and MOTM by a sub count for the club they played for that matchday (check.js knows this).

## Design rules (if asked to change the look)
- Dark Winter Derby palette: `#0D090D` ground, `#50F279` neon green, `#38A654` / `#2C733D` greens, `#F2F2F2` text, grey `#8C8C8F` for "DERBY", gold `#F2C84B` for captain and MOTM.
- Page background (`.ambient` in style.css): a green "floodlight" wash lit at the top of the page that fades light → dark down to the `#0D090D` ground (scrolls with the page). The home hero photo has a matching green tint and fades into it. The home hero is one centred column (A.F.A PRESENTS, WINTER DERBY on one line, two lines on phones, meta, buttons, notice); there is no hero video any more.
- Matchday 3 is shown on the site as **THE FINALE** (`label` and `short` on matchday 3 in `data/league.js` → `season.matchdays`). Other matchdays show as MD1, MD2. Data and match ids still use md 3.
- Fonts are self-hosted in `assets/fonts`: Teko (display), Barlow Condensed (labels), Barlow (text). The home champions notice also uses Cinzel Decorative (CHAMPIONS, gold) and Mountains of Christmas (the "Grinch" club name).
- Routing is hash-based (`#matches`, `#club-frost-united` …) so it works on GitHub Pages and from a double-clicked file.
- Escape any data before it goes into HTML (`esc()` in app.js).

## Checks before every push
1. `node tools/check.js` passes.
2. For UI changes, open `index.html` in a browser and check there are no console errors.
   After changing `css/style.css` or `js/app.js`, raise the `?v=` on their links in `index.html` (e.g. `?v=20261224` → today's date) so visitors don't get an old cached copy.
3. Never commit tokens, `.env` files or anything from outside this folder.
