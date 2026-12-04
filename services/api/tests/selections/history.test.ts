import { expect, test } from "bun:test";
import { restrictions } from "../../src/archive/examples";
import legacy from "./legacy.json";

test("as seleções históricas retomam as variantes nativas", async () => {
  for (const [key, links] of Object.entries(legacy)) {
    expect(await restrictions(key, links)).toBeUndefined();
    expect(await restrictions(key)).toBeUndefined();
    expect(await restrictions(key, [])).toEqual([]);
    expect(await restrictions("outra-aula", links)).toEqual(links);
    expect(await restrictions(key, links.toReversed())).toEqual(links.toReversed());
  }
});

test("uma troca de foco na mesma origem conserva a revisão do professor", async () => {
  for (const [key, links] of Object.entries(legacy)) {
    const changed = links.map((item, i) =>
      i === 0 ? { ...item, focus: "Justifique de outro modo." } : item,
    );

    expect(await restrictions(key, changed)).toEqual(changed);
  }
});
