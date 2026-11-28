import { MotionToggle } from "@/components/ui/MotionToggle";
import { TimeToggle } from "@/components/ui/TimeToggle";
import { SectionNav } from "./SectionNav";

/** Section links and the scene controls. On phones the section links move to a bar at the bottom. */
export function Header() {
  return (
    <header className="site-header">
      <nav className="pill-nav pill-nav--sections" aria-label="Sections">
        <SectionNav />
      </nav>
      <div className="pill-nav pill-nav--controls" role="group" aria-label="Scene controls">
        <TimeToggle />
        <span className="pill-divider" aria-hidden="true" />
        <MotionToggle />
      </div>
    </header>
  );
}
