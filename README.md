# PAAGRICO website
Static site (no build step) with an admin panel at `/admin` for Projects and News & Updates.

## 1. Deploy: GitHub + Cloudflare (Workers)
1. Upload everything in this folder to the root of a GitHub repo (branch `main`), including the hidden-looking files `wrangler.jsonc`, `worker.js` and `.assetsignore`.
2. Cloudflare dashboard > Workers & Pages > Create application > From Git repository > Continue with GitHub > pick the repo.
3. Project name: `paagrico-website` (must match `name` in `wrangler.jsonc`). Build command: leave empty. Deploy command: `npx wrangler deploy`. Click Deploy.
4. Your site is at `https://paagrico-website.<your-subdomain>.workers.dev`.

## 2. Turn on the admin login (one time)
1. GitHub > Settings > Developer settings > OAuth Apps > New OAuth App.
   - Homepage URL: your site link
   - Authorization callback URL: your site link + `/api/callback`
2. Copy the Client ID, then generate a Client Secret.
3. Cloudflare > your project > Settings > Variables and Secrets: add `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` (secret), then deploy again.
4. Edit `admin/config.yml`: replace the `YOUR-...` values (repo name and site URL), commit.

## 3. Using it
- Go to `yoursite/admin`, click Login with GitHub, then open Projects or News & Updates.
- Add or edit items, upload photos, click Publish. The site updates in about a minute.
- Only GitHub users you add to the repo (Settings > Collaborators, write access) can save changes.
- Partners & Logos: add a partner with its logo; it appears on Home and International. Add an area of collaboration to also list it in the partner tables.
- Project status: Ongoing, Upcoming (incoming), Completed (outgoing).
- Data lives in `content/projects.json` and `content/news.json`, `content/partners.json`; uploaded photos go to `assets/uploads/`.

## Other edits
- Set `NEWSLETTER_EMAIL` and the Facebook link in the footer code in `site.js`.
- Colors are at the top of `style.css`. Logos are in `assets/`.
