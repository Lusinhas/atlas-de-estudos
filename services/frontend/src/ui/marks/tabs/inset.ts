const corner = "round var(--tab-radius, 0px)";

export function insets(links: HTMLElement[], active: HTMLElement) {
  const bounds = active.getBoundingClientRect();

  return links.map((link) => inset(link, bounds));
}

function inset(link: HTMLElement, active: DOMRect) {
  const box = link.getBoundingClientRect();
  const top = active.top - box.top;
  const right = box.right - active.right;
  const bottom = box.bottom - active.bottom;
  const left = active.left - box.left;

  return `inset(${top}px ${right}px ${bottom}px ${left}px ${corner})`;
}
