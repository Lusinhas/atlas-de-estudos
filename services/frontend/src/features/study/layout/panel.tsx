import { type ReactNode, useId } from "react";
import { Icon } from "~/ui/elements";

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
          <p className="meta">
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
  icon: string;
  title: string;
  children: ReactNode;
  action?: ReactNode;
}

export function Blank({ icon, title, children, action }: BlankProps) {
  return (
    <div className="empty">
      <span className="empty-tile" aria-hidden="true">
        <Icon name={icon} size={20} />
      </span>
      <h3>{title}</h3>
      <p role="status">{children}</p>
      {action}
    </div>
  );
}
