'use client';

import { useCallback, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { DocsLayout, type DocsLayoutProps } from 'fumadocs-ui/layouts/notebook';
import type { AskAIProps } from './ask-ai';
import { AskLabel, DocsHeader } from './docs-header';
import { docsSidebar, SidebarLabels, type SidebarLabelsValue } from './docs-sidebar';

// Loads on the first use, so guides stay as light as without it.
const AskAI = dynamic(() => import('./ask-ai'), { ssr: false });

export function DocumentationLayout({
  sidebarLabels,
  assistant,
  ...props
}: DocsLayoutProps & {
  sidebarLabels: SidebarLabelsValue;
  assistant?: Pick<AskAIProps, 'locale' | 'text'>;
}) {
  const [open, setOpen] = useState(false);
  const opener = useRef<Element>(null);
  const onOpenChange = useCallback((next: boolean) => {
    if (next) opener.current = document.activeElement;
    else if (opener.current instanceof HTMLElement) opener.current.focus();
    setOpen(next);
  }, []);
  const close = useCallback(() => onOpenChange(false), [onOpenChange]);

  return (
    <SidebarLabels value={sidebarLabels}>
      <AskLabel value={assistant?.text.title ?? ''}>
        <DocsLayout
          {...props}
          slots={{ header: DocsHeader, sidebar: docsSidebar }}
          aiChat={
            assistant && {
              open,
              onOpenChange,
              panel: <AskAI {...assistant} open={open} onClose={close} />,
            }
          }
        />
      </AskLabel>
    </SidebarLabels>
  );
}
