export function arrive(main: HTMLElement) {
  const page = main.querySelector<HTMLElement>(".routeView > .page[data-public]");
  const view = main.ownerDocument.defaultView;
  const visit = view?.performance.getEntriesByType("navigation")[0];
  const preference = view?.matchMedia("(prefers-reduced-motion: reduce)");

  if (
    !page ||
    !preference ||
    preference.matches ||
    typeof page.animate !== "function" ||
    (visit && "type" in visit && visit.type === "back_forward")
  ) {
    return;
  }

  const animation = page.animate(
    [
      { transform: "translateY(5px)", opacity: 0.92 },
      { transform: "none", opacity: 1 },
    ],
    { duration: 165, easing: "ease-out" },
  );
  const stop = () => animation.cancel();

  preference.addEventListener("change", stop);

  return () => {
    preference.removeEventListener("change", stop);
    stop();
  };
}
