import { expect, type Page } from "@playwright/test";
import { seed } from "~/features/notebook/account/site";
import { activity } from "~/features/practice/drafts/editor";

export const offline = "Texto do aparelho B escrito sem conexão.";

interface Frame {
  offset: number;
  boxes: number;
}

export async function seedCopy(page: Page) {
  const essayId = activity.split("/").at(-1);
  const copyId = `${essayId}-copia-0f0e0d0c-0b0a-4908-8706-050403020100`;

  await seed(page, [
    {
      collection: "essay",
      recordId: copyId,
      value: { text: offline, title: "Rascunho (outro aparelho)" },
    },
  ]);

  return copyId;
}

export function watchField() {
  const seen: Frame[] = [];
  const recorded = Promise.withResolvers<Frame[]>();
  const start = performance.now();
  const tick = () => {
    const panel = document.querySelector(".wr-draft");
    const field = document.querySelector<HTMLElement>("#rascunho");
    const boxes = document.querySelectorAll(".wr-draft :is(.wr-conflict, .wr-copy)");

    if (panel && field?.offsetHeight) {
      const offset =
        field.getBoundingClientRect().top - panel.getBoundingClientRect().top;
      seen.push({ offset: Math.round(offset), boxes: boxes.length });
    }

    if (performance.now() - start < 1500) {
      requestAnimationFrame(tick);
    } else {
      recorded.resolve(seen);
    }
  };

  Object.assign(window, { seen: recorded.promise });
  requestAnimationFrame(tick);
}

export function fieldFrames(page: Page) {
  return page.evaluate(() => (window as unknown as { seen: Promise<Frame[]> }).seen);
}

export function expectGlide(frames: Frame[]) {
  const seen = frames.map((frame) => frame.offset);
  const moving = seen.filter((value, index) => value !== seen[index - 1]);
  const steps = seen.slice(1).map((value, index) => Math.abs(value - seen[index]));
  const travel = Math.abs((seen.at(-1) ?? 0) - seen[0]);

  expect(travel, seen.join(" ")).toBeGreaterThan(100);
  expect(Math.max(...steps), seen.join(" ")).toBeLessThan(travel * 0.75);
  expect(moving.length, seen.join(" ")).toBeGreaterThanOrEqual(5);
}

export function expectOneWay(frames: Frame[]) {
  const seen = frames.map((frame) => frame.offset);
  const steps = seen.slice(1).map((value, index) => value - seen[index]);
  const down = steps.filter((step) => step > 0).reduce((sum, step) => sum + step, 0);
  const up = steps.filter((step) => step < 0).reduce((sum, step) => sum - step, 0);

  expect(Math.min(down, up), seen.join(" ")).toBeLessThanOrEqual(2);
  expect(
    frames.every((frame) => frame.boxes > 0),
    frames.map((frame) => frame.boxes).join(" "),
  ).toBe(true);
}
