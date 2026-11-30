-- 班級：老師在老師頁面建立，學生輸入班級代碼才會上傳成績與作答紀錄
CREATE TABLE IF NOT EXISTS classes (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 成績（每個班級各自的排行榜）
CREATE TABLE IF NOT EXISTS scores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cls TEXT NOT NULL,
  name TEXT NOT NULL,
  score INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_scores_cls ON scores(cls, score DESC);

-- 作答紀錄：每個班級、每位玩家、每種標點累計答對(ok)/答錯(ng)次數
CREATE TABLE IF NOT EXISTS answer_stats (
  cls TEXT NOT NULL,
  name TEXT NOT NULL,
  punct TEXT NOT NULL,
  ok INTEGER NOT NULL DEFAULT 0,
  ng INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (cls, name, punct)
);

-- 老師帳號：第一次進入老師頁面的人設定密碼（只存雜湊，不存明碼）
CREATE TABLE IF NOT EXISTS teacher_auth (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  salt TEXT NOT NULL,
  hash TEXT NOT NULL,
  fails INTEGER NOT NULL DEFAULT 0,
  locked_until INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS teacher_sessions (
  token TEXT PRIMARY KEY,
  expires INTEGER NOT NULL
);
