import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DocsPage, DocsTitle } from 'fumadocs-ui/layouts/notebook/page';
import { DocumentationLayout } from '@/components/documentation-layout';
import { releases } from '@/lib/changelog';
import { isLocale } from '@/lib/i18n';
import { getChangelogUrl, localizedAlternates } from '@/lib/shared';
import { changelogLabels } from '@/lib/translations';

const latestReleases = releases.toSorted((a, b) => b.date.localeCompare(a.date));

export async function generateMetadata({
  params,
}: PageProps<'/[lang]/changelog'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { title, description } = changelogLabels[lang];
  return {
    title,
    description,
    alternates: {
      canonical: getChangelogUrl(lang),
      languages: localizedAlternates(getChangelogUrl),
    },
  };
}

export default async function Changelog({ params }: PageProps<'/[lang]/changelog'>) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const labels = changelogLabels[lang];
  const formatDate = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : lang, {
    dateStyle: 'long',
    timeZone: 'UTC',
  });

  return (
    <DocumentationLayout locale={lang}>
      <DocsPage
        breadcrumb={{ enabled: false }}
        footer={{ enabled: false }}
        tableOfContent={{ enabled: false }}
        className="docs-changelog md:ps-10 xl:ps-12"
      >
        <DocsTitle className="docs-article-title">{labels.title}</DocsTitle>
        <p className="docs-changelog-description">{labels.description}</p>
        <ol className="docs-changelog-list">
          {latestReleases.map(({ id, date, version, copy }) => {
            const entry = copy[lang];
            return (
              <li key={id} id={id} className="docs-changelog-entry">
                <time dateTime={date}>{formatDate.format(new Date(date))}</time>
                <article>
                  <span className="docs-changelog-version">{`v${version}`}</span>
                  <h2><a href={'#' + id}>{entry.title}</a></h2>
                  <p>{entry.body}</p>
                </article>
              </li>
            );
          })}
        </ol>
      </DocsPage>
    </DocumentationLayout>
  );
}
