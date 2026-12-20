import { NextResponse, type NextRequest } from 'next/server';
import { isMarkdownPreferred } from 'fumadocs-core/negotiation';
import screenshotDimensions from './lib/screenshot-dimensions.json';
import {
  optimizedScreenshotRoot,
  screenshotDeviceWidths,
  screenshotRevision,
  screenshotWebpQuality,
} from './lib/screenshot-variants.mjs';

const dimensions: Record<string, { width: number }> = screenshotDimensions;

function rewriteLegacyImage(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  if (
    process.env.NODE_ENV !== 'production' ||
    !['GET', 'HEAD'].includes(request.method) ||
    searchParams.size !== 3
  ) return NextResponse.next();

  const url = searchParams.get('url') ?? '';
  if (/^\/brand\/logo-(light|dark)\.png$/.test(url)) {
    return NextResponse.rewrite(new URL(url, request.url));
  }
  const source = url.match(/^\/screenshots\/([a-z0-9-]+)-(light|dark)\.jpg(?:\?v=(\d{8}-\d+))?$/);
  const width = searchParams.get('w');
  if (!source || !screenshotDeviceWidths.some((size) => String(size) === width)) {
    return NextResponse.next();
  }
  const [, name, theme] = source;
  if (!Object.hasOwn(dimensions, name)) return NextResponse.next();

  const webp = source[3] === screenshotRevision && searchParams.get('q') === String(screenshotWebpQuality)
    && /(?:^|,)\s*image\/webp\s*(?:,|$)/i.test(request.headers.get('Accept') ?? '');
  const target = new URL(webp
    ? `${optimizedScreenshotRoot}/${name}-${theme}-${Math.min(dimensions[name].width, Number(width))}.webp`
    : `/screenshots/${name}-${theme}.jpg`, request.url);
  return NextResponse.rewrite(target, {
    headers: {
      Vary: 'Accept',
      'Cache-Control': 'public, max-age=604800, must-revalidate',
      'Content-Disposition': `attachment; filename="${name}-${theme}.${webp ? 'webp' : 'jpg'}"`,
      'Content-Security-Policy': "script-src 'none'; frame-src 'none'; sandbox;",
    },
  });
}

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === '/_next/image') return rewriteLegacyImage(request);
  if (/\.(md|txt)$/.test(pathname) || !isMarkdownPreferred(request)) {
    return NextResponse.next();
  }
  const target = new URL(request.url);
  target.pathname = `/llms.mdx${pathname}.md`;
  return NextResponse.rewrite(target, {
    headers: { 'Cache-Control': 'no-store' },
  });
}

export const config = {
  matcher: [
    '/_next/image',
    {
      source: '/:lang(nl|es|fr|de)?/docs/:path*',
      // Fumadocs decides which representation wins when these types are offered.
      has: [{ type: 'header', key: 'accept', value: '(?i:.*text/(?:plain|(?:x-)?markdown).*)' }],
    },
  ],
};
