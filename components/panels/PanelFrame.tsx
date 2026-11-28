import { KineticText } from "@/components/type/KineticText";

type PanelFrameProps = Readonly<{
  title: string;
  onBack: () => void;
  children: React.ReactNode;
}>;

/** Shared panel chrome: large serif title and the way back to the room. */
export function PanelFrame({ title, onBack, children }: PanelFrameProps) {
  return (
    <>
      <header className="panel-head">
        <KineticText as="h2" id="panel-title" className="panel-title" text={title} delay={0.38} stagger={0.045} reach={0} />
        <button type="button" className="panel-back" data-cursor="link" onClick={onBack} autoFocus>
          <span aria-hidden="true">←</span> Back to the room <kbd>Esc</kbd>
        </button>
      </header>
      <div className="panel-body">{children}</div>
    </>
  );
}
