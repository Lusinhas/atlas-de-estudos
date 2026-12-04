export const sections = {
  overview: ["mesa", "Visão geral"],
  lessons: ["aulas", "Aulas"],
  questions: ["questoes", "Questões"],
  essays: ["redacoes", "Redações"],
  exams: ["provas", "Provas"],
  institutions: ["instituicoes", "Instituições"],
  assets: ["acervo", "Arquivos"],
  transfer: ["importar", "Importação e exportação"],
  audit: ["auditoria", "Auditoria"],
} as const;

export type SectionName = keyof typeof sections;
export type DeskItem = Record<string, unknown>;

export function sectionOf(key: string | null): SectionName {
  const selected = Object.entries(sections).find(([, [slug]]) => slug === key);

  return (selected?.[0] as SectionName | undefined) ?? "overview";
}

export function deskPath(section: SectionName, id?: string) {
  const path = section === "overview" ? "/admin" : `/admin/${sections[section][0]}`;

  return id ? `${path}?${new URLSearchParams({ id })}` : path;
}

export function adminQuery(source: URLSearchParams) {
  const query = new URLSearchParams({
    pagina: source.get("pagina") || "1",
    porPagina: "20",
  });

  const search = source.get("busca");

  if (search) {
    query.set("busca", search);
  }

  return query;
}
