import { afterMotion, reducedMotion } from "~/ui/motion";
import { crossDocument } from "~/ui/navigation";

const moves: readonly string[] = ["push", "replace"];
const menus = "[popover]:not([popover='manual']):popover-open";

export function leaveMenus() {
  const navigation = window.navigation;
  let pending: (() => void) | undefined;

  if (!navigation) {
    return;
  }

  navigation.addEventListener("navigate", (event) => {
    pending?.();
    pending = undefined;
    const open = [...document.querySelectorAll<HTMLElement>(menus)];

    if (!open.length || !leaving(event)) {
      return;
    }

    const { url } = event.destination;
    const replace = event.navigationType === "replace";

    event.preventDefault();
    close(open);
    pending = settle(open, () => {
      pending = undefined;
      location[replace ? "replace" : "assign"](url);
    });
  });
}

function leaving(event: NavigateEvent) {
  return (
    crossDocument(event) &&
    event.cancelable &&
    !event.formData &&
    moves.includes(event.navigationType) &&
    !reducedMotion()
  );
}

function close(open: HTMLElement[]) {
  for (const menu of open.toReversed()) {
    if (menu.matches(":popover-open")) {
      menu.hidePopover();
    }
  }
}

function settle(open: HTMLElement[], done: () => void) {
  let waiting = open.length;
  const stops = open.map((menu) =>
    afterMotion(menu, () => {
      waiting -= 1;

      if (waiting === 0) {
        done();
      }
    }),
  );

  return () => {
    for (const stop of stops) {
      stop();
    }
  };
}
