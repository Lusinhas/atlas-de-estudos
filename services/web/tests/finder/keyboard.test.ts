import { expect, test } from "bun:test";
import type { KeyboardEvent } from "react";

import { searchKeys } from "../../src/shell/search/behavior";

test("typing stays in the field and Enter follows only the active option", () => {
  let index = -1;
  let closed = false;
  let followed = false;
  const send = (key: string, composing = false) => {
    let handled = false;
    const event = {
      key,
      nativeEvent: { isComposing: composing },
      preventDefault: () => {
        handled = true;
      },
    } as KeyboardEvent<HTMLInputElement>;
    searchKeys(event, {
      open: true,
      count: 3,
      selected: index,
      select: (next) => {
        index = next;
      },
      dismiss: () => {
        closed = true;
      },
      follow: () => {
        followed = true;
      },
    });

    return handled;
  };

  expect(send("Enter")).toBe(false);
  expect(send("ArrowDown")).toBe(true);
  expect(index).toBe(0);
  send("ArrowUp");
  expect(index).toBe(2);
  expect(send("Enter", true)).toBe(false);
  expect(followed).toBe(false);
  expect(send("Enter")).toBe(true);
  expect(followed).toBe(true);
  expect(send("Escape")).toBe(true);
  expect(closed).toBe(true);
});
