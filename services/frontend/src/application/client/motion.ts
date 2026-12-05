import { alignSelection, carryRailPosition, sectionOrder } from "~/ui/header";

import { rememberDeparture, takeDeparture } from "./arrival";

export function entryMotion() {
  carryRailPosition();

  rememberDeparture();
  const root = document.documentElement;
  const after = sectionOrder(location.pathname);
  const main = document.getElementById("conteudo");
  const ready = () => main?.removeAttribute("aria-busy");

  window.navigation?.addEventListener("navigate", (event) => {
    if (
      !event.canIntercept ||
      event.destination.sameDocument ||
      event.downloadRequest
    ) {
      return;
    }

    main?.setAttribute("aria-busy", "true");
    event.signal.addEventListener("abort", ready, { once: true });
  });
  window.addEventListener("pageshow", ready);

  function arrive() {
    const before = takeDeparture();
    if (before === null) {
      return;
    }

    const back = before >= 0 && after >= 0 && after < before;
    root.style.setProperty("--arrival-offset", back ? "-36px" : "36px");
    alignSelection(before);
    root.classList.add("arriving");
  }

  arrive();
  window.addEventListener("pagereveal", ({ viewTransition }) => {
    arrive();
    if (viewTransition) {
      root.classList.remove("arriving");
      void viewTransition.ready.catch(() => root.classList.add("arriving"));
    }
  });
}
