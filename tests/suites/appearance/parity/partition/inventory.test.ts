import { expect, test } from "bun:test";
import type { CatalogPage } from "~/appearance/catalog";
import { layoutCases } from "~/appearance/parity/layout";
import { motionCases } from "~/appearance/parity/motion/cases";
import { casesFor } from "~/appearance/parity/selection";
import { publicHome } from "~/appearance/parity/selection/regions";
import { catalogReadingStates, states } from "~/appearance/parity/states";
import { tableOfContents } from "~/appearance/parity/states/reading";
import { motionRuns, parseShard, regionRuns, type Shard } from ".";
import { type Inventory, keys, verify as verifyManifest } from "./manifest";
import type { Run } from "./slice";

const catalog: CatalogPage[] = [
  {
    name: "curso-matematica",
    path: "/aulas/matematica",
    regions: [{ name: "etapa", selector: "summary", expected: "Frações" }],
  },
  {
    name: "aula-matematica",
    path: "/aulas/matematica/fracoes",
    regions: [{ name: "texto", selector: "main" }],
  },
];
const publicCases = [
  ...casesFor(),
  ...catalog,
  ...states.filter((item) => !item.local),
  ...layoutCases,
  ...catalogReadingStates(catalog),
];
const restrictedCases = [
  { name: "inicio", path: "/", regions: publicHome },
  ...states.filter((item) => item.restricted),
];

test("quatro partes preservam o catálogo, estados, larguras extras e loopback", () => {
  verify(4, (shard) => regionRuns(publicCases, false, true, shard));
  const cases = list(regionRuns(publicCases, false, true));
  expect(cases).toContain("published/desktop/aula-matematica");
  expect(cases).toContain("published/mobile/curso-matematica-etapa-aberta");
  expect(cases).toContain(`extra/estreito/${tableOfContents.name}`);
  expect(cases.filter((id) => id.startsWith("extra/intermediario/"))).toHaveLength(
    layoutCases.filter((item) => !item.only).length + 1,
  );
  expect(cases.some((id) => id.startsWith("local/desktop/"))).toBe(true);
  expect(cases.some((id) => id.startsWith("local/mobile/"))).toBe(true);
});

test("o modo restrito mantém casos e sondas de acesso uma vez por tamanho", () => {
  const all = list(regionRuns(restrictedCases, true, true)).sort();
  expect(all).toEqual([
    "published/desktop/acesso-anonimo",
    "published/desktop/inicio",
    "published/desktop/inicio-pergunta-aberta",
    "published/mobile/acesso-anonimo",
    "published/mobile/inicio",
    "published/mobile/inicio-pergunta-aberta",
  ]);
  verify(4, (shard) => regionRuns(restrictedCases, true, true, shard));
});

test("as duas partes de movimentos mantêm os dispositivos e preferências", () => {
  for (const restricted of [false, true]) {
    verify(2, (shard) => motionRuns(restricted, shard));

    const expected = ["desktop", "mobile"].flatMap((viewport) =>
      motionCases
        .filter(
          (item) =>
            (!restricted || item.restricted) &&
            (viewport !== "mobile" || item.gesture !== "hover"),
        )
        .flatMap(({ name }) =>
          ["reduce", "no-preference"].map((motion) => `${viewport}/${name}/${motion}`),
        ),
    );
    const actual = parts(2, (shard) => motionRuns(restricted, shard)).flatMap(
      ({ device, cases }) =>
        cases.flatMap(({ name }) => [
          `${device.name}/${name}/reduce`,
          `${device.name}/${name}/no-preference`,
        ]),
    );
    expect(actual.sort()).toEqual(expected.sort());
  }
});

test("rejeita limites incoerentes e uma parte além do tamanho fica visivelmente vazia", () => {
  expect(parseShard()).toBeUndefined();
  expect(parseShard("2", "4")).toEqual({ part: 2, total: 4 });
  expect(() => parseShard("2")).toThrow();
  expect(() => parseShard("01", "0")).toThrow();
  expect(() => parseShard("5", "4")).toThrow();
  expect(() => parseShard("2.5", "4")).toThrow();
  expect(regionRuns(restrictedCases, true, false, { part: 9, total: 9 })).toEqual([]);
});

test("o gate recusa catálogo alterado, partes ausentes e casos repetidos", () => {
  const complete = [...manifests("regions", 4), ...manifests("motion", 2)];
  expect(() => verifyManifest(complete)).not.toThrow();
  expect(() => verifyManifest(complete.slice(1))).toThrow("inventário dirigido");

  const changed = structuredClone(complete);
  changed[0].whole[0] = "caso alterado";
  expect(() => verifyManifest(changed)).toThrow("divergem do inventário");

  const repeated = structuredClone(complete);
  repeated[1].assigned[0] = repeated[0].assigned[0];
  expect(() => verifyManifest(repeated)).toThrow("lacunas ou casos duplicados");
});

function manifests(phase: Inventory["phase"], total: number): Inventory[] {
  const plan = (shard?: Shard) =>
    phase === "regions"
      ? keys(regionRuns(publicCases, false, true, shard), phase)
      : keys(motionRuns(false, shard), phase);

  return Array.from({ length: total }, (_, index) => {
    const shard = { part: index + 1, total };
    return {
      phase,
      scope: "public-catalog",
      shard,
      whole: plan(),
      assigned: plan(shard),
    };
  });
}

function verify<Case extends { name: string }>(
  total: number,
  run: (shard?: Shard) => Run<Case>[],
) {
  const whole = list(run()).sort();
  const sharded = list(parts(total, run));
  expect(sharded.toSorted()).toEqual(whole);
  expect(new Set(sharded).size).toBe(whole.length);
}

function parts<Case>(total: number, run: (shard: Shard) => Run<Case>[]) {
  return Array.from({ length: total }, (_, index) => {
    const shard = { part: index + 1, total };
    const cases = run(shard);
    expect(cases.length).toBeGreaterThan(0);
    expect(run(shard)).toEqual(cases);

    return cases;
  }).flat();
}

function list<Case extends { name: string }>(runs: Run<Case>[]) {
  return runs.flatMap(({ device, restriction, cases, source }) => {
    const label = `${source}/${device.name}`;
    return [
      ...(restriction ? [`${label}/acesso-anonimo`] : []),
      ...cases.map(({ name }) => `${label}/${name}`),
    ];
  });
}
