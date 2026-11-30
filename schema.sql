CREATE TABLE IF NOT EXISTS scores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  score INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_scores_score ON scores(score DESC);

-- 作答紀錄：每位玩家、每種標點累計答對(ok)/答錯(ng)次數
CREATE TABLE IF NOT EXISTS answer_stats (
  name TEXT NOT NULL,
  punct TEXT NOT NULL,
  ok INTEGER NOT NULL DEFAULT 0,
  ng INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (name, punct)
);
