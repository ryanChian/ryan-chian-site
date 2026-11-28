import Link from "next/link";
import type { PostMeta } from "@/lib/writing";

/** Spine heights, so the shelf looks lived in rather than uniform. */
const HEIGHTS = Object.freeze(["94%", "82%", "100%", "88%"]);

function EmptyShelf() {
  return (
    <>
      <div className="shelf" aria-hidden="true">
        <span className="spine spine--amber" style={{ height: "86%" }}>
          <span>soon</span>
        </span>
      </div>
      <p className="posts-empty">Articles coming soon.</p>
    </>
  );
}

/** One spine per article on the shelf, then the articles as a list. Each opens its own reading page. */
export function WritingPanel({ posts }: Readonly<{ posts: readonly PostMeta[] }>) {
  if (posts.length === 0) return <EmptyShelf />;
  return (
    <>
      <div className="shelf" aria-hidden="true">
        {posts.map((p, i) => (
          <Link key={p.slug} href={`/writing/${p.slug}`} className={`spine spine--${p.spine ?? "amber"}`} style={{ height: HEIGHTS[i % HEIGHTS.length] }} tabIndex={-1} data-cursor="link">
            <span>{p.title}</span>
          </Link>
        ))}
      </div>
      <ol className="posts">
        {posts.map((p) => (
          <li key={p.slug} className="post">
            <h3 className="post-title">
              <Link href={`/writing/${p.slug}`} className="post-link" data-cursor="link">
                {p.title}
              </Link>
            </h3>
            <p className="post-date">
              <time dateTime={p.date}>{p.displayDate}</time>
            </p>
            <p className="post-summary">{p.summary}</p>
          </li>
        ))}
      </ol>
    </>
  );
}
