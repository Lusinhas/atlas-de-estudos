import type { ReactNode } from "react";
import { Icon } from "~/ui/elements";

interface FrameProps {
  label: string;
  back?: string;
  wide?: boolean;
  children: ReactNode;
}

export function Frame({ label, back, wide, children }: FrameProps) {
  return (
    <div className={`wrap page practice${wide ? " pr-wide" : ""}`}>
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

export function ToolTitle({ children, icon }: { children: ReactNode; icon: string }) {
  return (
    <h2 className="pr-tool-title">
      <i>
        <Icon name={icon} size={20} />
      </i>
      {children}
    </h2>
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
