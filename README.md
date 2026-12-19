# Stellar Science

Website for **Stellar Science** — dark-sky stargazing in the Flinders Ranges (Skytrek Willow Springs) and STEM astronomy, High Altitude Ballooning, and science camp programmes for South Australian schools and hospitality venues.

## Stack

- Next.js 16 (App Router, Turbopack, Cache Components)
- React 19
- Tailwind CSS v4
- Three.js (interactive 3D celestial sphere)
- Motion (`motion/react`) & Lucide icons

## Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Scripts

- `npm run dev` — start the local Next.js development server
- `npm run build` — build the Next.js app and OpenNext Cloudflare Workers bundle
- `npm run build:next` — run `next build` only
- `npm run preview` — build and preview locally on Cloudflare Workers (`workerd`)
- `npm run deploy` — build and deploy to Cloudflare Workers
- `npm run upload` — build and upload a new Worker version without deploying
- `npm run cf-typegen` — regenerate `cloudflare-env.d.ts` from `wrangler.jsonc`
- `npm run lint` — run ESLint

## Deploying to Cloudflare Workers

Hosted via [`@opennextjs/cloudflare`](https://opennext.js.org/cloudflare) using `wrangler.jsonc` and `open-next.config.ts` (Workers Static Assets incremental cache + Cloudflare `IMAGES` binding for `next/image`).

```bash
npx wrangler login
npm run deploy
```

## Editing Site Content

Regularly updated content—gallery photos, seasonal dates, tour pricing, Rezdy booking catalogs, monthly constellations, FAQs, camp activity lists, and contact details—lives in [`content/`](content/). See [CONTENT_EDITING_GUIDE.md](CONTENT_EDITING_GUIDE.md) for details.
