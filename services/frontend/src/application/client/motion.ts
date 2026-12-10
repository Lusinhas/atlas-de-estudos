import { watchSignOut } from "~/features/identity/access";
import {
  betweenSections,
  enhanceMenu,
  foldSide,
  leaveMenus,
  sectionOrder,
  watchFlyouts,
  watchSide,
} from "~/ui/header";
import { snapFocus } from "~/ui/interaction";
import { resumeTabs, slideMarks } from "~/ui/marks";
import { reducedMotion, watchPopovers } from "~/ui/motion";
import { crossDocument, holdFocus, painted, revealTabs } from "~/ui/navigation";
import { glideAnchors } from "~/ui/scroll";

import { departedSection, watchDeparture } from "./arrival";

export function entryMotion() {
  slideMarks();
  resumeTabs();
  enhanceMenu();
  watchSide();
  leaveMenus();
  foldSide();
  watchFlyouts();
  watchSignOut();
  snapFocus();
  watchPopovers();
  holdFocus();
  revealTabs();
  glideAnchors();
  skipPausedTransitions();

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

function skipPausedTransitions() {
  const skip = ({ viewTransition }: { viewTransition: ViewTransition | null }) => {
    if (reducedMotion()) {
      viewTransition?.skipTransition();
    }
  };

  window.addEventListener("pageswap", skip);
  window.addEventListener("pagereveal", skip);
}
