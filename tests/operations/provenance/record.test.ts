import { expect, test } from "bun:test";
import { Deployment } from "../fixtures";
import { isolatedCatalog } from "../history/catalog";
import { evidence, generate } from "./index";

test("a redação publicada em HTML exige o registro íntegro e não simula paginação", () => {
  using job = new Deployment();
  const cwd = isolatedCatalog(job);
  const row = evidence();
  expect(generate(job.root, cwd, row)).toBe(0);

  const checked = row.evidence;

  for (const record of [
    { ...checked.record, title: "Outro tema" },
    { ...checked.record, text: checked.record.text + " alterado" },
    { ...checked.record, formatSourceUrl: "" },
  ]) {
    expect(generate(job.root, cwd, { ...row, evidence: { ...checked, record } })).toBe(
      1,
    );
  }

  for (const change of [{ medium: undefined }, { pages: [1] }]) {
    expect(
      generate(job.root, cwd, { ...row, evidence: { ...checked, ...change } }),
    ).toBe(1);
  }

  expect(generate(job.root, cwd, { ...row, kind: "question" })).toBe(1);
});
