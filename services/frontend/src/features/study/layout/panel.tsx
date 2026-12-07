import { type ReactNode, useId } from "react";

interface PanelProps {
  title: ReactNode;
  meta?: ReactNode;
  heading?: string;
  className?: string;
  children: ReactNode;
}

export function Panel({ title, meta, heading, className, children }: PanelProps) {
  const generated = useId();
  const id = heading ?? generated;
  const classes = className ? `st-panel ${className}` : "st-panel";

  return (
    <section className={classes} aria-labelledby={id}>
      <header className="st-bar">
        <h2 id={id}>{title}</h2>
        {meta && <p>{meta}</p>}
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
