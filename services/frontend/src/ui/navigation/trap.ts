const reachable = [
  "a[href]",
  "button:not(:disabled)",
  "input:not(:disabled, [type='hidden'])",
  "select:not(:disabled)",
  "textarea:not(:disabled)",
  "summary",
  "[tabindex]",
].join(",");

export function holdFocus(root: Document = document) {
  root.addEventListener("keydown", (event) => {
    if (event.key === "Tab" && !event.defaultPrevented && !event.altKey) {
      cycle(event);
    }
  });
  root.addEventListener("focusout", release);
}

function cycle(event: KeyboardEvent) {
  const sheet = openPopovers().filter(modal).at(-1);
  const stops = sheet ? reach(sheet) : [];
  const active = document.activeElement;

  if (!sheet || !stops.length) {
    return;
  }

  const edge = event.shiftKey ? stops[0] : stops.at(-1);

  if (sheet.contains(active) && active !== edge) {
    return;
  }

  event.preventDefault();
  (event.shiftKey ? stops.at(-1) : stops[0])?.focus();
}

function release({ target, relatedTarget }: FocusEvent) {
  const element = target instanceof Element ? target : null;
  const menu = element?.closest<HTMLElement>("[popover]:popover-open");

  if (
    !menu ||
    !automatic(menu) ||
    modal(menu) ||
    !(relatedTarget instanceof Element) ||
    menu.contains(relatedTarget) ||
    invokes(relatedTarget, menu)
  ) {
    return;
  }

  menu.hidePopover();
}

function openPopovers() {
  return [...document.querySelectorAll<HTMLElement>("[popover]:popover-open")].filter(
    automatic,
  );
}

function automatic(popover: Element) {
  return ["", "auto"].includes(popover.getAttribute("popover") ?? "manual");
}

function modal(popover: Element) {
  const backdrop = getComputedStyle(popover, "::backdrop");

  return (
    backdrop.backgroundColor !== "rgba(0, 0, 0, 0)" ||
    backdrop.backdropFilter !== "none"
  );
}

function invokes(control: Element, popover: HTMLElement) {
  const trigger = control.closest("button");

  return !!trigger && trigger.popoverTargetElement === popover;
}

function reach(root: HTMLElement) {
  const groups = new Set<string>();

  return [...root.querySelectorAll<HTMLElement>(reachable)].filter(
    (item) =>
      item.tabIndex >= 0 &&
      !item.closest("[inert]") &&
      item.checkVisibility({ visibilityProperty: true }) &&
      firstRadio(item, root, groups),
  );
}

function firstRadio(item: HTMLElement, root: HTMLElement, groups: Set<string>) {
  if (!(item instanceof HTMLInputElement) || item.type !== "radio") {
    return true;
  }

  const group = `${item.form?.id ?? ""}:${item.name}`;
  const picked = root.querySelector(`input[name="${CSS.escape(item.name)}"]:checked`);
  const stop = !groups.has(group) && (item.checked || !picked);

  if (stop) {
    groups.add(group);
  }

  return stop;
}
