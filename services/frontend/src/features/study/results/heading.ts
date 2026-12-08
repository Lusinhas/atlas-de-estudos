import { type Collection, formats } from "~/features/study/course";
import { libraryFilters } from "~/features/study/routing";

export function heading(url: URL, data: Collection) {
  const filters = libraryFilters(url);
  const query = filters.get("busca")?.trim();

  if (query) {
    return `Resultados para “${query}”`;
  }

  const scope = place(filters, data.facets);
  const kind = formats[filters.get("formato") ?? ""] ?? "Aulas";

  return scope ? `${kind} de ${scope}` : kind;
}

function place(filters: URLSearchParams, facets: Collection["facets"]) {
  const course = facets.courses.find((entry) => entry.slug === filters.get("curso"));
  const area = facets.areas.find((entry) => entry.area === filters.get("area"));

  return course?.title ?? area?.name ?? area?.area;
}
