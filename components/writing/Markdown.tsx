import { Fragment } from "react";
import type { Nodes, PhrasingContent, RootContent } from "mdast";
import { toString } from "mdast-util-to-string";
import type { Footnote } from "@/lib/writing";

type Notes = ReadonlyMap<string, Footnote>;
/** Notes already shown as a sidenote in this render: a second reference shows only the number. */
type Seen = Set<string>;

/** Links may be https, mailto, in-page anchors or site paths. Anything else renders as plain text. */
function linkHref(url: string): string | null {
  // "//host" and "/\\host" are read by browsers as another site, so only a plain path counts as local
  if (url.startsWith("#") || (url.startsWith("/") && url[1] !== "/" && url[1] !== "\\")) return url;
  try {
    return ["https:", "mailto:"].includes(new URL(url).protocol) ? url : null;
  } catch {
    return null;
  }
}

type Ctx = Readonly<{ notes: Notes; seen: Seen; inNote: boolean }>;

function children(nodes: readonly Nodes[], ctx: Ctx) {
  return nodes.map((n, i) => <Fragment key={i}>{render(n, ctx)}</Fragment>);
}

/** Plain text of a non-paragraph block in a note; list items stay apart. */
function plainText(block: Nodes): string {
  return block.type === "list" ? block.children.map((item) => toString(item)).join("; ") : toString(block);
}

/**
 * A footnote, flattened to inline content so it can sit inside a sentence as a sidenote: paragraphs keep
 * their links and emphasis; lists, quotes and code become plain text.
 */
function noteBody(note: Footnote, notes: Notes) {
  const ctx: Ctx = { notes, seen: new Set(), inNote: true };
  return note.node.children.map((block, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      {block.type === "paragraph" ? children(block.children, ctx) : plainText(block)}
    </Fragment>
  ));
}

/**
 * The note's number in the text. Narrow screens: a link down to the notes list. Wide screens: plain text,
 * with the note itself floated into the margin beside it (first reference only).
 */
function FootnoteRef({ note, notes, isFirst }: Readonly<{ note: Footnote; notes: Notes; isFirst: boolean }>) {
  return (
    <>
      <sup className="fn-ref">
        <a className="fn-ref-link" href={`#fn-${note.n}`} id={isFirst ? `fnref-${note.n}` : undefined} aria-label={`Note ${note.n}`}>
          {note.n}
        </a>
        <span className="fn-ref-num" aria-hidden="true">
          {note.n}
        </span>
      </sup>
      {isFirst && (
        <span className="sidenote" role="note" aria-label={`Note ${note.n}`}>
          <span className="sidenote-num">{note.n}</span> {noteBody(note, notes)}
        </span>
      )}
    </>
  );
}

function render(node: Nodes, ctx: Ctx): React.ReactNode {
  switch (node.type) {
    case "root":
      return children(node.children, ctx);
    case "paragraph":
      return <p>{children(node.children, ctx)}</p>;
    case "heading": {
      const Tag = `h${Math.min(Math.max(node.depth, 2), 4)}` as "h2" | "h3" | "h4";
      return <Tag>{children(node.children, ctx)}</Tag>;
    }
    case "text":
      return node.value;
    case "emphasis":
      return <em>{children(node.children, ctx)}</em>;
    case "strong":
      return <strong>{children(node.children, ctx)}</strong>;
    case "delete":
      return <del>{children(node.children, ctx)}</del>;
    case "inlineCode":
      return <code>{node.value}</code>;
    case "code":
      return (
        <pre>
          <code>{node.value}</code>
        </pre>
      );
    case "break":
      return <br />;
    case "thematicBreak":
      return <hr />;
    case "blockquote":
      return <blockquote>{children(node.children, ctx)}</blockquote>;
    case "list": {
      const items = children(node.children, ctx);
      return node.ordered ? <ol start={node.start ?? undefined}>{items}</ol> : <ul>{items}</ul>;
    }
    case "listItem":
      // tight list items hold a single paragraph; unwrap it so items don't get paragraph spacing
      return <li>{node.spread ? children(node.children, ctx) : node.children.map((c, i) => <Fragment key={i}>{c.type === "paragraph" ? children(c.children, ctx) : render(c, ctx)}</Fragment>)}</li>;
    case "link": {
      const href = linkHref(node.url);
      const body = children(node.children as PhrasingContent[], ctx);
      if (!href) return <>{body}</>;
      const external = href.startsWith("https:");
      return (
        <a href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>
          {body}
        </a>
      );
    }
    case "image": {
      const src = linkHref(node.url);
      // eslint-disable-next-line @next/next/no-img-element -- article images are author-supplied, any size
      return src ? <img src={src} alt={node.alt ?? ""} loading="lazy" /> : null;
    }
    case "footnoteReference": {
      const note = ctx.notes.get(node.identifier);
      if (!note) return null;
      // a note inside a note would nest sidenotes; show its number only
      if (ctx.inNote) return <sup>{note.n}</sup>;
      const isFirst = !ctx.seen.has(note.id);
      ctx.seen.add(note.id);
      return <FootnoteRef note={note} notes={ctx.notes} isFirst={isFirst} />;
    }
    case "linkReference":
    case "imageReference":
      // reference-style links aren't resolved; keep their text rather than lose it
      return node.type === "imageReference" ? (node.alt ?? null) : children(node.children, ctx);
    default:
      // raw HTML, tables and anything else are left out rather than rendered unsafely
      return null;
  }
}

/** The article body. Footnotes become sidenotes beside the text they belong to. */
export function Markdown({ nodes, footnotes }: Readonly<{ nodes: readonly RootContent[]; footnotes: readonly Footnote[] }>) {
  const ctx: Ctx = { notes: new Map(footnotes.map((f) => [f.id, f])), seen: new Set(), inNote: false };
  return <>{children(nodes, ctx)}</>;
}

/** The same notes as a numbered list at the end, shown on narrow screens where there is no margin. */
export function FootnoteList({ footnotes }: Readonly<{ footnotes: readonly Footnote[] }>) {
  if (footnotes.length === 0) return null;
  const notes: Notes = new Map(footnotes.map((f) => [f.id, f]));
  return (
    <section className="footnotes" aria-labelledby="footnotes-label">
      <h2 id="footnotes-label" className="footnotes-label">
        Notes
      </h2>
      <ol>
        {footnotes.map((f) => (
          <li key={f.id} id={`fn-${f.n}`}>
            {noteBody(f, notes)}{" "}
            <a href={`#fnref-${f.n}`} className="fn-back" aria-label={`Back to note ${f.n} in the text`}>
              ↩
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}
