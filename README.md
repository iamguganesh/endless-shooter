# Endless Shooter (v0.3)
Run: open index.html in a browser (or `npx serve .`).

Home screen: TAP TO PLAY, Leaderboard, Achievements, Locker (gun skins + costumes), Shop (explosives), Sound.
Controls: WASD / arrows or drag on screen to move. Guns auto-aim and auto-fire.
Space / JUMP = jump. G or THROW = throw explosive, Q or swap button = change type. R / RAPID = rapid fire. P / pause button = pause.
Cores (◆) are earned from kills, bosses and achievements; spend them in the Shop on explosives.
Skins and costumes unlock by best score (Heroic 0, Epic 1000, Legendary 3000, Mythic 6000, Grand 10000).
Online leaderboard: `cd worker`, create a KV namespace, put its id in wrangler.toml, `npx wrangler deploy`, then set the Worker URL in config.js.
