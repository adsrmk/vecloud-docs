'use client';

import { createContext, use, useMemo, useState, type SyntheticEvent } from 'react';
import { flushSync } from 'react-dom';
import Link from 'fumadocs-core/link';
import { usePathname } from 'fumadocs-core/framework';
import { useRouter } from 'next/navigation';
import type * as PageTree from 'fumadocs-core/page-tree';
import { useOnChange } from 'fumadocs-core/utils/use-on-change';
import { TreeContextProvider, useTreeContext, useTreePath } from 'fumadocs-ui/contexts/tree';
import {
  Sidebar,
  SidebarCollapseTrigger,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
  type SidebarProps,
} from 'fumadocs-ui/layouts/notebook/slots/sidebar';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface SidebarLabelsValue {
  allTopics: string;
  overview: string;
}

export const SidebarLabels = createContext<SidebarLabelsValue>({
  allTopics: 'All topics',
  overview: 'Overview',
});

/** One section of guides, or every section after choosing the back button. */
function DocsSidebar(props: SidebarProps) {
  const { allTopics, overview } = use(SidebarLabels);
  const { root, full } = useTreeContext();
  const pathname = usePathname();
  const router = useRouter();
  const [browsing, setBrowsing] = useState(false);
  // Opening another guide returns to the sidebar of its own section.
  useOnChange(pathname, () => setBrowsing(false));
  const section = root.type === 'folder' && !browsing ? root : undefined;

  const { sections, topics } = useMemo(() => {
    const map = (change: (folder: PageTree.Folder) => PageTree.Folder) =>
      full.children.map((node) => (node.type === 'folder' ? change(node) : node));
    return {
      // A guide named after its section is the overview of that section.
      sections: {
        ...full,
        children: map((folder) => ({
          ...folder,
          children: folder.children.map((node) =>
            node.type === 'page' && node.name === folder.name ? { ...node, name: overview } : node,
          ),
        })),
      },
      topics: {
        ...full,
        $id: `${full.$id}:topics`,
        children: map((folder) => ({ ...folder, root: undefined })),
      },
    };
  }, [full, overview]);

  // Load a guide as soon as the reader points at its link, so it opens without a wait.
  function preload(event: SyntheticEvent) {
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="/"]');
    if (link && link.pathname !== pathname) router.prefetch(link.pathname);
  }

  // The chosen control disappears, so keyboard focus moves to its counterpart.
  function browse(next: boolean, control: Element) {
    const sidebar = control.closest('#nd-sidebar, #nd-sidebar-mobile');
    flushSync(() => setBrowsing(next));
    sidebar
      ?.querySelector<HTMLElement>(
        next ? '.docs-sidebar-section[data-active="true"]' : '.docs-sidebar-back',
      )
      ?.focus();
  }

  return (
    <TreeContextProvider tree={section ? sections : topics}>
      <Sidebar
        {...props}
        components={{ Folder: SectionLink }}
        onPointerOver={preload}
        onFocus={preload}
        onClick={(event) => {
          const link = (event.target as Element).closest<HTMLAnchorElement>('.docs-sidebar-section');
          // The first guide of the current section is already open.
          if (link?.pathname === pathname) browse(false, link);
        }}
        banner={
          section && (
            <button
              type="button"
              className="docs-sidebar-back"
              aria-label={`${allTopics}: ${section.name}`}
              onClick={(event) => browse(true, event.currentTarget)}
            >
              <ChevronLeft aria-hidden />
              <span>{section.name}</span>
            </button>
          )
        }
      />
    </TreeContextProvider>
  );
}

function SectionLink({ item }: { item: PageTree.Folder }) {
  const path = useTreePath();
  const active = path.includes(item);
  const first = item.index ?? item.children.find((node) => node.type === 'page');
  if (!first) return null;
  return (
    <Link
      href={first.url}
      prefetch={false}
      data-active={active}
      aria-current={active || undefined}
      className="docs-sidebar-section"
    >
      {item.name}
      <ChevronRight aria-hidden />
    </Link>
  );
}

export const docsSidebar = {
  provider: SidebarProvider,
  root: DocsSidebar,
  trigger: SidebarTrigger,
  collapseTrigger: SidebarCollapseTrigger,
  useSidebar,
};
