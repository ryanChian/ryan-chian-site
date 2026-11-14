"use client";

import { useFrame, useLoader, useThree } from "@react-three/fiber";
import type { MotionValue } from "framer-motion";
import { easing } from "maath";
import { useEffect, useMemo, useRef } from "react";
import { type BufferGeometry, Color, type Group, MeshPhysicalMaterial, Vector3 } from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { layoutSplitName, layoutStackedName, type PlacedLetter } from "@/lib/letterLayout";
import { pointerOnPlaneZ } from "./scenePointer";
import { useScenePointer } from "./useScenePointer";

const FONT_URL = "/fonts/fredoka-bold.typeface.json";
const WORDS = ["ryan", "chian"] as const;
const SIZE = 0.92;
const DEPTH = 0.32;
const NAME_Z = -0.9;
const SPLIT_GAP = 2.05;
const STACK_LINE = 1.2;
const STACKED_TOP_Y = 4.7;
const REPEL_RADIUS = 1.1;
const REPEL_PUSH = 0.4;
const ENTRANCE_DELAY_S = 0.4;
const STAGGER_S = 0.08;
const DROP_HEIGHT = 7;

/** Resting tilt (radians) and lift so the name never sits on one rigid line. */
const REST = [
  { rz: 0.12, rx: -0.05, lift: 0.04 },
  { rz: -0.07, rx: 0.04, lift: -0.06 },
  { rz: 0.05, rx: -0.03, lift: 0.02 },
  { rz: -0.1, rx: 0.05, lift: -0.03 },
  { rz: 0.08, rx: -0.04, lift: -0.04 },
  { rz: -0.05, rx: 0.03, lift: 0.04 },
  { rz: 0.07, rx: -0.05, lift: -0.05 },
  { rz: -0.08, rx: 0.04, lift: 0.02 },
  { rz: 0.1, rx: -0.03, lift: -0.02 },
] as const;

/** Per-letter scroll scatter: upward travel, sideways spread, spin. */
const SCATTER = [
  { up: 5, side: -1.6, spin: 0.9 },
  { up: 6.5, side: -0.8, spin: -0.7 },
  { up: 4.5, side: -0.3, spin: 0.5 },
  { up: 6, side: 0.4, spin: -1 },
  { up: 7, side: -0.4, spin: 0.8 },
  { up: 5.2, side: 0.3, spin: -0.6 },
  { up: 6.4, side: 0.8, spin: 0.7 },
  { up: 4.8, side: 1.2, spin: -0.9 },
  { up: 5.8, side: 1.8, spin: 1 },
] as const;

function useLetterMaterial(): MeshPhysicalMaterial {
  return useMemo(
    () =>
      new MeshPhysicalMaterial({
        color: new Color("#ffe3ee"),
        roughness: 0.16,
        metalness: 0,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
        iridescence: 0.55,
        iridescenceIOR: 1.35,
        iridescenceThicknessRange: [180, 520],
        sheen: 0.4,
        sheenColor: new Color("#ffb7cf"),
        sheenRoughness: 0.4,
        specularIntensity: 0.7,
        envMapIntensity: 1,
      }),
    [],
  );
}

type LetterProps = Readonly<{
  letter: PlacedLetter;
  geometry: BufferGeometry;
  material: MeshPhysicalMaterial;
  progress: MotionValue<number>;
  isMotionOn: boolean;
}>;

