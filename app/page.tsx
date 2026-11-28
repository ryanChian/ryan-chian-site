import { Cursor } from "@/components/cursor/Cursor";
import { Header } from "@/components/chrome/Header";
import { Hero } from "@/components/hero/Hero";
import { MotionPrefsProvider } from "@/components/motion/MotionPrefs";
import { PointerProvider } from "@/components/pointer/PointerProvider";
import { Scene } from "@/components/scene/Scene";
import { TimeProvider } from "@/components/time/TimeProvider";

export default function Home() {
  return (
    <MotionPrefsProvider>
      <TimeProvider>
        <PointerProvider>
          <a href="#main" className="skip-link">
            Skip to content
          </a>
          <Scene />
          <Header />
          <main id="main">
            <Hero />
          </main>
          <Cursor />
        </PointerProvider>
      </TimeProvider>
    </MotionPrefsProvider>
  );
}
