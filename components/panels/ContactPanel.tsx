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
                <a className="contact-value" href={href} data-cursor="link" target={isExternal ? "_blank" : undefined} rel={isExternal ? "noopener noreferrer" : undefined}>
                  {c.value}
                </a>
              ) : (
                <span className="contact-value">{c.value}</span>
              )}
              {c.copy && <CopyButton text={c.copy} label={`${c.label.toLowerCase()} address`} />}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
