export function paintRail(row: HTMLElement, link?: HTMLElement) {
  if (!link) {
    row.removeAttribute("data-painted");

    return;
  }

  const container = row.getBoundingClientRect();
  const target = link.getBoundingClientRect();

  if (!container.width || !target.width) {
    return;
  }

  alignMirrors(row, container, link);

  row.style.setProperty("--tab-start", `${target.left - container.left}px`);
  row.style.setProperty("--tab-end", `${container.right - target.right}px`);
  row.style.setProperty("--tab-top", `${target.top - container.top}px`);
  row.style.setProperty("--tab-bottom", `${container.bottom - target.bottom}px`);
  row.style.setProperty("--tab-width", `${target.width}px`);
  row.dataset.painted = "";
}

function alignMirrors(row: HTMLElement, container: DOMRect, target: HTMLElement) {
  const tabs = row.querySelectorAll<HTMLElement>("[data-tab]");
  const measured = Array.from(tabs, (tab) => ({
    tab,
    bounds: tab.getBoundingClientRect(),
  }));

  for (const { tab, bounds } of measured) {
    tab.toggleAttribute("data-current-face", tab === target);
    tab.style.setProperty("--slot-start", `${bounds.left - container.left}px`);
    tab.style.setProperty("--slot-end", `${container.right - bounds.right}px`);
    tab.style.setProperty("--slot-top", `${bounds.top - container.top}px`);
    tab.style.setProperty("--slot-bottom", `${container.bottom - bounds.bottom}px`);
  }
}
