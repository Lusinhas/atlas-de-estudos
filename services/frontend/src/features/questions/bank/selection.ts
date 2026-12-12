import { values } from "~/ui/filters";

const shared = ["busca", "instituicoes", "anos"];

export function questionSelection(url: URL) {
  const filters = new URL(url);
  const kinds = values(url, "tipos");

  if (filters.searchParams.get("ordem") === "recentes") {
    filters.searchParams.delete("ordem");
  }

  if (!kinds.includes("redacao")) {
    return { filters };
  }

  filters.searchParams.delete("tipos");
  const questions = [...new Set(kinds.filter((kind) => kind !== "redacao"))];

  if (questions.length) {
    filters.searchParams.set("tipos", questions.join(","));
    return { filters };
  }

  return { filters, workshop: workshopLink(url) };
}

function workshopLink(url: URL) {
  const workshop = new URL("/redacoes", url);

  for (const [key, value] of url.searchParams) {
    if (shared.includes(key) && value.trim()) {
      workshop.searchParams.append(key, value.trim());
    }
  }

  return workshop.pathname + workshop.search;
}
