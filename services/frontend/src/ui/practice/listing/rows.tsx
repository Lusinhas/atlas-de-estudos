import { Children, type ReactNode } from "react";
import { AtlasIcon } from "~/ui/elements";
import { caption } from "~/ui/practice/layout";

const tones: Record<string, string> = {
  facil: "success",
  medio: "warning",
  dificil: "danger",
};

export function Badge({ value }: { value: string }) {
  if (!value) {
    return null;
  }

  const level = caption(value);

  return (
    <span
      className={`tag pr-level ${tones[value] ?? ""}`}
      data-level={value}
      role="img"
      aria-label={`Dificuldade ${level.toLowerCase()}`}
    >
      <svg
        width="12"
        height="12"
        viewBox="0 0 12 12"
        fill="currentColor"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        <rect x="0" y="8" width="3" height="4" />
        <rect x="4.5" y="4" width="3" height="8" />
        <rect x="9" y="0" width="3" height="12" />
      </svg>
      {level}
    </span>
  );
}

export function Meta({ items }: { items: ReactNode[] }) {
  const present = items.filter(Boolean);

  if (!present.length) {
    return null;
  }

  return (
    <div className="meta">
      {Children.map(present, (item) => (
        <span>{item}</span>
      ))}
    </div>
  );
}

export function Row({
  href,
  title,
  items,
  children,
  action,
}: {
  href: string;
  title: string;
  items: ReactNode[];
  children?: ReactNode;
  action: string;
}) {
  return (
    <li data-result-key={href}>
      <a className="list-row pr-row" href={href}>
        <div className="pr-row-body">
          <Meta items={items} />
          <h3>{title}</h3>
          {children && <div className="pr-excerpt">{children}</div>}
        </div>
        <span className="pr-row-action">
          <span className="pr-row-verb">{action}</span>
          <AtlasIcon name="arrow" size={16} />
        </span>
      </a>
    </li>
  );
}
