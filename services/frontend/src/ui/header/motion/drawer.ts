import { afterMotion, reducedMotion } from "~/ui/motion";
import { crossDocument } from "~/ui/navigation";

const moves: readonly string[] = ["push", "replace"];

export function leaveDrawer() {
  const drawer = document.getElementById("secoes");
  const navigation = window.navigation;
  let pending: (() => void) | undefined;

  if (!drawer || !navigation) {
    return;
  }

  navigation.addEventListener("navigate", (event) => {
    pending?.();
    pending = undefined;

    if (!leaving(event, drawer)) {
      return;
    }

    const { url } = event.destination;
    const replace = event.navigationType === "replace";

    event.preventDefault();
    drawer.hidePopover();
    pending = afterMotion(drawer, () => {
      pending = undefined;
      location[replace ? "replace" : "assign"](url);
    });
  });
}

function leaving(event: NavigateEvent, drawer: HTMLElement) {
  return (
    crossDocument(event) &&
    event.cancelable &&
    !event.formData &&
    moves.includes(event.navigationType) &&
    drawer.matches(":popover-open") &&
    !reducedMotion()
  );
}
