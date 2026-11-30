// 老師帳號 API
//   GET                      -> { registered, authed }
//   POST {action:'register'} -> 第一次設定密碼（已有密碼時回 409）
//   POST {action:'login'}    -> 登入
//   POST {action:'change'}   -> 改密碼（需舊密碼）
import { hashPw, rand, safeEq, newSession, authed } from "../_lib/auth.js";

const json = (d, s = 200) =>
  new Response(JSON.stringify(d), { status: s, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

export async function onRequestGet({ request, env }) {
  const row = await env.DB.prepare("SELECT id FROM teacher_auth WHERE id = 1").first();
  return json({ registered: !!row, authed: await authed(env, request) });
}

export async function onRequestPost({ request, env }) {
  let b;
  try { b = await request.json(); } catch { return json({ error: "bad json" }, 400); }
  const pw = String(b.password ?? "");
  const row = await env.DB.prepare("SELECT * FROM teacher_auth WHERE id = 1").first();

  if (b.action === "register") {
    if (row) return json({ error: "already" }, 409);
    if (pw.length < 6 || pw.length > 64) return json({ error: "weak" }, 400);
    const salt = rand(16), hash = await hashPw(pw, salt);
    try {
      await env.DB.prepare("INSERT INTO teacher_auth (id, salt, hash) VALUES (1, ?, ?)").bind(salt, hash).run();
    } catch { return json({ error: "already" }, 409); }   // 兩個人同時註冊時，只有第一個成功
    return json({ token: await newSession(env) }, 201);
  }

  if (!row) return json({ error: "not_registered" }, 400);

  if (b.action === "login" || b.action === "change") {
    if (row.locked_until > Date.now()) return json({ error: "locked", wait: Math.ceil((row.locked_until - Date.now()) / 1000) }, 429);
    const ok = safeEq(await hashPw(pw, row.salt), row.hash);
    if (!ok) {                                            // 連錯 5 次鎖 60 秒
      const f = row.fails + 1;
      await env.DB.prepare("UPDATE teacher_auth SET fails = ?, locked_until = ? WHERE id = 1").bind(f >= 5 ? 0 : f, f >= 5 ? Date.now() + 60000 : 0).run();
      return json({ error: "wrong" }, 401);
    }
    await env.DB.prepare("UPDATE teacher_auth SET fails = 0, locked_until = 0 WHERE id = 1").run();
    if (b.action === "change") {
      const np = String(b.newPassword ?? "");
      if (np.length < 6 || np.length > 64) return json({ error: "weak" }, 400);
      const salt = rand(16);
      await env.DB.prepare("UPDATE teacher_auth SET salt = ?, hash = ? WHERE id = 1").bind(salt, await hashPw(np, salt)).run();
      await env.DB.prepare("DELETE FROM teacher_sessions").run();   // 改密碼後，其他裝置要重新登入
    }
    return json({ token: await newSession(env) });
  }
  return json({ error: "bad action" }, 400);
}
