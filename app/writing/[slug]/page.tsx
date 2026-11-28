import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FootnoteList, Markdown } from "@/components/writing/Markdown";
import { readPost, readPosts } from "@/lib/writing";

type Props = Readonly<{ params: Promise<{ slug: string }> }>;

/** Only posts that exist are built; any other slug is a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return readPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = readPost((await params).slug);
  return post ? { title: `${post.title} · Ryan Chian`, description: post.summary } : {};
}

export default async function ArticlePage({ params }: Props) {
  const post = readPost((await params).slug);
  if (!post) notFound();
  return (
    <div className="article-page">
      <nav className="article-nav" aria-label="Site">
        <Link href="/" className="article-back">
          <span aria-hidden="true">←</span> Back to the room
        </Link>
      </nav>
      <main id="main" className="article">
        <header className="article-head">
          <p className="article-kicker">Writing</p>
          <h1 className="article-title">{post.title}</h1>
          <p className="article-byline">
            By Ryan Chian · <time dateTime={post.date}>{post.displayDate}</time>
          </p>
          {post.lead && <p className="article-lead">{post.lead}</p>}
        </header>
        <div className="article-body">
          <Markdown nodes={post.tree.children} footnotes={post.footnotes} />
        </div>
        <FootnoteList footnotes={post.footnotes} />
        <footer className="article-foot">
          <Link href="/" className="article-back">
            <span aria-hidden="true">←</span> Back to the room
          </Link>
        </footer>
      </main>
    </div>
  );
}
