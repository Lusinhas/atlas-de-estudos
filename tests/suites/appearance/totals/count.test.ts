import { expect, test } from "bun:test";
import { count, summarize } from ".";

test("conta divergências por verificação e preserva a origem e a cobertura parcial", () => {
  const checks = [
    { issues: ["cor", "movimento"] },
    { issues: [], expectedDifferences: ["seletor"] },
  ];
  const totals = count(checks);
  expect(totals).toEqual({ checked: 2, failed: 1 });
  const part = {
    phase: "regions" as const,
    scope: "public-catalog",
    shard: { part: 1, total: 4 },
    assigned: ["um"],
    whole: ["um"],
    counts: { published: totals, local: count([{ issues: ["margem"] }]) },
  };
  const result = summarize([part]);
  expect(result).toContain("parcial · 1/6");
  expect(result).toContain("| Total em produção | 1 | 2 |");
  expect(result).toContain("| Réplicas locais | 1 | 1 |");
  expect(() => summarize([part, part])).toThrow("repetem");
});
