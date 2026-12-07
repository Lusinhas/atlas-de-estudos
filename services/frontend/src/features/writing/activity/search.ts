import content from "./content.json";

const reference = `${content.title} Unicamp 2023`;

export function suggestsActivity(url: URL) {
  const term = url.searchParams.get("busca")?.trim() ?? "";
  const filtered = url.searchParams.get("instituicoes") || url.searchParams.get("anos");

  return !!term && !filtered && plain(reference).includes(plain(term));
}

function plain(text: string) {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}
