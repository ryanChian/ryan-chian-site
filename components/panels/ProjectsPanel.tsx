import Image from "next/image";
import { PROJECTS, safeHref, type Project, type ProjectLink } from "@/lib/content";

function GitHubMark() {
  return (
    <svg className="github-card-mark" viewBox="0 0 16 16" width="44" height="44" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"
      />
    </svg>
  );
}

function ProjectVisual({ project }: Readonly<{ project: Project }>) {
  const v = project.visual;
  if (v.kind === "image") {
    return <Image className="project-image" data-fit={v.fit} data-backdrop={v.backdrop} src={v.src} alt={v.alt} width={v.width} height={v.height} sizes="(max-width: 760px) 92vw, 440px" />;
  }
  const href = safeHref(v.href);
  const card = (
    <>
      <GitHubMark />
      <span className="github-card-repo">{v.repo}</span>
    </>
  );
  if (!href) return <div className="project-image github-card">{card}</div>;
  return (
    <a className="project-image github-card" data-cursor="link" href={href} target="_blank" rel="noopener noreferrer" aria-label={`${v.repo} on GitHub`}>
      {card}
    </a>
  );
}

function ProjectLinks({ links }: Readonly<{ links: readonly ProjectLink[] }>) {
  const safe = links.flatMap((l) => {
    const href = safeHref(l.href);
    return href ? [{ label: l.label, href }] : [];
  });
  if (safe.length === 0) return null;
  return (
    <ul className="project-links">
      {safe.map((l) => (
        <li key={l.href}>
          <a className="project-link" data-cursor="link" href={l.href} target="_blank" rel="noopener noreferrer">
            {l.label} <span aria-hidden="true">↗</span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Projects, alternating image left and right. */
export function ProjectsPanel() {
  return (
    <ol className="projects">
      {PROJECTS.map((p, i) => (
        <li key={p.title} className="project" data-flip={i % 2 === 1}>
          <div className="project-copy">
            <p className="project-meta">{p.meta}</p>
            <h3 className="project-title">{p.title}</h3>
            <p className="project-one-liner">{p.oneLiner}</p>
            <p className="project-description">{p.description}</p>
            <ul className="tags" aria-label="Built with">
              {p.tags.map((t) => (
                <li key={t} className="tag">
                  {t}
                </li>
              ))}
            </ul>
            <ProjectLinks links={p.links} />
          </div>
          <ProjectVisual project={p} />
        </li>
      ))}
    </ol>
  );
}
