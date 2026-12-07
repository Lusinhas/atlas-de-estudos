import type { Label } from "~/features/practice/transport";
import { caption } from "~/ui/practice";

export const fields = [
  ["Instituição", "instituicoes", "institutions"],
  ["Ano", "anos", "years"],
  ["Área", "areas", "areas"],
  ["Assunto", "assuntos", "subjects"],
  ["Tipo", "tipos", "kinds"],
  ["Fase", "fases", "phases"],
  ["Dificuldade", "dificuldades", "difficulties"],
];

export const orders = [
  { value: "recentes", label: "Mais recentes" },
  { value: "antigas", label: "Mais antigas" },
  { value: "dificuldade", label: "Dificuldade" },
];

export const solved = [{ value: "true", label: "Com resolução" }];

export const filterNames = [
  "busca",
  "ordem",
  "comResolucao",
  ...fields.map(([, name]) => name),
];

export const refinements = sentence([
  ...fields.slice(2).map(([label]) => label),
  "Ordenação",
  "Resolução",
]);

export function facetOptions(key: string, items: Label[] = []) {
  return items.filter((item) => key !== "kinds" || item.kind !== "redacao").map(option);
}

function sentence(labels: string[]) {
  const words = labels.map((label) => label.toLowerCase());
  const text = `${words.slice(0, -1).join(", ")} e ${words.at(-1)}`;

  return text.charAt(0).toUpperCase() + text.slice(1);
}

function option(item: Label) {
  const value = String(
    item.slug ??
      item.value ??
      item.year ??
      item.area ??
      item.difficulty ??
      item.kind ??
      "",
  );

  return { value, label: item.shortName ?? item.name ?? caption(value) };
}
