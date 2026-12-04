import type { KeyboardEvent } from "react";

interface Selection {
  open: boolean;
  selected: number;
  count: number;
  select: (index: number) => void;
  dismiss: () => void;
  follow: () => void;
}

export function searchKeys(
  event: KeyboardEvent<HTMLInputElement>,
  selection: Selection,
) {
  if (
    event.nativeEvent.isComposing ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey
  ) {
    return;
  }

  const { key } = event;

  if (key === "Escape" && selection.open) {
    event.preventDefault();
    selection.dismiss();
  } else if ((key === "ArrowDown" || key === "ArrowUp") && selection.count) {
    event.preventDefault();
    selection.select(nextIndex(key, selection.selected, selection.count));
  } else if (
    key === "Enter" &&
    selection.open &&
    selection.selected >= 0 &&
    selection.selected < selection.count
  ) {
    event.preventDefault();
    selection.follow();
  }
}

export function nextIndex(key: string, current: number, count: number) {
  if (key === "ArrowUp") {
    return current <= 0 ? count - 1 : current - 1;
  }

  return (current + 1) % count;
}
