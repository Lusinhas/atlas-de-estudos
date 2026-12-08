import type { ReactNode } from "react";
import { Icon } from "~/ui/elements";

export type Fact = [string, ReactNode];

interface BlockProps {
  title: string;
  detail?: ReactNode;
  label?: string;
  children: ReactNode;
}

interface FactProps {
  label: string;
  children: ReactNode;
}

interface JumpProps {
  href: string;
  children: ReactNode;
  external?: boolean;
  label?: string;
}

export function Rail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <aside className="pr-rail" aria-label={label}>
      {children}
    </aside>
  );
}

export function Block({ title, detail, label, children }: BlockProps) {
  return (
    <section className="pr-block" aria-label={label}>
      <header className="pr-block-title">
        <h2>{title}</h2>
        {detail && <span>{detail}</span>}
      </header>
      {children}
    </section>
  );
}

export function Facts({ items }: { items: Fact[] }) {
  const present = items.filter(([, value]) => value || value === 0);

  if (!present.length) {
    return null;
  }

  return (
    <dl className="facts pr-facts">
      {present.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Fact({ label, children }: FactProps) {
  return (
    <p className="fact plain">
      <span>{label}</span>
      <span>{children}</span>
    </p>
  );
}

export function Jump({ href, children, external, label }: JumpProps) {
  return (
    <a
      className="pr-jump"
      href={href}
      aria-label={label}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      data-invert=""
    >
      <span>{children}</span>
      <Icon name={external ? "externalFile" : "arrow"} size={16} />
    </a>
  );
}
