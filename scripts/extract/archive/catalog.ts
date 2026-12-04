import { ProjectedCatalog } from "../catalog";
import type { CatalogRow } from "../catalog/projection";

import type { Job } from "../command";

export interface Identity {
  sourceKey: string;
  examSourceKey: string;
  number: number;
  answer?: string;
  difficulty?: string;
}

export async function catalog(jobs: Job[], base: string) {
  const byFile = new Map<string, Set<string>>();
  const result = new Map<string, Identity[]>();
  const errors = new Map<string, Error>();

  for (const job of jobs) {
    if (job.catalog) {
      const wanted = byFile.get(job.catalog) ?? new Set<string>();

      for (const key of [job.id, ...job.aliases]) {
        wanted.add(key);
      }

      byFile.set(job.catalog, wanted);
    }
  }

  for (const [path, wanted] of byFile) {
    try {
      await new ProjectedCatalog(path, base).read((row) =>
        collect(row, path, wanted, result),
      );
    } catch (cause) {
      errors.set(path, cause instanceof Error ? cause : new Error(String(cause)));
    }
  }

  return { result, errors };
}

function collect(
  item: CatalogRow,
  path: string,
  wanted: Set<string>,
  result: Map<string, Identity[]>,
) {
  if (typeof item.examSourceKey !== "string" || !wanted.has(item.examSourceKey)) {
    return;
  }

  if (
    typeof item.number !== "number" ||
    !Number.isSafeInteger(item.number) ||
    typeof item.sourceKey !== "string"
  ) {
    throw new Error(`Registro sem número ou chave no catálogo ${path}`);
  }

  const key = `${path}\0${item.examSourceKey}`;
  const rows = result.get(key) ?? [];
  const { sourceKey, examSourceKey, number, answer, difficulty } = item;
  rows.push({ sourceKey, examSourceKey, number, answer, difficulty } as Identity);
  result.set(key, rows);
}

export function identities(job: Job, data: Awaited<ReturnType<typeof catalog>>) {
  const error = job.catalog && data.errors.get(job.catalog);

  if (error) {
    throw error;
  }

  return [job.id, ...job.aliases].flatMap(
    (key) => data.result.get(`${job.catalog}\0${key}`) ?? [],
  );
}
