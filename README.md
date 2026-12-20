# VECloud Docs

Customer documentation for the [VECloud Control Panel](https://panel.vecloud.eu).
The [documentation site](https://docs.vecloud.eu/) runs on Vercel independently of the Portal.

The standalone Next.js app lives in [apps/vecloud-docs](apps/vecloud-docs).
Run the development server from that directory with Node.js 24 and the pnpm
version declared in its package manifest.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

The [app README](apps/vecloud-docs/README.md) describes content editing and checks.

## Production releases

The [Vercel project](https://vercel.com/vecl2/vecloud-docs) builds the Next.js app
from `apps/vecloud-docs` on the production branch `dev`. Keep Vercel system
variables enabled so Next.js uses standard prerender output. The Dockerfile
and the standalone adapter are for self-hosted builds and local checks.

Verify the changes on a preview branch, then merge into `dev`. Check the
deployment commit, the production alias and TLS. For a manual rebuild use
Redeploy on the intended commit. For rollback promote the last verified
production deployment.

Cloudflare manages DNS. Only the DNS-only `docs` CNAME targets the value
shown in [project domains](https://vercel.com/vecl2/vecloud-docs/settings/domains).
Verify the release from `apps/vecloud-docs` with the following command.

```sh
DOCS_SMOKE_BASE_URL=https://docs.vecloud.eu pnpm test:smoke
```

The site uses [Fumadocs](https://fumadocs.dev/). The original MIT license is
included in [LICENSE](LICENSE). The former framework checkout is available on
the `upstream-reference` branch.
