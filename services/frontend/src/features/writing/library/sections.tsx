import type { Counts } from "~/features/writing/reader";
import { AtlasIcon } from "~/ui/elements";
import { formatCount } from "~/ui/practice";

export const sections = [
  {
    name: "Propostas",
    path: "/redacoes",
    title: "Oficina de redação",
    eyebrow: "Escrita e argumentação",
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
    eyebrow: "Oficina de redação",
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
    eyebrow: "Oficina de redação",
    icon: "compass",
    description: "Encontre obras e ideias e veja como relacioná-las ao seu argumento.",
    art: "references.png",
    heading: "Referências para argumentar",
    search: "Autor, obra ou ideia",
    action: "Buscar repertório",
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
    <nav className="wr-tabs" data-tab-strip aria-label="Áreas da oficina de redação">
      {sections.map((section) => {
        const count = counts[section.count];

        return (
          <a
            key={section.path}
            className="wr-tab"
            href={section.path}
            aria-current={section === tab ? "page" : undefined}
          >
            <AtlasIcon name={section.icon} size={16} />
            <span>
              <strong>{section.name}</strong>
              <small>
                {count ? amount(count, section.unit) : "Acervo em preparação"}
              </small>
            </span>
          </a>
        );
      })}
    </nav>
  );
}
