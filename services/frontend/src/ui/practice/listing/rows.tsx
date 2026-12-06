import { Children, type ReactNode } from "react";
import { Icon } from "~/ui/elements";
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
      <i aria-hidden="true">
        <b />
        <b />
        <b />
      </i>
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
          <Icon name="arrow" size={16} />
        </span>
      </a>
    </li>
  );
}
