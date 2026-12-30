import { DocumentationLayout } from '@/components/docs-layout';
import { assistantEnabled } from '@/lib/assistant';
import { isLocale } from '@/lib/i18n';
import { baseOptions } from '@/lib/layout.shared';
import { source } from '@/lib/source';
import { messages } from '@/lib/translations';
import { notFound } from 'next/navigation';

export default async function Layout({
  children,
  params,
}: LayoutProps<'/[lang]/docs'>) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const options = baseOptions(lang);
  return (
    <DocumentationLayout
      {...options}
      nav={{ ...options.nav, mode: 'top' }}
      tree={source.getPageTree(lang)}
      tabs={false}
      // A visible sidebar can queue a dozen full article payloads. DocsSidebar
      // loads a guide once the reader points at its link.
      sidebar={{ collapsible: false, prefetch: false }}
      sidebarLabels={{ allTopics: messages[lang].allTopics, overview: messages[lang].overview }}
      assistant={assistantEnabled ? { locale: lang, text: messages[lang].ask } : undefined}
    >
      {children}
    </DocumentationLayout>
  );
}
