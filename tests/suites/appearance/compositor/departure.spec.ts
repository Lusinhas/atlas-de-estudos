import { chromium, expect, test } from "@playwright/test";
import { PNG } from "pngjs";
import { compareFrames } from "~/appearance/footage";
import { recordings } from "~/appearance/recording";
import { controlledTemporal } from ".";
import { capture } from "./fixture";

test("mede um único pixel transitório antes da chegada de outro documento", async ({
  viewport,
}, info) => {
  test.skip(
    !controlledTemporal,
    "O teste usa o controle de quadros do Chromium Headless Shell.",
  );
  const browser = await chromium.launch({
    args: ["--disable-gpu", "--run-all-compositor-stages-before-draw"],
  });
  try {
    const stable = await capture(browser, 0, viewport);
    const changed = await capture(browser, 1, viewport);
    const result = await compareFrames(stable, changed, info.outputPath("quadros"));
    expect(result.frames.length).toBeGreaterThan(10);
    if (!("departure" in result)) {
      throw new Error("A saída não foi comparada.");
    }

    expect(result.departure.frames.length).toBeGreaterThan(10);
    expect(result.departure.unpaired).toEqual([]);
    const difference = result.departure.frames.find((frame) => frame.time === 48);
    expect(difference).toMatchObject({ count: 1, peak: 1 });
  } finally {
    await browser.close();
  }
});

test("conserva o relógio da barra de carregamento na chegada do roteador", async ({
  viewport,
}, info) => {
  test.skip(
    !controlledTemporal,
    "O teste usa o controle de quadros do Chromium Headless Shell.",
  );
  const browser = await chromium.launch({
    args: ["--disable-gpu", "--run-all-compositor-stages-before-draw"],
  });
  try {
    const original = await capture(browser, 0, viewport, true);
    const changed = await capture(browser, 1, viewport, true);
    const first = recordings.get(original)?.frames.get(0);
    if (!first) throw new Error("Falta a primeira captura da chegada.");

    expect([...PNG.sync.read(first).data.subarray(0, 4)]).toEqual([166, 221, 255, 255]);
    const result = await compareFrames(original, changed, info.outputPath("quadros"));
    expect(result.frames.find((frame) => frame.time === 24)).toMatchObject({
      count: 1,
      peak: 1,
    });
  } finally {
    await browser.close();
  }
});
