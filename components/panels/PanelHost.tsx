"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { hotspotForSection, type SectionId } from "@/lib/hotspots";
import type { PostMeta } from "@/lib/writing";
import { AboutPanel } from "./AboutPanel";
import { ContactPanel } from "./ContactPanel";
import { InterestsPanel } from "./InterestsPanel";
import { usePanel } from "./PanelContext";
import { PanelFrame } from "./PanelFrame";
import { ProjectsPanel } from "./ProjectsPanel";
import { WritingPanel } from "./WritingPanel";

type BodyProps = Readonly<{ posts: readonly PostMeta[] }>;

const BODIES: Readonly<Record<SectionId, (props: BodyProps) => React.ReactNode>> = {
  projects: ProjectsPanel,
  writing: WritingPanel,
  interests: InterestsPanel,
  about: AboutPanel,
  contact: ContactPanel,
};

const EASE = [0.22, 1, 0.36, 1] as const;
/** The panel waits for the zoom into the object to get most of the way there. */
const PANEL_DELAY_S = 0.34;

/**
 * The open panel, in a native modal dialog: focus is trapped, the room behind goes inert, and Esc or
 * the back button returns to it. The dialog stays open until the exit animation finishes.
 */
/** posts: the articles, read from content/writing at build time by the page. */
export function PanelHost({ posts }: BodyProps) {
  const { open, close, restoreFocus } = usePanel();
  const dialogRef = useRef<HTMLDialogElement>(null);
  // a click only closes the panel if it both started and ended outside it (not a text-selection drag)
  const pressedOutside = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && dialog && !dialog.open) dialog.showModal();
  }, [open]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "Escape") return;
    // handle Esc ourselves so the panel animates out instead of the dialog vanishing
    e.preventDefault();
    close();
  };

  const hotspot = open ? hotspotForSection(open) : null;
  const Body = open ? BODIES[open] : null;

  return (
    <dialog
      ref={dialogRef}
      className="panel-dialog"
      aria-labelledby="panel-title"
      onKeyDown={onKeyDown}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClose={() => {
        // the browser closed it some other way: bring React's state back in line
        if (open) close();
      }}
    >
      <AnimatePresence
        onExitComplete={() => {
          dialogRef.current?.close();
          restoreFocus();
        }}
      >
        {open && hotspot && Body && (
          <motion.div key="panel-layer" className="panel-layer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.35 } }} transition={{ duration: 0.45 }}>
            <div className="panel-scrim" aria-hidden="true" />
            <div
              className="panel-scroller"
              onPointerDown={(e) => {
                pressedOutside.current = e.target === e.currentTarget;
              }}
              onClick={(e) => {
                if (pressedOutside.current && e.target === e.currentTarget) close();
                pressedOutside.current = false;
              }}
            >
              <motion.article
                key={open}
                className="panel"
                data-section={open}
                initial={{ opacity: 0, y: 32, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 18, transition: { duration: 0.25 } }}
                transition={{ duration: 0.6, ease: EASE, delay: PANEL_DELAY_S }}
              >
                <PanelFrame title={hotspot.title} onBack={close}>
                  <Body posts={posts} />
                </PanelFrame>
              </motion.article>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </dialog>
  );
}
