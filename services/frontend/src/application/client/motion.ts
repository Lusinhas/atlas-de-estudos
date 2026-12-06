import {
  alignSelection,
  carryHeaderPointer,
  carryRailPosition,
  paintSections,
  sectionOrder,
  sectionSlide,
} from "~/ui/header";

import { rememberDeparture, takeDeparture } from "./arrival";

export function entryMotion() {
  carryHeaderPointer();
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

  const before = takeDeparture();
  paintSections(before);

  function arrive(source = before) {
    const distance = window.matchMedia("(max-width: 720px)").matches ? 16 : 36;
    const slide = source === null ? undefined : sectionSlide(source, after, distance);
    root.classList.toggle("section-arrival", slide !== undefined);
    if (source === null) {
      return;
    }

    let offset = slide ?? (after >= 0 && after < source ? -36 : 36);
    const activation = window.navigation?.activation;
    if (slide && activation?.navigationType === "traverse" && activation.from) {
      offset = activation.entry.index < activation.from.index ? -distance : distance;
    }

    root.style.setProperty("--arrival-offset", `${offset}px`);
    if (slide && !location.hash && document.activeElement === document.body) {
      main?.focus({ preventScroll: true });
    }

    alignSelection(source);
    root.classList.add("arriving");
  }

  function reveal(viewTransition: ViewTransition | null) {
    arrive(takeDeparture() ?? before);
    if (viewTransition) {
      root.classList.remove("arriving");
      void viewTransition.ready.catch(() => root.classList.add("arriving"));
    }
  }

  reveal(document.activeViewTransition);
  window.addEventListener("pagereveal", ({ viewTransition }) => reveal(viewTransition));
}
