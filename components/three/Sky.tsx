"use client";

import { BackSide, Color, ShaderMaterial } from "three";
import { useEffect, useMemo } from "react";

/** Huge inverted sphere with a vertical night gradient and a hot coral band at the horizon. */
export function Sky() {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        side: BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          top: { value: new Color("#05031a") },
          mid: { value: new Color("#241063") },
          low: { value: new Color("#5a1f8a") },
          horizon: { value: new Color("#ff6a4a") },
          below: { value: new Color("#12072e") },
        },
        vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `
          uniform vec3 top; uniform vec3 mid; uniform vec3 low; uniform vec3 horizon; uniform vec3 below;
          varying vec3 vDir;
          void main(){
            float h = vDir.y;
            vec3 c = mix(low, mid, smoothstep(0.02, 0.22, h));
            c = mix(c, top, smoothstep(0.2, 0.6, h));
            c = mix(c, horizon, exp(-pow(h * 26.0, 2.0)) * 0.95);
            c = mix(c, below, smoothstep(0.0, -0.08, h));
            gl_FragColor = vec4(c, 1.0);
          }`,
      }),
    [],
  );
  useEffect(() => () => material.dispose(), [material]);
  return (
    <mesh material={material} renderOrder={-1}>
      <sphereGeometry args={[80, 48, 32]} />
    </mesh>
  );
}
