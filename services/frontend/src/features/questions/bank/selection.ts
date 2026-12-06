export function questionSelection(url: URL) {
  const kinds = url.searchParams
    .getAll("tipos")
    .flatMap((value) => value.split(","))
    .map((value) => value.trim())
    .filter(Boolean);
  if (!kinds.includes("redacao")) {
    return { filters: url };
  }

  const filters = new URL(url);
  filters.searchParams.delete("tipos");
  const questions = [...new Set(kinds.filter((kind) => kind !== "redacao"))];
  if (questions.length) {
    filters.searchParams.set("tipos", questions.join(","));
    return { filters };
  }

  const workshop = new URL("/redacoes", url);
  for (const [key, value] of url.searchParams) {
    if (["busca", "instituicoes", "anos"].includes(key) && value.trim()) {
      workshop.searchParams.append(key, value.trim());
    }
  }

  return { filters, workshop: workshop.pathname + workshop.search };
}
