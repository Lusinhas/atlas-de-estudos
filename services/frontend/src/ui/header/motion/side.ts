import { type Menu, menuCookieValue } from "~/ui/appearance";

const key = "atlas-menu";

export function watchSide() {
  const root = document.documentElement;

  apply(root, root.dataset.menu === "collapsed" ? "collapsed" : "expanded");

  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;

    if (target?.closest("[data-side-toggle]")) {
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

function apply(root: HTMLElement, menu: Menu) {
  if (menu === "collapsed") {
    root.dataset.menu = menu;
  } else {
    delete root.dataset.menu;
  }

  for (const toggle of document.querySelectorAll("[data-side-toggle]")) {
    toggle.setAttribute("aria-expanded", String(menu === "expanded"));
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
