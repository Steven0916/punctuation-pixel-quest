// GET /api/scores  -> top 20;  POST /api/scores {name, score} -> save
const json = (d, s = 200) =>
  new Response(JSON.stringify(d), { status: s, headers: { "content-type": "application/json; charset=utf-8" } });

export async function onRequestGet({ env }) {
  const { results } = await env.DB.prepare(
    "SELECT name, score, created_at FROM scores ORDER BY score DESC, created_at ASC LIMIT 20"
  ).all();
  return json(results);
}

export async function onRequestPost({ request, env }) {
  let b;
  try { b = await request.json(); } catch { return json({ error: "bad json" }, 400); }
  const name = String(b.name ?? "").trim().slice(0, 12) || "無名勇者";
  const score = Number(b.score);
  if (!Number.isInteger(score) || score < 0 || score > 1000000) return json({ error: "bad score" }, 400);
  await env.DB.prepare("INSERT INTO scores (name, score) VALUES (?, ?)").bind(name, score).run();
  return json({ ok: true }, 201);
}
