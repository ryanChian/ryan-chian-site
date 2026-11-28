import Image from "next/image";
import { PROJECTS, type Project } from "@/lib/content";

function ProjectImage({ project }: Readonly<{ project: Project }>) {
  if (project.image) {
    return <Image className="project-image" src={project.image} alt={project.imageAlt} width={960} height={600} sizes="(max-width: 760px) 92vw, 440px" />;
  }
  return (
    <div className="project-image project-image--empty" aria-hidden="true">
      <span>Image</span>
    </div>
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
              {p.tags.map((t, k) => (
                <li key={`${t}-${k}`} className="tag">
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <ProjectImage project={p} />
        </li>
      ))}
    </ol>
  );
}
