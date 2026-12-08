import type { ReactNode } from "react";
import { Data, type Datum } from "./rows";

interface ItemProps {
  href: string;
  title: string;
  description?: string;
  icon: ReactNode;
  facts: Datum[];
  status?: ReactNode;
}

export function CatalogItem(props: ItemProps) {
  const { href, title, description, icon, facts, status } = props;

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
      </div>
      <Data items={facts} plain className="st-item-facts" />
      {status && <div className="st-item-status">{status}</div>}
    </article>
  );
}
