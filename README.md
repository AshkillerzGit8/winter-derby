# Winter Derby · Season 1 website

Static site for the A.F.A Winter Derby: matches, live standings, clubs, players and stats.
No build step, no server: it runs on GitHub Pages as plain HTML/CSS/JS.

```
index.html          the site (Home · Matches · Standings · Clubs · Players · Stats)
admin.html          match admin: enter results and publish them
data/league.js      clubs, crests, colours, captains, squads, positions
data/matches.js     fixtures + results  ← the only file that changes each session
js/app.js           works out standings and every stat from matches.js
css/style.css       Winter Derby dark theme
assets/             crests, logo, intro video, fonts, backgrounds
```

## 1. Put it on GitHub Pages (once)

1. On GitHub, create a new public repository, e.g. `winter-derby`.
2. Click **Add file → Upload files** and drag in **everything inside this folder**
   (including the hidden `.nojekyll` file), then **Commit changes**.
3. Go to **Settings → Pages**. Under *Build and deployment* pick
   **Deploy from a branch**, branch `main`, folder `/ (root)`, and **Save**.
4. After a minute the site is live at `https://<your-username>.github.io/winter-derby/`.
5. Custom domain (this site): a GoDaddy CNAME record `winterderby` → `ashkillerzgit8.github.io`,
   and **Settings → Pages → Custom domain** set to `winterderby.ashkillerz.com` (that is what the `CNAME` file is).
   The live site is `https://winterderby.ashkillerz.com/`; the old github.io address redirects there.

## 2. Update results after every session

### Option A: Match admin (phone or laptop)

1. One time only: make a token. GitHub → **Settings → Developer settings →
   Personal access tokens → Fine-grained tokens → Generate new token**.
   Repository access: *Only select repositories* → `winter-derby`.
   Permissions: **Contents → Read and write**. Copy the token.
2. Open `https://winterderby.ashkillerz.com/admin.html` (bookmark it: it is not linked from the site).
3. The page is locked. Paste your token and press **Unlock**. The page asks GitHub who owns the token and
   only opens for the `AshkillerzGit8` account. The token is then remembered in that browser only;
   press **Lock** (top right) to remove it, for example on a shared computer.
4. Pick a match on the left and enter:
   * the score, or add goals with **+ Goal** (scorer, assist, minute, own goal); the score follows the goals
   * **Live** during a match, **Full time** when it ends
   * cards, man of the match, and the goalkeeper if someone other than the squad GK played in goal
5. Press **Publish to GitHub**. The site rebuilds in about a minute.
   Standings, form, position chart, club stats, player cards and leaderboards all update on their own.

Edits are kept in the browser until you publish, so you can enter goals live during the session
and publish at the end. If you switch devices, press **Pull latest from GitHub** first.

### Option B: by hand

Use **Download matches.js** in the admin and upload it to the `data` folder
on GitHub, replacing the old file. Or edit `data/matches.js` directly on GitHub: each match line has
`status`, `score`, `goals`, `cards` and `motm` (the format is explained at the top of the file).

## 3. Other changes

* **Matchday 2 and 3 order**: only Matchday 1's order is confirmed (from the Matchday post).
  MD2 and MD3 use the same six pairings in the same time slots and show *Order TBC*.
  When the real schedule is out, change home, away and kick-off in the admin's **Fixture** section
  and untick *Order to be confirmed*.
* **Squad changes / guest players** (e.g. Leon or Sumedh): add a line to `players` in
  `data/league.js` with an `id`, `name`, `club`, `pos` (G, D, M, A) and `element`
  (earth, water, fire, air, snow).
* **One-off line-ups**: by default every squad player gets an appearance in each of their club's
  matches. To record who actually played, add `"lineups": {"home": [ids], "away": [ids]}` to a match.
* **Intro video**: plays once per visit on the home page and can be skipped. Files are in `assets/video/`.

## 4. Preview on your computer

Double-click `index.html`. Everything works offline because the data is in `.js` files.
