import { Fragment, type ReactNode } from "react";
import { PageHeader } from "~/ui/elements";

export { ButtonLink as Link } from "~/ui/elements";

type Step = [string, string?];

export function Trail({ items }: { items: Step[] }) {
  const last = items.length - 1;

  return (
    <nav aria-label="Caminho da página" className="crumb st-trail">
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
  children?: ReactNode;
}

export function Banner({ facts = [], children, ...heading }: OpeningProps) {
  return (
    <PageHeader {...heading}>
      {!!facts.length && (
        <div className="meta st-facts">
          {facts.map((fact) => (
            <span key={fact}>{fact}</span>
          ))}
        </div>
      )}
      {children && <div className="actions">{children}</div>}
    </PageHeader>
  );
}

interface SectionProps {
  title: string;
  meta?: ReactNode;
  children: ReactNode;
}

export function Section({ title, meta, children }: SectionProps) {
  return (
    <section className="st-section">
      <header className="section-head">
        <h2>{title}</h2>
        {meta && <p>{meta}</p>}
      </header>
      {children}
    </section>
  );
}
