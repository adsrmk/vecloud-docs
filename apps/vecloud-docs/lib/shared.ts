import { createGetUrl } from 'fumadocs-core/source';
import { i18n, type Locale } from './i18n';

export const appName = 'veCloud Docs';
export const siteUrl = 'https://docs.vecloud.eu';
export const docsRoute = '/docs';
export const docsImageRoute = '/og/docs';

// fill this with your actual GitHub info, for example:
export const gitConfig = {
  user: 'adsrmk',
  repo: 'vecloud-docs',
  branch: 'dev',
};

const getImageUrl = createGetUrl(docsImageRoute);
export const getHomeUrl = createGetUrl('', i18n);
export const getDocsUrl = createGetUrl(docsRoute, i18n);
const getReleaseUrl = createGetUrl('/changelog', i18n);
export const getChangelogUrl = (locale: Locale) => getReleaseUrl([], locale);

export function languageAlternates(slugs?: string[]) {
  const getUrl = slugs ? getDocsUrl : getHomeUrl;
  return localizedAlternates((locale) => getUrl(slugs ?? [], locale));
}

export function localizedAlternates(getUrl: (locale: Locale) => string) {
  return Object.fromEntries([
    ...i18n.languages.map((locale) => [locale, getUrl(locale)]),
    ['x-default', getUrl(i18n.defaultLanguage)],
  ]);
}

export function getPageImageUrl(page: { slugs: string[]; locale?: string }) {
  const segments = [...page.slugs, 'image.png'];

  return {
    segments,
    url: getImageUrl([page.locale ?? i18n.defaultLanguage, ...segments]),
  };
}
