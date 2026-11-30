# 標點符號大冒險 (Punctuation Pixel Quest)

給國小高年級的橫向捲軸平台遊戲。Cloudflare Pages + Pages Functions + D1。

- `public/index.html`　遊戲（單一檔案，Canvas）
- `public/teacher.html`　老師頁面（作答紀錄）
- `functions/api/scores.js`　排行榜
- `functions/api/answers.js`　作答紀錄
- `functions/api/teacher.js`、`functions/_lib/auth.js`　老師註冊／登入
- `schema.sql`　資料表（`migrations/` 是從舊版升級用的）
- `tools/subset-font.py`　產生 `public/fonts/` 內建字體（Noto Sans TC，OFL 授權，見 `public/fonts/OFL.txt`）

## 部署
```
npx wrangler d1 execute punctuation-quest-db --remote --file=schema.sql
npx wrangler pages deploy public --project-name punctuation-pixel-quest --branch main
```

## 老師密碼
第一位開啟 `/teacher.html` 的人設定密碼，之後用該密碼登入。
忘記密碼時，由管理者執行下面指令，再重新註冊：
```
npx wrangler d1 execute punctuation-quest-db --remote --command "DELETE FROM teacher_auth; DELETE FROM teacher_sessions"
```

## 班級代碼（學生隱私）
- 老師在老師頁面建立班級，系統產生 5 碼代碼與學生連結（`/?c=代碼`）。
- 學生輸入代碼＋座號／暱稱才會上傳成績與作答紀錄；沒有代碼只能練習，什麼都不會上傳。
- 排行榜只顯示同一班的前 10 名。刪除班級會連同成績與作答紀錄一起刪除。

## 字體
字體已內建（`public/fonts/`），不再連到 Google。新增了新的中文字後，執行：
```
python tools/subset-font.py NotoSansTC[wght].ttf
```
沒收進去的字會自動改用系統字體。

## 操作
鍵盤、觸控（滑動板＋跳／衝刺鍵）、手把皆可；暫停畫面（Esc／P）有完整說明，並可開啟「自動衝刺」。
