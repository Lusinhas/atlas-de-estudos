const wide = "(min-width: 1024px)";

export function enhanceMenu() {
  const sheets = ["secoes", "busca-global"]
    .map((id) => document.getElementById(id))
    .filter((sheet): sheet is HTMLElement => !!sheet);

  for (const sheet of sheets) {
    sheet.addEventListener("toggle", (event) => {
      if (event instanceof ToggleEvent && event.newState === "open") {
        focusInside(sheet);
      }
    });
  }

  const close = () => {
    for (const sheet of sheets) {
      if (sheet.matches(":popover-open")) {
        sheet.hidePopover();
      }
    }
  };

  window.addEventListener("pageshow", close);
  matchMedia(wide).addEventListener("change", ({ matches }) => {
    if (matches) {
      close();
    }
  });
}

function focusInside(sheet: HTMLElement) {
  const field =
    sheet.id === "secoes" ? null : sheet.querySelector<HTMLElement>("input");
  const target =
    field ??
    sheet.querySelector<HTMLElement>("a[aria-current]") ??
    sheet.querySelector<HTMLElement>("a[href], button");

  target?.focus({ preventScroll: true });
}
