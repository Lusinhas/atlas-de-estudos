const wide = "(min-width: 861px)";

export function enhanceMenu() {
  const menu = document.querySelector<HTMLDetailsElement>(".mast-menu");
  const header = menu?.closest<HTMLElement>(".mast");
  const toggle = menu?.querySelector<HTMLElement>("summary");

  if (!menu || !header || !toggle) {
    return;
  }

  const close = (restore: boolean) => closeMenu(menu, toggle, restore);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.open) {
      close(header.contains(document.activeElement));
    }
  });
  document.addEventListener("pointerdown", (event) => {
    if (event.target instanceof Node && !header.contains(event.target)) {
      close(false);
    }
  });
  window.addEventListener("pageshow", () => close(false));
  matchMedia(wide).addEventListener("change", ({ matches }) => {
    if (matches) {
      close(false);
    }
  });
}

function closeMenu(menu: HTMLDetailsElement, toggle: HTMLElement, restore: boolean) {
  if (!menu.open) {
    return;
  }

  menu.open = false;

  if (restore) {
    toggle.focus({ preventScroll: true });
  }
}
