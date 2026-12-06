import { Children, type ReactNode } from "react";
import { AtlasIcon } from "~/ui/elements";
import { caption } from "~/ui/practice/layout";

export function Badge({ value }: { value: string }) {
  if (!value) {
    return null;
  }

  const level = caption(value);

  return (
    <span
      className={`pr-badge ${value}`}
      role="img"
      aria-label={`Dificuldade ${level.toLowerCase()}`}
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="currentColor"
        stroke="currentColor"
        aria-hidden="true"
      >
        <rect x="1" y="10" width="3" height="3" rx="0.6" />
        <rect x="6" y="7" width="3" height="6" rx="0.6" />
        <rect x="11" y="4" width="3" height="9" rx="0.6" />
      </svg>
      {level}
    </span>
  );
}

export function Meta({ items }: { items: (ReactNode | undefined)[] }) {
  return (
    <div className="pr-meta">
      {Children.map(items.filter(Boolean), (item) => (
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
      <a className="pr-row" href={href}>
        <div>
          <Meta items={items} />
          <h3>{title}</h3>
          {children && <div className="pr-excerpt">{children}</div>}
        </div>
        <span className="pr-row-action">
          {action}
          <AtlasIcon name="arrow" size={16} />
        </span>
      </a>
    </li>
  );
}
