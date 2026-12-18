# Content layout

SciWriter owns `content/theory/` and `content/applications/`.

```
content/theory/en/<slug>.mdx
content/theory/ru/<slug>.mdx
content/applications/en/<slug>.mdx
content/applications/ru/<slug>.mdx
```

English is served at `/theory/<slug>/` and `/applications/<slug>/`.
Russian is served at `/ru/theory/<slug>/` and `/ru/applications/<slug>/`.
Use the same slug in both languages.

Frontmatter:

```yaml
---
title: Page title
summary: One-sentence summary for the section index.
order: 1
---
```

Footnotes use GFM syntax: `[^1]` in the text and `[^1]: citation` at the bottom.
Every factual claim carries a footnote to a record that BiblioCheck has verified in `data/references.json`. Unsourced claims are rewritten or removed rather than marked.

Pages are compiled at build time into static HTML (`output: "export"`), so the article text is present in view-source without JavaScript.
