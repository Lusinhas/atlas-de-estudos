export type Shard = { part: number; total: number };
export type Device = { name: string; viewport: { width: number; height: number } };
export type Run<Case> = {
  device: Device;
  cases: Case[];
  restriction?: boolean;
  source: "published" | "extra" | "local";
};

export function parseShard(part?: string, total?: string): Shard | undefined {
  if (part === undefined && total === undefined) {
    return;
  }

  const selected = Number(part);
  const count = Number(total);
  if (
    !part ||
    !total ||
    !/^\d+$/.test(part) ||
    !/^\d+$/.test(total) ||
    !Number.isSafeInteger(selected) ||
    !Number.isSafeInteger(count) ||
    selected < 1 ||
    selected > count
  ) {
    throw new Error("Parte inválida para a comparação dirigida.");
  }

  return { part: selected, total: count };
}

export function partition<Case>(
  runs: Run<Case>[],
  shard: Shard | undefined,
  weight: (item: Case) => number,
) {
  if (!shard) {
    return runs;
  }

  const units = runs.flatMap((run, group) => [
    ...run.cases.map((item, index) => ({ group, index, cost: weight(item) })),
    ...(run.restriction ? [{ group, index: -1, cost: 2 }] : []),
  ]);
  const weights = Array.from({ length: Math.min(shard.total, units.length) }, () => 0);
  const selected = new Set<string>();

  for (const unit of units.sort((a, b) => b.cost - a.cost)) {
    const bucket = weights.indexOf(Math.min(...weights));
    weights[bucket] += unit.cost;
    if (bucket + 1 === shard.part) {
      selected.add(`${unit.group}/${unit.index}`);
    }
  }

  return runs
    .map((run, group) => ({
      ...run,
      restriction: selected.has(`${group}/-1`),
      cases: run.cases.filter((_, index) => selected.has(`${group}/${index}`)),
    }))
    .filter((run) => run.restriction || run.cases.length);
}
