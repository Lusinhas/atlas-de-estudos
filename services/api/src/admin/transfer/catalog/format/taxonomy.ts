import { invalid, type Row } from "../../../../runtime";

export function parentFirst(rows: Row[]) {
  const pending = subjects(rows);
  const ordered: Subject[] = [];

  for (const slug of pending.keys()) {
    const chain = lineage(slug, pending);

    for (let row = chain.pop(); row; row = chain.pop()) {
      ordered.push(row);
    }
  }

  return ordered;
}

interface Subject {
  row: Row;
  parent: string | null;
}

function subjects(rows: Row[]) {
  const pending = new Map<string, Subject>();

  for (const row of rows) {
    const { slug, parentSlug } = row;

    if (
      typeof slug !== "string" ||
      pending.has(slug) ||
      (parentSlug != null && typeof parentSlug !== "string")
    ) {
      invalid("Assunto inválido ou repetido no pacote.");
    }

    pending.set(slug, { row, parent: parentSlug || null });
  }

  return pending;
}

function lineage(slug: string, pending: Map<string, Subject>) {
  const chain: Subject[] = [];
  const visited = new Set<string>();
  let current: string | null = slug;

  while (current !== null) {
    if (visited.has(current)) {
      invalid("A hierarquia dos assuntos no pacote contém um ciclo.");
    }

    const subject = pending.get(current);

    if (!subject) {
      break;
    }

    visited.add(current);
    pending.delete(current);
    chain.push(subject);
    current = subject.parent;
  }

  return chain;
}
