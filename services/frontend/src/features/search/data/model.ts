import type { Api } from "~/application/routing";

import { type Item, type Result, result } from "./result";

export type { Result } from "./result";

export const pageLimit = 12;

export const starters: Result[] = [
  {
    title: "Biblioteca de aulas",
    kind: "Seção",
    context: ["Cursos e aulas por disciplina"],
    category: "Aulas",
    icon: "lesson",
    href: "/aulas",
  },
  {
    title: "Banco de questões",
    kind: "Seção",
    context: ["Questões de vestibular com resolução"],
    category: "Questões",
    icon: "question",
    href: "/questoes",
  },
  {
    title: "Oficina de redação",
    kind: "Seção",
    context: ["Propostas, modelos e repertórios"],
    category: "Redações",
    icon: "essay",
    href: "/redacoes",
  },
];

export async function search(
  term: string,
  api: Api,
  limit: number,
  signal?: AbortSignal,
) {
  if (term.trim().length < 2) {
    return [];
  }

  const query = new URLSearchParams({ search: term.trim(), limit: String(limit) });
  const response = await api(`/api/search?${query}`, { signal });

  if (!response.ok) {
    throw Object.assign(new Error("Consulta indisponível"), {
      status: response.status,
    });
  }

  const data: Record<string, Item[]> = await response.json();

  return ["lessons", "strategies", "questions", "essays"].flatMap((kind) =>
    (data[kind] ?? []).map((item) => result(kind, item)),
  );
}
