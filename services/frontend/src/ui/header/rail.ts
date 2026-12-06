import { sectionOrder } from "./links";

export function carryRailPosition() {
  const rail = document.querySelector<HTMLElement>(".sections > .wrap");
  const navigation = window.navigation;

  if (!rail) {
    return;
  }

  const previous = navigation?.activation?.from?.getState()?.atlasRail;

  if (typeof previous === "number") {
    rail.scrollLeft = previous;
  }

  const selected = rail.querySelector<HTMLAnchorElement>("[aria-current]");
  if (selected) {
    revealSelected(rail, selected);
    void document.fonts.ready.then(() => revealSelected(rail, selected));
  }

  navigation?.addEventListener("navigate", () => {
    const state = navigation.currentEntry?.getState();

    if (rail.scrollLeft || state?.atlasRail) {
      navigation.updateCurrentEntry({
        state: { ...state, atlasRail: rail.scrollLeft },
      });
    }
  });
}

function revealSelected(rail: HTMLElement, selected: HTMLElement) {
  const view = rail.getBoundingClientRect();
  const item = selected.getBoundingClientRect();
  const padding = Number.parseFloat(getComputedStyle(rail).paddingRight);

  if (item.right > view.right - padding) {
    rail.scrollLeft += item.right - view.right + padding;
  } else if (item.left < view.left + padding) {
    rail.scrollLeft -= view.left + padding - item.left;
  }
}

export function paintSections(source: number | null) {
  const rail = document.querySelector<HTMLElement>(".sections > .wrap");
  const links = [
    ...document.querySelectorAll<HTMLAnchorElement>(".sections a[data-section]"),
  ];
  const selected = links.find((link) => link.hasAttribute("aria-current"));
  if (!rail?.clientWidth || !selected) {
    return;
  }

  const root = document.documentElement;
  const radius = getComputedStyle(selected).borderTopLeftRadius;
  const measure = (target: HTMLElement, moving = false) => {
    const marker = target.getBoundingClientRect();
    const bleed = (Number.parseFloat(getComputedStyle(rail).columnGap) || 0) / 2;
    root.style.setProperty("--section-bleed", `${bleed}px`);
    const positions = links.map((link) => {
      const box = link.getBoundingClientRect();
      const left = marker.left - box.left + bleed;
      const right = box.right - marker.right + bleed;
      return [
        `--section-${link.dataset.section}-clip`,
        `inset(0px ${right}px 0px ${left}px round ${radius})`,
      ] as const;
    });
    if (positions.every(([key, clip]) => root.style.getPropertyValue(key) === clip)) {
      return;
    }

    root.classList.toggle("section-moving", moving);
    for (const [key, clip] of positions) {
      root.style.setProperty(key, clip);
    }
  };
  let active = selected;
  const find = (order: number | null) =>
    links.find((link) => sectionOrder(link.pathname) === order);
  const previous = find(source);
  measure(previous ?? selected);
  root.classList.add("sections-painted");
  if (previous && previous !== selected) {
    if (window.navigation) {
      // A faixa já se movia enquanto o navegador aguardava o próximo documento.
      root.style.setProperty("--section-delay", `-${performance.now()}ms`);
    }

    const cut = selected.querySelector(".section-cut");
    if (cut) {
      getComputedStyle(cut).getPropertyValue("clip-path");
    }
    measure(selected, true);
  }

  const restore = () => {
    active = selected;
    measure(active);
  };
  window.navigation?.addEventListener("navigate", (event) => {
    if (
      !event.canIntercept ||
      event.destination.sameDocument ||
      event.downloadRequest
    ) {
      return;
    }

    const target = find(sectionOrder(new URL(event.destination.url).pathname));
    if (!target) {
      return;
    }

    root.style.removeProperty("--section-delay");
    active = target;
    measure(active, true);
    event.signal.addEventListener("abort", restore, { once: true });
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      restore();
    }
  });

  const observer = new ResizeObserver(() => measure(active));
  observer.observe(rail);
  for (const link of links) {
    observer.observe(link);
  }
}

export function alignSelection(source: number) {
  const selected = document.querySelector<HTMLAnchorElement>(
    ".mast-tools a[aria-current]",
  );
  const marker = selected?.querySelector<HTMLElement>(".selected-face");
  const links = selected?.parentElement?.querySelectorAll<HTMLAnchorElement>("a");

  if (source < 0 || !selected || !marker || !links) {
    return;
  }

  const preceding = Array.from(links).find(
    ({ pathname }) => sectionOrder(pathname) === source,
  );

  if (!preceding || preceding === selected) {
    return;
  }

  const start = preceding.getBoundingClientRect();
  const end = selected.getBoundingClientRect();
  marker.style.setProperty("--previous-x", `${start.left - end.left}px`);
  marker.style.setProperty("--previous-width", String(start.width / end.width));
}
