"use client";

import { useEffect, useState } from "react";

const BLUR_PER_VW = 0.5;
const MIN_BLUR = 4;
const MAX_BLUR = 11;

/**
 * SVG lighting filter that inflates letters into glossy vinyl: the blurred alpha is the bump map,
 * lavender-tinted diffuse light shades the curvature, a tight white specular adds the shine,
 * and a low coral light from the horizon rims the lower edges.
 */
export function PuffyFilter() {
  const [blur, setBlur] = useState(8);

  useEffect(() => {
    let raf = 0;
    const sync = () => {
      const vw = window.innerWidth / 100;
      setBlur(Math.round(Math.min(MAX_BLUR, Math.max(MIN_BLUR, vw * BLUR_PER_VW))));
    };
    const onResize = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(sync);
    };
    sync();
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const surface = blur * 1.1;
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <filter id="puffy" x="-15%" y="-15%" width="130%" height="140%" colorInterpolationFilters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation={blur} result="bump" />
        <feDiffuseLighting in="bump" surfaceScale={surface} diffuseConstant="1.05" lightingColor="#F1E8FF" result="diffuse">
          <feDistantLight azimuth="235" elevation="52" />
        </feDiffuseLighting>
        <feComposite in="SourceGraphic" in2="diffuse" operator="arithmetic" k1="1.28" k2="0" k3="0" k4="0" result="shaded" />
        <feSpecularLighting in="bump" surfaceScale={surface} specularConstant="1.5" specularExponent="44" lightingColor="#FFFFFF" result="spec">
          <feDistantLight azimuth="235" elevation="58" />
        </feSpecularLighting>
        <feSpecularLighting in="bump" surfaceScale={surface} specularConstant="1.1" specularExponent="14" lightingColor="#FF8A5C" result="rim">
          <feDistantLight azimuth="80" elevation="18" />
        </feSpecularLighting>
        <feComposite in="shaded" in2="spec" operator="arithmetic" k1="0" k2="1" k3="0.95" k4="0" result="lit" />
        <feComposite in="lit" in2="rim" operator="arithmetic" k1="0" k2="1" k3="0.7" k4="0" result="litRim" />
        <feComposite in="litRim" in2="SourceAlpha" operator="in" />
      </filter>
    </svg>
  );
}
