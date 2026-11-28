import { Cloud, type CloudShape } from "./overlays/Cloud";

/** top is in stage fractions; lanes sit between the hero text and the city so cream letters stay clear. */
type WindowCloud = Readonly<{ top: string; width: string; duration: number; delay: number; shape: CloudShape; opacity: number }>;

const WINDOW_CLOUDS: readonly WindowCloud[] = [
  { top: "29%", width: "11%", duration: 140, delay: -30, shape: 3, opacity: 0.7 },
  { top: "37%", width: "7%", duration: 190, delay: -120, shape: 1, opacity: 0.6 },
  { top: "44%", width: "13%", duration: 165, delay: -75, shape: 0, opacity: 0.55 },
  { top: "33%", width: "9%", duration: 240, delay: -200, shape: 2, opacity: 0.5 },
];

/** Slow clouds drifting across the window, in front of the painted sky and behind the window frame. */
export function WindowClouds() {
  return (
    <div className="window-clouds" aria-hidden="true">
      {WINDOW_CLOUDS.map((c) => (
        <div key={`${c.top}-${c.shape}`} className="window-cloud" style={{ top: c.top }}>
          <div className="window-cloud-drift ambient" style={{ width: c.width, animationDuration: `${c.duration}s`, animationDelay: `${c.delay}s` }}>
            <Cloud shape={c.shape} style={{ width: "100%", opacity: c.opacity }} />
          </div>
        </div>
      ))}
    </div>
  );
}
