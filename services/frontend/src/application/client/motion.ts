import {
  betweenSections,
  enhanceMenu,
  sectionOrder,
  watchSide,
  watchSignOut,
} from "~/ui/header";
import { snapFocus } from "~/ui/interaction";
import { slideMarks } from "~/ui/marks";
import { watchPopovers } from "~/ui/motion";
import { crossDocument } from "~/ui/navigation";

import { departedSection, watchDeparture } from "./arrival";

export function entryMotion() {
  slideMarks();
  enhanceMenu();
  watchSide();
  watchSignOut();
  snapFocus();
  watchPopovers();

  watchDeparture();
  const root = document.documentElement;
  const after = sectionOrder(location.pathname);
  const main = document.getElementById("conteudo");
  const ready = () => main?.removeAttribute("aria-busy");

  window.navigation?.addEventListener("navigate", (event) => {
    if (!crossDocument(event)) {
      return;
    }

    main?.setAttribute("aria-busy", "true");
    event.signal.addEventListener("abort", ready, { once: true });
  });
  window.addEventListener("pageshow", ready);

  const before = departedSection();

  function arrive(source = before) {
    if (source === null) {
      return;
    }

    const moved = betweenSections(source, after);

    if (moved && !location.hash && document.activeElement === document.body) {
      main?.focus({ preventScroll: true });
    }

    if (!painted()) {
      root.classList.add("arriving");
    }
  }

  function reveal(viewTransition: ViewTransition | null) {
    arrive(departedSection() ?? before);
    if (viewTransition) {
      root.classList.remove("arriving");
      void viewTransition.ready.catch(() => {
        root.classList.toggle("arriving", !painted());
      });
    }
  }

  reveal(document.activeViewTransition);
  window.addEventListener("pagereveal", ({ viewTransition }) => reveal(viewTransition));
}

function painted() {
  return performance.getEntriesByType("paint").length > 0;
}
