# sister.works

Website and blog for the **Parallel & Distributed Systems Laboratory (Lab Sister)**, STEI ITB — live at [sister.works](https://sister.works).

Built with [Astro](https://astro.build), Tailwind CSS, Pagefind search, and [Sveltia CMS](https://github.com/sveltia/sveltia-cms) at `/admin`. Deployed as a static `nginx:alpine` image on Lab Sister's k3s cluster via GitHub Actions (GHCR build), a pull-based update timer on the cluster, and Cloudflare Tunnel.

## Local Development

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # type-check + build + pagefind index
```

## Writing a Post

- **Git workflow:** Add a Markdown file under `src/content/posts/` and open a Pull Request.
- **Browser editor:** Visit `https://sister.works/admin/` (uses GitHub backend `labsister/sister-works` with editorial workflow / PR drafts).

## Structure

- `src/content/posts/` — blog posts and technical writeups
- `src/content/pages/` — static pages (e.g. `about.md`)
- `src/styles/theme.css` — OHL 2026 palette (warm cream, deep navy, coral, sky)
- `public/admin/` — Sveltia CMS config
- `public/brand/` — Lab Sister OHL 2026 logo assets
- `cms-auth/` — Cloudflare Worker OAuth proxy for Sveltia CMS (`/admin`)
- `k8s/deployment.yaml` — Kubernetes Deployment & Service

## License

MIT — based on [AstroPaper](https://github.com/satnaing/astro-paper).
