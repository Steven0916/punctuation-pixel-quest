// 班級排行榜
//   GET  ?cls=CODE            -> 該班前 10 名（每人只留最高分）
//   POST {cls, name, score}   -> 上傳成績（班級代碼必須存在）
const json = (d, s = 200) =>
  new Response(JSON.stringify(d), { status: s, headers: { "content-type": "application/json; charset=utf-8" } });

const normCls = (v) => String(v ?? "").trim().toUpperCase();
const classExists = async (env, code) =>
  /^[A-Z0-9]{3,8}$/.test(code) && !!(await env.DB.prepare("SELECT 1 FROM classes WHERE code = ?").bind(code).first());

export async function onRequestGet({ request, env }) {
  const cls = normCls(new URL(request.url).searchParams.get("cls"));
  if (!(await classExists(env, cls))) return json([]);
  const { results } = await env.DB.prepare(
    "SELECT name, MAX(score) AS score FROM scores WHERE cls = ? GROUP BY name ORDER BY score DESC LIMIT 10"
  ).bind(cls).all();
  const res = json(results);
  res.headers.set("cache-control", "public, max-age=10");
  return res;
}

export async function onRequestPost({ request, env }) {
  let b;
  try { b = await request.json(); } catch { return json({ error: "bad json" }, 400); }
  const cls = normCls(b.cls);
  if (!(await classExists(env, cls))) return json({ error: "no class" }, 403);
  const name = String(b.name ?? "").trim().slice(0, 12) || "無名勇者";
  const score = Number(b.score);
  if (!Number.isInteger(score) || score < 0 || score > 1000000) return json({ error: "bad score" }, 400);
  await env.DB.prepare("INSERT INTO scores (cls, name, score) VALUES (?, ?, ?)").bind(cls, name, score).run();
  return json({ ok: true }, 201);
}
