import { expect, test } from "bun:test";

import { paintRail } from "../../src/ui/navigation/geometry";
import { SelectionRail } from "../../src/ui/navigation/indicator";

test("tab faces share the sliding interval even when they rise to different heights", () => {
  const menu = box(14, 20, 180);
  const home = box(14, 19, 80.5);
  const lessons = box(102.5, 21, 91.5);
  const row = {
    ...menu,
    dataset: {},
    querySelectorAll: () => [home, lessons],
  } as unknown as HTMLElement;

  paintRail(row, lessons as unknown as HTMLAnchorElement);

  expect(menu.values.get("--tab-start")).toBe("88.5px");
  expect(menu.values.get("--tab-end")).toBe("0px");
  expect(menu.values.get("--tab-width")).toBe("91.5px");
  expect(home.attributes.has("data-current-face")).toBe(false);
  expect(lessons.attributes.has("data-current-face")).toBe(true);
  expect(home.values.get("--slot-start")).toBe("0px");
  expect(home.values.get("--slot-end")).toBe("99.5px");
  expect(lessons.values.get("--slot-start")).toBe("88.5px");
  expect(lessons.values.get("--slot-end")).toBe("0px");
  expect(row.dataset.painted).toBe("");
});

test("the first selection appears on its destination only after hydration", () => {
  const a = face("/aulas", 0);
  const q = face("/questoes", 88);
  const row = Object.assign(new EventTarget(), box(0, 0, 180), {
    dataset: {},
    ownerDocument: Object.assign(new EventTarget(), { defaultView: new EventTarget() }),
    querySelectorAll: () => [a, q],
    removeAttribute: () => {},
  });
  const rail = new SelectionRail(row as unknown as HTMLElement);

  rail.select("/aulas");
  expect(a.dataset.joining).toBeUndefined();

  rail.select("/caderno");
  rail.select("/caderno", "/questoes");
  expect(q.dataset.joining).toBe("");

  rail.select("/questoes");
  rail.select("/aulas");
  expect(q.dataset.joining).toBeUndefined();
  expect(a.dataset.joining).toBeUndefined();

  rail.dispose();
});

function face(path: string, left: number) {
  const dataset: { joining?: string } = {};

  return {
    ...box(left, 0, 78),
    dataset,
    getAttribute: (key: string) => (key === "href" ? path : null),
    hasAttribute: (key: string) => key === "data-tab",
    removeAttribute: () => {
      delete dataset.joining;
    },
  };
}

function box(left: number, top: number, width: number) {
  const values = new Map<string, string>();
  const attributes = new Set<string>();

  return {
    values,
    attributes,
    toggleAttribute: (key: string, active: boolean) => {
      if (active) {
        attributes.add(key);
      } else {
        attributes.delete(key);
      }

      return active;
    },
    style: { setProperty: values.set.bind(values) },
    getBoundingClientRect: () => ({
      left,
      top,
      width,
      right: left + width,
      bottom: top + 40,
    }),
  };
}
