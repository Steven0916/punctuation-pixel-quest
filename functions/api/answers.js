// 作答紀錄：POST 上傳每個標點的答對/答錯次數（學生遊戲用，需有效的班級代碼）；GET 回傳資料（需老師登入 token）
import { authed } from "../_lib/auth.js";

const json = (d, s = 200) =>
  new Response(JSON.stringify(d), { status: s, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

const ALLOWED = new Set(["，", "。", "、", "；", "：", "？", "！", "「」", "『』", "……", "——", "（）", "《》", "〈〉"]);

export async function onRequestPost({ request, env }) {
  let b;
  try { b = await request.json(); } catch { return json({ error: "bad json" }, 400); }
  const cls = String(b.cls ?? "").trim().toUpperCase();
  if (!/^[A-Z0-9]{3,8}$/.test(cls) || !(await env.DB.prepare("SELECT 1 FROM classes WHERE code = ?").bind(cls).first()))
    return json({ error: "no class" }, 403);
  const name = String(b.name ?? "").trim().slice(0, 12) || "無名勇者";
  const items = Array.isArray(b.items) ? b.items.slice(0, 20) : [];
  const stmts = [];
  for (const it of items) {
    const p = String(it.p ?? "");
    const r = Number(it.r), w = Number(it.w);
    if (!ALLOWED.has(p) || !Number.isInteger(r) || !Number.isInteger(w) || r < 0 || w < 0 || r > 200 || w > 200 || r + w === 0) continue;
    stmts.push(
      env.DB.prepare(
        "INSERT INTO answer_stats (cls, name, punct, ok, ng) VALUES (?, ?, ?, ?, ?) " +
        "ON CONFLICT(cls, name, punct) DO UPDATE SET ok = ok + excluded.ok, ng = ng + excluded.ng, updated_at = datetime('now')"
      ).bind(cls, name, p, r, w)
    );
  }
  if (stmts.length) await env.DB.batch(stmts);
  return json({ ok: true, saved: stmts.length }, 201);
}

export async function onRequestGet({ request, env }) {
  if (!(await authed(env, request))) return json({ error: "unauthorized" }, 401);
  const { results } = await env.DB.prepare(
    "SELECT cls, name, punct, ok, ng, updated_at FROM answer_stats ORDER BY updated_at DESC LIMIT 5000"
  ).all();
  return json(results);
}
