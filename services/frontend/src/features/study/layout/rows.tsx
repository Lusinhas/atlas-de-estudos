import type { ReactNode } from "react";
import { labelled } from "~/ui/common";
import { Icon } from "~/ui/elements";

interface LineProps {
  href: string;
  title: ReactNode;
  marker?: ReactNode;
  detail?: ReactNode;
  meta?: ReactNode;
  status?: ReactNode;
  action?: boolean;
  current?: boolean;
}

export type Datum = [term: string, value: ReactNode, icon?: string];

export type Count = [value: number, singular: string, plural: string];

export function Line(props: LineProps) {
  const { href, title, marker, detail, meta, status, current } = props;

  return (
    <a
      className="st-row"
      href={href}
      data-invert=""
      data-action={props.action || undefined}
      aria-current={current ? "page" : undefined}
    >
      <span className="st-index" aria-hidden="true">
        {marker}
      </span>
      <span className="st-line">
        <span className="st-text">
          <strong>{title}</strong>
          {detail && <small>{detail}</small>}
        </span>
        {(meta || status) && (
          <span className="meta">
            {meta}
            {status}
          </span>
        )}
      </span>
      <span className="st-chevron" aria-hidden="true">
        {!current && <Icon name="next" size={16} />}
      </span>
    </a>
  );
}

interface CountsProps {
  items: Count[];
  className?: string;
  children?: ReactNode;
}

export function Counts({ items, className, children }: CountsProps) {
  return (
    <span className={className ? `meta ${className}` : "meta"}>
      {items.map(([value, singular, plural]) => (
        <span key={singular}>
          <span>
            <b>{value.toLocaleString("pt-BR")}</b> {value === 1 ? singular : plural}
          </span>
        </span>
      ))}
      {children}
    </span>
  );
}

interface DataProps {
  items: Datum[];
  plain?: boolean;
  className?: string;
}

export function Data({ items, plain, className }: DataProps) {
  const classes = ["facts", plain && "plain", className].filter(Boolean);

  return (
    <dl className={classes.join(" ")}>
      {items.map(([term, value, icon]) => (
        <div key={term}>
          <dt>
            {icon && <Icon name={icon} size={16} />}
            {labelled(term)}
          </dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
