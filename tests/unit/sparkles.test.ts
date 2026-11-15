import { describe, expect, test } from "vitest";
import { burst, isAlive, spawnTrail, stepParticle, type Particle } from "@/lib/sparkles";

const seq = (values: number[]) => {
  let i = 0;
  return () => values[i++ % values.length];
};

const base: Particle = { x: 0, y: 0, vx: 10, vy: -10, age: 0, life: 1, size: 4, color: "#fff", spin: 0, rotation: 0 };

describe("stepParticle", () => {
  test("returns a new particle and leaves the input untouched", () => {
    const next = stepParticle(base, 0.1);
    expect(next).not.toBe(base);
    expect(base.x).toBe(0);
    expect(base.age).toBe(0);
  });
  test("moves by velocity and ages by dt", () => {
    const next = stepParticle(base, 0.1);
    expect(next.x).toBeCloseTo(1, 5);
    expect(next.age).toBeCloseTo(0.1, 5);
  });
  test("gravity pulls the particle down over time", () => {
    const next = stepParticle(base, 0.1);
    expect(next.vy).toBeGreaterThan(base.vy);
  });
  test("dies once its age passes its life", () => {
    expect(isAlive(stepParticle({ ...base, age: 0.95 }, 0.1))).toBe(false);
    expect(isAlive(base)).toBe(true);
  });
});

describe("spawnTrail", () => {
  test("spawns at the pointer with a palette color", () => {
    const p = spawnTrail({ x: 50, y: 60 }, ["#aaa111", "#bbb222"], seq([0.5]));
    expect(p.x).toBeCloseTo(50, 0);
    expect(["#aaa111", "#bbb222"]).toContain(p.color);
  });
  test("throws on an empty palette", () => {
    expect(() => spawnTrail({ x: 0, y: 0 }, [], Math.random)).toThrow(/palette/);
  });
});

describe("burst", () => {
  test("creates the requested number of particles spreading in all directions", () => {
    const ps = burst({ x: 0, y: 0 }, 8, ["#fff000"], seq([0.5]));
    expect(ps).toHaveLength(8);
    const angles = new Set(ps.map((p) => Math.sign(Math.round(p.vx))));
    expect(angles.size).toBeGreaterThan(1);
  });
});
