import { type RefObject, useEffect } from "react";

import { SearchShortcut } from "./shortcut";

export function useFinderFocus(
  field: RefObject<HTMLInputElement | null>,
  form: RefObject<HTMLFormElement | null>,
  show: () => void,
  dismiss: () => void,
  open: boolean,
) {
  useEffect(() => new SearchShortcut(field, show).listen(), [field, show]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !form.current?.contains(event.target)) {
        dismiss();
      }
    };

    document.addEventListener("pointerdown", outside, true);

    return () => document.removeEventListener("pointerdown", outside, true);
  }, [form, dismiss, open]);
}

export function revealOption(id: string) {
  const option = document.getElementById(id);
  const list = option?.parentElement;

  if (!option || !list) {
    return;
  }

  const row = option.getBoundingClientRect();
  const frame = list.getBoundingClientRect();

  if (row.top < frame.top) {
    list.scrollTop -= frame.top - row.top;
  } else if (row.bottom > frame.bottom) {
    list.scrollTop += row.bottom - frame.bottom;
  }
}
