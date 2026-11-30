// 老師登入的共用工具：密碼用 PBKDF2-SHA256 加鹽雜湊，登入後發 12 小時的隨機 token
const enc = new TextEncoder();
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
const unhex = (h) => new Uint8Array(h.match(/../g).map((x) => parseInt(x, 16)));

export const rand = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));

export async function hashPw(pw, saltHex) {
  const key = await crypto.subtle.importKey("raw", enc.encode(pw), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: unhex(saltHex), iterations: 100000 }, key, 256));
}

export function safeEq(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

export async function newSession(env) {
  await env.DB.prepare("DELETE FROM teacher_sessions WHERE expires < ?").bind(Date.now()).run();
  const token = rand(32);
  await env.DB.prepare("INSERT INTO teacher_sessions (token, expires) VALUES (?, ?)").bind(token, Date.now() + 12 * 3600 * 1000).run();
  return token;
}

export async function authed(env, request) {
  const t = request.headers.get("x-teacher-token");
  if (!t || t.length > 100) return false;
  const r = await env.DB.prepare("SELECT expires FROM teacher_sessions WHERE token = ?").bind(t).first();
  return !!r && r.expires > Date.now();
}
