import type { ReactNode } from "react";
import { Icon } from "~/ui/elements";

interface LineProps {
  href: string;
  title: ReactNode;
  marker?: ReactNode;
  detail?: ReactNode;
  facts?: string[];
  status?: ReactNode;
  cue?: string;
  action?: boolean;
  current?: boolean;
}

export function Line(props: LineProps) {
  const { href, title, marker, detail, facts = [], status, cue, current } = props;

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
        {facts.length > 0 && <Facts items={facts} />}
      </span>
      <span className="st-cue">
        {status}
        {cue && <span>{cue}</span>}
        {!current && <Icon name="arrow" size={16} />}
      </span>
    </a>
  );
}

export function Facts({ items }: { items: string[] }) {
  return (
    <small className="st-facts">
      {items.map((item) => (
        <span key={item}>{item}</span>
      ))}
    </small>
  );
}

interface DataProps {
  items: [term: string, value: ReactNode][];
  plain?: boolean;
}

export function Data({ items, plain }: DataProps) {
  return (
    <dl className={plain ? "facts plain" : "facts"}>
      {items.map(([term, value]) => (
        <div key={term}>
          <dt>{term}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
