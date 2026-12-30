import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { cp, mkdir, readFile, readdir } from 'node:fs/promises';
import { createServer } from 'node:net';
import { setTimeout as delay } from 'node:timers/promises';
import {
  optimizedScreenshotRoot,
  screenshotRevision,
  screenshotWidths,
} from '../lib/screenshot-variants.mjs';
import { startClaudeStub } from './claude-stub.mjs';

const app = new URL('../', import.meta.url);
let base = process.env.DOCS_SMOKE_BASE_URL;
let server;
let claude;
let output = '';
if (!base) {
  const standalone = new URL('.next/standalone/', app);
  await mkdir(new URL('.next/', standalone), { recursive: true });
  await cp(new URL('public/', app), new URL('public/', standalone), {
    recursive: true,
  });
  await cp(
    new URL('.next/static/', app),
    new URL('.next/static/', standalone),
    { recursive: true },
  );
  const reserve = createServer();
  reserve.listen(0, '127.0.0.1');
  await once(reserve, 'listening');
  const port = reserve.address().port;
  await new Promise((resolve) => reserve.close(resolve));
  base = `http://127.0.0.1:${port}`;
  claude = await startClaudeStub('Open **Backups** en kies een back-up. Zie [Back-ups](/docs/backups).');
  server = spawn(
    process.execPath,
    [new URL('server.js', standalone).pathname],
    {
      cwd: app,
      env: {
        ...process.env,
        NODE_ENV: 'production',
        PORT: String(port),
        HOSTNAME: '127.0.0.1',
        ANTHROPIC_API_KEY: 'stub',
        ANTHROPIC_BASE_URL: claude.url,
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  );
  for (const stream of [server.stdout, server.stderr]) {
    stream.on('data', (value) => {
      output = (output + value).slice(-4000);
    });
  }
}
async function get(path, expected = 200, headers = {}) {
  const response = await fetch(base + path, {
    headers,
    signal: AbortSignal.timeout(15000),
  });
  assert.equal(response.status, expected, path);
  return response;
}
const locales = ['en', 'nl', 'es', 'fr', 'de'];
const prefix = (locale) => locale === 'en' ? '' : `/${locale}`;
const content = new Map();
const screenshotNames = new Set();
const walkthroughNames = new Set();
const walkthroughs = JSON.parse(
  await readFile(new URL('lib/walkthroughs.json', app), 'utf8'),
);
const optimizedScreenshots = new Set();
const optimizedVariants = new Set();
const screenshotDimensions = JSON.parse(
  await readFile(new URL('lib/screenshot-dimensions.json', app), 'utf8'),
);
const files = await readdir(new URL('content/docs/', app), { recursive: true });
for (const file of files) {
  if (!file.endsWith('.mdx')) continue;
  const match = file.match(/\.(en|nl|es|fr|de)\.mdx$/);
  assert.ok(match, file + ' explicit locale');
  const locale = match[1];
  const parts = file.slice(0, -match[0].length).split('/');
  const slugs = [];
  for (const part of parts) if (!part.startsWith('(')) slugs.push(part);
  if (slugs.at(-1) === 'index') slugs.pop();
  const path = `${prefix(locale)}/docs${slugs.length ? '/' + slugs.join('/') : ''}`;
  assert.ok(!content.has(path), 'Unique route: ' + path);
  const mdx = await readFile(new URL('content/docs/' + file, app), 'utf8');
  assert.match(mdx, /^title: .+/m, file + ' title');
  assert.match(mdx, /^description: .+/m, file + ' description');
  content.set(path, { mdx, title: mdx.match(/^title: (.+)$/m)[1] });
  for (const [, name] of mdx.matchAll(/<PortalScreenshot\s+name="([^"]+)"/g))
    screenshotNames.add(name);
  for (const [, name, language] of mdx.matchAll(
    /<PortalWalkthrough\s+name="([^"]+)"\s+locale="([^"]+)"/g,
  )) {
    assert.ok(walkthroughs[name], file + ' known walkthrough');
    assert.equal(language, locale, file + ' localized video captions');
    walkthroughNames.add(name);
  }
}
const defaultPages = [];
for (const path of content.keys())
  if (path === '/docs' || path.startsWith('/docs/')) defaultPages.push(path);
for (const path of defaultPages)
  for (const locale of locales)
    assert.ok(
      content.has(prefix(locale) + path),
      path + ' translation ' + locale,
    );
const escapeHTML = (value) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#x27;');
try {
  const deadline = Date.now() + 20000;
  while (true) {
    if (server && server.exitCode !== null) throw new Error(output);
    try {
      if (
        (
          await fetch(base + '/api/health', {
            signal: AbortSignal.timeout(500),
          })
        ).ok
      )
        break;
    } catch {}
    if (Date.now() > deadline) throw new Error('Readiness failed: ' + output);
    await delay(100);
  }
  const sitemap = await (await get('/sitemap.xml')).text();
  const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)];
  const changelogPath = /^(?:\/(?:en|nl|es|fr|de))?\/changelog\/?$/;
  assert.ok(pages.every(([, url]) => !changelogPath.test(new URL(url).pathname)));
  for (const locale of ['', ...locales]) {
    const source = `${locale ? '/' + locale : ''}/changelog`;
    const destination = `${prefix(locale || 'en')}/docs`;
    const response = await fetch(base + source, {
      redirect: 'manual',
      signal: AbortSignal.timeout(15000),
    });
    assert.equal(response.status, 308, source);
    assert.equal(new URL(response.headers.get('location'), base).href, base + destination, source);
    await response.body?.cancel();
  }
  assert.equal(
    pages.length,
    content.size,
    'Every guide appears in the sitemap',
  );
  const counts = Object.fromEntries(locales.map((locale) => [locale, 0]));
  const renderedAnchors = new Map();
  const internalLinks = new Set();
  for (const [, url] of pages) {
    const location = new URL(url);
    assert.equal(location.origin, 'https://docs.vecloud.eu');
    const path = location.pathname;
    const locale = path.match(/^\/(nl|es|fr|de)(?:\/|$)/)?.[1] ?? 'en';
    const docsPath = path.slice(prefix(locale).length);
    const page = content.get(path);
    assert.ok(page, path + ' source exists');
    const { title } = page;
    const html = await (await get(path)).text();
    // Copy IDs out of the response so V8 can release the full HTML string.
    renderedAnchors.set(
      path,
      new Set(
        Array.from(html.matchAll(/\sid="([^"]+)"/g), ([, id]) =>
          Buffer.from(id).toString(),
        ),
      ),
    );
    for (const [, href] of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
      const target = new URL(href.replaceAll('&amp;', '&'), location);
      if (target.origin === location.origin)
        assert.ok(!changelogPath.test(target.pathname), path + ' links to ' + target.pathname);
      if (
        target.origin === location.origin &&
        /^(?:\/(?:nl|en|es|fr|de))?\/docs(?:\/|$)/.test(target.pathname)
      )
        internalLinks.add(target.pathname + target.hash);
    }
    assert.match(html, new RegExp(`<html[^>]+lang="${locale}"`), path);
    assert.ok(
      html.includes('id="nd-notebook-layout"'),
      path + ' notebook layout',
    );
    assert.ok(html.includes(escapeHTML(title)), path + ' translated title');
    // The server must know the public address, or the browser rebuilds the page.
    if (docsPath !== '/docs')
      assert.match(html, new RegExp(`aria-current="page"[^>]*href="${path}"`), path + ' active guide');
    assert.ok(
      html.includes(`rel="canonical" href="${location.href}"`),
      path + ' canonical',
    );
    for (const alternate of [...locales, 'x-default'])
      assert.ok(
        html.includes(
          `hrefLang="${alternate}" href="${location.origin}${prefix(alternate === 'x-default' ? 'en' : alternate)}${docsPath}"`,
        ),
        path + ' alternate ' + alternate,
      );
    assert.ok(!html.includes('Hello World'));
    assert.ok(!html.includes('.mdx"'), path + ' resolved MDX links');
    if (page.mdx.includes('<PortalWalkthrough')) {
      const videos = [...html.matchAll(/<video\b[^>]*>/g)];
      assert.equal(videos.length, 2, path + ' theme-matched video players');
      for (const [video] of videos) {
        assert.match(video, /\bcontrols(?:=|\s|>)/, path + ' playback controls');
        assert.match(video, /\bpreload="none"/, path + ' no eager video download');
        assert.ok(!/\bautoplay\b/i.test(video), path + ' no autoplay');
        assert.match(video, /\baria-label="[^"]+"/, path + ' video accessible name');
      }
      for (const [, name] of page.mdx.matchAll(/<PortalWalkthrough\s+name="([^"]+)"/g)) {
        assert.ok(html.includes(`/walkthroughs/${name}-${locale}.vtt`), path + ' caption track');
        for (const theme of ['light', 'dark'])
          assert.ok(html.includes(`/walkthroughs/${name}-${theme}.mp4`), path + ' ' + theme + ' clip');
      }
    }
    if (locale !== 'en')
      assert.ok(
        !/href="\/docs(?:[\/#"])/.test(html),
        path + ' links keep locale',
      );
    for (const [image] of html.matchAll(/<img\b[^>]*>/g)) {
      const source = image.match(/\bsrc="([^"]+)"/)?.[1];
      if (!source?.includes('screenshots')) continue;
      assert.ok(source.startsWith(optimizedScreenshotRoot + '/'), path + ' static screenshot');
      const candidates = image.match(/\bsrcset="([^"]+)"/i)?.[1]?.split(', ');
      assert.ok(candidates?.length, path + ' responsive screenshot widths');
      assert.match(image, /\bloading="lazy"/, path + ' lazy screenshot loading');
      const [, name, theme] = source.match(/\/([^/]+)-(light|dark)-\d+\.webp$/) ?? [];
      assert.ok(screenshotDimensions[name], path + ' known screenshot');
      assert.deepEqual(
        candidates,
        screenshotWidths(screenshotDimensions[name].width).map((width) =>
          `${optimizedScreenshotRoot}/${name}-${theme}-${width}.webp ${width}w`),
        path + ' exact responsive candidates',
      );
      for (const candidate of candidates) optimizedVariants.add(candidate.split(' ')[0]);
      optimizedScreenshots.add(source);
    }
    counts[locale]++;
  }
  for (const link of internalLinks) {
    const [path, hash] = link.split('#');
    const anchors = renderedAnchors.get(path);
    assert.ok(anchors, 'Internal destination: ' + link);
    if (hash)
      assert.ok(
        anchors.has(escapeHTML(decodeURIComponent(hash))),
        'Internal anchor: ' + link,
      );
  }
  const queries = {
    nl: 'herstellen',
    en: 'restore',
    es: 'restauración',
    fr: 'restauration',
    de: 'Wiederherstellung',
  };
  assert.deepEqual(await (await get('/api/search')).json(), []);
  // Never reaches Claude: other sites and malformed questions are turned away first.
  for (const [site, status] of [['cross-site', 403], ['same-origin', 400]]) {
    const response = await fetch(base + '/api/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Sec-Fetch-Site': site },
      body: '{}',
      signal: AbortSignal.timeout(15000),
    });
    assert.equal(response.status, status, 'Ask AI refuses a ' + site + ' request');
  }
  if (claude) {
    const ask = (question, visitor) =>
      fetch(base + '/api/ask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Sec-Fetch-Site': 'same-origin',
          'X-Real-IP': visitor,
        },
        body: JSON.stringify({
          locale: 'nl',
          path: '/nl/docs/backups',
          messages: [{ role: 'user', content: question }],
        }),
        signal: AbortSignal.timeout(15000),
      });

    const question = 'Hoe zet ik een back-up terug?';
    const answer = await ask(question, '192.0.2.1');
    assert.equal(answer.status, 200, 'Ask AI answers');
    assert.match(answer.headers.get('cache-control'), /no-store/, 'Ask AI answers are not cached');
    assert.equal(
      await answer.text(),
      'Open **Backups** en kies een back-up. Zie [Back-ups](/docs/backups).',
      'Ask AI passes the whole answer on',
    );
    assert.equal(claude.requests.length, 1);
    const [{ system, messages }] = claude.requests;
    assert.deepEqual(messages, [{ role: 'user', content: question }], 'Only the question is sent');
    assert.ok(system[0].cache_control, 'The guides are cached');
    for (const path of defaultPages)
      assert.ok(system[0].text.includes(`<guide path="${path}"`), 'Ask AI knows ' + path);
    // The panel does not show HTML, so a copied layout tag would hide a warning.
    assert.doesNotMatch(system[0].text, /<\/?[A-Z]/, 'No layout tags in the guides');
    assert.match(system[0].text, /\*\*Warning:\*\* Restoring overwrites existing content\./);
    // About 2.5 characters per token; above 100,000 tokens Haiku 5.5 costs five times as much.
    assert.ok(system[0].text.length < 240_000, 'The guides stay below the higher price');
    assert.match(system[1].text, /shown in Nederlands.*\(\/docs\/backups\)/s, 'Language and guide');

    assert.equal((await ask('overloaded', '192.0.2.2')).status, 503, 'Claude is unavailable');
    const refused = await ask('refused', '192.0.2.2');
    await assert.rejects(refused.text(), 'A refused answer does not look finished');
    for (let count = 0; count < 20; count++)
      await (await ask('limit', '192.0.2.3')).text();
    const sent = claude.requests.length;
    assert.equal((await ask('limit', '192.0.2.3')).status, 429, 'Ask AI limits a visitor');
    assert.equal(claude.requests.length, sent, 'A limited question is not sent');
    assert.ok(!output.includes(question), 'Questions stay out of the logs');
  }
  assert.deepEqual(
    await (await get('/api/search?query=restore&locale=unknown')).json(),
    [],
  );
  assert.deepEqual(
    await (await get('/api/search?query=restore&limit=2')).json(),
    await (await get('/api/search?query=restore&limit=2&locale=en')).json(),
    'Search defaults to English with the requested limit',
  );
  const frenchAuthentication = await (
    await get('/api/search?query=authentification&locale=fr')
  ).json();
  assert.ok(
    frenchAuthentication.some((result) =>
      result.url.startsWith('/fr/docs/email/authentication'),
    ),
    'French search finds words after an apostrophe',
  );
  assert.ok(
    frenchAuthentication.every((result) => !/PortalScreenshot/i.test(result.content)),
    'Search excludes screenshot component markup',
  );
  for (const locale of locales) {
    assert.equal(counts[locale], defaultPages.length, locale + ' guide parity');
    const componentSearch = await (
      await get(`/api/search?query=PortalScreenshot&locale=${locale}`)
    ).json();
    assert.equal(componentSearch.length, 0, locale + ' no screenshot code in search');
    const walkthroughSearch = await (
      await get(`/api/search?query=PortalWalkthrough&locale=${locale}`)
    ).json();
    assert.equal(walkthroughSearch.length, 0, locale + ' no video code in search');
    const search = await (
      await get(
        `/api/search?query=${encodeURIComponent(queries[locale])}&locale=${locale}`,
      )
    ).json();
    assert.ok(
      search.some((result) =>
        result.url.startsWith(prefix(locale) + '/docs/backups'),
      ),
      locale + ' search',
    );
    assert.ok(
      search.every((result) => result.url.startsWith(prefix(locale) + '/docs')),
      locale + ' search isolation',
    );
    for (const path of [
      prefix(locale) + '/docs.md',
      prefix(locale) + '/docs',
      prefix(locale) + '/docs/backups.md',
      prefix(locale) + '/docs/backups',
    ]) {
      const markdown = await (
        await get(path, 200, { Accept: 'text/markdown' })
      ).text();
      assert.ok(markdown.startsWith('# '), path);
      assert.ok(!markdown.includes('<!DOCTYPE html>'), path);
    }
    const image = await get(`/og/docs/${locale}/backups/image.png`);
    assert.match(image.headers.get('content-type'), /^image\//);
    await image.arrayBuffer();
    await get(prefix(locale) + '/docs/deze-pagina-bestaat-niet', 404);
    const home = await fetch(base + (prefix(locale) || '/'), {
      redirect: 'manual',
    });
    assert.equal(home.status, 307, locale + ' home redirect');
    assert.equal(
      new URL(home.headers.get('location'), base).pathname,
      prefix(locale) + '/docs',
    );
  }
  await get('/og/docs/en/backups/not-an-image.png', 404);
  await get('/og/docs/it/backups/image.png', 404);
  await get('/og/docs/en/unknown-page/image.png', 404);
  for (const name of walkthroughNames) {
    const media = walkthroughs[name];
    assert.ok(media.seconds >= 4 && media.seconds <= 10, name + ' short explainer');
    for (const theme of ['light', 'dark']) {
      const path = `/walkthroughs/${name}-${theme}.mp4`;
      const video = await get(path);
      assert.match(video.headers.get('content-type'), /^video\/mp4/, path);
      const bytes = new Uint8Array(await video.arrayBuffer());
      assert.ok(bytes.length > 1000, path + ' encoded video');
      assert.equal(new TextDecoder().decode(bytes.slice(4, 8)), 'ftyp', path + ' MP4 signature');
      const range = await get(path, 206, { Range: 'bytes=0-31' });
      assert.equal((await range.arrayBuffer()).byteLength, 32, path + ' seekable delivery');
    }
    for (const locale of locales) {
      const captions = await (await get(`/walkthroughs/${name}-${locale}.vtt`)).text();
      assert.ok(captions.startsWith('WEBVTT\n'), name + ' ' + locale + ' captions');
      assert.match(captions, /00:00\.000 -->/, name + ' captions start at the beginning');
    }
  }
  for (const name of screenshotNames) {
    for (const theme of ['light', 'dark']) {
      const path = `/screenshots/${name}-${theme}.jpg`;
      const image = await get(path);
      assert.match(image.headers.get('content-type'), /^image\/jpeg/, path);
      const bytes = new Uint8Array(await image.arrayBuffer());
      assert.ok(bytes.length > 10000, path + ' is a real screenshot');
      assert.equal(bytes[0], 0xff, path + ' JPEG signature');
      assert.equal(bytes[1], 0xd8, path + ' JPEG signature');
      const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      let dimensions;
      for (let offset = 2; offset + 8 < bytes.length; ) {
        assert.equal(bytes[offset], 0xff, path + ' JPEG marker');
        const marker = bytes[offset + 1];
        if ([0xc0, 0xc1, 0xc2].includes(marker)) {
          dimensions = [view.getUint16(offset + 7), view.getUint16(offset + 5)];
          break;
        }
        const length = view.getUint16(offset + 2);
        assert.ok(length >= 2, path + ' JPEG segment');
        offset += length + 2;
      }
      const expected = screenshotDimensions[name];
      assert.ok(expected, path + ' screenshot metadata');
      assert.deepEqual(
        dimensions,
        [expected.width, expected.height],
        path + ' screenshot dimensions',
      );
    }
  }
  assert.equal(
    optimizedScreenshots.size,
    screenshotNames.size * 2,
    'Every screenshot has both optimized themes',
  );
  const imagePaths = [...optimizedScreenshots];
  const imageConcurrency = server ? 2 : 1;
  for (let offset = 0; offset < imagePaths.length; offset += imageConcurrency) {
    await Promise.all(
      imagePaths.slice(offset, offset + imageConcurrency).map(async (src) => {
        const image = await get(src);
        assert.match(image.headers.get('content-type'), /^image\//, src);
        assert.ok((await image.arrayBuffer()).byteLength > 1000, src);
      }),
    );
  }
  for (const variant of optimizedVariants) {
    const response = await fetch(base + variant, { method: 'HEAD', signal: AbortSignal.timeout(15000) });
    assert.equal(response.status, 200, variant);
    assert.match(response.headers.get('content-type'), /^image\/webp/, variant);
    assert.ok(Number(response.headers.get('content-length')) > 1000, variant);
  }
  const optimizedPath = imagePaths[0];
  const versionedPath = `/screenshots/${[...screenshotNames][0]}-light.jpg?v=${screenshotRevision}`;
  const versionedImage = await get(versionedPath);
  assert.match(versionedImage.headers.get('cache-control'), /\bmax-age=604800\b/);
  await versionedImage.body.cancel();
  const currentImage = await get(versionedPath.split('?')[0]);
  assert.match(currentImage.headers.get('cache-control'), /\bmax-age=0\b/);
  await currentImage.body.cancel();
  const optimizedImage = await get(optimizedPath);
  assert.match(optimizedImage.headers.get('cache-control'), /\bmax-age=604800\b/);
  await optimizedImage.body.cancel();
  const legacyParams = new URLSearchParams({ url: versionedPath, w: '640', q: '92' });
  const legacyOptimized = await get(`/_next/image?${legacyParams}`, 200, { Accept: 'image/webp' });
  assert.match(legacyOptimized.headers.get('content-type'), /^image\/webp/);
  assert.match(legacyOptimized.headers.get('vary'), /\bAccept\b/i);
  assert.match(legacyOptimized.headers.get('cache-control'), /\bmax-age=604800\b/);
  const name = [...screenshotNames][0];
  const legacyStaticPath = `${optimizedScreenshotRoot}/${name}-light-${Math.min(640, screenshotDimensions[name].width)}.webp`;
  const legacyStatic = await get(legacyStaticPath);
  assert.deepEqual(await legacyOptimized.arrayBuffer(), await legacyStatic.arrayBuffer());
  const jpeg = await get(`/_next/image?${legacyParams}`, 200, {
    // Vercel answers this address itself and ignores q=0. Browsers never send it.
    Accept: server ? 'image/webp;q=0,image/jpeg' : 'image/jpeg',
  });
  assert.match(jpeg.headers.get('content-type'), /^image\/jpeg/);
  await jpeg.body.cancel();
  for (const [from, to] of [
    ['/en', '/docs'],
    ['/en/docs', '/docs'],
    ['/en/docs.md', '/docs.md'],
    ['/en/docs/email/mobile', '/docs/email/mobile'],
    ['/en/docs/backups.md', '/docs/backups.md'],
    ['/llms.mdx/en/docs/backups.md', '/llms.mdx/docs/backups.md'],
    ['/docs/bestanden-databases', '/docs/files'],
    ['/nl/docs/bestanden-databases', '/nl/docs/files'],
    ['/docs/bestanden-databases.md', '/docs/files.md'],
  ]) {
    const legacy = await fetch(base + from + '?check=1', { redirect: 'manual' });
    assert.equal(legacy.status, 308, from);
    const target = new URL(legacy.headers.get('location'), base);
    assert.equal(target.pathname + target.search, to + '?check=1', from);
  }
  const html = await get('/docs/backups?check=1', 200, {
    Accept: 'text/html, text/markdown;q=0.5',
    'Accept-Language': 'nl',
  });
  assert.match(html.headers.get('content-type'), /^text\/html/);
  assert.equal(html.headers.get('cache-control'), 'public, max-age=0, must-revalidate');
  assert.match(await html.text(), /<html[^>]* lang="en"/);
  for (const accept of ['text/markdown', 'TEXT/X-MARKDOWN', 'text/plain']) {
    const markdown = await get('/docs/backups?check=1', 200, {
      Accept: `${accept}, text/html;q=0.5`,
      'Accept-Language': 'nl',
      ...(server && { 'X-Forwarded-Proto': 'https' }),
    });
    assert.match(markdown.headers.get('content-type'), /^text\/markdown/);
    assert.equal(markdown.headers.get('cache-control'), 'no-store');
    assert.match(await markdown.text(), /^# /);
  }
  const flight = await get('/docs/backups?check=1', 200, {
    RSC: '1',
    'Next-Router-Prefetch': '1',
  });
  assert.match(flight.headers.get('content-type'), /^text\/x-component/);
  assert.equal(flight.headers.get('cache-control'), 'no-store');
  await get('/it/docs', 404);
  for (const path of [
    '/brand/logo-light.png',
    '/brand/logo-dark.png',
    '/icon.png',
    '/_next/image?url=%2Fbrand%2Flogo-light.png&w=256&q=75',
  ]) {
    const response = await get(path);
    assert.match(response.headers.get('content-type'), /^image\//);
    await response.arrayBuffer();
  }
  const llmsIndex = await (await get('/llms.txt')).text();
  assert.match(llmsIndex, /\]\(\/docs\/backups\.md\)/);
  assert.doesNotMatch(llmsIndex, /\]\(\/en\/docs/);
  // The help drawer in the Control Panel groups guides by these plain lines.
  assert.match(llmsIndex, /^- Backups$/m);
  assert.match(
    await (await get('/robots.txt')).text(),
    /https:\/\/docs.vecloud.eu\/sitemap.xml/,
  );
  console.log(
    JSON.stringify({
      target: server ? 'standalone' : base,
      pages: pages.length,
      locales: counts,
      layout: 'notebook',
      search: 'passed',
      markdown: 'passed',
      alternates: 'passed',
      redirects: 'passed',
      images: 'passed',
      walkthroughs: walkthroughNames.size,
      screenshotPairs: screenshotNames.size,
      optimizedScreenshots: optimizedScreenshots.size,
      screenshotCache: 'passed',
      internalLinks: internalLinks.size,
      notFound: 'passed',
    }),
  );
} finally {
  claude?.close();
  if (server && server.exitCode === null) {
    const exited = once(server, 'exit');
    server.kill('SIGTERM');
    const timer = setTimeout(() => server.kill('SIGKILL'), 3000);
    await exited;
    clearTimeout(timer);
  }
}
