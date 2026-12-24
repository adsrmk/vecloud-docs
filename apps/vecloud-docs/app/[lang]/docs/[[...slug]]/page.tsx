import { source } from '@/lib/source';
import {
  DocsBody,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
} from 'fumadocs-ui/layouts/notebook/page';
import { notFound } from 'next/navigation';
import { getMDXComponents } from '@/components/mdx';
import { TocLinks } from '@/components/toc-links';
import { DocsActions, Topics } from '@/components/topics';
import { isLocale } from '@/lib/i18n';
import type { Metadata } from 'next';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import { getDocsUrl, getPageImageUrl, languageAlternates } from '@/lib/shared';

const tocStyle = { style: 'block', list: { className: 'docs-toc-list' } } as const;

export default async function Page(
  props: PageProps<'/[lang]/docs/[[...slug]]'>,
) {
  const { slug, lang } = await props.params;
  const page = source.getPage(slug, lang);
  if (!page || !isLocale(lang)) notFound();

  const MDX = page.data.body;
  const isHome = page.slugs.length === 0;

  return (
    <DocsPage
      toc={page.data.toc}
      full={isHome}
      className="docs-article"
      breadcrumb={{
        includeRoot: { url: getDocsUrl(page.slugs.slice(0, 1), lang) },
        includePage: page.slugs.length > 1,
      }}
      footer={{ enabled: !isHome }}
      tableOfContent={{ ...tocStyle, footer: <TocLinks locale={lang} /> }}
      tableOfContentPopover={tocStyle}
    >
      <div className="docs-title-row">
        <DocsTitle className="docs-title">{page.data.title}</DocsTitle>
        {!isHome && (
          <MarkdownCopyButton markdownUrl={`${page.url}.md`} className="docs-copy-page" />
        )}
      </div>
      <DocsBody className="docs-body">
        <MDX
          components={getMDXComponents({
            // this allows you to link to other pages with relative file paths
            a: createRelativeLink(source, page),
            Topics: () => <Topics locale={lang} />,
            DocsActions: () => <DocsActions locale={lang} />,
          })}
        />
      </DocsBody>
    </DocsPage>
  );
}

export async function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata(
  props: PageProps<'/[lang]/docs/[[...slug]]'>,
): Promise<Metadata> {
  const params = await props.params;
  const page = source.getPage(params.slug, params.lang);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
    alternates: {
      canonical: page.url,
      languages: languageAlternates(page.slugs),
    },
    openGraph: {
      images: getPageImageUrl(page).url,
    },
  };
}
