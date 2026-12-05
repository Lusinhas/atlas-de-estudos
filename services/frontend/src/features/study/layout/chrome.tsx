import type { ReactNode } from "react";

export function Trail({ items }: { items: [string, string?][] }) {
  return (
    <nav aria-label="Caminho da página" className="st-trail">
      {items.map(([text, href]) =>
        href ? (
          <a key={text} href={href}>
            {text}
          </a>
        ) : (
          <span key={text}>{text}</span>
        ),
      )}
    </nav>
  );
}
interface HeroProps {
  title: string;
  description: string;
  image: string;
  large?: boolean;
  children?: ReactNode;
}

export function Banner({ title, description, image, large, children }: HeroProps) {
  return (
    <header className={`st-banner${large ? " st-large" : ""}`}>
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
        {children}
      </div>
      <figure>
        <img src={image} alt="" />
      </figure>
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
