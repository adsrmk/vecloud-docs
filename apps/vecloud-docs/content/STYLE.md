# Writing guides

The guides follow the structure of developer documentation such as Vercel's: say what the reader can do, then show how, in as few words as possible.

## Page structure

1. Front matter with `title` and `description` only.
   - `title`: short, sentence case, at most about 35 characters. It is also the sidebar label. Name the subject or task: "DNS records", "Restore a backup".
   - `description`: one sentence for search results and topic lists.
2. An opening paragraph of one or two sentences: what this page lets you do and where to find it in the Control Panel, for example **Domains → your website → DNS settings**.
3. If the feature depends on a role, plan or service, a `<Callout>` directly below with that condition.
4. Sections (`##`) named after the task or question. Start each with the answer or the action. No linking sentences such as "With that decided, you can…".
5. `## Next steps` as the last section: a list of two to four links, each followed by a colon and what the reader finds there.

A guide that gives access to a whole section has the same title as that section in `meta.<locale>.json`. The sidebar then shows it as "Overview".

## Choosing a form

- Three or more actions in order: `<Steps>` with a `###` heading per `<Step>`. Two or three very short clicks: a numbered list.
- Options, fields, types, limits or prices: a table.
- Alternatives that exclude each other: `<Tabs>`.
- Risk of losing data, downtime or access: `<Callout type="warning">`, placed before the action. Use at most a few per page.
- Symptoms and causes: a `## Troubleshooting` section with a `###` per symptom, or a table.
- Questions: `<Accordions>`, only in the FAQ.

## Text

- Address the reader directly, in the present tense and active voice. In Dutch and German use the informal form ("je", "du"); in French "vous"; in Spanish "tú".
- One idea per sentence. Leave out introductions, reassurances and repetition.
- Use the English button and menu labels from the Control Panel in **bold**, in every language. Use `code` for values, paths, file names and commands.
- Use only facts about the current Control Panel. Do not promise features, times or limits that are not certain.

## Components

The help drawer in the Control Panel renders the same Markdown. It only knows `PortalScreenshot`, `Callout`, `Tabs`, `Tab`, `Steps`, `Step`, `Accordions`, `Accordion`, `Topics` and `DocsActions`. Any other component, including `PortalWalkthrough`, is invisible there: never put necessary information only in such a component. Do not import components in a guide.

## Languages

Every guide exists as `page.<locale>.mdx` in `en`, `nl`, `es`, `fr` and `de`, with the same sections, steps, tables, screenshots and links in the same order. Use relative links to `.mdx` files. Existing addresses stay the same: the Control Panel links to them.
