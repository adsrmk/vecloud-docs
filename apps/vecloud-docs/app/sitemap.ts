import type { MetadataRoute } from 'next';
import { source } from '@/lib/source';
import { languageAlternates, siteUrl } from '@/lib/shared';
import { i18n } from '@/lib/i18n';

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];
  for (const locale of i18n.languages) {
    for (const page of source.getPages(locale)) {
      entries.push({
        url: siteUrl + page.url,
        alternates: { languages: absoluteLanguages(languageAlternates(page.slugs)) },
      });
    }
  }
  return entries;
}

function absoluteLanguages(languages: Record<string, string>) {
  return Object.fromEntries(
    Object.entries(languages).map(([locale, path]) => [locale, siteUrl + path]),
  );
}
