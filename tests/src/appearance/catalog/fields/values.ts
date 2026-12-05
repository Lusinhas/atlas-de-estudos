type Row = Record<string, unknown>;

export function record(value: unknown): Row {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Row)
    : {};
}

export function rows(value: unknown): Row[] {
  return Array.isArray(value) ? value.map(record) : [];
}

export function text(value: unknown, label: string) {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`O catálogo público precisa informar ${label}.`);
  }

  return value.trim();
}

export function slug(value: unknown, label: string) {
  if (typeof value !== "string" || !/^[a-z0-9][a-z0-9-]{0,160}$/.test(value)) {
    throw new Error(`O catálogo público devolveu um slug inválido para ${label}.`);
  }

  return value;
}
