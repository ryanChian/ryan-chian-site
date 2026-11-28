import { POSTS } from "@/lib/content";

/** Spine heights, so the shelf looks lived in rather than uniform. */
const HEIGHTS = Object.freeze(["94%", "82%", "100%", "88%"]);

/** Posts as book spines on a shelf, then the same posts as a list. */
export function WritingPanel() {
  return (
    <>
      <div className="shelf" aria-hidden="true">
        {POSTS.map((p, i) => (
          <a key={p.id} href={`#${p.id}`} className={`spine spine--${p.spine}`} style={{ height: HEIGHTS[i % HEIGHTS.length] }} tabIndex={-1}>
            <span>{p.title}</span>
          </a>
        ))}
        <span className="spine spine--soon" style={{ height: "62%" }}>
          <span>soon</span>
        </span>
      </div>
      <ol className="posts">
        {POSTS.map((p) => (
          <li key={p.id} id={p.id} className="post">
            <h3 className="post-title">{p.title}</h3>
            <p className="post-date">{p.date || "Date to come"}</p>
            <p className="post-summary">{p.summary}</p>
          </li>
        ))}
      </ol>
    </>
  );
}
