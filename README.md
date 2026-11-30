# 標點符號大冒險 (Punctuation Pixel Quest)

給國小高年級的橫向捲軸平台遊戲。Cloudflare Pages + Pages Functions + D1。

- `public/index.html`　遊戲（單一檔案，Canvas）
- `public/teacher.html`　老師頁面（作答紀錄）
- `functions/api/scores.js`　排行榜
- `functions/api/answers.js`　作答紀錄
- `functions/api/teacher.js`、`functions/_lib/auth.js`　老師註冊／登入
- `schema.sql`　資料表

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