function Letter({ letter, geometry, material, progress, isMotionOn }: LetterProps) {
  const ref = useRef<Group>(null);
  const camera = useThree((s) => s.camera);
  const pointer = useScenePointer();
  const hit = useMemo(() => new Vector3(), []);
  const push = useMemo(() => new Vector3(), []);
  const target = useMemo(() => new Vector3(), []);
  const rest = REST[letter.index % REST.length];
  const scatter = SCATTER[letter.index % SCATTER.length];
  const startedAt = useRef<number | null>(null);
  const home = useMemo(() => new Vector3(letter.x + letter.width / 2, letter.y + rest.lift, NAME_Z), [letter, rest]);

  useFrame(({ clock }, delta) => {
    const g = ref.current;
    if (!g) return;
    if (!isMotionOn) {
      g.position.copy(home);
      g.rotation.set(rest.rx, 0, rest.rz);
      g.scale.setScalar(1);
      return;
    }
    startedAt.current ??= clock.elapsedTime;
    const t = clock.elapsedTime - startedAt.current - ENTRANCE_DELAY_S - letter.index * STAGGER_S;
    const p = progress.get();
    push.set(0, 0, 0);
    if (pointer.isActive && pointerOnPlaneZ(camera, pointer.ndc.current, NAME_Z, hit)) {
      const dx = home.x - hit.x;
      const dy = home.y + SIZE * 0.35 - hit.y;
      const d = Math.hypot(dx, dy);
      if (d > 0 && d < REPEL_RADIUS) {
        const f = (1 - d / REPEL_RADIUS) ** 2 * REPEL_PUSH;
        push.set((dx / d) * f, (dy / d) * f, f * 0.6);
      }
    }
    const fall = Math.min(1, Math.max(0, t / 0.55));
    const drop = DROP_HEIGHT * (1 - fall) ** 2;
    const bounce = t > 0.55 && t < 1.1 ? Math.sin(((t - 0.55) / 0.55) * Math.PI) * 0.18 : 0;
    const idle = Math.sin(clock.elapsedTime * 1.1 + letter.index) * 0.04;
    target.set(home.x + push.x + scatter.side * p, home.y + drop + bounce + idle + push.y + scatter.up * p * p, home.z + push.z);
    easing.damp3(g.position, target, t < 0.6 ? 0.02 : 0.12, delta);
    easing.dampE(g.rotation, [rest.rx + push.y * 0.4, push.x * 0.6, rest.rz - push.x * 0.5 + scatter.spin * p], 0.15, delta);
    const squash = t > 0.5 && t < 0.75 ? 1 - Math.sin(((t - 0.5) / 0.25) * Math.PI) * 0.22 : 1;
    easing.damp3(g.scale, [2 - squash, squash, 1], 0.05, delta);
  });

  return (
    <group ref={ref} position={home}>
      <mesh geometry={geometry} material={material} />
    </group>
  );
}

/** "ryan chian" as glossy, iridescent 3D letters standing on the bay behind the character. */
export function Name3D({ progress, isMotionOn, isStacked }: Readonly<{ progress: MotionValue<number>; isMotionOn: boolean; isStacked: boolean }>) {
  const font = useLoader(FontLoader, FONT_URL);
  const material = useLetterMaterial();

  const { letters, geometries } = useMemo(() => {
    const scale = SIZE / font.data.resolution;
    const advances = Object.fromEntries([...new Set(WORDS.join(""))].map((ch) => [ch, (font.data.glyphs[ch]?.ha ?? 600) * scale]));
    // phones: the name stacks above the character's head instead of beside him
    const placed = isStacked ? layoutStackedName(WORDS, advances, STACK_LINE).map((l) => ({ ...l, y: l.y + STACKED_TOP_Y })) : layoutSplitName(WORDS, advances, SPLIT_GAP);
    const geos = new Map<string, BufferGeometry>();
    for (const ch of new Set(WORDS.join(""))) {
      const raw = new TextGeometry(ch, { font, size: SIZE, depth: DEPTH, curveSegments: 10, bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.055, bevelSegments: 6 });
      raw.deleteAttribute("uv");
      raw.deleteAttribute("normal");
      // weld vertices so normals smooth across the bevel: reads as inflated vinyl rather than faceted
      const geo = mergeVertices(raw, 1e-4);
      raw.dispose();
      geo.computeBoundingBox();
      const box = geo.boundingBox;
      if (box) geo.translate(-(box.min.x + box.max.x) / 2, 0, -DEPTH / 2);
      geo.computeVertexNormals();
      geos.set(ch, geo);
    }
    return { letters: placed, geometries: geos };
  }, [font, isStacked]);

  useEffect(() => () => geometries.forEach((g) => g.dispose()), [geometries]);
  useEffect(() => () => material.dispose(), [material]);

  return (
    <group>
      {letters.map((l) => {
        const geometry = geometries.get(l.char);
        return geometry ? <Letter key={`${l.char}-${l.index}`} letter={l} geometry={geometry} material={material} progress={progress} isMotionOn={isMotionOn} /> : null;
      })}
    </group>
  );
}
