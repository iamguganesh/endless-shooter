-- Run once:  wrangler d1 execute endless-shooter --remote --file=schema.sql
CREATE TABLE IF NOT EXISTS scores(
  season INTEGER NOT NULL, pid TEXT NOT NULL, name TEXT NOT NULL,
  score INTEGER NOT NULL, ts INTEGER NOT NULL,
  PRIMARY KEY(season, pid));
CREATE INDEX IF NOT EXISTS idx_scores_rank ON scores(season, score DESC, ts ASC);
CREATE TABLE IF NOT EXISTS winners(
  season INTEGER NOT NULL, rank INTEGER NOT NULL, pid TEXT NOT NULL,
  name TEXT NOT NULL, score INTEGER NOT NULL,
  PRIMARY KEY(season, rank));
CREATE TABLE IF NOT EXISTS rewards(
  pid TEXT NOT NULL, season INTEGER NOT NULL, kind TEXT NOT NULL,
  rank INTEGER NOT NULL, diamonds INTEGER NOT NULL, claimed INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(pid, season));
CREATE INDEX IF NOT EXISTS idx_rewards_kind ON rewards(kind, pid);
CREATE TABLE IF NOT EXISTS seasons_done(season INTEGER PRIMARY KEY);
CREATE TABLE IF NOT EXISTS used_tokens(nonce TEXT PRIMARY KEY, ts INTEGER NOT NULL);
