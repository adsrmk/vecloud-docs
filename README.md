# VECloud Docs

Customer documentation for the [VECloud Control Panel](https://panel.vecloud.eu).
Railway hosts the [documentation site](https://docs.vecloud.eu/) as the Docs
service in the shared veCloud production project.

The standalone Next.js app lives in [apps/vecloud-docs](apps/vecloud-docs).
Run the development server from that directory with Node.js 24 and the pnpm
version declared in its package manifest.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

The [app README](apps/vecloud-docs/README.md) describes content editing and checks.

## Production releases

Railway deploys changes to the Docs service's watched paths from `dev`.
Verify the app locally, push to `dev`, and check the deployment for that commit.

```sh
docs_project=70655325-40ba-4c51-9040-005a97091854
docs_service=9c63f3bd-a655-4abc-8079-da3c507feff7
railway deployment list --project "$docs_project" --service "$docs_service" --environment production
```

For a manual release, use a clean checkout of the intended commit from `dev`
and the same project and service.

```sh
railway up --project "$docs_project" --service "$docs_service" --environment production
```

After the deployment succeeds, run the smoke test against the public site from
`apps/vecloud-docs`.

```sh
DOCS_SMOKE_BASE_URL=https://docs.vecloud.eu pnpm test:smoke
```

## Railway edge cache

The Docs service caches versioned assets under `/optimized-screenshots/*` and
`/_next/static/*`. Before enabling the CDN in a new environment, add a Railway
edge rule that uses `cache_override` with `bypass: true` whenever the request
path matches neither pattern. Keep HTML caching set to `never`.

The [Customer Portal Railway configuration](https://github.com/adsrmk/enhance-customer-panel/blob/main/.railway/railway.ts)
manages the service. Configure the bypass rule in the service's Edge settings
to keep HTML and Markdown negotiation, image-format negotiation, and the
search API on the origin.

The site uses [Fumadocs](https://fumadocs.dev/). The original MIT license is
included in [LICENSE](LICENSE). The former framework checkout is available on
the `upstream-reference` branch.
