import { expect, test } from "bun:test";

import { arrive } from "../../src/shell/arrival/visit";
import { movement } from "../../src/shell/slides/order";
import { reveal } from "../../src/shell/slides/reveal";

test("a catalog enters gently on a fresh document and stays still on history restoration", () => {
  const { element, frames, motion, stopped } = surface();
  const entry = { type: "navigate" };
  const main = {
    querySelector: () => element,
    ownerDocument: {
      defaultView: {
        performance: { getEntriesByType: () => [entry] },
        matchMedia: () => motion,
      },
    },
  } as unknown as HTMLElement;

  const leave = arrive(main);
  expect(frames).toEqual([
    { transform: "translateY(5px)", opacity: 0.92 },
    { transform: "none", opacity: 1 },
  ]);

  leave?.();
  expect(stopped()).toBe(true);
  entry.type = "back_forward";
  expect(arrive(main)).toBeUndefined();

  entry.type = "navigate";
  motion.matches = true;
  expect(arrive(main)).toBeUndefined();
});

test("applying or clearing a board updates exams without changing the whole page", () => {
  const all = { pathname: "/provas", search: "" };
  const unesp = { ...all, search: "?instituicoes=unesp" };

  expect(movement(all, unesp, [])).toBeUndefined();
  expect(movement(unesp, all, [])).toBeUndefined();
});

test("navigation moves only the incoming opaque surface and releases the viewport", () => {
  const { element, frames, motion, root, stopped } = surface();

  const cancel = reveal(element, -1);
  expect(frames).toEqual([
    { transform: "translateX(-28px)" },
    { transform: "translateX(0)" },
  ]);
  expect(root.dataset.sweeping).toBe("");

  motion.dispatchEvent(new Event("change"));
  expect(stopped()).toBe(true);
  expect(root.dataset.sweeping).toBeUndefined();

  cancel?.();
  motion.matches = true;
  expect(reveal(element, 1)).toBeUndefined();
});

function surface() {
  const root: { dataset: Record<string, string> } = { dataset: {} };
  const motion = Object.assign(new EventTarget(), { matches: false });
  const view = { matchMedia: () => motion };
  const frames: Keyframe[] = [];
  let cancelled = false;
  const animation = {
    cancel() {
      cancelled = true;
    },
  };
  const target = {
    ownerDocument: { documentElement: root, defaultView: view },
    clientWidth: 800,
    animate(sequence: Keyframe[]) {
      frames.push(...sequence);

      return animation;
    },
  };

  const element = target as unknown as HTMLElement;

  return { element, root, motion, frames, stopped: () => cancelled };
}
