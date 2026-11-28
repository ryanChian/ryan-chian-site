import { CONTACT, safeHref } from "@/lib/content";

export function ContactPanel() {
  return (
    <ul className="contact-list">
      {CONTACT.map((c) => {
        const href = safeHref(c.href);
        return (
          <li key={c.label} className="contact-row">
            <span className="contact-label">{c.label}</span>
            {href ? (
              <a className="contact-value" href={href} data-cursor="link" target={href.startsWith("https:") ? "_blank" : undefined} rel="noopener noreferrer">
                {c.value}
              </a>
            ) : (
              <span className="contact-value contact-value--empty">{c.value}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
