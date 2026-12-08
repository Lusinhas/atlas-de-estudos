import type { ReactNode } from "react";
import { Data, type Datum } from "./rows";

interface ItemProps {
  href: string;
  title: string;
  description?: string;
  icon: ReactNode;
  facts: Datum[];
  status?: ReactNode;
  named?: boolean;
}

export function CatalogItem(props: ItemProps) {
  const { href, title, description, icon, facts, status } = props;
  const unnamed = props.named === false && !!description;

  return (
    <article className="st-item" data-unnamed={unnamed || undefined}>
      {!unnamed && (
        <span className="st-item-icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <div className="st-item-copy">
        <h3>
          <a href={href}>
            {unnamed ? <span className="visually-hidden">{title}</span> : title}
          </a>
        </h3>
        {description && <p>{description}</p>}
      </div>
      <Data items={facts} plain className="st-item-facts" />
      {status && <div className="st-item-status">{status}</div>}
    </article>
  );
}
