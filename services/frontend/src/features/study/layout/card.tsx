import type { ReactNode } from "react";
import { type Count, Counts } from "./rows";

interface ItemProps {
  href: string;
  title: string;
  description?: string;
  icon: ReactNode;
  counts: Count[];
  status?: ReactNode;
}

export function CatalogItem(props: ItemProps) {
  const { href, title, description, icon, counts, status } = props;

  return (
    <article className="st-item">
      <span className="st-item-icon" aria-hidden="true">
        {icon}
      </span>
      <div className="st-item-copy">
        <h3>
          <a href={href}>{title}</a>
        </h3>
        {description && <p>{description}</p>}
        <Counts items={counts} className="st-item-counts" />
      </div>
      {status && <div className="st-item-status">{status}</div>}
    </article>
  );
}
