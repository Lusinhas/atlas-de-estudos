import { previousTab, watchTabNavigation } from "./history";

export function paintTabs(rail: HTMLElement) {
  const links = [...rail.querySelectorAll<HTMLAnchorElement>("a[href]")];
  const selected = links.find((link) => link.ariaCurrent === "page");
  if (!selected || !matchMedia("(prefers-reduced-motion: no-preference)").matches) {
    return;
  }

  const previous = previousTab(links, selected);
  let target = selected;

  function paint(active: HTMLAnchorElement, moving = false) {
    target = active;
    const clips = indicatorClips(links, active.getBoundingClientRect());
    if (
      links.every(
        (link, index) => link.style.getPropertyValue("--tab-clip") === clips[index],
      )
    ) {
      return;
    }

    rail.toggleAttribute("data-moving", moving);
    links.forEach((link, index) => {
      link.style.setProperty("--tab-clip", clips[index]);
    });
  }

  paint(previous ?? selected);
  rail.setAttribute("data-painted", "");
  if (previous && previous !== selected) {
    const face = selected.querySelector("[data-tab-face]");
    getComputedStyle(face ?? selected, face ? undefined : "::before").clipPath;
    paint(selected, true);
  }

  const stopNavigation = watchTabNavigation(rail, links, selected, paint);
  const observer = new ResizeObserver(() => paint(target));
  for (const element of [rail, ...links]) {
    observer.observe(element);
  }

  return () => {
    observer.disconnect();
    stopNavigation();
    rail.removeAttribute("data-painted");
    rail.removeAttribute("data-moving");
  };
}

function indicatorClips(links: HTMLAnchorElement[], active: DOMRect) {
  return links.map((link) => {
    const box = link.getBoundingClientRect();
    const insets = [
      active.top - box.top,
      box.right - active.right,
      box.bottom - active.bottom,
      active.left - box.left,
    ];
    return `inset(${insets.map((edge) => `${edge}px`).join(" ")} round var(--tab-radius, 0px))`;
  });
}
