# Endless Shooter (v3.0) · ZENON Games

Run locally: open index.html in a browser (or `npx serve .`).

## Menus
Home bottom bar: STORE, ARMORY (gun skins + artifact skins), WARDROBE (costumes + outfits), QUESTS, LEADERBOARD. Tap your profile (top-left) to edit your name.

## Online leaderboard (Cloudflare Worker + D1)
Seasons last **2 days** (UTC). When a season ends, the top 10 go to the **Hall of Fame** and rewards are created:
- #1: Season Champion: 50,000 💎 + exclusive outfit "Season Champion" + exclusive gun effect "Champion Gold" (only this one player gets it)
- #2-5: Season Elite: 20,000 💎 + exclusive outfit "Season Elite" + gun effect "Elite Silver" (only these players)
- #6-10: 8,000 💎 bonus
- everyone else who scored: 1,000 💎
Winners also get a 👑 / ⭐ next to their name on future leaderboards. Players claim rewards in the Leaderboard screen.

Deploy (one time), inside the `worker` folder:
1. `npm i -g wrangler` and `wrangler login`
2. `wrangler d1 create endless-shooter` and paste the printed `database_id` into `wrangler.toml`
3. `wrangler d1 execute endless-shooter --remote --file=schema.sql`
4. `wrangler secret put RUN_SECRET` (type any long random text)
5. `wrangler deploy` (prints your Worker URL)
6. Put the URL in `config.js`: `window.LEADERBOARD_URL='https://endless-shooter-api.YOURNAME.workers.dev';`
7. Optional: set `ALLOWED_ORIGIN` in `wrangler.toml` to your GitHub Pages address.
Change season length / rewards at the top of `worker/index.js` (SEASON_MS, REWARD).
Anti-cheat: each run gets a signed token; the server checks run time and a maximum score per second, and every token works once. A determined cheater can still fake a game client, so treat it as a fair-play guard, not a guarantee.

## Controls
WASD / arrows or drag to move. Guns auto-aim and auto-fire. Space / JUMP = jump. G / THROW = throw explosive, Q / swap = change type. R / RAPID = rapid fire. P / pause = pause.

## Skins
- Gun skins and costumes (Heroic..Grand) unlock by best score.
- Artifact gun skins (Store, high prices) have real powers: Spark Coil, Inferno Evo, Frost Shard, Blast Core, Storm Arc, Blood Fang, Void Relic, Solar Relic.
- Outfits (Store): Ninja, Knight, Pyro, Cyber Overlord.
- Season exclusives (leaderboard only): Season Champion + Champion Gold, Season Elite + Elite Silver.
Prices: TH[].cost, EFX[].price, OUT[].price, diamond drops GR at the top of game.js.

## Publish on GitHub Pages + Google Search Console
1. Create a GitHub repo, upload all files, Settings > Pages > deploy from `main` / root.
2. Replace the placeholder URL (index.html, sitemap.xml, robots.txt):
   `sed -i 's#https://YOUR-USERNAME.github.io/endless-shooter/#https://REAL-URL/#g' index.html sitemap.xml robots.txt`
3. Search Console > Add property > verify (paste the tag in index.html, commented line in <head>, or upload the HTML file Google gives you).
4. Submit `sitemap.xml`, then URL Inspection > Request indexing.
Brand: logo.png is shown on the home screen and used for the favicon files.
