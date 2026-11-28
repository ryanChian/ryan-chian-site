"use client";

import { useEffect, useRef, useState } from "react";
import { HOTSPOTS, placeLabels, type HotspotId, type LabelRequest, type PlacedLabel } from "@/lib/hotspots";
import { FOREGROUND, toStagePercent, type Box } from "@/lib/stage";
import { usePanel } from "@/components/panels/PanelContext";
import { usePointer } from "@/components/pointer/PointerProvider";

/** Keeps labels this far from the screen edge, plus the balcony's own parallax travel. */
const EDGE = 12 + 6;
const LABEL_GAP = 10;
/** On a first visit with a mouse, every label shows briefly so people know the objects are clickable. */
const HINT_DELAY_MS = 3200;
const HINT_LENGTH_MS = 3600;
const HINT_KEY = "rc-hinted";

/** background-size and -position that show exactly this box of the painting inside an element the box's size. */
function cropOf(box: Box): React.CSSProperties {
  const pos = (offset: number, size: number, of: number) => `${((offset / (of - size)) * 100).toFixed(3)}%`;
  return {
    backgroundSize: `${((FOREGROUND.width / box.width) * 100).toFixed(3)}% ${((FOREGROUND.height / box.height) * 100).toFixed(3)}%`,
    backgroundPosition: `${pos(box.left, box.width, FOREGROUND.width)} ${pos(box.top, box.height, FOREGROUND.height)}`,
  };
}

/**
 * Label positions in stage pixels. Uses layout sizes (offset*), not getBoundingClientRect, so the zoom and
 * parallax transforms never skew the measurement.
 */
function measure(root: HTMLElement): readonly PlacedLabel[] {
  const stage = root.closest<HTMLElement>(".stage");
  if (!stage) return [];
  const scale = root.offsetWidth / FOREGROUND.width;
  const stageLeft = stage.offsetLeft;
  const requests: LabelRequest[] = [];
  for (const h of HOTSPOTS) {
    const label = root.querySelector<HTMLElement>(`[data-label="${h.id}"]`);
    if (!label) continue;
    const centre = (h.box.left + h.box.width / 2) * scale;
    // objects cropped off screen (the books on a phone) get no label
    if (stageLeft + centre < 0 || stageLeft + centre > window.innerWidth) continue;
    const top = h.box.top * scale;
    const bottom = (h.box.top + h.box.height) * scale;
    requests.push({
      id: h.id,
      anchorX: centre,
      anchorY: h.labelSide === "above" ? top : bottom,
      flipY: h.labelSide === "above" ? bottom : top,
      side: h.labelSide,
      width: label.offsetWidth,
      height: label.offsetHeight,
    });
  }
  try {
    // minY: the stage's top can sit above the screen on very wide displays (offsetTop is then negative)
    return placeLabels(requests, { minX: EDGE - stageLeft, maxX: window.innerWidth - EDGE - stageLeft, minY: EDGE - stage.offsetTop, gap: LABEL_GAP });
  } catch {
    // a screen narrower than a label: show none rather than take the page down
    return [];
  }
}

function useFirstVisitHint(isEnabled: boolean): boolean {
  const [isHinting, setIsHinting] = useState(false);
  useEffect(() => {
    if (!isEnabled) return;
    try {
      if (window.sessionStorage.getItem(HINT_KEY)) return;
      window.sessionStorage.setItem(HINT_KEY, "1");
    } catch {
      // storage blocked: show the hint anyway
    }
    const on = window.setTimeout(() => setIsHinting(true), HINT_DELAY_MS);
    const off = window.setTimeout(() => setIsHinting(false), HINT_DELAY_MS + HINT_LENGTH_MS);
    return () => {
      window.clearTimeout(on);
      window.clearTimeout(off);
    };
  }, [isEnabled]);
  return isHinting;
}

/**
 * The four objects you can click. Each zone is a real button; hovering or focusing it lights the object
 * and shows its label. On touch screens the labels stay up, since there is no hover.
 */
export function Hotspots() {
  const ref = useRef<HTMLDivElement>(null);
  const { openSection, open } = usePanel();
  const { isFinePointer } = usePointer();
  const [active, setActive] = useState<HotspotId | null>(null);
  const [placed, setPlaced] = useState<readonly PlacedLabel[]>([]);
  const isHinting = useFirstVisitHint(isFinePointer);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const update = () => setPlaced(measure(root));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(root);
    root.querySelectorAll("[data-label]").forEach((el) => observer.observe(el));
    document.fonts?.ready.then(update).catch(() => update());
    return () => observer.disconnect();
  }, []);

  const isLabelShown = (id: HotspotId) => open === null && (active === id || isHinting || !isFinePointer);

  return (
    <div ref={ref} className="hotspots">
      {HOTSPOTS.map((h) => (
        <button
          key={h.id}
          type="button"
          className="hotspot"
          data-hotspot={h.id}
          data-active={active === h.id}
          data-cursor="object"
          data-cursor-label={h.object}
          style={toStagePercent(h.box)}
          aria-label={`${h.object}: open ${h.title}`}
          onPointerEnter={() => setActive(h.id)}
          onPointerLeave={() => setActive((a) => (a === h.id ? null : a))}
          onFocus={() => setActive(h.id)}
          onBlur={() => setActive((a) => (a === h.id ? null : a))}
          onClick={(e) => openSection(h.section, e.currentTarget, h.item)}
        >
          <span className="hotspot-halo" aria-hidden="true" />
          <span className="hotspot-light" style={cropOf(h.box)} aria-hidden="true" />
        </button>
      ))}
      {HOTSPOTS.map((h) => {
        const spot = placed.find((p) => p.id === h.id);
        return (
          <span
            key={h.id}
            className="hotspot-label"
            data-label={h.id}
            data-side={spot?.side ?? h.labelSide}
            data-shown={spot !== undefined && isLabelShown(h.id)}
            style={spot ? ({ left: spot.left, top: spot.top, "--tail": `${spot.tailX}px` } as React.CSSProperties) : undefined}
            aria-hidden="true"
          >
            <em>{h.object}</em>
            <span className="hotspot-label-dot">·</span>
            {h.title}
          </span>
        );
      })}
    </div>
  );
}
