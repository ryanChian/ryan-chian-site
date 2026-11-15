import { Cursor } from "@/components/cursor/Cursor";
import { Header } from "@/components/chrome/Header";
import { Hero } from "@/components/hero/Hero";
import { Mascot } from "@/components/mascot/Mascot";
import { MotionPrefsProvider } from "@/components/motion/MotionPrefs";
import { PointerProvider } from "@/components/pointer/PointerProvider";
import { Backdrop } from "@/components/scene/Backdrop";
import { FloatingBits } from "@/components/scene/FloatingBits";

export default function Home() {
  return (
    <MotionPrefsProvider>
      <PointerProvider>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Backdrop />
        <FloatingBits />
        <Mascot />
        <Header />
        <main id="main">
          <Hero />
        </main>
        <Cursor />
      </PointerProvider>
    </MotionPrefsProvider>
  );
}
