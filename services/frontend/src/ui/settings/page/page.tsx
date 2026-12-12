import type { ReactNode } from "react";

interface PageProps {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}

interface SectionProps {
  id?: string;
  title?: string;
  description?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}

interface FooterProps {
  note?: ReactNode;
  children: ReactNode;
}

export function SettingsPage({ title, description, actions, children }: PageProps) {
  return (
    <div className="wrap page settings-page">
      <header className="settings-head graph-paper">
        <div className="settings-head-copy">
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>
        {actions && <div className="settings-head-actions">{actions}</div>}
      </header>
      {children}
    </div>
  );
}

export function SettingsSection(props: SectionProps) {
  const { id, title, description, footer, children } = props;
  const heading = id && title ? `${id}-titulo` : undefined;

  return (
    <section className="settings-section" id={id} aria-labelledby={heading}>
      {title && (
        <header className="settings-section-head">
          <h2 id={heading}>{title}</h2>
          {description && <p>{description}</p>}
        </header>
      )}
      <div className="settings-rows">
        {children}
        {footer}
      </div>
    </section>
  );
}

export function SettingsFooter({ note, children }: FooterProps) {
  return (
    <div className="settings-foot">
      {note && <p className="settings-note">{note}</p>}
      <div className="settings-actions">{children}</div>
    </div>
  );
}
