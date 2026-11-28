import Image from "next/image";
import { FOREGROUND, LAMP_BULB, PLANT_LEFT, ROOF_EXTENSION_HEIGHT, toStagePercent } from "@/lib/stage";

const plantBox = toStagePercent(PLANT_LEFT);
/** mask-position percent that puts a layer of this size at this offset: offset / (box - size). */
const maskPos = (offset: number, size: number, of: number) => `${((offset / (of - size)) * 100).toFixed(3)}%`;
const plantMask = `${maskPos(PLANT_LEFT.left, PLANT_LEFT.width, FOREGROUND.width)} ${maskPos(PLANT_LEFT.top, PLANT_LEFT.height, FOREGROUND.height)}`;
const roofHeight = `${(ROOF_EXTENSION_HEIGHT / FOREGROUND.height) * 100}%`;
const bulb = { left: `${(LAMP_BULB.x / FOREGROUND.width) * 100}%`, top: `${(LAMP_BULB.y / FOREGROUND.height) * 100}%` };

/** The balcony, graded for the time of day, with the pendant lamp that switches on at night and a swaying plant. */
export function Foreground() {
  return (
    <>
      <Image className="fg-roof graded" src="/scene/roof.webp" alt="" width={FOREGROUND.width} height={ROOF_EXTENSION_HEIGHT} unoptimized draggable={false} style={{ top: `-${roofHeight}`, height: roofHeight }} />
      <Image className="fg-img graded" src="/scene/foreground.webp" alt="" width={FOREGROUND.width} height={FOREGROUND.height} priority unoptimized draggable={false} />
      <div className="fg-plant" style={plantBox}>
        <Image className="fg-plant-img graded anim" src="/scene/plant-left.webp" alt="" width={PLANT_LEFT.width} height={PLANT_LEFT.height} unoptimized draggable={false} />
      </div>
      <div className="fg-tint" style={{ "--plant-size": `${plantBox.width} ${plantBox.height}`, "--plant-pos": plantMask } as React.CSSProperties} />
      <div className="lamp" style={bulb}>
        <span className="lamp-cone" />
        <span className="lamp-halo" />
      </div>
      <span className="desk-pool" />
    </>
  );
}
