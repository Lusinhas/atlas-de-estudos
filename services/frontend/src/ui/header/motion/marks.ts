export function slideMarks() {
  const rails = [...document.querySelectorAll<HTMLElement>("[data-marks]")];
  const navigation = window.navigation;

  if (!rails.length || !navigation) {
    return;
  }

  navigation.addEventListener("navigate", (event) => {
    if (
      !event.canIntercept ||
      event.destination.sameDocument ||
      event.downloadRequest
    ) {
      return;
    }

    const path = new URL(event.destination.url).pathname;

    for (const rail of rails) {
      move(rail, path, event.signal);
    }
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      rails.forEach(settle);
    }
  });
}

function move(rail: HTMLElement, path: string, signal: AbortSignal) {
  const links = [...rail.querySelectorAll<HTMLAnchorElement>("a")];
  const current = links.find((link) => link.hasAttribute("aria-current"));
  const target = links.find(
    ({ pathname }) => path === pathname || path.startsWith(`${pathname}/`),
  );

  if (!current || !target || target === current) {
    return;
  }

  const from = current.getBoundingClientRect();
  const to = target.getBoundingClientRect();

  current.style.setProperty("--mark-x", `${to.left - from.left}px`);
  current.style.setProperty("--mark-y", `${to.top - from.top}px`);
  current.style.setProperty("--mark-width", `${to.width}px`);
  rail.toggleAttribute("data-moving", true);
  target.toggleAttribute("data-arriving", true);
  signal.addEventListener("abort", () => settle(rail), { once: true });
}

function settle(rail: HTMLElement) {
  rail.removeAttribute("data-moving");

  for (const link of rail.querySelectorAll<HTMLElement>("a")) {
    for (const property of ["--mark-x", "--mark-y", "--mark-width"]) {
      link.style.removeProperty(property);
    }

    link.removeAttribute("data-arriving");
  }
}
