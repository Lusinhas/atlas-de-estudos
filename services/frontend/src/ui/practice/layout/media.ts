import { useSyncExternalStore } from "react";

const narrow = "(max-width: 960px)";

export function useNarrow() {
  return useSyncExternalStore(subscribe, snapshot, () => false);
}

function subscribe(change: () => void) {
  const media = matchMedia(narrow);

  media.addEventListener("change", change);

  return () => media.removeEventListener("change", change);
}

function snapshot() {
  return matchMedia(narrow).matches;
}
