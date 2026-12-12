import { expect } from "@playwright/test";

export function holdFold() {
  const hold = () => {
    const motion = [...document.querySelectorAll(".wr-draft .fold")]
      .flatMap((fold) => fold.getAnimations())
      .find(
        (item) =>
          item instanceof CSSTransition &&
          item.transitionProperty === "grid-template-rows" &&
          item.playState === "running",
      );

    motion?.pause();
  };

  new MutationObserver(hold).observe(document, {
    subtree: true,
    childList: true,
    attributeFilter: ["data-closing"],
  });
}

export function foldSteps() {
  const motion = document
    .getAnimations()
    .find(
      (item) =>
        item instanceof CSSTransition &&
        item.transitionProperty === "grid-template-rows" &&
        item.playState === "paused",
    );
  const panel = document.querySelector(".wr-draft");
  const field = document.querySelector("#rascunho");
  const end = Number(motion?.effect?.getComputedTiming().endTime ?? 0);
  const seen = Array.from({ length: 21 }, (_, step) => {
    if (motion) {
      motion.currentTime = (end * step) / 20;
    }

    const top = field?.getBoundingClientRect().top ?? 0;

    return Math.round(top - (panel?.getBoundingClientRect().top ?? 0));
  });

  motion?.finish();

  return seen;
}

export function expectGlide(seen: number[]) {
  const moving = seen.filter((value, index) => value !== seen[index - 1]);
  const steps = seen.slice(1).map((value, index) => Math.abs(value - seen[index]));
  const travel = Math.abs((seen.at(-1) ?? 0) - seen[0]);

  expect(travel, seen.join(" ")).toBeGreaterThan(100);
  expect(Math.max(...steps), seen.join(" ")).toBeLessThan(travel * 0.75);
  expect(moving.length, seen.join(" ")).toBeGreaterThanOrEqual(5);
}
