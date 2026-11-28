import type { Point } from "./pointer";

export type Particle = Readonly<{
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Seconds alive. */
  age: number;
  /** Seconds until it disappears. */
  life: number;
  size: number;
  color: string;
  rotation: number;
  spin: number;
}>;

type Random = () => number;

const GRAVITY = 60;
const DRAG = 0.9;
const TRAIL_SPEED = 40;
const TRAIL_LIFE = [0.45, 0.8] as const;
const TRAIL_SIZE = [1.6, 4] as const;
const BURST_SPEED = [160, 320] as const;
const BURST_LIFE = [0.55, 0.95] as const;
const BURST_SIZE = [3, 7] as const;

const between = (r: Random, [min, max]: readonly [number, number]) => min + r() * (max - min);

function pick(palette: readonly string[], r: Random): string {
  if (palette.length === 0) throw new RangeError("sparkles: palette must not be empty");
  return palette[Math.min(palette.length - 1, Math.floor(r() * palette.length))];
}

/** Advances a particle by dt seconds. Returns a new particle. */
export function stepParticle(p: Particle, dt: number): Particle {
  const drag = Math.pow(DRAG, dt * 10);
  return {
    ...p,
    x: p.x + p.vx * dt,
    y: p.y + p.vy * dt,
    vx: p.vx * drag,
    vy: p.vy * drag + GRAVITY * dt,
    age: p.age + dt,
    rotation: p.rotation + p.spin * dt,
  };
}

export const isAlive = (p: Particle): boolean => p.age < p.life;

/** One small star left behind the cursor. */
export function spawnTrail(at: Point, palette: readonly string[], r: Random): Particle {
  const angle = r() * Math.PI * 2;
  return {
    x: at.x + (r() - 0.5) * 6,
    y: at.y + (r() - 0.5) * 6,
    vx: Math.cos(angle) * TRAIL_SPEED * r(),
    vy: Math.sin(angle) * TRAIL_SPEED * r() - 20,
    age: 0,
    life: between(r, TRAIL_LIFE),
    size: between(r, TRAIL_SIZE),
    color: pick(palette, r),
    rotation: r() * Math.PI,
    spin: (r() - 0.5) * 6,
  };
}

/** A ring of stars thrown out from a click. */
export function burst(at: Point, count: number, palette: readonly string[], r: Random): Particle[] {
  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 + (r() - 0.5) * 0.4;
    const speed = between(r, BURST_SPEED);
    return {
      x: at.x,
      y: at.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      age: 0,
      life: between(r, BURST_LIFE),
      size: between(r, BURST_SIZE),
      color: pick(palette, r),
      rotation: r() * Math.PI,
      spin: (r() - 0.5) * 10,
    };
  });
}
