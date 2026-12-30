import {
  ArchiveRestore,
  CodeXml,
  CreditCard,
  Database,
  Folder,
  Gauge,
  Globe,
  LayoutGrid,
  LifeBuoy,
  Mail,
  PanelsTopLeft,
  ShieldCheck,
  Users,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import type { Locale } from '@/lib/i18n';
import { getDocsUrl, panelUrl } from '@/lib/shared';
import { source } from '@/lib/source';
import { messages } from '@/lib/translations';

/** By the folder name of the section. */
const icons: Record<string, LucideIcon | undefined> = {
  websites: Globe,
  applications: LayoutGrid,
  wordpress: PanelsTopLeft,
  files: Folder,
  databases: Database,
  backups: ArchiveRestore,
  'dns-ssl': ShieldCheck,
  email: Mail,
  performance: Gauge,
  developers: CodeXml,
  account: Users,
  billing: CreditCard,
  help: LifeBuoy,
};

/** Cards for every section, in the groups and order of the sidebar. */
export function Topics({ locale }: { locale: Locale }) {
  const groups: { name: React.ReactNode; topics: React.ReactNode[] }[] = [];
  for (const node of source.getPageTree(locale).children) {
    if (node.type === 'separator') groups.push({ name: node.name, topics: [] });
    if (node.type !== 'folder') continue;
    const first = node.index ?? node.children.find((child) => child.type === 'page');
    if (!first) continue;
    const Icon = icons[first.url.slice(getDocsUrl([], locale).length + 1).split('/')[0]];
    groups.at(-1)?.topics.push(
      <li key={first.url}>
        <Link href={first.url} prefetch={false} className="docs-card">
          <span className="docs-card-title">
            {Icon && <Icon aria-hidden />}
            {node.name}
          </span>
          <span className="docs-card-text">{node.description}</span>
        </Link>
      </li>,
    );
  }

  return (
    <div className="docs-topics not-prose">
      {groups.filter((group) => group.topics.length).map((group, index) => (
        <section key={index}>
          <h3>{group.name}</h3>
          <ul role="list">{group.topics}</ul>
        </section>
      ))}
    </div>
  );
}

export function DocsActions({ locale }: { locale: Locale }) {
  const text = messages[locale];
  return (
    <div className="docs-actions not-prose">
      <Link href={getDocsUrl(['snelstart'], locale)} className="docs-button docs-button-primary">
        {text.getStarted}
      </Link>
      <a href={panelUrl} className="docs-button">
        {text.openPanel}
      </a>
    </div>
  );
}
