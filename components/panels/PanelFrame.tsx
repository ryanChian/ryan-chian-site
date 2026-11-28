import { KineticText } from "@/components/type/KineticText";

type PanelFrameProps = Readonly<{
  /** Small line above the title; empty for none. */
  eyebrow: string;
  title: string;
  onBack: () => void;
  children: React.ReactNode;
}>;

/** Shared panel chrome: small eyebrow, large serif title, and the way back to the room. */
export function PanelFrame({ eyebrow, title, onBack, children }: PanelFrameProps) {
  return (
    <>
      <header className="panel-head">
        <div>
          {eyebrow && <p className="panel-eyebrow">{eyebrow}</p>}
          <KineticText as="h2" id="panel-title" className="panel-title" text={title} delay={0.38} stagger={0.045} reach={0} />
        </div>
        <button type="button" className="panel-back" data-cursor="link" onClick={onBack} autoFocus>
          <span aria-hidden="true">←</span> Back to the room <kbd>Esc</kbd>
        </button>
      </header>
      <div className="panel-body">{children}</div>
    </>
  );
}
