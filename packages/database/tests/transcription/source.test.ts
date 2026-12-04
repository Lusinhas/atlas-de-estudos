import { expect, test } from "bun:test";
import { loadPackage } from "../../src/source";
import { SourceFixture } from "../source/fixture";

test("lê propostas legadas e propostas com metadados explícitos no NDJSON", () => {
  const source = new SourceFixture();
  const previous = {
    sourceKey: "praca-antiga",
    slug: "praca-antiga",
    title: "A praça",
    year: 2020,
    theme: "Espaços comuns",
    context: [],
  };
  const current = {
    ...previous,
    sourceKey: "praca-nova",
    slug: "praca-nova",
    metadata: { page: 8, transcription: { status: "verified" } },
  };

  try {
    source.set(
      "essay-prompts",
      [previous, current].map((p) => JSON.stringify(p)).join("\n"),
      2,
    );
    expect(loadPackage(source.root).prompts).toEqual([previous, current]);

    source.set(
      "essay-prompts",
      JSON.stringify({ ...previous, metadata: "verified" }),
      1,
    );
    expect(() => loadPackage(source.root)).toThrow(/essay-prompts\.ndjson:1/);
  } finally {
    source.remove();
  }
});
