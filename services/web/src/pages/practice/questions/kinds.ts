export function bankSelection(params: URLSearchParams) {
  const requested = params.getAll("tipos").flatMap((value) =>
    value
      .split(",")
      .map((kind) => kind.trim())
      .filter(Boolean),
  );
  const types = [...new Set(requested.filter((kind) => kind !== "redacao"))];

  return { types, writingOnly: requested.length > 0 && types.length === 0 };
}

export function writingPath(params: URLSearchParams) {
  const filters = new URLSearchParams();

  for (const name of ["busca", "instituicoes", "anos"]) {
    for (const value of params.getAll(name)) {
      if (value.trim()) {
        filters.append(name, value.trim());
      }
    }
  }

  return filters.size ? `/redacoes?${filters}` : "/redacoes";
}
