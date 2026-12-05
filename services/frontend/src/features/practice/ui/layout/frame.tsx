import type { ReactNode } from "react";

interface FrameProps {
  label: string;
  back?: string;
  children: ReactNode;
}

export function Frame({ label, back, children }: FrameProps) {
  return (
    <div className="wrap page practice">
      <nav className="pr-breadcrumb" aria-label="Caminho da página">
        <a href="/">Início</a>
        <span>/</span>
        {back ? <a href={back}>{label}</a> : label}
      </nav>
      {children}
    </div>
  );
}

interface BannerProps {
  title: string;
  description: string;
  art?: string;
  compact?: boolean;
}

export function Banner({ title, description, art, compact }: BannerProps) {
  return (
    <header className={`pr-banner${compact ? " compact" : ""}`}>
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {art && (
        <figure>
          <img src={`/art/sections/${art}`} alt="" />
        </figure>
      )}
    </header>
  );
}

export function Outside({
  href,
  children,
  primary,
  label,
}: {
  href?: string;
  children: ReactNode;
  primary?: boolean;
  label?: string;
}) {
  if (!href || !/^https?:\/\//i.test(href)) {
    return null;
  }

  return (
    <a
      href={href}
      aria-label={label}
      target="_blank"
      rel="noreferrer"
      className={`pr-button${primary ? " primary" : ""}`}
    >
      {children}
    </a>
  );
}
