# veCloud Docs

Customer documentation for the [veCloud Control Panel](https://panel.vecloud.eu), hosted at [docs.vecloud.eu](https://docs.vecloud.eu).

The standalone Next.js application lives in `apps/vecloud-docs`. It uses the official Fumadocs starter and published packages; the former framework checkout remains available on the `upstream-reference` branch.

```sh
cd apps/vecloud-docs
pnpm install --frozen-lockfile
pnpm dev
```

Content lives in `apps/vecloud-docs/content/docs`. Use `page.<locale>.mdx` and `meta.<locale>.json` for each of the five locales (`en`, `nl`, `es`, `fr`, `de`). Keep all language versions in sync and follow the [writing guide](content/STYLE.md). Use relative MDX links to keep navigation in the selected language. Place original, sanitized screenshots in `public/screenshots` and include meaningful alt text. Never publish customer records, credentials or account details.

Vercel builds this directory from `dev`. Follow the [production release instructions](../../README.md#production-releases) for deploys and live verification. The root Dockerfile builds the standalone version. Both use the same search index.

## Control Panel help drawer

The Control Panel reads `/llms.txt` and the `.md` version of each guide to show help next to a screen. Keep existing addresses, the plain section lines in `/llms.txt` and the components listed in the [writing guide](content/STYLE.md); check the drawer after changing any of them.

## Ask AI

The **Ask AI** panel answers questions with Claude Haiku 5.5 through [app/api/ask](app/api/ask/route.ts). [lib/assistant.ts](lib/assistant.ts) holds the instructions and sends every English guide as one cached prompt; answers come in the language of the question and link to the guides in the selected language. Changing a guide is enough to change the answers.

Set `ANTHROPIC_API_KEY` in the Vercel project for Production and redeploy. Without that variable during the build the button is absent. Use a key from its own Claude Console workspace with a monthly spend limit: the limits per visitor, 5 questions in 30 seconds and 20 in ten minutes, count per server instance. Questions are not logged. Keep the prompt and the conversation together below 100,000 tokens, where Haiku 5.5 becomes five times as expensive. A conversation is limited to 12,000 bytes: the endpoint leaves out the oldest questions and answers that do not fit. On 30 December 2026 the prompt was 79,380 tokens for 234,544 characters, so about three characters per token; on 31 December it was 248,061 characters, an estimated 84,100 tokens. The smoke test fails when the prompt leaves too little room for a conversation; the input tokens are visible in the Claude Console.

## Languages and layout

The docs use the Fumadocs Notebook layout with our own [header](components/docs-header.tsx), [sidebar](components/docs-sidebar.tsx) and [stylesheet](app/global.css). The sidebar shows one section at a time; `meta.<locale>.json` sets its title, description, groups and order. The homepage cards use the same files. The docs use the same fonts as the Control Panel, Inter and Geist Mono, from [app/fonts](app/fonts).

The language menu keeps the current guide when switching languages. Search results are scoped to the selected language.

English is the default at `/docs`, and the root opens that overview. Existing `/en/docs/...` links redirect to the corresponding `/docs/...` pages. Dutch, Spanish, French and German use `/nl/docs`, `/es/docs`, `/fr/docs` and `/de/docs`. The sitemap, canonical URLs and Markdown links use the public paths.

Run `pnpm lint`, `pnpm build`, `pnpm types:check` and `pnpm test:smoke` from this app directory. The smoke test checks every guide, translated titles, links, language-specific search, canonical and alternate links, redirects, Markdown, images and 404 responses against the production standalone artifact. It checks Ask AI with a [stand-in for Claude](scripts/claude-stub.mjs), so it needs no key and costs nothing. Set `DOCS_SMOKE_BASE_URL=https://docs.vecloud.eu` to run the same read-only checks against the deployed site.
