# Writing guides

The guides help customers understand a service and solve a problem without contacting support. Say what something does and when it is needed, show how to do it, and say how to check the result. Keep the tone professional and friendly, and every sentence useful.

## Page structure

1. Front matter with `title` and `description` only.
   - `title`: short, sentence case, at most about 35 characters. It is also the sidebar label. Name the subject or task: "DNS records", "Restore a backup".
   - `description`: one sentence for search results and topic lists.
2. An opening paragraph of one or two sentences: what this page lets you do and where to find it in the Control Panel, for example **Domains → your website → DNS settings**.
3. If the feature depends on a role, plan or service, a `<Callout>` directly below with that condition.
4. Enough background to choose well: what the feature does, when to use it and what a change affects. Two to four sentences or a comparison table, placed where the reader needs it. Explain a technical term in half a sentence the first time a page uses it.
5. Sections (`##`) named after the task or question. Start each with the answer or the action. No linking sentences such as "With that decided, you can…".
6. After an action that takes time or can fail: how the reader sees that it worked, and what to do when it did not.
7. `## Next steps` as the last section: a list of two to four links, each followed by a colon and what the reader finds there.

A guide that gives access to a whole section has the same title as that section in `meta.<locale>.json`. The sidebar then shows it as "Overview".

## Choosing a form

- Three or more actions in order: `<Steps>` with a `###` heading per `<Step>`. A numbered list instead when every action fits in one or two sentences and a heading would only repeat it.
- Options, fields, types, limits or prices: a table.
- Alternatives that exclude each other: `<Tabs>`.
- Risk of losing data, downtime or access: `<Callout type="warning">`, placed before the action. Use at most a few per page.
- Symptoms and causes: a `## Troubleshooting` section with a `###` per symptom, or a table.
- Questions: `<Accordions>`, only in the FAQ.

## Text

- Address the reader directly, in the present tense and active voice. In Dutch and German use the informal form ("je", "du"); in French "vous"; in Spanish "tú".
- One idea per sentence. Leave out reassurances, sales language and repetition of what another guide explains; link to that guide.
- Write plainly and concretely. Avoid stock phrases such as "seamlessly", "simply", "in order to", "it is important to note" and "whether you are".
- Give an example where a value has a fixed form, with `example.com` or `203.0.113.10`.
- Use one name for one thing, the name in the Control Panel: **Control Panel**, website, domain, mailbox, forwarder, alias, backup, support ticket.
- Use the English button and menu labels from the Control Panel in **bold**, in every language. The table in `account/navigation` lists the menu names in the other languages of the Control Panel. Use `code` for values, paths, file names and commands.
- Use only facts about the current Control Panel. Do not promise features, times or limits that are not certain.

## Search and Ask AI

Ask AI and the search receive the text of the guides, without images.

- Every section must make sense on its own: name the feature and the screen instead of "this page" or "the option above".
- Never put a fact only in a screenshot or caption.
- Use the words customers use for a problem, and quote messages from the Control Panel exactly.
- Put limits, prices, times and conditions in the text, once, in the guide where the reader looks for them.
- Keep all English guides together below about 265,000 characters, screenshot tags not counted: see [Ask AI](../README.md#ask-ai).

## Screenshots

Use a screenshot when the reader has to recognize a screen, choose between options or check a result. Take it from the current Control Panel with fictitious data on `example.test`, in light and dark, with English labels. Update or remove it when the screen changes. Suppliers behind the platform are not named, unless the customer sees the name.

## Components

The help drawer in the Control Panel renders the same Markdown. It only knows `PortalScreenshot`, `Callout`, `Tabs`, `Tab`, `Steps`, `Step`, `Accordions`, `Accordion`, `Topics` and `DocsActions`. Any other component is invisible there. Do not import components in a guide.

## Languages

Every guide exists as `page.<locale>.mdx` in `en`, `nl`, `es`, `fr` and `de`, with the same sections, steps, tables, screenshots and links in the same order. Use relative links to `.mdx` files. Existing addresses stay the same: the Control Panel links to them.
