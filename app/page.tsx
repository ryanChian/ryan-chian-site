import { Hero } from "@/components/hero/Hero";
import { Cursor } from "@/components/cursor/Cursor";
import { MotionPrefsProvider } from "@/components/motion/MotionPrefs";
import { PointerProvider } from "@/components/pointer/PointerProvider";
import { Grain } from "@/components/scene/Grain";

export default function Home() {
  return (
    <MotionPrefsProvider>
      <PointerProvider>
        <a href="#hero-name" className="skip-link">
          Skip to content
        </a>
        <main id="main">
          <Hero />
          {/* Placeholder runway so the hero's scroll-out can be seen; the bio scene replaces it. */}
          <div className="scene-runway" aria-hidden="true" />
        </main>
        <Grain />
        <Cursor />
      </PointerProvider>
    </MotionPrefsProvider>
  );
}
