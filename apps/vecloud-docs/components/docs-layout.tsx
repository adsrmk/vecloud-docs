'use client';

import { DocsLayout, type DocsLayoutProps } from 'fumadocs-ui/layouts/notebook';
import { DocsHeader } from './docs-header';
import { docsSidebar, SidebarLabels, type SidebarLabelsValue } from './docs-sidebar';

export function DocumentationLayout({
  sidebarLabels,
  ...props
}: DocsLayoutProps & { sidebarLabels: SidebarLabelsValue }) {
  return (
    <SidebarLabels value={sidebarLabels}>
      <DocsLayout {...props} slots={{ header: DocsHeader, sidebar: docsSidebar }} />
    </SidebarLabels>
  );
}
