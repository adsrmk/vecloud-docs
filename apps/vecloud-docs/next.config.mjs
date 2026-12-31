import { createMDX } from 'fumadocs-mdx/next';
import { fileURLToPath } from 'node:url';
import { optimizedScreenshotRoot, screenshotRevision } from './lib/screenshot-variants.mjs';

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  // Let Vercel package the standard Next.js output. Only the standalone
  // server uses our adapter's scoped prerender cache layout.
  ...(process.env.VERCEL === '1' ? {} : {
    output: 'standalone',
    adapterPath: fileURLToPath(new URL('./next-adapter.mjs', import.meta.url)),
    skipProxyUrlNormalize: true,
  }),
  // Keep frequently visited pages hot while bounding the prerender cache.
  cacheMaxMemorySize: 8 * 1024 * 1024,
  poweredByHeader: false,
  devIndicators: false,
  experimental: {
    // Avoid retaining decoded screenshots after a resize. Next still caches
    // and serves the generated image variants.
    imgOptOperationCache: false,
  },
  images: {
    // Production screenshots are generated at build time. Keep legacy URLs in proxy.ts.
    unoptimized: process.env.NODE_ENV === 'production',
    qualities: [75, 92],
    localPatterns: [
      { pathname: '/**', search: '' },
      { pathname: '/screenshots/**', search: '?v=20261127-1' },
      { pathname: '/screenshots/**', search: `?v=${screenshotRevision}` },
    ],
  },
  outputFileTracingRoot: import.meta.dirname,
  turbopack: { root: import.meta.dirname },
  async headers() {
    const docs = '/:lang(nl|es|fr|de)?/docs/:path*';
    return [
      {
        // Keep the docs out of search results. Crawling stays allowed in robots.txt,
        // because a search engine only sees this on pages that it may open.
        source: '/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex' }],
      },
      {
        // The same URL can serve HTML or Markdown. Require revalidation.
        source: docs,
        headers: [
          { key: 'Vary', value: 'Accept' },
          { key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' },
        ],
      },
      {
        source: docs,
        has: [{ type: 'header', key: 'rsc', value: '1' }],
        headers: [{ key: 'Cache-Control', value: 'no-store' }],
      },
      {
        source: `${optimizedScreenshotRoot}/:filename.webp`,
        headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, immutable' }],
      },
      {
        source: '/screenshots/:name.jpg',
        // The revision changes with refreshed screenshots, including next/image sources.
        has: [{ type: 'query', key: 'v', value: screenshotRevision }],
        headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, immutable' }],
      },
    ];
  },
  async redirects() {
    return [
      { source: '/', destination: '/docs', permanent: false },
      { source: '/en', destination: '/docs', permanent: true },
      { source: '/en/docs', destination: '/docs', permanent: true },
      { source: '/changelog', destination: '/docs', permanent: true },
      { source: '/en/changelog', destination: '/docs', permanent: true },
      { source: '/:lang(nl|es|fr|de)/changelog', destination: '/:lang/docs', permanent: true },
      { source: '/docs/bestanden-databases', destination: '/docs/files', permanent: true },
      { source: '/docs/bestanden-databases.md', destination: '/docs/files.md', permanent: true },
      {
        source: '/:lang(nl|es|fr|de)/docs/bestanden-databases',
        destination: '/:lang/docs/files',
        permanent: true,
      },
      {
        source: '/:lang(nl|es|fr|de)/docs/bestanden-databases.md',
        destination: '/:lang/docs/files.md',
        permanent: true,
      },
      { source: '/en/docs.md', destination: '/docs.md', permanent: true },
      {
        source: '/en/docs/:path+',
        destination: '/docs/:path*',
        permanent: true,
      },
      {
        source: '/llms.mdx/en/:path*',
        destination: '/llms.mdx/:path*',
        permanent: true,
      },
    ];
  },
  async rewrites() {
    const exports = ['/docs.md', '/docs/:path*.md', '/docs/:path*.txt'];
    return [
      ...exports.flatMap((path) => [
        { source: path, destination: `/llms.mdx${path}` },
        {
          source: `/:lang(nl|es|fr|de)${path}`,
          destination: `/llms.mdx/:lang${path}`,
        },
      ]),
      { source: '/docs/:path*', destination: '/en/docs/:path*' },
    ];
  },
};

export default withMDX(config);
