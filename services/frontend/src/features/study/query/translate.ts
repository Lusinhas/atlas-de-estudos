import { withSearch } from "../data/client";

const keys = new Map([
  ["busca", "search"],
  ["pagina", "page"],
  ["porPagina", "pageSize"],
  ["ordem", "sort"],
  ["instituicoes", "institutions"],
  ["anos", "years"],
  ["fases", "phases"],
  ["dificuldades", "difficulties"],
  ["tipos", "kinds"],
  ["area", "areas"],
  ["areas", "areas"],
  ["assuntos", "subjects"],
  ["assunto", "subject"],
  ["comResolucao", "hasSolution"],
  ["curso", "course"],
  ["bancas", "boards"],
  ["limite", "limit"],
]);

const order = new Map([
  ["recentes", "latest"],
  ["antigas", "oldest"],
  ["dificuldade", "difficulty"],
]);

export function apiSearch(path: string, params: URLSearchParams) {
  const query = new URLSearchParams();

  for (const [name, value] of params) {
    const key = keys.get(name);
    if (key) {
      query.append(key, name === "ordem" ? (order.get(value) ?? "latest") : value);
    }
  }

  return withSearch(path, query);
}
