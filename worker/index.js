// Endless Shooter leaderboard API - Cloudflare Worker + D1
// Seasons last 2 days (UTC). When a season ends the top 10 are saved to the Hall of Fame and
// rewards are created: #1 Champion (exclusive), #2-5 Elite (exclusive), #6-10 bonus, everyone else participation.
const SEASON_MS = 2 * 24 * 60 * 60 * 1000;
const REWARD = { champion: 50000, elite: 20000, bonus: 8000, participant: 1000 }; // diamonds
const MAX_SCORE_PER_SEC = 450, MAX_RUN_SEC = 6 * 3600;

const seasonOf = ms => Math.floor(ms / SEASON_MS);
const seasonInfo = now => { const id = seasonOf(now); return { id, startsAt: id * SEASON_MS, endsAt: (id + 1) * SEASON_MS, now }; };
const cleanName = n => String(n || '').replace(/[\u0000-\u001f<>&"']/g, '').trim().slice(0, 12) || 'Player';
const validPid = p => typeof p === 'string' && /^[A-Za-z0-9_-]{8,64}$/.test(p);

const json = (env, data, status = 200) => new Response(JSON.stringify(data), { status, headers: {
  'content-type': 'application/json', 'cache-control': 'no-store',
  'access-control-allow-origin': env.ALLOWED_ORIGIN || '*',
  'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'GET,POST,OPTIONS' } });

async function sign(secret, msg) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(msg));
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, '0')).join('');
}
async function makeToken(env) {
  const body = Date.now() + '.' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
  return body + '.' + await sign(env.RUN_SECRET, body);
}
async function readToken(env, tok) {
  const p = String(tok || '').split('.');
  if (p.length !== 3) return null;
  if (await sign(env.RUN_SECRET, p[0] + '.' + p[1]) !== p[2]) return null;
  return { iat: +p[0], nonce: p[1] };
}

// Close every finished season that has scores but is not closed yet.
async function finalize(env) {
  const cur = seasonOf(Date.now());
  const { results } = await env.DB.prepare('SELECT DISTINCT season FROM scores WHERE season < ? AND season NOT IN (SELECT season FROM seasons_done)').bind(cur).all();
  for (const { season } of results) {
    const top = (await env.DB.prepare('SELECT pid,name,score FROM scores WHERE season=? AND score>0 ORDER BY score DESC, ts ASC LIMIT 10').bind(season).all()).results;
    const st = [];
    top.forEach((r, i) => {
      const rank = i + 1, kind = rank === 1 ? 'champion' : rank <= 5 ? 'elite' : 'bonus';
      st.push(env.DB.prepare('INSERT OR IGNORE INTO winners(season,rank,pid,name,score) VALUES(?,?,?,?,?)').bind(season, rank, r.pid, r.name, r.score));
      st.push(env.DB.prepare('INSERT OR IGNORE INTO rewards(pid,season,kind,rank,diamonds,claimed) VALUES(?,?,?,?,?,0)').bind(r.pid, season, kind, rank, REWARD[kind]));
    });
    st.push(env.DB.prepare("INSERT OR IGNORE INTO rewards(pid,season,kind,rank,diamonds,claimed) SELECT pid,season,'participant',0,?,0 FROM scores WHERE season=? AND score>0").bind(REWARD.participant, season));
    st.push(env.DB.prepare('INSERT OR IGNORE INTO seasons_done(season) VALUES(?)').bind(season));
    await env.DB.batch(st);
  }
}

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return json(env, {});
    if (!env.RUN_SECRET) return json(env, { ok: false, error: 'RUN_SECRET is not set' }, 500);
    const url = new URL(req.url), path = url.pathname.replace(/\/+$/, '') || '/', DB = env.DB;
    try {
      if (path === '/') return json(env, { name: 'Endless Shooter API', season: seasonInfo(Date.now()) });

      if (path === '/run/start' && req.method === 'POST') return json(env, { token: await makeToken(env) });

      if (path === '/score' && req.method === 'POST') {
        const b = await req.json().catch(() => null), now = Date.now();
        if (!b || !validPid(b.pid)) return json(env, { ok: false, error: 'bad request' }, 400);
        const score = Math.floor(+b.score), t = Math.floor(+b.t), name = cleanName(b.name);
        if (!(score >= 0 && score <= 5e6) || !(t >= 1 && t <= 86400)) return json(env, { ok: false, error: 'bad values' }, 400);
        const tk = await readToken(env, b.token);
        if (!tk) return json(env, { ok: false, error: 'bad token' }, 400);
        const elapsed = (now - tk.iat) / 1000;
        if (elapsed > MAX_RUN_SEC || t > elapsed + 3) return json(env, { ok: false, error: 'time mismatch' }, 400);
        if (score > t * MAX_SCORE_PER_SEC + 600) return json(env, { ok: false, error: 'score too high' }, 400);
        const used = await DB.prepare('INSERT OR IGNORE INTO used_tokens(nonce,ts) VALUES(?,?)').bind(tk.nonce, now).run();
        if (!used.meta.changes) return json(env, { ok: false, error: 'token already used' }, 400);
        const sid = seasonOf(now);
        await DB.prepare('INSERT INTO scores(season,pid,name,score,ts) VALUES(?,?,?,?,?) ON CONFLICT(season,pid) DO UPDATE SET name=excluded.name, ts=CASE WHEN excluded.score>score THEN excluded.ts ELSE ts END, score=MAX(score,excluded.score)').bind(sid, b.pid, name, score, now).run();
        const me = await DB.prepare('SELECT score FROM scores WHERE season=? AND pid=?').bind(sid, b.pid).first();
        const r = await DB.prepare('SELECT COUNT(*) c FROM scores WHERE season=? AND score>?').bind(sid, me.score).first();
        return json(env, { ok: true, rank: r.c + 1, best: me.score, season: seasonInfo(now) });
      }

      if (path === '/top') {
        await finalize(env);
        const now = Date.now(), sid = seasonOf(now), pid = url.searchParams.get('pid'), limit = Math.min(50, +url.searchParams.get('limit') || 20);
        const rows = (await DB.prepare('SELECT pid,name,score FROM scores WHERE season=? AND score>0 ORDER BY score DESC, ts ASC LIMIT ?').bind(sid, limit).all()).results;
        const badge = {};
        if (rows.length) {
          const q = await DB.prepare(`SELECT pid,kind FROM rewards WHERE kind IN ('champion','elite') AND pid IN (${rows.map(() => '?').join(',')})`).bind(...rows.map(r => r.pid)).all();
          for (const x of q.results) if (x.kind === 'champion' || !badge[x.pid]) badge[x.pid] = x.kind;
        }
        let you = null;
        if (validPid(pid)) {
          const me = await DB.prepare('SELECT score FROM scores WHERE season=? AND pid=?').bind(sid, pid).first();
          if (me) you = { score: me.score, rank: (await DB.prepare('SELECT COUNT(*) c FROM scores WHERE season=? AND score>?').bind(sid, me.score).first()).c + 1 };
        }
        return json(env, { season: seasonInfo(now), rows: rows.map((r, i) => ({ rank: i + 1, name: r.name, score: r.score, me: r.pid === pid, badge: badge[r.pid] || null })), you });
      }

      if (path === '/winners') {
        await finalize(env);
        const limit = Math.min(30, +url.searchParams.get('limit') || 10);
        const ids = (await DB.prepare('SELECT DISTINCT season FROM winners ORDER BY season DESC LIMIT ?').bind(limit).all()).results.map(r => r.season);
        if (!ids.length) return json(env, { seasons: [] });
        const rows = (await DB.prepare(`SELECT season,rank,name,score FROM winners WHERE rank<=5 AND season IN (${ids.map(() => '?').join(',')}) ORDER BY season DESC, rank ASC`).bind(...ids).all()).results;
        return json(env, { seasons: ids.map(s => ({ season: s, endsAt: (s + 1) * SEASON_MS, top: rows.filter(r => r.season === s).map(r => ({ rank: r.rank, name: r.name, score: r.score })) })) });
      }

      if (path === '/rewards') {
        await finalize(env);
        const pid = url.searchParams.get('pid');
        if (!validPid(pid)) return json(env, { rewards: [] });
        const r = await DB.prepare('SELECT season,kind,rank,diamonds FROM rewards WHERE pid=? AND claimed=0 ORDER BY season').bind(pid).all();
        return json(env, { rewards: r.results });
      }

      if (path === '/claim' && req.method === 'POST') {
        const b = await req.json().catch(() => null);
        if (!b || !validPid(b.pid)) return json(env, { ok: false }, 400);
        const r = await DB.prepare('UPDATE rewards SET claimed=1 WHERE pid=? AND season=? AND claimed=0 RETURNING season,kind,rank,diamonds').bind(b.pid, Math.floor(+b.season)).first();
        return json(env, r ? { ok: true, reward: r } : { ok: false });
      }
      return json(env, { error: 'not found' }, 404);
    } catch (e) {
      return json(env, { ok: false, error: 'server error' }, 500);
    }
  },
  async scheduled(event, env, ctx) {
    ctx.waitUntil((async () => {
      await finalize(env);
      await env.DB.prepare('DELETE FROM used_tokens WHERE ts < ?').bind(Date.now() - 86400000).run();
    })());
  }
};
