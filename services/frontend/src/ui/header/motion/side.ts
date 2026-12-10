import { type Menu, menuCookieValue } from "~/ui/appearance";
import { flies, toggleFlyout } from "~/ui/header/flyout";

const key = "atlas-menu";

export function watchSide() {
  const root = document.documentElement;

  apply(root, root.dataset.menu === "collapsed" ? "collapsed" : "expanded");

  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const more = target?.closest<HTMLElement>("[data-side-more]");

    if (more && flies(more)) {
      toggleFlyout(more);
    } else if (more) {
      reveal(more);
    } else if (target?.closest("[data-side-toggle]")) {
      const next = root.dataset.menu === "collapsed" ? "expanded" : "collapsed";

      apply(root, next);
      persist(next);
    }
  });

  window.addEventListener("storage", (event) => {
    if (event.key === key) {
      apply(root, event.newValue === "collapsed" ? "collapsed" : "expanded");
    }
  });
}

function reveal(button: HTMLElement) {
  const group = button.closest<HTMLElement>(".side-group");
  const open = button.getAttribute("aria-expanded") !== "true";

  button.setAttribute("aria-expanded", String(open));
  group?.toggleAttribute("data-open", open);
  group?.toggleAttribute("data-closed", !open);
}

function apply(root: HTMLElement, menu: Menu) {
  if (menu === "collapsed") {
    root.dataset.menu = menu;
  } else {
    delete root.dataset.menu;
  }

  const name = menu === "expanded" ? "Recolher menu" : "Expandir menu";

  for (const toggle of document.querySelectorAll("[data-side-toggle]")) {
    toggle.setAttribute("aria-expanded", String(menu === "expanded"));
    toggle.setAttribute("aria-label", name);
    toggle.setAttribute("data-tip", name);
  }
}

function persist(menu: Menu) {
  document.cookie = menuCookieValue(menu, location.protocol === "https:");

  try {
    localStorage.setItem(key, menu);
  } catch {
    return;
  }
}
