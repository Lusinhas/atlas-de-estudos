const wide = "(min-width: 1024px)";
const narrow = 80;
const groups = ".sections-rail .side-group";
const open = ".side-group[data-flyout]";

export function flies(element: Element) {
  const side = element.closest<HTMLElement>(".side");
  const collapsed = document.documentElement.dataset.menu === "collapsed";

  return !!side && matchMedia(wide).matches && (collapsed || side.clientWidth < narrow);
}

export function toggleFlyout(button: HTMLElement) {
  const group = button.closest<HTMLElement>(".side-group");
  const opening = !group?.hasAttribute("data-flyout");

  closeFlyouts();
  group?.toggleAttribute("data-flyout", opening);
  syncGroups();
}

export function watchFlyouts() {
  const side = document.querySelector<HTMLElement>(".side");

  if (!side?.querySelector(groups)) {
    return;
  }

  side.toggleAttribute("data-flyouts", true);
  new ResizeObserver(() => {
    if (flies(side)) {
      syncGroups();
    } else {
      closeFlyouts();
    }
  }).observe(side);
  document.addEventListener("click", outside);
  document.addEventListener("keydown", dismiss);
  side.addEventListener("focusout", away);
}

function outside(event: MouseEvent) {
  const target = event.target instanceof Element ? event.target : null;

  if (!target?.closest(open) || target.closest(".side-sub a")) {
    closeFlyouts();
  }
}

function dismiss(event: KeyboardEvent) {
  const group = document.querySelector<HTMLElement>(open);

  if (event.key !== "Escape" || !group) {
    return;
  }

  closeFlyouts();
  group.querySelector<HTMLElement>("[data-side-more]")?.focus();
}

function away(event: FocusEvent) {
  const group = document.querySelector(open);
  const next = event.relatedTarget;

  if (group && !(next instanceof Node && group.contains(next))) {
    closeFlyouts();
  }
}

function closeFlyouts() {
  for (const group of document.querySelectorAll(open)) {
    group.removeAttribute("data-flyout");
  }

  syncGroups();
}

function syncGroups() {
  for (const group of document.querySelectorAll<HTMLElement>(groups)) {
    group
      .querySelector("[data-side-more]")
      ?.setAttribute("aria-expanded", String(expanded(group)));
  }
}

function expanded(group: HTMLElement) {
  if (flies(group)) {
    return group.hasAttribute("data-flyout");
  }

  const current =
    group.hasAttribute("data-current") && !group.hasAttribute("data-closed");

  return current || group.hasAttribute("data-open");
}
