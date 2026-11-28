import Image from "next/image";
import { SCENES } from "@/lib/scenes";
import { skylineBox } from "@/lib/stage";

const pct = (v: number) => `${(v * 100).toFixed(4)}%`;

/** The three paintings, stacked and registered on one waterline. CSS shows the one matching data-time. */
export function Skyline() {
  return (
    <>
      {SCENES.map((s) => {
        const box = skylineBox(s);
        return (
          <div key={s.id} className="skyline" data-scene={s.id} style={{ left: pct(box.left), top: pct(box.top), width: pct(box.width), height: pct(box.height) }}>
            <Image className="skyline-img" src={s.src} alt="" width={s.width} height={s.height} priority unoptimized draggable={false} />
            {s.lights.map((src, i) => (
              <Image key={src} className="skyline-lights anim" src={src} alt="" width={s.width} height={s.height} unoptimized draggable={false} style={{ "--i": i } as React.CSSProperties} />
            ))}
          </div>
        );
      })}
    </>
  );
}
