import type { ReactNode } from "react";
import { Link, useLocation } from "react-router";

import { sectionArt } from "./artwork";

export interface PageProps {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  artwork?: ReactNode;
  action?: ReactNode;
  back?: { href: string; label: string };
  compact?: boolean;
  variant?: "blue" | "warm" | "lilac" | "mint";
}

const sections: Record<string, string> = {
  aulas: "Biblioteca",
  questoes: "Questões",
  provas: "Provas",
  redacoes: "Redações",
  treinos: "Treinos",
  caderno: "Meu caderno",
  sincronizar: "Sincronização",
  busca: "Busca",
  admin: "Administração",
};

export function Page({
  title,
  description,
  children,
  artwork,
  action,
  back,
  compact,
  variant,
}: PageProps) {
  const { pathname } = useLocation();
  const [first, ...rest] = pathname.split("/").filter(Boolean);
  const section = first && sections[first];
  const parent =
    back ?? (section && rest.length ? { href: `/${first}`, label: section } : null);
  const isCompact = compact ?? rest.length > 0;
  const image = !isCompact && first ? sectionArt[first] : undefined;
  const illustration = artwork ?? (image && <img src={image} alt="" />);
  const accent = variant ?? "blue";

  return (
    <div className="atlas-container atlas-page">
      <nav className="atlas-breadcrumb" aria-label="Caminho da página">
        <Link to="/">Início</Link>
        <span aria-hidden="true">/</span>
        {parent ? (
          <Link to={parent.href}>{parent.label}</Link>
        ) : (
          <span>{section || title}</span>
        )}
      </nav>
      <header
        className="atlas-mast"
        data-accent={accent}
        data-compact={isCompact}
        data-artwork={Boolean(illustration)}
      >
        <div className="atlas-mast-copy">
          <h1>{title}</h1>
          {description && <div className="atlas-mast-description">{description}</div>}
          {action && <div className="atlas-mast-action">{action}</div>}
        </div>
        {illustration && <div className="atlas-mast-art">{illustration}</div>}
      </header>
      <div className="atlas-page-body">{children}</div>
    </div>
  );
}
