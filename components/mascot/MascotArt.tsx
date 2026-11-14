"use client";

import { type MotionValue, motion } from "framer-motion";

export type MascotMotion = Readonly<{
  headX: MotionValue<number>;
  headY: MotionValue<number>;
  headRotate: MotionValue<number>;
  eyeX: MotionValue<number>;
  eyeY: MotionValue<number>;
  /** 1 open, ~0.08 closed. */
  eyeScaleY: MotionValue<number>;
  armRotate: MotionValue<number>;
  isHappy: boolean;
}>;

const SKIN = "#FFD9BD";

function Defs({ id }: Readonly<{ id: string }>) {
  return (
    <defs>
      <radialGradient id={`${id}-skin`} cx="0.38" cy="0.4" r="0.72">
        <stop offset="0" stopColor="#FFF4EA" />
        <stop offset="0.38" stopColor={SKIN} />
        <stop offset="0.78" stopColor="#ECA683" />
        <stop offset="1" stopColor="#A9607A" />
      </radialGradient>
      <radialGradient id={`${id}-hair`} cx="0.34" cy="0.22" r="0.85">
        <stop offset="0" stopColor="#57507A" />
        <stop offset="0.3" stopColor="#221E33" />
        <stop offset="1" stopColor="#07060C" />
      </radialGradient>
      <radialGradient id={`${id}-hoodie`} cx="0.36" cy="0.2" r="0.82">
        <stop offset="0" stopColor="#FFB58F" />
        <stop offset="0.24" stopColor="#FF7444" />
        <stop offset="0.62" stopColor="#E0461F" />
        <stop offset="1" stopColor="#7E2440" />
      </radialGradient>
      <radialGradient id={`${id}-eye`} cx="0.42" cy="0.34" r="0.75">
        <stop offset="0" stopColor="#3F3858" />
        <stop offset="1" stopColor="#040308" />
      </radialGradient>
      <radialGradient id={`${id}-blush`}>
        <stop offset="0" stopColor="#FF7F98" stopOpacity="0.85" />
        <stop offset="1" stopColor="#FF7F98" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-shoe`} cx="0.35" cy="0.3" r="0.8">
        <stop offset="0" stopColor="#5A5A80" />
        <stop offset="1" stopColor="#11111E" />
      </radialGradient>
      <filter id={`${id}-b3`} x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="3" />
      </filter>
      <filter id={`${id}-b8`} x="-40%" y="-40%" width="180%" height="180%">
        <feGaussianBlur stdDeviation="8" />
      </filter>
      <clipPath id={`${id}-head`}>
        <circle cx="200" cy="190" r="150" />
      </clipPath>
      <clipPath id={`${id}-body`}>
        <path d="M116 330 C106 404 110 470 150 494 C176 508 224 508 250 494 C290 470 294 404 284 330Z" />
      </clipPath>
      <mask id={`${id}-rim`}>
        <circle cx="200" cy="190" r="150" fill="#fff" />
        <circle cx="186" cy="174" r="150" fill="#000" />
      </mask>
    </defs>
  );
}

function Body({ id, armRotate }: Readonly<{ id: string; armRotate: MotionValue<number> }>) {
  return (
    <g>
      {/* shoes */}
      <ellipse cx="160" cy="506" rx="38" ry="22" fill={`url(#${id}-shoe)`} />
      <ellipse cx="240" cy="506" rx="38" ry="22" fill={`url(#${id}-shoe)`} />
      <ellipse cx="150" cy="498" rx="12" ry="5" fill="#fff" opacity="0.45" filter={`url(#${id}-b3)`} />
      <ellipse cx="230" cy="498" rx="12" ry="5" fill="#fff" opacity="0.45" filter={`url(#${id}-b3)`} />

      {/* left arm */}
      <ellipse cx="110" cy="404" rx="25" ry="48" fill={`url(#${id}-hoodie)`} transform="rotate(20 110 404)" />
      <circle cx="96" cy="446" r="21" fill={`url(#${id}-skin)`} />

      {/* hoodie body */}
      <path d="M116 330 C106 404 110 470 150 494 C176 508 224 508 250 494 C290 470 294 404 284 330Z" fill={`url(#${id}-hoodie)`} />
      <g clipPath={`url(#${id}-body)`}>
        <ellipse cx="200" cy="338" rx="120" ry="36" fill="#4A0E1C" opacity="0.6" filter={`url(#${id}-b8)`} />
        <path d="M152 432 Q200 422 248 432 L242 474 Q200 482 158 474Z" fill="#7E1E1A" opacity="0.28" />
        <ellipse cx="146" cy="380" rx="16" ry="38" fill="#fff" opacity="0.42" transform="rotate(16 146 380)" filter={`url(#${id}-b3)`} />
        <path d="M282 360 C292 420 284 470 250 494" fill="none" stroke="var(--glow, #FF7A4F)" strokeWidth="8" opacity="0.55" filter={`url(#${id}-b3)`} />
      </g>
      {/* hood rolled behind the neck */}
      <path d="M96 340 C110 296 290 296 304 340 C296 368 104 368 96 340Z" fill={`url(#${id}-hoodie)`} />
      <path d="M112 346 C140 362 260 362 288 346" fill="none" stroke="#7E2440" strokeWidth="5" opacity="0.45" strokeLinecap="round" />
      {/* hood strings */}
      <g stroke="#FFE8DA" strokeWidth="7" strokeLinecap="round">
        <path d="M183 348 L179 396" />
        <path d="M217 348 L221 396" />
      </g>

      {/* right arm, waves from the shoulder */}
      <motion.g style={{ rotate: armRotate, originX: "0.2", originY: "0.1" }}>
        <ellipse cx="290" cy="404" rx="25" ry="48" fill={`url(#${id}-hoodie)`} transform="rotate(-20 290 404)" />
        <circle cx="304" cy="446" r="21" fill={`url(#${id}-skin)`} />
        <circle cx="298" cy="440" r="6" fill="#fff" opacity="0.5" filter={`url(#${id}-b3)`} />
      </motion.g>
    </g>
  );
}

function Face({ id, m }: Readonly<{ id: string; m: MascotMotion }>) {
  return (
    <g>
      <motion.g style={{ x: m.eyeX, y: m.eyeY }}>
        <motion.g style={{ scaleY: m.eyeScaleY, originX: "50%", originY: "50%" }}>
          <ellipse cx="150" cy="234" rx="21" ry="28" fill={`url(#${id}-eye)`} />
          <ellipse cx="250" cy="234" rx="21" ry="28" fill={`url(#${id}-eye)`} />
          <ellipse cx="143" cy="223" rx="7.5" ry="9.5" fill="#fff" />
          <ellipse cx="243" cy="223" rx="7.5" ry="9.5" fill="#fff" />
          <circle cx="158" cy="246" r="3" fill="#fff" opacity="0.8" />
          <circle cx="258" cy="246" r="3" fill="#fff" opacity="0.8" />
        </motion.g>
      </motion.g>
      <ellipse cx="116" cy="276" rx="30" ry="18" fill={`url(#${id}-blush)`} opacity={m.isHappy ? 1 : 0.75} />
      <ellipse cx="284" cy="276" rx="30" ry="18" fill={`url(#${id}-blush)`} opacity={m.isHappy ? 1 : 0.75} />
      {m.isHappy ? (
        <path d="M184 270 Q200 296 216 270Z" fill="#7A2E3A" stroke="#7A2E3A" strokeWidth="4" strokeLinejoin="round" />
      ) : (
        <path d="M186 272 Q200 286 214 272" fill="none" stroke="#5E2532" strokeWidth="6" strokeLinecap="round" />
      )}
    </g>
  );
}

function Head({ id, m }: Readonly<{ id: string; m: MascotMotion }>) {
  return (
    <motion.g style={{ x: m.headX, y: m.headY, rotate: m.headRotate, originX: "50%", originY: "92%" }}>
      {/* ears */}
      <circle cx="52" cy="210" r="28" fill={`url(#${id}-skin)`} />
      <circle cx="348" cy="210" r="28" fill={`url(#${id}-skin)`} />
      <ellipse cx="56" cy="212" rx="11" ry="14" fill="#E39477" opacity="0.6" />
      <ellipse cx="344" cy="212" rx="11" ry="14" fill="#E39477" opacity="0.6" />

      {/* head sphere */}
      <circle cx="200" cy="190" r="150" fill={`url(#${id}-skin)`} />
      <circle cx="200" cy="190" r="150" fill="var(--glow, #FF7A4F)" mask={`url(#${id}-rim)`} opacity="0.7" filter={`url(#${id}-b3)`} />
      <ellipse cx="112" cy="226" rx="16" ry="9" fill="#fff" opacity="0.7" filter={`url(#${id}-b3)`} />

      <Face id={id} m={m} />

      {/* hair: glossy black vinyl with a fringe and a cowlick */}
      <path
        d="M50 218 C38 110 110 30 205 32 C302 34 364 108 352 214 C342 188 326 166 306 152 C300 176 280 184 262 168 C254 192 230 197 214 176 C204 198 174 200 164 177 C150 196 118 192 112 166 C92 176 68 194 50 218Z"
        fill={`url(#${id}-hair)`}
      />
      <path d="M206 36 C198 6 232 -6 250 14 C232 8 220 18 222 40Z" fill={`url(#${id}-hair)`} />
      <g clipPath={`url(#${id}-head)`} fill="none" strokeLinecap="round">
        <path d="M92 122 C114 80 150 58 196 52" stroke="#fff" strokeWidth="11" opacity="0.5" filter={`url(#${id}-b3)`} />
        <path d="M120 142 C132 120 150 106 172 100" stroke="#fff" strokeWidth="5" opacity="0.35" />
        <path d="M348 150 C340 120 320 92 290 72" stroke="var(--glow-2, #B98CFF)" strokeWidth="6" opacity="0.5" filter={`url(#${id}-b3)`} />
      </g>
    </motion.g>
  );
}

/** Glossy vinyl-toy Ryan. Pure drawing; all motion comes in through `m`. */
export function MascotArt({ id, m }: Readonly<{ id: string; m: MascotMotion }>) {
  return (
    <svg viewBox="0 -10 400 550" className="h-full w-full overflow-visible" aria-hidden="true" focusable="false">
      <Defs id={id} />
      <Body id={id} armRotate={m.armRotate} />
      <Head id={id} m={m} />
    </svg>
  );
}
