import type { Star } from "@/lib/stars";

/**
 * Twinkling stars, each on its own timing. Shown only at night (see .stars in scene.css). The twinkle is
 * gentle enough to keep under Reduce Motion, so it uses its own class rather than .anim; Pause still stops it.
 */
export function Stars({ stars, className }: Readonly<{ stars: readonly Star[]; className?: string }>) {
  return (
    <div className={`stars ${className ?? ""}`} aria-hidden="true">
      {stars.map((s) => (
        <span
          key={`${s.x.toFixed(3)}-${s.y.toFixed(3)}`}
          className={s.isBright ? "star star--bright" : "star"}
          style={
            {
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: s.size,
              height: s.size,
              animationDuration: `${s.duration.toFixed(2)}s`,
              animationDelay: `${s.delay.toFixed(2)}s`,
              "--lo": s.low.toFixed(2),
              "--hi": s.high.toFixed(2),
              "--peak": s.peak.toFixed(2),
              "--glow": `${s.glow.toFixed(1)}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
