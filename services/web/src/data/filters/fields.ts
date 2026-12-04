export const advanced = [
  "areas",
  "assuntos",
  "tipos",
  "fases",
  "dificuldades",
  "ordem",
  "comResolucao",
];

const catalog = new Set([
  "busca",
  "curso",
  "area",
  "instituicoes",
  "anos",
  ...advanced,
]);

export function activeNames(values: FormData | URLSearchParams) {
  const active = new Set<string>();

  for (const [name, value] of values) {
    if (catalog.has(name) && typeof value === "string" && value.trim()) {
      active.add(name);
    }
  }

  return [...active].sort().join(" ");
}

export function cleanQuery(path: string, query: string) {
  const next = new URLSearchParams(query);

  for (const name of [...catalog, "pagina"]) {
    next.delete(name);
  }

  const rest = next.toString();

  return rest ? `${path}?${rest}` : path;
}

export function clearFields(form: HTMLFormElement) {
  for (const field of form.elements) {
    if (!("name" in field) || !catalog.has(String(field.name))) {
      continue;
    }

    if (field instanceof HTMLSelectElement) {
      field.value = "";
    } else if (field instanceof HTMLInputElement && field.type !== "hidden") {
      field.value = "";
    }
  }
}
