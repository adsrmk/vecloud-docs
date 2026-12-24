import Link from 'next/link';
import { ArrowUpRight, LifeBuoy } from 'lucide-react';
import type { Locale } from '@/lib/i18n';
import { getDocsUrl, panelUrl } from '@/lib/shared';
import { messages } from '@/lib/translations';

export function TocLinks({ locale }: { locale: Locale }) {
  const text = messages[locale];
  return (
    <div className="docs-toc-links">
      <Link href={getDocsUrl(['help', 'support-tickets'], locale)} prefetch={false}>
        <LifeBuoy aria-hidden /> {text.support}
      </Link>
      <a href={panelUrl}>
        <ArrowUpRight aria-hidden /> {text.openPanel}
      </a>
    </div>
  );
}
