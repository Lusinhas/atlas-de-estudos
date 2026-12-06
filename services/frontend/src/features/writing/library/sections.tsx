import type { Counts } from "~/features/writing/reader";
import { AtlasIcon } from "~/ui/elements";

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
    action: "Buscar repertório",
    count: "repertoires",
    empty: "Ainda não há repertórios publicados.",
    unit: "repertório",
  },
] as const;

export function Tabs({
  tab,
  counts,
}: {
  tab: (typeof sections)[number];
  counts: Counts;
}) {
  return (
    <nav className="pr-tabs" data-tab-strip aria-label="Áreas da oficina de redação">
      {sections.map((section) => {
        const active = section === tab;
        const caption = tabCaption(counts[section.count], section.unit, active);
        return (
          <a
            key={section.path}
            href={section.path}
            aria-current={active ? "page" : undefined}
          >
            <TabContent section={section} caption={caption} />
            <span className="pr-tab-face" data-tab-face aria-hidden="true">
              <TabContent section={section} caption={caption} />
            </span>
          </a>
        );
      })}
    </nav>
  );
}

function TabContent({
  section,
  caption,
}: {
  section: (typeof sections)[number];
  caption: string;
}) {
  return (
    <>
      <i>
        <AtlasIcon name={section.icon} size={23} />
      </i>
      <span>
        <strong>{section.name}</strong>
        <small>{caption}</small>
      </span>
    </>
  );
}

function tabCaption(count: number, unit: string, active: boolean) {
  if (count === 0) {
    return "Acervo em preparação";
  }

  return `${active ? "" : "Explorar "}${count} ${unit}${count === 1 ? "" : "s"}`;
}
