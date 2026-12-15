-- Lifetime website visit counter (Cloudflare D1).
--
-- One row per counted visitor session. A session is counted the first time a
-- visitor session reaches the site and keeps its number for the rest of that
-- session, so reloads, React rerenders, and client-side route changes never add
-- another visit. `session_id` is the primary key, which also makes a repeated
-- count request for the same session a no-op.

CREATE TABLE IF NOT EXISTS visits (
  session_id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
