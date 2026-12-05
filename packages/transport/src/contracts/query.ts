const filters = new Map([
  ["busca", "search"],
  ["pagina", "page"],
  ["porPagina", "pageSize"],
  ["limite", "limit"],
  ["ano", "years"],
  ["anos", "years"],
  ["instituicoes", "institutions"],
  ["fases", "phases"],
  ["dificuldades", "difficulties"],
  ["area", "areas"],
  ["areas", "areas"],
  ["assunto", "subject"],
  ["assuntos", "subjects"],
  ["tipos", "kinds"],
  ["curso", "course"],
  ["comResolucao", "hasSolution"],
  ["ordem", "sort"],
  ["caderno", "examId"],
  ["cofreId", "vaultId"],
  ["questaoId", "questionId"],
]);

const sort = new Map([
  ["recentes", "newest"],
  ["antigas", "oldest"],
  ["dificuldade", "difficulty"],
  ["relevancia", "relevance"],
]);

export function canonicalQuery(raw: string) {
  const input = new URLSearchParams(raw);
  const result = new URLSearchParams();
  let changed = false;

  for (const [key, value] of input) {
    const name = filters.get(key);

    if (!name) {
      result.append(key, value);
      continue;
    }

    changed = true;

    if (!input.has(name)) {
      result.append(name, filterValue(key, value));
    }
  }

  return changed ? result.toString() : raw;
}

function filterValue(key: string, value: string) {
  if (key === "ordem") {
    return sort.get(value) ?? value;
  }

  return key === "comResolucao" && value === "1" ? "true" : value;
}
