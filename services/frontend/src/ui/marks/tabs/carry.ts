import { rememberTab } from "./history";

const layer = "atlas-tabs";

export function keepSlide(
  rail: HTMLElement,
  from: HTMLAnchorElement,
  to: HTMLAnchorElement,
) {
  const measure = () => {
    const elapsed = sliding(rail);

    if (elapsed !== undefined) {
      rememberTab(from, to, elapsed);
    }
  };

  measure();
  requestAnimationFrame(measure);
}

export function liftStrip(rail: HTMLElement, transition: ViewTransition | null) {
  const release = () => rail.style.removeProperty("view-transition-name");

  if (transition) {
    rail.style.viewTransitionName = layer;
    void transition.finished.finally(release);
  }
}

function sliding(rail: HTMLElement) {
  const slide = rail
    .getAnimations({ subtree: true })
    .find((motion) => (motion as CSSTransition).transitionProperty === "clip-path");
  const timing = slide?.effect?.getComputedTiming();
  const local = timing?.localTime;

  return typeof local === "number" ? local - Number(timing?.delay ?? 0) : undefined;
}
