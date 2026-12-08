import { type ReactNode, useId } from "react";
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

export function CatalogBox(props: ItemProps) {
  const { href, title, description, icon, facts, status } = props;
  const id = useId();

  return (
    <section className="sheet st-shelf st-solo" aria-labelledby={id}>
      <header className="sheet-head">
        <h2 id={id}>
          {icon}
          <a href={href}>{title}</a>
        </h2>
        <Data items={facts} plain className="st-item-facts" />
        {status && <div className="st-item-status">{status}</div>}
      </header>
      {description && <p className="st-solo-body">{description}</p>}
    </section>
  );
}
