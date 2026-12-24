import { llms, loader } from 'fumadocs-core/source';
import { docsRoute } from './shared';
import { defineDocs } from 'fumadocs-mdx/macro';
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema';
import { i18n } from './i18n';

const docs = defineDocs({
  dir: 'content/docs',
  docs: {
    schema: pageSchema,
    postprocess: {
      includeProcessedMarkdown: true,
    },
  },
  meta: {
    schema: metaSchema,
  },
});

// See https://fumadocs.dev/docs/headless/source-api for more info
export const source = loader({
  i18n,
  baseUrl: docsRoute,
  source: docs.toFumadocsSource(),
  pageTree: {
    transformers: [
      {
        // The sidebar shows one section at a time.
        folder: (node) => ({ ...node, root: true }),
      },
    ],
  },
});

// The Control Panel reads these files for its help drawer. Keep section names
// on their own line, without links or descriptions.
export const docsLlms = llms(source, {
  section: () => false,
  renderDescription: (node, { lang }) =>
    (node.type === 'page' && source.getNodePage(node, lang)?.data.description) || '',
  renderPage: async (page) => `# ${page.data.title} (${page.url})

${await page.data.getText('processed')}`,
});
