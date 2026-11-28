# Adding an article

Articles are markdown files in `content/writing/`. Each file is one post, and its file name is the
post's address: `content/writing/deal-risk.md` becomes `/writing/deal-risk`.

File names use lowercase letters, numbers and single hyphens only (`my-first-post.md`). Files with any
other name are skipped.

## 1. Create the file

```markdown
---
title: The hidden risk in big tech deals
date: 2026-12-04
summary: One line that appears under the title in the Writing panel.
spine: rose
lead: An optional italic line shown under the title on the article page.
---

Your opening paragraph.

## First section

Text for the first section.

## Second section

More text.
```

| Field     | Required | Notes |
|-----------|----------|-------|
| `title`   | yes      | Shown on the shelf spine, in the list and on the article page. |
| `date`    | yes      | `YYYY-MM-DD`. Posts are listed newest first and shown as "Dec 4, 2026". |
| `summary` | yes      | One line under the title in the Writing panel. |
| `spine`   | no       | Book color on the shelf: `amber`, `rose`, `sage` or `lilac`. Left out, colors are given in turn. |
| `lead`    | no       | Italic line under the byline on the article page. |

The build stops with a message naming the file if `title`, `date` or `summary` is missing, or if the
date isn't in `YYYY-MM-DD` form.

## 2. Write the body

Standard markdown: paragraphs, `*italic*`, `**bold**`, `[links](https://example.com)`, lists,
`> quotes`, `` `code` ``, and images (`![alt text](/images/chart.png)`, with the file in `public/images/`).

- Use `##` for section headings. They are numbered automatically (1., 2., 3.).
- Use `###` for smaller headings inside a section. These are not numbered.
- Don't add the title as a heading. It comes from the frontmatter.
- Raw HTML and tables are not shown.

## 3. Footnotes

Put a marker in the text where the note belongs, and write the note anywhere in the file (the end is
easiest):

```markdown
The deal closed at a 40% premium.[^premium] Regulators took another look a year later.[^ftc]

[^premium]: Based on the closing price the day before the announcement.
[^ftc]: See the agency's statement from March.
```

- Markers can be any word or number (`[^1]`, `[^premium]`). Notes are numbered 1, 2, 3 in the order
  they first appear in the text, whatever you call them.
- On a wide screen each note sits in the right margin next to its line. On a phone they appear as a
  numbered list at the end, with links back to the text.
- Keep notes short: a sentence or two, in one paragraph. Lists, quotes or code inside a note show as
  plain text, and a note can't have its own note.
- Use inline links (`[text](https://…)`). Reference-style links (`[text][ref]`) show their text without the link.

## 4. Publish

Commit the file and push. Once the site redeploys, the post appears on the bookshelf and in the list,
and gets its own page. While `content/writing/` has no posts, the panel shows a single "soon" spine
and "Articles coming soon."
