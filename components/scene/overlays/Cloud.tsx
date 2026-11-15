import { useId } from "react";

export type CloudShape = 0 | 1 | 2 | 3 | 4;

type CloudProps = Readonly<{
  className?: string;
  style?: React.CSSProperties;
  shape?: CloudShape;
}>;

type Silhouette = Readonly<{ viewBox: string; body: string; wisp?: string }>;

/**
 * Traced from the paintings' own clouds: lopsided cumulus with flat bases, most trailing a long thin wisp
 * off to one side, plus the flat stratus streaks that sit across the sky.
 */
const SILHOUETTES: readonly Silhouette[] = [
  {
    viewBox: "0 0 292 78",
    body: "M14 70 C3 70 3 54 16 52 C14 37 33 30 45 38 C51 18 82 13 93 32 C103 17 132 18 137 38 C151 30 173 37 171 53 C186 53 189 70 176 70 Z",
    wisp: "M150 72 C190 66 246 65 288 68 C250 75 196 77 150 74 Z",
  },
  {
    viewBox: "0 0 122 66",
    body: "M12 60 C2 60 4 46 16 46 C17 33 34 30 42 37 C49 22 72 21 79 35 C88 27 103 31 104 44 C116 43 120 60 108 60 Z",
  },
  {
    viewBox: "0 0 210 20",
    body: "M4 11 C44 3 128 2 206 7 C160 15 66 18 4 11 Z",
  },
  {
    viewBox: "0 0 236 56",
    body: "M10 50 C0 50 2 36 14 36 C16 22 36 18 46 28 C54 10 86 12 90 30 C98 26 112 30 112 42 C122 43 126 50 120 50 Z",
    wisp: "M96 51 C140 45 190 45 232 48 C194 54 140 56 96 53 Z",
  },
  {
    viewBox: "0 0 170 68",
    body: "M16 64 C4 64 6 48 20 48 C18 30 38 26 48 34 C52 14 78 8 90 22 C98 6 128 10 128 30 C144 26 158 38 150 50 C162 52 164 64 152 64 Z",
  },
];

/** A cloud drawn in the paintings' language: flat base, soft two-tone fill, thin outline. Colors follow the current backdrop. */
export function Cloud({ className, style, shape = 0 }: CloudProps) {
  const id = useId();
  const s = SILHOUETTES[shape];
  return (
    <svg className={className} style={style} viewBox={s.viewBox} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.15" className="cloud-top" />
          <stop offset="1" className="cloud-bottom" />
        </linearGradient>
      </defs>
      {s.wisp && <path d={s.wisp} fill={`url(#${id})`} stroke="var(--line)" strokeWidth="1.4" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />}
      <path d={s.body} fill={`url(#${id})`} stroke="var(--line)" strokeWidth="1.4" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
