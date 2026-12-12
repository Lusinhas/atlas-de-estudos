const selected = "[aria-current], [aria-selected='true']";

export function revealTabs(root: ParentNode = document) {
  for (const strip of root.querySelectorAll<HTMLElement>(".tabs")) {
    const current = strip.querySelector<HTMLElement>(selected);

    if (current && strip.scrollWidth > strip.clientWidth) {
      center(strip, current);
    }
  }
}

function center(strip: HTMLElement, item: HTMLElement) {
  const frame = strip.getBoundingClientRect();
  const box = item.getBoundingClientRect();
  const offset = box.left - frame.left - (frame.width - box.width) / 2;

  strip.scrollLeft += offset;
}
