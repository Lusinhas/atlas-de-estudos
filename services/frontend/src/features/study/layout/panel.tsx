import { type ReactNode, useId } from "react";
import { Facts } from "./rows";

interface PanelProps {
  title: ReactNode;
  meta?: string[];
  heading?: string;
  children: ReactNode;
}

export function Panel({ title, meta = [], heading, children }: PanelProps) {
  const generated = useId();
  const id = heading ?? generated;

  return (
    <section className="st-panel" aria-labelledby={id}>
      <header className="st-bar">
        <h2 id={id}>{title}</h2>
        {meta.length > 0 && <Facts items={meta} />}
      </header>
      {children}
    </section>
  );
}

interface GroupProps {
  title: ReactNode;
  marker?: ReactNode;
  meta?: ReactNode;
  id?: string;
}

export function Group({ title, marker, meta, id }: GroupProps) {
  return (
    <div className="st-group">
      <span className="st-index" aria-hidden="true">
        {marker ?? <span className="st-led" />}
      </span>
      <h3 id={id}>{title}</h3>
      {meta && <small>{meta}</small>}
    </div>
  );
}

interface BlankProps {
  children: ReactNode;
  art?: ReactNode;
  action?: ReactNode;
}

export function Blank({ children, art, action }: BlankProps) {
  return (
    <div className="st-blank" data-art={art ? true : undefined}>
      {art}
      <div>
        <p role="status">{children}</p>
        {action}
      </div>
    </div>
  );
}
