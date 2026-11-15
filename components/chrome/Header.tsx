import { Magnetic } from "@/components/ui/Magnetic";
import { MotionToggle } from "@/components/ui/MotionToggle";

export function Header() {
  return (
    <header className="site-header">
      <Magnetic strength={0.35}>
        <a href="#hero" className="chip chip--logo" data-cursor="link" aria-label="Ryan Chian, back to top">
          <span aria-hidden="true">rc</span>
        </a>
      </Magnetic>
      <MotionToggle />
    </header>
  );
}
