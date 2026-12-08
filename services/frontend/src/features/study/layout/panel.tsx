import { type ReactNode, useId } from "react";

interface PanelProps {
  title: ReactNode;
  meta?: string[];
  heading?: string;
  results?: boolean;
  children: ReactNode;
}

export function Panel({ title, meta = [], heading, results, children }: PanelProps) {
  const generated = useId();
  const id = heading ?? generated;

  return (
    <section
      className="sheet st-box"
      aria-labelledby={id}
      data-catalog-results={results || undefined}
      tabIndex={results ? -1 : undefined}
    >
      <header className="sheet-head">
        <h2 id={id}>{title}</h2>
        {meta.length > 0 && (
          <p className="st-box-meta">
            {meta.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </p>
        )}
      </header>
      {children}
    </section>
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
