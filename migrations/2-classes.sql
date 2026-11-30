-- 從「公開排行榜」改成「班級代碼」：舊的 scores / answer_stats 沒有班級欄位，且只有測試資料，直接重建。
-- 只在從舊版升級時執行一次（全新安裝直接執行 schema.sql 即可）。
DROP TABLE IF EXISTS scores;
DROP TABLE IF EXISTS answer_stats;
