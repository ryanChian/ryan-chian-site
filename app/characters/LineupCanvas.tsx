"use client";

import dynamic from "next/dynamic";

const CharacterLineup = dynamic(() => import("@/components/three/CharacterLineup"), { ssr: false });

export function LineupCanvas() {
  return <CharacterLineup />;
}
