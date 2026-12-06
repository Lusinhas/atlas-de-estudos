export function carryHeaderPointer() {
  const navigation = window.navigation;
  const tools = document.querySelector<HTMLElement>(".mast-tools");

  if (!navigation || !tools || !matchMedia("(hover: hover)").matches) {
    return;
  }

  const activation = navigation.activation;
  const previous = activation?.from?.getState()?.atlasHeaderPointer;
  const selected = tools.querySelector("a[aria-current]");

  if (
    activation?.navigationType === "push" &&
    previous?.path === location.pathname &&
    Number.isFinite(previous.x) &&
    Number.isFinite(previous.y) &&
    selected?.contains(document.elementFromPoint(previous.x, previous.y))
  ) {
    selected.setAttribute("data-pointer-arrival", "");
    const events = new AbortController();
    const release = () => {
      selected.removeAttribute("data-pointer-arrival");
      events.abort();
    };

    for (const type of [
      "pointermove",
      "pointerdown",
      "keydown",
      "blur",
      "pagehide",
      "resize",
      "scroll",
    ]) {
      window.addEventListener(type, release, { capture: true, signal: events.signal });
    }
    document.addEventListener("pointerleave", release, { signal: events.signal });
  }

  let click: MouseEvent | undefined;
  tools.addEventListener(
    "click",
    (event) => {
      const mouse = !(event instanceof PointerEvent) || event.pointerType === "mouse";
      click = mouse && event.detail > 0 ? event : undefined;
    },
    true,
  );
  navigation.addEventListener("navigate", (event) => {
    const source = event.sourceElement?.closest("a");
    const point = click;
    click = undefined;
    const state = navigation.currentEntry?.getState();
    const pointer =
      point &&
      source &&
      tools.contains(source) &&
      source.matches(":hover") &&
      event.navigationType === "push" &&
      !event.destination.sameDocument
        ? { path: source.pathname, x: point.clientX, y: point.clientY }
        : undefined;

    if (pointer || state?.atlasHeaderPointer) {
      navigation.updateCurrentEntry({
        state: { ...state, atlasHeaderPointer: pointer },
      });
    }

    if (pointer && source) {
      source.addEventListener(
        "pointerleave",
        () => {
          const state = navigation.currentEntry?.getState();
          if (state?.atlasHeaderPointer?.path === pointer.path) {
            navigation.updateCurrentEntry({
              state: { ...state, atlasHeaderPointer: undefined },
            });
          }
        },
        { once: true, signal: event.signal },
      );
    }
  });
}
