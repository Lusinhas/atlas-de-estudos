import { alignSelection, carryRailPosition, sectionOrder } from "~/ui/header";

export function entryMotion() {
  carryRailPosition();

  const departing = window.navigation?.activation?.from?.url || document.referrer;
  const previous = departing && new URL(departing);

  if (!previous || previous.origin !== location.origin) {
    return;
  }

  const root = document.documentElement;
  const before = sectionOrder(previous.pathname);
  const after = sectionOrder(location.pathname);
  const back = before >= 0 && after >= 0 && after < before;
  root.style.setProperty("--arrival-offset", back ? "-36px" : "36px");
  alignSelection(previous.pathname);
  root.classList.add("arriving");

  window.addEventListener("pagereveal", ({ viewTransition }) => {
    if (viewTransition) {
      root.classList.remove("arriving");
      void viewTransition.ready.catch(() => root.classList.add("arriving"));
    }
  });
}
