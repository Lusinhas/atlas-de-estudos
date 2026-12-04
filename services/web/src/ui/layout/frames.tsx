import type { HTMLAttributes, ReactNode } from "react";
import { Link } from "react-router";

import { Icon } from "../symbols";

export function Section({
  title,
  action,
  children,
}: {
  title: ReactNode;
  action?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="section">
      <header className="sectionHead">
        <h2>{title}</h2>
        {action}
      </header>
      {children}
    </section>
  );
}

export function Panel({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`paper ${className}`} {...props} />;
}

export function Results({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={["results", className].filter(Boolean).join(" ")}>{children}</div>
  );
}

export function Tile({
  to,
  title,
  meta,
  description,
  action,
}: {
  to: string;
  title: ReactNode;
  meta?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <Link to={to} className="tile" data-relief="" viewTransition>
      <div>
        {meta && <small>{meta}</small>}
        <h3>{title}</h3>
        {description && <p>{description}</p>}
      </div>
      <span className="tileAction">
        {action}
        <Icon name="arrow" size={17} />
      </span>
    </Link>
  );
}
