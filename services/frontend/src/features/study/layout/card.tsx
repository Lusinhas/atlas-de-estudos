import type { ReactNode } from "react";
import { Data } from "./rows";

interface ItemProps {
  href: string;
  title: string;
  description?: string;
  icon: ReactNode;
  facts: [term: string, value: string][];
  action: ReactNode;
}

export function CatalogItem(props: ItemProps) {
  const { href, title, description, icon, facts, action } = props;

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
        <Data items={facts} plain />
      </div>
      <div className="st-item-action">{action}</div>
    </article>
  );
}
