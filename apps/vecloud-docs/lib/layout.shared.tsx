import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { getDocsUrl, panelUrl } from './shared';
import { i18n, type Locale } from './i18n';
import { messages, ui } from './translations';
import { uiTranslations } from 'fumadocs-ui/i18n';

export const translations = i18n
  .translations()
  .extend(uiTranslations())
  .add(ui);

export function baseOptions(locale: Locale): BaseLayoutProps {
  const text = messages[locale];
  return {
    nav: {
      url: getDocsUrl([], locale),
      title: (
        <span className="docs-brand">
          <span className="docs-brand-logo" role="img" aria-label="veCloud" />
          <span className="docs-brand-label">Docs</span>
        </span>
      ),
    },
    links: [
      { on: 'nav', text: text.getStarted, url: getDocsUrl(['snelstart'], locale) },
      { on: 'nav', text: text.help, url: getDocsUrl(['help'], locale), active: 'nested-url' },
      { on: 'menu', type: 'button', text: text.openPanel, url: panelUrl, external: true },
    ],
  };
}
