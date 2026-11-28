import { Cursor } from "@/components/cursor/Cursor";
import { Header } from "@/components/chrome/Header";
import { Hero } from "@/components/hero/Hero";
import { MotionPrefsProvider } from "@/components/motion/MotionPrefs";
import { PanelHost } from "@/components/panels/PanelHost";
import { PanelProvider } from "@/components/panels/PanelContext";
import { PointerProvider } from "@/components/pointer/PointerProvider";
import { Scene } from "@/components/scene/Scene";
import { TimeProvider } from "@/components/time/TimeProvider";
import { readPosts, toMeta } from "@/lib/writing";

export default function Home() {
  const posts = readPosts().map(toMeta);
  return (
    <MotionPrefsProvider>
      <TimeProvider>
        <PointerProvider>
          <PanelProvider>
            <a href="#main" className="skip-link">
              Skip to content
            </a>
            <Header />
            <main id="main">
              <Hero />
              <Scene />
            </main>
            <PanelHost posts={posts} />
            <Cursor />
          </PanelProvider>
        </PointerProvider>
      </TimeProvider>
    </MotionPrefsProvider>
  );
}
