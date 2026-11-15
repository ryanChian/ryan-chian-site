"use client";

import { motion, useAnimationControls } from "framer-motion";
import { useEffect, useId } from "react";
import { nextBlinkDelay } from "@/lib/blink";

const DOUBLE_BLINK_CHANCE = 0.2;
const BLINK = { duration: 0.17, times: [0, 0.4, 0.6, 1], ease: "easeInOut" as const };
/** Eyes open. Applied declaratively when blinking is off, so cleanup never has to call controls.set(). */
const LID_OPEN = { scaleY: 0 } as const;
const LASH_HIDDEN = { opacity: 0 } as const;

/**
 * Eyelids drawn in the character art's own coordinates (1199 x 1312), clipped to each eye so they never
 * paint over the hair. Skin and line colors are sampled from the art. There is no blink image, so this draws one.
 */
export function Eyelids({ isEnabled }: Readonly<{ isEnabled: boolean }>) {
  const id = useId();
  const lid = useAnimationControls();
  const lash = useAnimationControls();

  useEffect(() => {
    if (!isEnabled) return;
    let timer = 0;
    let isCancelled = false;
    const blinkOnce = () =>
      Promise.all([lid.start({ scaleY: [0, 1, 1, 0], transition: BLINK }), lash.start({ opacity: [0, 1, 1, 0], transition: BLINK })]);
    const schedule = () => {
      timer = window.setTimeout(async () => {
        await blinkOnce();
        if (!isCancelled && Math.random() < DOUBLE_BLINK_CHANCE) await blinkOnce();
        if (!isCancelled) schedule();
      }, nextBlinkDelay(Math.random()));
    };
    schedule();
    return () => {
      isCancelled = true;
      window.clearTimeout(timer);
      lid.stop();
      lash.stop();
    };
  }, [isEnabled, lid, lash]);

  return (
    <svg className="eyelids" viewBox="0 0 1199 1312" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-skin`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F2CBBB" />
          <stop offset="0.35" stopColor="#FBE4D3" />
          <stop offset="1" stopColor="#FBE8D8" />
        </linearGradient>
        <clipPath id={`${id}-l`}>
          <path d="M412 534 C440 527 490 524 529 530 L531 580 C529 600 511 610 486 610 C462 610 446 601 437 586 C430 573 422 553 412 534 Z" />
        </clipPath>
        <clipPath id={`${id}-r`}>
          <path d="M646 517 C688 509 735 508 778 513 L769 528 C765 552 761 576 751 589 C739 599 702 600 686 589 C672 577 664 552 654 530 Z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-l)`}>
        <motion.rect x="400" y="522" width="140" height="95" fill={`url(#${id}-skin)`} initial={{ scaleY: 0 }} animate={isEnabled ? lid : LID_OPEN} style={{ originY: 0, transformBox: "fill-box" }} />
      </g>
      <g clipPath={`url(#${id}-r)`}>
        <motion.rect x="640" y="504" width="145" height="100" fill={`url(#${id}-skin)`} initial={{ scaleY: 0 }} animate={isEnabled ? lid : LID_OPEN} style={{ originY: 0, transformBox: "fill-box" }} />
      </g>
      <motion.g initial={{ opacity: 0 }} animate={isEnabled ? lash : LASH_HIDDEN} fill="none" stroke="#2B1D1F" strokeWidth="7" strokeLinecap="round">
        <path d="M418 582 Q470 608 528 590" />
        <path d="M666 584 Q712 602 764 580" />
      </motion.g>
    </svg>
  );
}
