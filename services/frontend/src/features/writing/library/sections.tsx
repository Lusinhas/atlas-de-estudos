import type { Counts } from "~/features/writing/reader";
import { Icon } from "~/ui/elements";
import { formatCount } from "~/ui/practice";

export const sections = [
  {
    name: "Propostas",
    path: "/redacoes",
    title: "Oficina de redação",
    icon: "edit",
    description:
      "Escolha uma proposta, leia um texto comentado ou pesquise argumentos para a sua redação.",
    art: "writing.png",
    heading: "Propostas para escrever",
    search: "Tema da proposta",
    action: "Buscar propostas",
    count: "prompts",
    empty: "Ainda não há propostas de redação publicadas.",
    unit: "proposta",
  },
  {
    name: "Modelos",
    path: "/redacoes/modelos",
    title: "Modelos de redação",
    icon: "lesson",
    description:
      "Leia redações de diferentes bancas e acompanhe os comentários sobre o texto.",
    art: "models.png",
    heading: "Textos comentados",
    search: "Autor, título ou tema",
    action: "Buscar modelos",
    count: "models",
    empty: "Ainda não há modelos comentados publicados.",
    unit: "modelo",
  },
  {
    name: "Repertórios",
    path: "/redacoes/repertorios",
    title: "Repertórios de redação",
    icon: "compass",
    description: "Encontre obras e ideias e veja como relacioná-las ao seu argumento.",
    art: "references.png",
    heading: "Referências para argumentar",
    search: "Autor, obra ou ideia",
    action: "Buscar repertórios",
    count: "repertoires",
    empty: "Ainda não há repertórios publicados.",
    unit: "repertório",
  },
] as const;

export type Section = (typeof sections)[number];

export function amount(count: number, unit: string) {
  return `${formatCount(count)} ${unit}${count === 1 ? "" : "s"}`;
}

export function Tabs({ tab, counts }: { tab: Section; counts: Counts }) {
  return (
    <nav
      className="tabs wr-tabs"
      data-tab-strip
      aria-label="Áreas da oficina de redação"
    >
      {sections.map((section) => (
        <a
          key={section.path}
          href={section.path}
          aria-current={section === tab ? "page" : undefined}
        >
          <Icon name={section.icon} size={16} />
          <span>{section.name}</span>
          <span className="count">{formatCount(counts[section.count])}</span>
        </a>
      ))}
    </nav>
  );
}
