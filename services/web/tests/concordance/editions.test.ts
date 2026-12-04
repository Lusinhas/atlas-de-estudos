import { expect, test } from "bun:test";

import maps from "../../resources/concordance.json";
import {
  type BookletMap,
  bookletReference,
  findQuestion,
} from "../../src/pages/practice/concordance/mapping";
import { bookletMap } from "../../src/pages/practice/concordance/registry";
import { detail } from "./index";

test("Fuvest versions V2 to V4 respect each edition's last printed position", () => {
  const recent = Object.values(maps).filter((map) => map.canonical === "V1");
  expect(new Set(recent.map((map) => map.questions.length))).toEqual(new Set([80, 90]));

  for (const map of recent) {
    const last = map.questions.length;

    for (const [version, numbers] of Object.entries(map.versions)) {
      expect(["V2", "V3", "V4"]).toContain(version);

      const canonical = numbers[last - 1] ?? 0;
      expect(findQuestion(map, version, last)?.id).toBe(map.questions[canonical - 1]);
      expect(findQuestion(map, version, last + 1)).toBeUndefined();
    }
  }
});

test("Comvest links point to the selected printed exam or the board archive", () => {
  const record = maps["7611a0c1-d593-51a4-af2c-ee0d024c5f4f"];
  const [version, url] = Object.entries(record.printedSources)[0] ?? [];
  expect(version).toBeDefined();

  expect(bookletReference(record, "")).toEqual({
    label: "Arquivo da Comvest",
    href: record.source,
  });
  expect(bookletReference(record, version ?? "")).toEqual({
    label: "Consultar caderno da Comvest",
    href: url ?? "",
  });
});

test("UEL matches the public printed order only in its single-phase exams", async () => {
  const records: Record<string, BookletMap> = maps;
  const exams = Object.entries(records).filter(([, map]) => map.institution === "uel");
  expect(exams.length).toBeGreaterThan(0);

  for (const [id, map] of exams) {
    const institution = { ...detail.exam.institution, slug: "uel" };
    const exam = { ...detail.exam, id, institution, phase: "Fase única" };
    const questions = { ...detail.questions, total: map.questions.length, items: [] };
    expect(await bookletMap({ exam, questions })).toEqual(map);
    expect(
      await bookletMap({ exam: { ...exam, phase: "1ª fase" }, questions }),
    ).toBeUndefined();
    expect(bookletReference(map, "").href).toBe(map.source);

    for (const version of ["Tipo 2", "Tipo 3"]) {
      expect(bookletReference(map, version)).toEqual({
        label: "Consultar caderno da Cops/UEL",
        href: map.printedSources?.[version] ?? "",
      });
      expect(findQuestion(map, version, 1)?.id).toBeTruthy();
    }
  }
});
