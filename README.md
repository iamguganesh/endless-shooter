# Endless Shooter (v2.1) by K.G. ZENON · ZENON Games

Run locally: open index.html in a browser (or `npx serve .`).

## Menus
Home bottom bar: STORE, ARMORY (gun skins + artifact skins), WARDROBE (costumes + outfits), QUESTS, RANKS. Tap your profile (top-left) to edit your name.

## Gun skins
- Gun Skins (Heroic..Grand): earned by best score, change the gun's accent color and give perks (Epic rapid fire, Legendary shield, Mythic double damage).
- Artifact Skins (Store, very high price, higher ones need a best score): real powers
  - Spark Coil: 15% of hits arc to a nearby enemy
  - Inferno Evo: hits burn enemies for 3s
  - Frost Shard: 20% chance to freeze
  - Blast Core: every hit splashes nearby enemies
  - Storm Arc: lightning chains to 3 enemies
  - Blood Fang: every kill heals 2 HP
  - Void Relic (Grand): every 12th shot opens a black hole
  - Solar Relic (Grand): every 10th shot is a 3x piercing solar beam
## Costumes
Score costumes (Heroic..Grand) and Store outfits: Ninja (+20% speed), Knight (+40 HP), Pyro (fire aura), Cyber Overlord (diamond magnet x2, +20% damage).
Prices: edit TH[].cost, EFX[].price, OUT[].price and GR (diamond drop ranges) at the top of game.js.

## Publish on GitHub Pages + Google Search Console
1. Create a GitHub repo (e.g. `endless-shooter`), upload all files, Settings > Pages > deploy from `main` / root.
2. Replace the placeholder URL everywhere (index.html, sitemap.xml, robots.txt). Example:
   `sed -i 's#https://YOUR-USERNAME.github.io/endless-shooter/#https://REAL-URL/#g' index.html sitemap.xml robots.txt`
3. Google Search Console > Add property (URL prefix) > verify: paste the google-site-verification tag into index.html (commented line in <head>) or upload the HTML file Google gives you.
4. Search Console > Sitemaps > submit `sitemap.xml`, then URL Inspection > Request indexing.
5. Keep the names consistent: "K.G. ZENON", "ZENON Games", "Endless Shooter". Link to the game from your GitHub profile/README, social pages and anywhere else you publish. Indexing takes days to weeks, and ranking for a name like "ZENON games" depends on competition, so no one can promise a position.

Online leaderboard: `cd worker`, create a KV namespace, put its id in wrangler.toml, `npx wrangler deploy`, then set the Worker URL in config.js.
