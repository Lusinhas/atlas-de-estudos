export function resultItems(list: Element) {
  return new Map(
    Array.from(list.querySelectorAll<HTMLElement>(":scope > [data-result-key]")).map(
      (item) => [item.dataset.resultKey as string, item] as const,
    ),
  );
}

export function placeResults(current: HTMLElement, list: Element, next: Element) {
  const incoming = next.querySelector("ul.pr-list") as Element;
  const added = arrange(list, resultItems(list), resultItems(incoming));

  const region = list.parentElement ?? current;
  const source = incoming.parentElement ?? next;

  for (const node of [...region.children]) {
    if (node !== list) {
      node.remove();
    }
  }

  const siblings = [...source.children];
  const boundary = siblings.indexOf(incoming);
  list.before(...siblings.slice(0, boundary));
  list.after(...siblings.slice(boundary + 1));

  return added;
}

function arrange(
  list: Element,
  before: Map<string, HTMLElement>,
  after: Map<string, HTMLElement>,
) {
  const added: HTMLElement[] = [];

  for (const [id, row] of before) {
    if (!after.has(id)) {
      row.remove();
    }
  }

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

  return added;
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
