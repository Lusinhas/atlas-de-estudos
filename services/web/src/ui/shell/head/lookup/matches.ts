export type Match = { href: string; label: string; group: string };

export const startingPoints: Match[] = [
  { href: "/aulas", label: "Biblioteca de aulas", group: "Aulas" },
  { href: "/questoes", label: "Banco de questões", group: "Questões" },
  { href: "/redacoes", label: "Oficina de redação", group: "Redações" },
];

export function searchOptions(term: string, matches: Match[], href: string) {
  if (term.length < 2) {
    return startingPoints;
  }

  return [...matches, { href, label: "Ver todos os resultados", group: "" }];
}

type Entry = {
  id: string;
  title?: string;
  slug?: string;
  urlSlug?: string;
  number?: number;
  course?: { slug?: string };
  courseSlug?: string;
};

type Results = Record<"lessons" | "strategies" | "questions" | "essays", Entry[]>;

export async function searchMatches(query: string, signal: AbortSignal) {
  const params = new URLSearchParams({ search: query, limit: "3" });
  const response = await fetch(`/api/search?${params}`, { signal });

  if (!response.ok) {
    throw new Error("Não foi possível consultar as sugestões.");
  }

  const result = (await response.json()) as Partial<Results>;
  const part = encodeURIComponent;
  const matches: Match[] = [];

  for (const item of result.lessons ?? []) {
    const slug = item.urlSlug ?? item.slug;
    const course = item.course?.slug ?? item.courseSlug;

    if (course && slug && item.title) {
      matches.push({
        href: `/aulas/${part(course)}/${part(slug)}`,
        label: item.title,
        group: "Aulas",
      });
    }
  }

  for (const item of result.strategies ?? []) {
    const slug = item.urlSlug ?? item.slug;

    if (slug && item.title) {
      matches.push({
        href: `/treinos/estrategias/${part(slug)}`,
        label: item.title,
        group: "Treinos",
      });
    }
  }

  for (const item of result.questions ?? []) {
    if (item.id) {
      matches.push({
        href: `/questoes/${part(item.id)}`,
        label: item.title ?? (item.number ? `Questão ${item.number}` : "Questão"),
        group: "Questões",
      });
    }
  }

  for (const item of result.essays ?? []) {
    if (item.id && item.title) {
      matches.push({
        href: `/redacoes/${part(item.id)}`,
        label: item.title,
        group: "Redações",
      });
    }
  }

  return matches.slice(0, 6);
}
