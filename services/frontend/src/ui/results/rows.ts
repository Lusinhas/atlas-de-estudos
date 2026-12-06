import { animateRows } from "./motion";

function items(list: Element) {
  return new Map(
    Array.from(list.querySelectorAll<HTMLElement>(":scope > [data-result-key]")).map(
      (item) => [item.dataset.resultKey as string, item] as const,
    ),
  );
}

export async function showResults(
  current: HTMLElement,
  next: Element,
  signal: AbortSignal,
) {
  const list = current.querySelector("ul.pr-list");
  const incoming = next.querySelector("ul.pr-list");
  if (!list || !incoming) {
    throw new Error("Lista de resultados indisponível.");
  }

  const before = items(list);
  const after = items(incoming);
  const leaving = [...before].filter(([id]) => !after.has(id)).map(([, row]) => row);
  await animateRows(leaving, false, signal);
  signal.throwIfAborted();
  for (const row of leaving) {
    row.remove();
  }

  const added: HTMLElement[] = [];
  let position = list.firstElementChild;
  for (const [id, fresh] of after) {
    const saved = before.get(id);
    const row = saved ? preserveRow(saved, fresh) : fresh;
    if (!saved) {
      added.push(row);
    }

    if (row !== position) {
      list.insertBefore(row, position);
    }

    position = row.nextElementSibling;
  }

  for (const node of [...current.children]) {
    if (node !== list) {
      node.remove();
    }
  }

  const siblings = [...next.children];
  const boundary = siblings.indexOf(incoming);
  list.before(...siblings.slice(0, boundary));
  list.after(...siblings.slice(boundary + 1));
  void animateRows(added, true, signal);
}

function preserveRow(saved: HTMLElement, fresh: HTMLElement) {
  const details = fresh.querySelector("details");
  if (details && saved.querySelector("details")?.open) {
    details.open = true;
  }

  if (!saved.isEqualNode(fresh)) {
    saved.replaceChildren(...fresh.childNodes);
  }

  return saved;
}
