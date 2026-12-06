import { appendFile } from "node:fs/promises";
import { join } from "node:path";
import { type Inventory, verify } from "~/appearance/parity/partition/manifest";

type Check = { issues: string[] };
type Tally = { checked: number; failed: number };
type Results = Inventory & { counts: { published: Tally; local: Tally } };

export function count(checks: Check[]): Tally {
  return {
    checked: checks.length,
    failed: checks.filter((item) => item.issues.length).length,
  };
}

export function summarize(inventories: Results[]) {
  const seen = new Set(inventories.map((item) => `${item.phase}/${item.shard.part}`));
  if (seen.size !== inventories.length) {
    throw new Error("Os inventários recebidos repetem partes da comparação.");
  }

  let complete = false;
  if (inventories.length === 6) {
    verify(inventories);
    complete = true;
  }

  const rows = [
    ["Regiões de produção", "regions"],
    ["Movimentos de produção", "motion"],
  ].map(([label, phase]) => [
    label,
    ...sum(
      inventories
        .filter((part) => part.phase === phase)
        .map((part) => part.counts.published),
    ),
  ]);
  rows.push([
    "Total em produção",
    ...sum(inventories.map((part) => part.counts.published)),
  ]);
  rows.push(["Réplicas locais", ...sum(inventories.map((part) => part.counts.local))]);

  return [
    "### Divergências observadas",
    "",
    `Contagem ${complete ? "completa" : "parcial"} · ${seen.size}/6 partes recebidas.`,
    "",
    "| Grupo | Com divergência | Verificações concluídas |",
    "| --- | ---: | ---: |",
    ...rows.map((row) => `| ${row.join(" | ")} |`),
    "",
    "Uma verificação conta uma vez mesmo quando detecta várias diferenças. Mudanças aprovadas ficam fora da contagem.",
    "",
  ].join("\n");
}

function sum(values: Tally[]) {
  return [
    values.reduce((total, value) => total + value.failed, 0),
    values.reduce((total, value) => total + value.checked, 0),
  ];
}

if (import.meta.main) {
  const path = process.argv[2];
  if (!path) {
    throw new Error("Informe o diretório dos inventários desta execução.");
  }

  const files = await Array.fromAsync(new Bun.Glob("**/inventory.json").scan(path));
  const inputs = await Promise.all(
    files.map((file) => Bun.file(join(path, file)).json()),
  );
  const report = summarize(inputs);
  console.log(report);
  if (Bun.env.GITHUB_STEP_SUMMARY) {
    await appendFile(Bun.env.GITHUB_STEP_SUMMARY, report);
  }
}
