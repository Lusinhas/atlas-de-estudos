import { Children, type ReactNode } from "react";
import type { Listing } from "~/features/practice/transport";
import { Icon } from "~/ui/elements";
import { formatCount } from "~/ui/practice";

interface RowProps {
  href: string;
  title: ReactNode;
  facts: ReactNode[];
  action: string;
  marker?: ReactNode;
  item?: string;
  anchor?: string;
}

export function Row({ href, title, facts, action, marker, item, anchor }: RowProps) {
  return (
    <li data-result-key={item ?? href} id={anchor}>
      <a className="pr-row" href={href} data-invert="">
        {marker && (
          <span className="pr-row-mark" aria-hidden="true">
            {marker}
          </span>
        )}
        <div className="pr-row-body">
          <h3>{title}</h3>
          <Line items={facts} />
        </div>
        <span className="pr-row-action">
          <span className="pr-row-verb">{action}</span>
          <Icon name="arrow" size={16} />
        </span>
      </a>
    </li>
  );
}

export function Line({ items }: { items: ReactNode[] }) {
  const present = items.filter((item) => item || item === 0);

  if (!present.length) {
    return null;
  }

  return (
    <p className="pr-line">
      {Children.map(present, (item) => (
        <span>{item}</span>
      ))}
    </p>
  );
}

export function range({ page, pageSize, total }: Listing<unknown>) {
  if (total <= pageSize) {
    return undefined;
  }

  const first = (page - 1) * pageSize + 1;
  const last = Math.min(total, page * pageSize);

  return `Exibindo ${formatCount(first)} a ${formatCount(last)}`;
}
