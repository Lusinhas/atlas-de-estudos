import type { ReactNode } from "react";
import { Illustration } from "~/ui/elements";

interface FrameProps {
  label: string;
  back?: string;
  children: ReactNode;
}

export function Frame({ label, back, children }: FrameProps) {
  return (
    <div className="wrap page practice">
      <nav className="crumb" aria-label="Caminho da página">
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
  visual?: ReactNode;
  compact?: boolean;
  children?: ReactNode;
}

export function Banner({
  title,
  description,
  art,
  visual,
  compact,
  children,
}: BannerProps) {
  return (
    <header className={`pr-banner${compact ? " compact" : ""}`}>
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
        {children}
      </div>
      {visual ?? (art && <Illustration key={art} src={`/art/sections/${art}`} />)}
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
