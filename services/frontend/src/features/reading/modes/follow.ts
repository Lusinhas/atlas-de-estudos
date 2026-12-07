import type { MouseEvent } from "react";

export function follow(event: MouseEvent<HTMLAnchorElement>, action: () => void) {
  if (
    event.button ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return;
  }

  event.preventDefault();
  action();
}
