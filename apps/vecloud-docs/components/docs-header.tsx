'use client';

import { createContext, use, type ComponentProps } from 'react';
import { LinkItem } from 'fumadocs-ui/layouts/shared';
import { useNotebookLayout } from 'fumadocs-ui/layouts/notebook';
import { Languages, Menu, Sparkles } from 'lucide-react';

export const AskLabel = createContext('');

export function DocsHeader(props: ComponentProps<'header'>) {
  const askLabel = use(AskLabel);
  const { slots, navItems, props: { aiChat } } = useNotebookLayout();

  return (
    <header
      id="nd-subnav"
      {...props}
      className="docs-header layout:[--fd-header-height:64px]"
    >
      {slots.navTitle && <slots.navTitle className="docs-header-title" />}
      <nav className="docs-header-links">
        {navItems.map((item) =>
          !item.type || item.type === 'main' ? (
            <LinkItem key={item.url} item={item} className="docs-header-link">
              {item.text}
            </LinkItem>
          ) : null,
        )}
      </nav>
      <div className="docs-header-actions">
        {slots.searchTrigger && (
          <>
            <slots.searchTrigger.full hideIfDisabled className="docs-header-search" />
            <slots.searchTrigger.sm hideIfDisabled className="docs-icon-button docs-mobile-only" />
          </>
        )}
        {aiChat && (
          <button
            type="button"
            className="docs-button docs-header-ask"
            aria-expanded={aiChat.open}
            onClick={() => aiChat.onOpenChange(!aiChat.open)}
          >
            <Sparkles aria-hidden />
            <span>{askLabel}</span>
          </button>
        )}
        {slots.languageSelect && (
          <slots.languageSelect.root className="docs-icon-button">
            <Languages aria-hidden />
          </slots.languageSelect.root>
        )}
        {slots.themeSwitch && <slots.themeSwitch className="docs-theme-switch" />}
        {navItems.map((item) =>
          item.type === 'button' ? (
            <LinkItem key={item.url} item={item} className="docs-button docs-button-primary docs-header-panel">
              {item.text}
            </LinkItem>
          ) : null,
        )}
        {slots.sidebar && (
          <slots.sidebar.trigger className="docs-icon-button docs-mobile-only">
            <Menu aria-hidden />
          </slots.sidebar.trigger>
        )}
      </div>
    </header>
  );
}
