const steps: Record<string, (index: number, last: number) => number> = {
  ArrowDown: (index, last) => (index >= last ? 0 : index + 1),
  ArrowUp: (index, last) => (index <= 0 ? last : index - 1),
  Home: () => 0,
  End: (_, last) => last,
};

export function matchOptions(input: HTMLInputElement) {
  const menu = input.closest(".filters-menu");
  const query = fold(input.value);
  let shown = 0;

  for (const item of menu?.querySelectorAll<HTMLElement>("[data-filter-list] > li") ??
    []) {
    const label = item.querySelector(".filters-label")?.textContent ?? "";
    const match = fold(label).includes(query);

    item.hidden = !match;
    shown += match ? 1 : 0;
  }

  const none = menu?.querySelector<HTMLElement>("[data-filter-none]");
  if (none) {
    none.hidden = shown > 0;
  }
}

export function visibleOptions(menu: Element) {
  return Array.from(
    menu.querySelectorAll<HTMLElement>("[data-filter-list] > li:not([hidden]) > a"),
  );
}

export function stepOption(menu: Element, event: KeyboardEvent) {
  const links = visibleOptions(menu);
  const index = links.indexOf(document.activeElement as HTMLElement);
  const typing = event.target instanceof HTMLInputElement;
  const step = steps[event.key];

  if (!step || !links.length || (typing && /^(Home|End)$/.test(event.key))) {
    return;
  }

  event.preventDefault();
  links[step(index, links.length - 1)]?.focus();
}

function fold(text: string) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}
