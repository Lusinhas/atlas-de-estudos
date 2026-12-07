import type { ReactNode } from "react";
import { AtlasIcon } from "~/ui/elements";

interface LineProps {
  href: string;
  title: ReactNode;
  marker?: ReactNode;
  detail?: ReactNode;
  facts?: string[];
  cue?: string;
  action?: boolean;
  current?: boolean;
}

export function Line(props: LineProps) {
  const { href, title, marker, detail, facts = [], cue, action, current } = props;

  return (
    <a
      className="st-row"
      href={href}
      data-action={action || undefined}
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
        {cue && <span>{cue}</span>}
        {!current && <AtlasIcon name="arrow" size={16} />}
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
