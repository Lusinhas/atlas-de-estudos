import type { JSONReport } from "@playwright/test/reporter";
import { balance, type Timings, weigh } from "./balance";

const [part, total] = Bun.argv.slice(2).map(Number);

if (![part, total].every(Number.isSafeInteger) || part < 1 || total < part) {
  throw new Error("Informe o número da parte e o total de partes do navegador.");
}

const report: JSONReport = await Bun.stdin.json();

if (report.errors.length || !report.suites.length) {
  throw new Error("O Playwright precisa descobrir a suíte completa antes da divisão.");
}

const timings: Timings = await Bun.file(
  new URL("./timings.json", import.meta.url),
).json();
const group = balance(weigh(report.suites, timings), total)[part - 1];

if (!group.files.length) {
  throw new Error("A parte solicitada não contém arquivos de teste.");
}

console.error(
  `Parte ${part} de ${total}: ${group.files.length} arquivos, ` +
    `cerca de ${Math.round(group.seconds)} s de testes.`,
);
console.log(group.files.join("\n"));
