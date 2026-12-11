# Nate Walsh Design — Portfolio

React + Vite + TypeScript + Tailwind + shadcn/ui portfolio site, content-managed via Notion.

See **[INSTRUCTIONS.md](./INSTRUCTIONS.md)** for the full build spec: positioning, sitemap, content model, visual direction, and roadmap. See **[docs/personal-brand-manager.md](./docs/personal-brand-manager.md)** for brand strategy and source content.

## Getting started

```bash
npm install
npm run dev
```

The site runs immediately using the placeholder content committed at `src/data/content.json` — no Notion connection required for local dev.

## Connecting the Notion CMS

The CMS already exists: **[Nate Walsh Design — Site CMS](https://app.notion.com/p/39f19cccc35a8164a4ecf3cd9b4a2adf)** in the PS AI Explorers workspace, with `Case Studies` and `Site Content` databases seeded (see INSTRUCTIONS.md §4 and §7).

1. Create a Notion integration token at [notion.so/my-integrations](https://www.notion.so/my-integrations) and share the CMS page above with it.
2. Copy `.env.example` to `.env` — the data source IDs are already filled in; just add your `NOTION_TOKEN`.
3. Run `npm run fetch:notion` to pull live content from Notion into `src/data/content.json`.
4. Re-run before each deploy (or wire it into your CI build step) to pick up edits made in Notion.

Case studies only appear on the site once their `Published` checkbox is `true` in Notion.

## Scripts

| Command | Does |
|---|---|
| `npm run dev` | Local dev server |
| `npm run build` | Type-check + production build |
| `npm run lint` | Oxlint |
| `npm run fetch:notion` | Pull latest content from Notion into `src/data/content.json` |

## Deploying (Hostinger)

Every push to `main` runs `.github/workflows/deploy.yml`, which lints and builds the site and publishes `dist/` to the `deploy` branch. `deploy` holds only built files, with `.htaccess` at the top so deep links like `/work` load the app. You can also run it from the Actions tab (**Run workflow**).

One-time setup in Hostinger (hPanel → Websites → Manage → Advanced → **Git**):

1. Repository: `https://github.com/natewalshps/natewalshdesign.git`. The repo is public, so no deploy key is needed (if it goes private, add the key Hostinger shows under GitHub → Settings → Deploy keys, read-only, and use the `git@github.com:` URL).
2. Branch: `deploy`. Install path: leave empty so it deploys to `public_html` (that folder must be empty the first time).
3. Turn on **Auto deployment** and copy the webhook URL into GitHub → Settings → Webhooks → Add webhook (payload URL = that URL, content type `application/json`, just the push event).

The `deploy` branch appears after the workflow's first run, so merge this workflow to `main` (or run it by hand) before step 2. Notion content isn't fetched in CI: run `npm run fetch:notion` locally and commit `src/data/content.json` to publish copy edits.

## Stack

React 19 · Vite · TypeScript · Tailwind CSS v4 · shadcn/ui (owned components in `src/components/ui`) + SmoothUI registry (`src/components/smoothui`) · motion (`motion/react`, tokens in `src/lib/motion.ts`) · Notion API (`@notionhq/client`) · React Router
