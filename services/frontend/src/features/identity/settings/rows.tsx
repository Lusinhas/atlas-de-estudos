import { type ReactNode, useId } from "react";
import { Icon, PanelSummary } from "~/ui/elements";

interface SectionProps {
  title: string;
  description?: ReactNode;
  aside?: ReactNode;
  headingId?: string;
  anchor?: string;
  rows?: boolean;
  footer?: ReactNode;
  children: ReactNode;
}

interface ExpandProps {
  title: string;
  description?: ReactNode;
  cue: ReactNode;
  icon?: string;
  id?: string;
  children: ReactNode;
}

export function ContentSection(props: SectionProps) {
  const fallback = useId();
  const heading = props.headingId ?? fallback;

  return (
    <section id={props.anchor} className="settings-section" aria-labelledby={heading}>
      <header
        className="settings-section-head"
        data-aside={props.aside ? "" : undefined}
      >
        <div>
          <h2 id={heading} tabIndex={props.headingId ? -1 : undefined}>
            {props.title}
          </h2>
          {props.description && <p>{props.description}</p>}
        </div>
        {props.aside}
      </header>
      <div className={props.rows ? "settings-rows" : "settings-blocks"}>
        {props.children}
        {props.footer}
      </div>
    </section>
  );
}

export function ExpandSetting({
  title,
  description,
  cue,
  icon,
  id,
  children,
}: ExpandProps) {
  return (
    <details id={id} className="disclosure setting-expand">
      <PanelSummary className="setting">
        <span className="setting-text">
          <strong className="setting-title">{title}</strong>
          {description && <span className="setting-description">{description}</span>}
        </span>
        <span className="setting-control">
          <span className="setting-cue">
            {icon && <Icon name={icon} size={16} />}
            {cue}
            <Icon name="down" size={16} />
          </span>
        </span>
      </PanelSummary>
      <div className="disclosure-content">{children}</div>
    </details>
  );
}

export function Availability({ on }: { on: boolean }) {
  return on ? (
    <span className="quiet-check" aria-hidden="true">
      <Icon name="check" size={16} />
    </span>
  ) : (
    <Icon name="dot" size={16} />
  );
}
