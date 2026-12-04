# VECloud Docs

Customer documentation for the [VECloud Control Panel](https://panel.vecloud.eu).
Railway hosts the [documentation site](https://docs.vecloud.eu/).

The standalone Next.js app lives in [apps/vecloud-docs](apps/vecloud-docs).
Run the development server from that directory with Node.js 24 and the pnpm
version declared in its package manifest.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

The [app README](apps/vecloud-docs/README.md) describes content editing and checks.

## Production releases

The Docs service stays connected to the `dev` branch with GitHub autodeploy
disabled in Railway. Verify the app locally, push the commit, and run
`railway up --service Docs --environment production` from its clean checkout.
Check the deployment status and run the smoke test against the public site
with `DOCS_SMOKE_BASE_URL=https://docs.vecloud.eu`.

## Railway edge cache

The Docs service caches versioned assets under `/optimized-screenshots/*` and
`/_next/static/*`. Before enabling the CDN in a new environment, add a Railway
edge rule that uses `cache_override` with `bypass: true` whenever the request
path matches neither pattern. Keep HTML caching set to `never`.

The Railway authoring file manages the CDN setting. Configure the bypass rule
in the service's Edge settings. This keeps HTML and Markdown negotiation,
image-format negotiation, and the search API on the origin.

The site uses [Fumadocs](https://fumadocs.dev/). The original MIT license is
included in [LICENSE](LICENSE). The former framework checkout is available on
the `upstream-reference` branch.
