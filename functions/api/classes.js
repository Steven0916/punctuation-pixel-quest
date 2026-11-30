// 班級管理
//   GET ?code=XXXXX  -> 公開：確認班級代碼是否存在 { exists, name }（學生登入用）
//   GET              -> 老師：列出所有班級
//   POST {action:'create', name} / {action:'delete', code}  -> 老師
import { authed } from "../_lib/auth.js";

const json = (d, s = 200) =>
  new Response(JSON.stringify(d), { status: s, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

const ALPHA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";   // 去掉容易看錯的 I L O 0 1
const genCode = () => [...crypto.getRandomValues(new Uint8Array(5))].map((x) => ALPHA[x % ALPHA.length]).join("");

export async function onRequestGet({ request, env }) {
  const code = (new URL(request.url).searchParams.get("code") || "").trim().toUpperCase();
  if (code) {
    if (!/^[A-Z0-9]{3,8}$/.test(code)) return json({ exists: false });
    const r = await env.DB.prepare("SELECT name FROM classes WHERE code = ?").bind(code).first();
    return json(r ? { exists: true, name: r.name } : { exists: false });
  }
  if (!(await authed(env, request))) return json({ error: "unauthorized" }, 401);
  const { results } = await env.DB.prepare(
    "SELECT c.code, c.name, c.created_at, (SELECT COUNT(DISTINCT a.name) FROM answer_stats a WHERE a.cls = c.code) AS players FROM classes c ORDER BY c.created_at DESC"
  ).all();
  return json(results);
}

export async function onRequestPost({ request, env }) {
  if (!(await authed(env, request))) return json({ error: "unauthorized" }, 401);
  let b;
  try { b = await request.json(); } catch { return json({ error: "bad json" }, 400); }

  if (b.action === "create") {
    const name = String(b.name ?? "").trim().slice(0, 20);
    if (!name) return json({ error: "name" }, 400);
    const cnt = await env.DB.prepare("SELECT COUNT(*) AS n FROM classes").first();
    if (cnt.n >= 50) return json({ error: "limit" }, 400);
    for (let i = 0; i < 8; i++) {
      const code = genCode();
      try {
        await env.DB.prepare("INSERT INTO classes (code, name) VALUES (?, ?)").bind(code, name).run();
        return json({ code, name }, 201);
      } catch { /* 代碼重複就再抽一次 */ }
    }
    return json({ error: "retry" }, 500);
  }

  if (b.action === "delete") {
    const code = String(b.code ?? "").trim().toUpperCase();
    await env.DB.batch([
      env.DB.prepare("DELETE FROM scores WHERE cls = ?").bind(code),
      env.DB.prepare("DELETE FROM answer_stats WHERE cls = ?").bind(code),
      env.DB.prepare("DELETE FROM classes WHERE code = ?").bind(code),
    ]);
    return json({ ok: true });
  }
  return json({ error: "bad action" }, 400);
}
