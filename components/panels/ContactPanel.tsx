"use client";

import { useEffect, useRef, useState } from "react";
import { CONTACT, safeHref } from "@/lib/content";

/** How long "Copied" stays before the button reads "Copy" again. */
const COPIED_MS = 1800;

type CopyState = "idle" | "copied" | "failed";

const COPY_LABEL: Readonly<Record<CopyState, string>> = { idle: "Copy", copied: "Copied", failed: "Couldn't copy" };

function CopyButton({ text, label }: Readonly<{ text: string; label: string }>) {
  const [state, setState] = useState<CopyState>("idle");
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const handleCopy = async () => {
    window.clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      // clipboard blocked (permissions, insecure context): say so instead of pretending
      setState("failed");
    }
    timer.current = window.setTimeout(() => setState("idle"), COPIED_MS);
  };

  return (
    <>
      <button type="button" className="contact-copy" data-cursor="link" data-copied={state === "copied"} onClick={handleCopy} aria-label={`Copy ${label}`}>
        {COPY_LABEL[state]}
      </button>
      <span role="status" className="sr-only">
        {state === "idle" ? "" : COPY_LABEL[state]}
      </span>
    </>
  );
}

/** Monochrome marks in currentColor, sized to the text. */
function ContactIcon({ label }: Readonly<{ label: string }>) {
  const common = { className: "contact-icon", width: "1em", height: "1em", "aria-hidden": true, focusable: false } as const;
  if (label === "Email") {
    return (
      <svg {...common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="5" width="18" height="14" rx="2.5" />
        <path d="m4 7 8 6 8-6" />
      </svg>
    );
  }
  if (label === "LinkedIn") {
    return (
      <svg {...common} viewBox="0 0 24 24" fill="currentColor">
        <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
      </svg>
    );
  }
  if (label === "GitHub") {
    return (
      <svg {...common} viewBox="0 0 16 16" fill="currentColor">
        <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
      </svg>
    );
  }
  return null;
}

/**
 * Each row is one link: the link's hit area stretches over the whole row, so the label and the empty space
 * click through too. The Copy button sits above it and stays its own control.
 */
export function ContactPanel() {
  return (
    <ul className="contact-list">
      {CONTACT.map((c) => {
        const href = safeHref(c.href);
        const isExternal = href?.startsWith("https:") ?? false;
        return (
          <li key={c.label} className="contact-row">
            <span className="contact-label">{c.label}</span>
            <span className="contact-value-wrap">
              {href ? (
                <a className="contact-link" href={href} data-cursor="link" target={isExternal ? "_blank" : undefined} rel={isExternal ? "noopener noreferrer" : undefined}>
                  <ContactIcon label={c.label} />
                  <span className="contact-text">{c.value}</span>
                  <span className="contact-arrow" aria-hidden="true">
                    ↗
                  </span>
                  {isExternal && <span className="sr-only"> (opens in a new tab)</span>}
                </a>
              ) : (
                <span className="contact-text">{c.value}</span>
              )}
              {c.copy && <CopyButton text={c.copy} label={`${c.label.toLowerCase()} address`} />}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
