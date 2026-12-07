import type { ReactNode } from "react";
import { Meta } from "~/features/writing/layout";
import type { Essay, Model, Reference } from "~/features/writing/reader";
import { ReferenceCard } from "~/features/writing/reference";
import { AtlasIcon } from "~/ui/elements";

export function writingRow(item: Essay | Model | Reference) {
  if ("uses" in item) {
    return (
      <li key={item.id} data-result-key={item.id}>
        <ReferenceCard item={item} />
      </li>
    );
  }

  if ("board" in item) {
    return (
      <Row
        key={item.id}
        href={`/redacoes/modelos/${item.urlSlug ?? item.slug}`}
        items={[item.board, item.year, item.genre, item.author && `Por ${item.author}`]}
        title={item.title}
        action="Ler modelo"
      >
        {item.theme}
      </Row>
    );
  }

  return (
    <Row
      key={item.id}
      href={`/redacoes/${item.id}`}
      title={item.title}
      items={[item.institution.shortName, item.year]}
      action="Abrir proposta"
    >
      {item.theme !== item.title && item.theme}
    </Row>
  );
}

interface RowProps {
  href: string;
  title: string;
  items: ReactNode[];
  action: string;
  children?: ReactNode;
}

export function Row({ href, title, items, action, children }: RowProps) {
  return (
    <li data-result-key={href}>
      <a className="list-row wr-row" href={href}>
        <div className="wr-row-body">
          <Meta items={items} />
          <h3>{title}</h3>
          {children && <p>{children}</p>}
        </div>
        <span className="button small quiet wr-go">
          {action}
          <AtlasIcon name="arrow" size={16} />
        </span>
      </a>
    </li>
  );
}
