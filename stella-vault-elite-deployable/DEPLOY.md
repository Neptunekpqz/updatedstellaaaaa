# Deploying outside Lovable

This is a TanStack Start (SSR) app. It is **not** a static SPA — importing the
repo into Vercel/Netlify with a "static" preset will return `404: NOT_FOUND`
on every route because there is no server to render them.

`vite.config.ts` now auto-selects a Nitro deploy preset:

| Host        | Detection                       | Preset     |
| ----------- | ------------------------------- | ---------- |
| Vercel      | `VERCEL` env var (auto)         | `vercel`   |
| Netlify     | `NETLIFY` env var (auto)        | `netlify`  |
| Cloudflare  | (default on Lovable)            | `cloudflare-module` |
| Other       | set `NITRO_PRESET=<preset>`     | custom     |

## Vercel

1. Import the Git repo.
2. Framework Preset: **Other** (a `vercel.json` is included).
3. Build Command: `vite build` · Install: `npm install` (or `bun install`).
4. Deploy. Nitro writes the Vercel output to `.vercel/output` automatically.

## Netlify

1. Import the Git repo (a `netlify.toml` is included; it sets
   `NITRO_PRESET=netlify` and `command = "vite build"`).
2. Deploy. Nitro writes the Netlify Functions bundle to `.netlify/`.

## Other hosts

Set `NITRO_PRESET` to any [Nitro preset](https://nitro.build/deploy) — e.g.
`node-server`, `bun`, `deno-deploy`, `aws-lambda` — before running
`vite build`.
