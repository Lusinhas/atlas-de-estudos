import { reducedMotion } from "~/ui/motion/size";
import {
  cookieTheme,
  parseTheme,
  type Theme,
  themeColors,
  themeCookieValue,
} from "./preference";

const key = "atlas-theme";
const choice = "input[data-theme-choice]";

export function watchTheme(root: HTMLElement) {
  apply(root, cookieTheme(document.cookie));

  document.addEventListener("change", ({ target }) => {
    if (target instanceof HTMLInputElement && target.matches(choice)) {
      choose(root, parseTheme(target.value));
    }
  });

  window.addEventListener("storage", (event) => {
    if (event.key === key) {
      apply(root, parseTheme(event.newValue));
    }
  });
}

function choose(root: HTMLElement, theme: Theme) {
  const update = () => apply(root, theme);
  const reduced = reducedMotion();

  persist(theme);

  if (reduced || !document.startViewTransition) {
    update();
    return;
  }

  document.startViewTransition({ update, types: ["atlas-theme"] });
}

function apply(root: HTMLElement, theme: Theme) {
  if (theme === "system") {
    delete root.dataset.theme;
  } else {
    root.dataset.theme = theme;
  }

  for (const input of document.querySelectorAll<HTMLInputElement>(choice)) {
    input.checked = input.value === theme;
  }

  paintChrome(theme);
}

function paintChrome(theme: Theme) {
  const scheme = document.querySelector('meta[name="color-scheme"]');

  scheme?.setAttribute("content", theme === "system" ? "light dark" : theme);

  for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
    const own = meta.getAttribute("media")?.includes("dark") ? "dark" : "light";
    meta.setAttribute("content", themeColors[theme === "system" ? own : theme]);
  }
}

function persist(theme: Theme) {
  const secure = location.protocol === "https:";

  document.cookie = themeCookieValue(theme, secure);

  try {
    localStorage.setItem(key, theme);
  } catch {
    return;
  }
}
