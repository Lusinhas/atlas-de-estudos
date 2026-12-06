import { Fragment, type ReactNode } from "react";
import { Illustration } from "~/ui/elements";

export function Trail({ items }: { items: [string, string?][] }) {
  return (
    <nav aria-label="Caminho da página" className="st-trail">
      {items.map(([text, href], index) => (
        <Fragment key={href ?? text}>
          {index > 0 && <span aria-hidden="true">/</span>}
          {href ? <a href={href}>{text}</a> : <span>{text}</span>}
        </Fragment>
      ))}
    </nav>
  );
}
interface HeroProps {
  title: string;
  description: string;
  image?: string;
  visual?: ReactNode;
  large?: boolean;
  children?: ReactNode;
}

export function Banner({
  title,
  description,
  image,
  visual,
  large,
  children,
}: HeroProps) {
  return (
    <header className={`st-banner${large ? " st-large" : ""}`}>
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
        {children}
      </div>
      {visual ? (
        <figure className="st-sculpture" aria-hidden="true">
          {visual}
        </figure>
      ) : image ? (
        <Illustration key={image} src={image} />
      ) : null}
    </header>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="st-section">
      <header>
        <h2>{title}</h2>
      </header>
      {children}
    </section>
  );
}

export function Link({
  href,
  children,
  primary,
}: {
  href: string;
  children: ReactNode;
  primary?: boolean;
}) {
  return (
    <a className={`st-btn${primary ? " st-primary" : ""}`} href={href}>
      {children}
    </a>
  );
}
