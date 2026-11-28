import { MotionToggle } from "@/components/ui/MotionToggle";
import { TimeToggle } from "@/components/ui/TimeToggle";

export function Header() {
  return (
    <header className="site-header">
      <nav className="pill-nav" aria-label="Site">
        <TimeToggle />
        <span className="pill-divider" aria-hidden="true" />
        <MotionToggle />
      </nav>
    </header>
  );
}
