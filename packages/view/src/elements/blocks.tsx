import type { ReactNode } from "react";

type Content = { children?: ReactNode };
type Heading = Content & {
  title: string;
  description?: ReactNode;
  eyebrow?: ReactNode;
  image?: string;
};

export function PageHeader({ title, description, eyebrow, image, children }: Heading) {
  return (
    <header className="hero">
      <div className="hero-copy">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
        {children}
      </div>
      {image && (
        <div className="hero-image">
          <img src={image} alt="" />
        </div>
      )}
    </header>
  );
}

export function Panel({ children, title }: Content & { title?: string }) {
  return (
    <section className="panel">
      {title && <h2>{title}</h2>}
      {children}
    </section>
  );
}

export function Empty({ title, children }: Content & { title: string }) {
  return (
    <section className="panel empty">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export function ButtonLink(props: Content & { href: string; primary?: boolean }) {
  return (
    <a href={props.href} className={props.primary ? "button primary" : "button"}>
      {props.children}
    </a>
  );
}
