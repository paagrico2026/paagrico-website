export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const saved = (request.headers.get("Cookie") || "").match(/oauth_state=([^;]+)/)?.[1];
  if (!code || !state || state !== saved) return reply("error", { message: "Invalid login state. Please try again." });
  const r = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, code }),
  });
  const d = await r.json();
  if (!d.access_token) return reply("error", { message: d.error_description || "Login failed." });
  return reply("success", { token: d.access_token, provider: "github" });
}

function reply(status, content) {
  const msg = `authorization:github:${status}:${JSON.stringify(content)}`;
  const html = `<!doctype html><script>(function(){function r(e){window.opener.postMessage(${JSON.stringify(msg)},e.origin);window.removeEventListener("message",r)}window.addEventListener("message",r);window.opener.postMessage("authorizing:github","*")})()</script>`;
  return new Response(html, {
    headers: { "Content-Type": "text/html;charset=utf-8", "Set-Cookie": "oauth_state=; Path=/api; Max-Age=0" },
  });
}
