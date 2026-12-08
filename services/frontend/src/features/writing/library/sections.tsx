import type { Counts } from "~/features/writing/reader";
import { Icon } from "~/ui/elements";
import { formatCount } from "~/ui/practice";

export const sections = [
  {
    name: "Propostas",
    path: "/redacoes",
    title: "Oficina de redação",
    icon: "edit",
    description: "Escolha uma proposta, leia textos comentados e pesquise argumentos.",
    heading: "Propostas para escrever",
    search: "Tema da proposta",
    count: "prompts",
    blank: "Nenhuma proposta publicada",
    missing: "Nenhuma proposta encontrada",
    empty: "As propostas aparecem aqui assim que forem publicadas.",
    unit: "proposta",
  },
  {
    name: "Modelos",
    path: "/redacoes/modelos",
    title: "Modelos de redação",
    icon: "lesson",
    description:
      "Leia redações de diferentes bancas e acompanhe os comentários sobre o texto.",
    heading: "Textos comentados",
    search: "Autor, título ou tema",
    count: "models",
    blank: "Nenhum modelo publicado",
    missing: "Nenhum modelo encontrado",
    empty: "Os modelos comentados aparecem aqui assim que forem publicados.",
    unit: "modelo",
  },
  {
    name: "Repertórios",
    path: "/redacoes/repertorios",
    title: "Repertórios de redação",
    icon: "compass",
    description: "Encontre obras e ideias e veja como relacioná-las ao seu argumento.",
    heading: "Referências para argumentar",
    search: "Autor, obra ou ideia",
    count: "repertoires",
    blank: "Nenhum repertório publicado",
    missing: "Nenhum repertório encontrado",
    empty: "Os repertórios aparecem aqui assim que forem publicados.",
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
