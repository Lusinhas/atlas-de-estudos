import { describe, expect, test } from "bun:test";
import { balance, type Suite, weigh } from "./balance";

const suite = (file: string, ...projects: string[]): Suite => ({
  file,
  specs: [{ tests: projects.map((projectName) => ({ projectName })) }],
});

describe("divisão da suíte do navegador", () => {
  test("reparte os arquivos pelo tempo, do mais longo ao mais curto", () => {
    const files = [3, 10, 1, 8, 2, 9].map((seconds) => ({
      file: `${seconds}`,
      seconds,
    }));
    const groups = balance(files, 2);

    expect(groups.map((group) => group.files)).toEqual([
      ["10", "3", "2", "1"],
      ["9", "8"],
    ]);
    expect(groups.map((group) => group.seconds)).toEqual([16, 17]);
    expect(balance(files.toReversed(), 2)).toEqual(groups);
  });

  test("multiplica a média gravada pelos casos e estima os arquivos novos", () => {
    const timings = {
      computador: { "a.spec.ts": 4, "b.spec.ts": 2, "c.spec.ts": 1 },
    };
    const suites = [
      suite("a.spec.ts", "computador", "computador"),
      {
        ...suite("novo.spec.ts", "computador"),
        suites: [suite("novo.spec.ts", "computador", "celular")],
      },
    ];

    expect(weigh(suites, timings)).toEqual([
      { file: "a.spec.ts", seconds: 8 },
      { file: "novo.spec.ts", seconds: 5 },
    ]);
  });

  test("toda parte recebe arquivos distintos e nenhum fica de fora", () => {
    const files = Array.from({ length: 23 }, (_, index) => ({
      file: `${index}.spec.ts`,
      seconds: (index * 7) % 11,
    }));
    const groups = balance(files, 4);
    const placed = groups.flatMap((group) => group.files);

    expect(placed.toSorted()).toEqual(files.map((entry) => entry.file).toSorted());
    expect(Math.max(...groups.map((group) => group.seconds))).toBeLessThanOrEqual(
      Math.min(...groups.map((group) => group.seconds)) + 10,
    );
  });
});
