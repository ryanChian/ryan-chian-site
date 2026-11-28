import { ABOUT } from "@/lib/content";

export function AboutPanel() {
  return (
    <div className="prose">
      {ABOUT.paragraphs.map((p) => (
        <p key={p}>{p}</p>
      ))}
    </div>
  );
}
