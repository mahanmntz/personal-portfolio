# Live Sanity runtime (staging candidate)

Published content is fetched directly by Next.js on a request. It does not require a CMS webhook, a periodic content check, a build, or a deploy. Put only the app behind the loopback proxy and keep immutable assets cached. Do not cache HTML/RSC in Arvan or Nginx. The Sanity client uses the published perspective and the origin API, with no access token. The browser may need a refresh if the page is already open; an open page isn't a subscription.

## Local staging
- Install the locked dependencies using npm ci; build with the same public Sanity environment variables as the existing workflow. Use a security-supported Next.js release for a public runtime.
- Copy public/ and .next/static into .next/standalone, then run PORT=3088 HOSTNAME=127.0.0.1 node .next/standalone/server.js.
- Verify home, about, projects, a project detail, the blog, an article, an unknown slug, and a Studio deep link. Verify no-store on CMS HTML, immutable assets, and no request to Sanity for drafts. Use staging data or explicit permission before changing public content to test publication.

## VPS cutover prerequisites
- Install a verified maintained Node.js LTS under /opt/portfolio-node; do not build on the 1 GB server. Transfer a validated Linux standalone artifact from CI. Use a versioned artifact directory and atomic symlink, and check the public revision plus production routes.
- Stage the service and loopback tests before changing the HTTPS vhost. Replace only the existing apex location / with the supplied proxy locations. Keep the static artifact, currently served asset fallback and existing DNS/TLS as rollback. If asset resolution or health checks fail, restore the original vhost. Do not switch the backup contract or retired static deployment before verifying the new code-only deploy lane.
- Do not expose port 3088 publicly, proxy other vhosts, or run the process as root. Measure current memory, process memory and response time before enabling. Keep the existing static production site if the application cannot match these checks.
