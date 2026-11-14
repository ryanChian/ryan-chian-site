import type { Metadata } from "next";
import { CHARACTER_VARIANTS } from "@/lib/characterVariants";
import { MotionPrefsProvider } from "@/components/motion/MotionPrefs";
import { PointerProvider } from "@/components/pointer/PointerProvider";
import { LineupCanvas } from "./LineupCanvas";

export const metadata: Metadata = { title: "Pick a character", robots: { index: false, follow: false } };

export default function CharactersPage() {
  return (
    <MotionPrefsProvider>
      <PointerProvider>
        <main className="lineup">
          <h1 className="lineup-title">Pick a character</h1>
          <div className="lineup-stage">
            <LineupCanvas />
          </div>
          <ol className="lineup-labels">
            {CHARACTER_VARIANTS.map((v) => (
              <li key={v.id}>
                <span className="lineup-letter">{v.id.toUpperCase()}</span>
                {v.label}
              </li>
            ))}
          </ol>
        </main>
      </PointerProvider>
    </MotionPrefsProvider>
  );
}
