import { Fragment, type ReactNode } from "react";
import { PageHeader } from "~/ui/elements";
import { Facts } from "./rows";

type Step = [string, string?];

export function Trail({ items }: { items: Step[] }) {
  const last = items.length - 1;

  return (
    <nav aria-label="Caminho da página" className="crumb">
      {items.map(([text, href], index) => (
        <Fragment key={href ?? text}>
          {index > 0 && <span aria-hidden="true">/</span>}
          {href ? (
            <a href={href}>{text}</a>
          ) : (
            <span aria-current={index === last ? "page" : undefined}>{text}</span>
          )}
        </Fragment>
      ))}
    </nav>
  );
}

interface OpeningProps {
  title: string;
  description: string;
  image?: string;
  area: "study" | "training";
  eyebrow: string;
  facts?: string[];
  cover?: boolean;
  children?: ReactNode;
}

export function Banner({ facts = [], children, ...heading }: OpeningProps) {
  return (
    <PageHeader {...heading}>
      {!!facts.length && <Facts items={facts} />}
      {children && <div className="actions">{children}</div>}
    </PageHeader>
  );
}
