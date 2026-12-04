import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Guided } from "../../src/pages/learn/study/guided";
import { LabReading } from "../../src/pages/learn/study/guided/reading";

const steps = ["De fora", "Por Mara", "Por Davi"].map((label) => ({
  label,
  rows: [["Voz", label]] as [string, string][],
  explanation: `Interpretação de ${label}.`,
}));

test("all stages control one live reading with its active data and interpretation", () => {
  const lab = {
    title: "A carta que cada voz consegue ver",
    definition: "Foco narrativo é uma perspectiva.",
    invite: "Selecione uma etapa.",
    refs: [],
    steps,
  };
  const html = renderToStaticMarkup(<Guided lab={lab} />);
  const panel = html.match(/aria-controls="([^"]+)"/u)?.[1];

  expect(panel).toBeTruthy();
  expect(html).toContain(`id="${panel}" aria-live="polite" aria-atomic="true"`);
  expect(html.split(`aria-controls="${panel}"`)).toHaveLength(4);
  expect(html.match(/aria-pressed="true"/gu)).toHaveLength(1);

  for (const step of steps) {
    const reading = renderToStaticMarkup(<LabReading step={step} />);

    expect(reading).toContain(`<h3>${step.label}</h3>`);
    expect(reading).toContain(`<dt>Voz</dt><dd>${step.label}</dd>`);
    expect(reading).toContain(`<h4>Interpretação</h4><p>${step.explanation}</p>`);
  }
});

test("the lab indicator follows buttons that wrap onto another row", async () => {
  const { positionIndicator } = await import(
    "../../src/pages/learn/study/guided/selection"
  );
  const values = new Map<string, string>();
  const row = {
    dataset: {},
    getBoundingClientRect: () => ({ x: 10, y: 20 }),
    style: { setProperty: (key: string, value: string) => values.set(key, value) },
  } as unknown as HTMLElement;
  const target = (x: number, bottom: number, width: number) =>
    ({
      getBoundingClientRect: () => ({ x, top: bottom - 40, width, height: 40 }),
    }) as HTMLElement;

  positionIndicator(row, target(24, 70, 140));
  expect(Array.from(values.values())).toEqual(["14px", "10px", "140px", "40px"]);
  positionIndicator(row, target(10, 122, 300));
  expect(Array.from(values.values())).toEqual(["0px", "62px", "300px", "40px"]);
  expect(row.dataset.ready).toBe("");
});
