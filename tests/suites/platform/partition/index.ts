import { dirname } from "node:path";
import type { JSONReport, JSONReportSuite } from "@playwright/test/reporter";

function cases(suite: JSONReportSuite): number {
  return (
    suite.specs.reduce((sum, spec) => sum + spec.tests.length, 0) +
    (suite.suites ?? []).reduce((sum, child) => sum + cases(child), 0)
  );
}

const [part, total] = Bun.argv.slice(2).map(Number);

if (![part, total].every(Number.isSafeInteger) || part < 1 || total < part) {
  throw new Error("Informe o número da parte e o total de partes do navegador.");
}

const report: JSONReport = await Bun.stdin.json();

if (report.errors.length || !report.suites.length) {
  throw new Error("O Playwright precisa descobrir a suíte completa antes da divisão.");
}

const groups = Array.from({ length: total }, () => ({
  count: 0,
  areas: new Map<string, number>(),
  files: [] as string[],
}));

for (const suite of report.suites) {
  const area = dirname(suite.file);
  const count = cases(suite);
  const group = groups.reduce((best, next) => {
    const within = (next.areas.get(area) ?? 0) - (best.areas.get(area) ?? 0);
    return (within || next.count - best.count) < 0 ? next : best;
  });
  group.files.push(suite.file);
  group.count += count;
  group.areas.set(area, (group.areas.get(area) ?? 0) + count);
}

if (!groups[part - 1].files.length) {
  throw new Error("A parte solicitada não contém arquivos de teste.");
}

console.log(groups[part - 1].files.join("\n"));
