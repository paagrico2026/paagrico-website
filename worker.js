// Static site + password-protected admin API (saves to GitHub using a stored token).
const enc = new TextEncoder(), dec = new TextDecoder();
const NAMES = ["projects", "news", "partners"];
const EXT = { "image/png": "png", "image/jpeg": "jpg", "image/gif": "gif", "image/webp": "webp" };
const J = (o, s = 200, h = {}) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...h } });
const b64 = u => { let s = ""; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
const unb64 = s => Uint8Array.from(atob(s.replace(/\n/g, "")), c => c.charCodeAt(0));
async function hmac(key, msg) {
  const k = await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return [...new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(msg)))].map(x => x.toString(16).padStart(2, "0")).join("");
}
const same = (a, b) => { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };
async function authed(req, env) {
  const m = (req.headers.get("Cookie") || "").match(/pa_session=(\d+)\.([a-f0-9]+)/);
  return !!m && Date.now() < +m[1] && same(m[2], await hmac(env.ADMIN_PASSWORD + "|session", m[1]));
}
const gh = (env, path, init = {}) => fetch(
  `https://api.github.com/repos/${env.GITHUB_REPO || "paagrico2026/paagrico-website"}/contents/${path}` + (init.method === "PUT" ? "" : `?ref=${env.GITHUB_BRANCH || "main"}`),
  { ...init, headers: { Authorization: `Bearer ${env.GITHUB_TOKEN}`, Accept: "application/vnd.github+json", "User-Agent": "paagrico-admin", "X-GitHub-Api-Version": "2022-11-28" } });
const put = (env, path, bytes, message, sha) => gh(env, path, { method: "PUT", body: JSON.stringify({ message, content: b64(bytes), branch: env.GITHUB_BRANCH || "main", ...(sha ? { sha } : {}) }) });

export default {
  async fetch(req, env) {
    const url = new URL(req.url), p = url.pathname;
    if (!p.startsWith("/api/")) return env.ASSETS.fetch(req);
    if (!env.ADMIN_PASSWORD || !env.GITHUB_TOKEN) return J({ error: "Admin is not set up yet. Add ADMIN_PASSWORD and GITHUB_TOKEN in Cloudflare." }, 500);

    if (p === "/api/login" && req.method === "POST") {
      const { password = "" } = await req.json().catch(() => ({}));
      if (!same(await hmac("pw", String(password)), await hmac("pw", env.ADMIN_PASSWORD))) {
        await new Promise(r => setTimeout(r, 1200));
        return J({ error: "Wrong password." }, 401);
      }
      const exp = String(Date.now() + 8 * 3600 * 1000);
      return J({ ok: true }, 200, { "Set-Cookie": `pa_session=${exp}.${await hmac(env.ADMIN_PASSWORD + "|session", exp)}; HttpOnly; Secure; Path=/; SameSite=Strict; Max-Age=28800` });
    }
    if (p === "/api/logout") return J({ ok: true }, 200, { "Set-Cookie": "pa_session=; HttpOnly; Secure; Path=/; Max-Age=0" });
    if (!(await authed(req, env))) return J({ error: "Please log in." }, 401);
    if (p === "/api/session") return J({ ok: true });

    if (p === "/api/content") {
      const name = url.searchParams.get("name");
      if (!NAMES.includes(name)) return J({ error: "Unknown section." }, 400);
      const path = `content/${name}.json`;
      const r = await gh(env, path);
      if (!r.ok) return J({ error: "Could not read from GitHub. Check the token." }, 502);
      const d = await r.json();
      if (req.method === "GET") return J(JSON.parse(dec.decode(unb64(d.content))));
      if (req.method === "PUT") {
        const { items } = await req.json().catch(() => ({}));
        if (!Array.isArray(items) || items.length > 500) return J({ error: "Invalid data." }, 400);
        const body = JSON.stringify({ items }, null, 1);
        if (body.length > 400000) return J({ error: "Too much content." }, 400);
        const w = await put(env, path, enc.encode(body), `Admin: update ${name}`, d.sha);
        return w.ok ? J({ ok: true }) : J({ error: "GitHub refused the save. Check the token permissions." }, 502);
      }
    }

    if (p === "/api/upload" && req.method === "POST") {
      const { name = "image", type, data } = await req.json().catch(() => ({}));
      const ext = EXT[type];
      if (!ext || typeof data !== "string" || data.length > 6e6) return J({ error: "Use a PNG, JPG, WEBP or GIF under 4 MB." }, 400);
      const slug = name.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "image";
      const path = `assets/uploads/${Date.now()}-${slug}.${ext}`;
      const w = await put(env, path, unb64(data), `Admin: upload ${slug}`);
      return w.ok ? J({ path: "/" + path }) : J({ error: "Upload failed. Check the token permissions." }, 502);
    }
    return J({ error: "Not found." }, 404);
  },
};
