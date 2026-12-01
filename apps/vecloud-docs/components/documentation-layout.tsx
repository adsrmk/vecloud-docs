import type { ReactNode } from 'react';
import { DocsLayout } from 'fumadocs-ui/layouts/notebook';
import { source } from '@/lib/source';
import { baseOptions } from '@/lib/layout.shared';
import type { Locale } from '@/lib/i18n';

export function DocumentationLayout({ locale, children }: { locale: Locale; children: ReactNode }) {
  const options = baseOptions(locale);
  // A visible sidebar can queue a dozen full article payloads.
  return (
    <DocsLayout
      tree={source.getPageTree(locale)}
      sidebar={{ className: 'bg-fd-card', collapsible: false, prefetch: false }}
      tabs={false}
      {...options}
      nav={{ ...options.nav, mode: 'top' }}
    >
      {children}
    </DocsLayout>
  );
}
