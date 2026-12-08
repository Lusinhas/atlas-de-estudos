import type { Api } from "~/application/routing";
import { read, request } from "~/features/editor/session/request";

export const siteSections = {
  lessons: [
    "Aulas",
    "A biblioteca, os cursos, as aulas e os conjuntos para estudar sem rede.",
  ],
  questions: ["Questões", "O banco de questões e a página de cada questão."],
  exams: ["Provas", "O arquivo de provas e a leitura dos cadernos."],
  simulations: ["Simulados", "A montagem, a resolução e a correção dos simulados."],
  writing: [
    "Redações",
    "As propostas, os modelos, os repertórios e as atividades de escrita.",
  ],
  training: [
    "Treinos",
    "Os treinos por disciplina, as estratégias de prova e o treino surpresa.",
  ],
} as const;

export type SectionKey = keyof typeof siteSections;

export interface SiteSection {
  key: SectionKey;
  visible: boolean;
}

export type Visibility = Record<SectionKey, boolean>;

export async function visibility(api: Api): Promise<SiteSection[]> {
  return parse(await read(api, "/api/admin/sections"));
}

export async function fetchSections(token: string) {
  return parse(await request("sections", "GET", token));
}

export async function saveSections(token: string, changes: Partial<Visibility>) {
  return parse(await request("sections", "PATCH", token, { sections: changes }));
}

export function asMap(list: SiteSection[]): Visibility {
  const entries = list.map(({ key, visible }) => [key, visible] as const);

  return Object.fromEntries(entries) as Visibility;
}

export function changed(saved: Visibility, draft: Visibility): Partial<Visibility> {
  const keys = Object.keys(siteSections) as SectionKey[];
  const different = keys.filter((key) => saved[key] !== draft[key]);

  return Object.fromEntries(different.map((key) => [key, draft[key]]));
}

function parse(result: { sections?: unknown }): SiteSection[] {
  const list = Array.isArray(result?.sections) ? result.sections : [];

  return list.filter(
    (entry): entry is SiteSection =>
      Object.hasOwn(siteSections, entry?.key) && typeof entry.visible === "boolean",
  );
}
