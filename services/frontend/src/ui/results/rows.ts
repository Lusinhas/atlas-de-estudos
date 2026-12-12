import { swapView, viewSwaps } from "~/ui/motion";
import { animateRows } from "./motion";
import { placeResults, resultItems } from "./place";

interface ResultSwap {
  companions?: HTMLElement[];
  apply?: () => void;
}

export async function showResults(
  current: HTMLElement,
  next: Element,
  signal: AbortSignal,
  swap: ResultSwap = {},
) {
  const list = current.querySelector("ul.pr-list");
  const incoming = next.querySelector("ul.pr-list");
  const apply = swap.apply ?? (() => undefined);

  if (!list || !incoming) {
    throw new Error("Lista de resultados indisponível.");
  }

  if (viewSwaps()) {
    await swapView([current, ...(swap.companions ?? [])], () => {
      if (signal.aborted) {
        return;
      }

      placeResults(current, list, next);
      apply();
    });
    return;
  }

  await animateRows(departing(list, incoming), false, signal);
  signal.throwIfAborted();
  const added = placeResults(current, list, next);
  apply();
  void animateRows(added, true, signal);
}

function departing(list: Element, incoming: Element) {
  const after = resultItems(incoming);

  return [...resultItems(list)].filter(([id]) => !after.has(id)).map(([, row]) => row);
}
