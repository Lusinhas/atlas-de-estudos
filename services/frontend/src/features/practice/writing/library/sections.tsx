import type { Counts } from "~/features/practice/writing/reader";
import { Icon } from "~/ui/elements";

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
    unit: "propostas",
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
    unit: "modelos",
  },
  {
    name: "Repertórios",
    path: "/redacoes/repertorios",
    title: "Repertórios de redação",
    icon: "help",
    description: "Encontre obras e ideias e veja como relacioná-las ao seu argumento.",
    art: "references.png",
    heading: "Referências para argumentar",
    search: "Autor, obra ou ideia",
    action: "Buscar repertório",
    count: "repertoires",
    unit: "repertórios",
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
    <nav className="pr-tabs" aria-label="Áreas da oficina de redação">
      {sections.map((s) => (
        <a key={s.path} href={s.path} aria-current={s === tab ? "page" : undefined}>
          <i>
            <Icon name={s.icon} size={21} />
          </i>
          <span>
            <strong>{s.name}</strong>
            <small>
              {s !== tab && "Explorar "}
              {counts[s.count]} {s.unit}
            </small>
          </span>
        </a>
      ))}
    </nav>
  );
}
