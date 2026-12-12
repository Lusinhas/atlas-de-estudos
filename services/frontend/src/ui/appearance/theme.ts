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
      choose(root, target);
    }
  });

  window.addEventListener("storage", (event) => {
    if (event.key === key) {
      apply(root, parseTheme(event.newValue));
    }
  });
}

function choose(root: HTMLElement, input: HTMLInputElement) {
  const theme = parseTheme(input.value);
  const update = () => apply(root, theme);
  const reduced = reducedMotion();

  persist(theme);

  if (reduced || !document.startViewTransition) {
    update();
    return;
  }

  const box = (input.closest("label") ?? input).getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

  root.style.setProperty("--theme-origin", `${x}px ${y}px`);
  root.style.setProperty("--theme-radius", `${Math.ceil(radius)}px`);
  const turn = document.startViewTransition({ update, types: ["atlas-theme"] });

  void turn.finished.then(() => {
    if (!document.activeViewTransition) {
      root.style.removeProperty("--theme-origin");
      root.style.removeProperty("--theme-radius");
    }
  });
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
