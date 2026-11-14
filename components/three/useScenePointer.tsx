"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { createContext, type RefObject, useContext, useEffect, useRef } from "react";
import { Vector2 } from "three";
import { usePointer } from "@/components/pointer/PointerProvider";
import { toNdc } from "./scenePointer";

type ScenePointer = Readonly<{ ndc: RefObject<Vector2>; isActive: boolean }>;

const ScenePointerContext = createContext<ScenePointer | null>(null);

/** Computes the pointer's NDC once per frame for the whole scene; the canvas rect is cached until resize or scroll. */
export function ScenePointerProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const { x, y, isFinePointer } = usePointer();
  const gl = useThree((s) => s.gl);
  const ndc = useRef(new Vector2(0, 0.15));
  const rect = useRef<DOMRect | null>(null);

  useEffect(() => {
    const invalidate = () => {
      rect.current = null;
    };
    window.addEventListener("resize", invalidate, { passive: true });
    window.addEventListener("scroll", invalidate, { passive: true });
    return () => {
      window.removeEventListener("resize", invalidate);
      window.removeEventListener("scroll", invalidate);
    };
  }, []);

  useFrame(() => {
    if (!isFinePointer) return;
    rect.current ??= gl.domElement.getBoundingClientRect();
    toNdc(x, y, rect.current, ndc.current);
  }, -1);

  return <ScenePointerContext.Provider value={{ ndc, isActive: isFinePointer }}>{children}</ScenePointerContext.Provider>;
}

export function useScenePointer(): ScenePointer {
  const ctx = useContext(ScenePointerContext);
  if (!ctx) throw new Error("useScenePointer must be used inside ScenePointerProvider");
  return ctx;
}
