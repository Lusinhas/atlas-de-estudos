const visible = { opacity: 1, transform: "translateY(0)" };

export function animateRows(rows: Element[], entering: boolean, signal: AbortSignal) {
  if (
    !rows.length ||
    !Element.prototype.animate ||
    signal.aborted ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return Promise.resolve();
  }

  const hidden = { opacity: 0, transform: `translateY(${entering ? 5 : -3}px)` };
  const animations = rows.map((row) =>
    row.animate(entering ? [hidden, visible] : [visible, hidden], {
      duration: entering ? 180 : 125,
      easing: entering ? "cubic-bezier(.2,.75,.2,1)" : "ease-in",
    }),
  );
  const cancel = () => {
    for (const animation of animations) {
      animation.cancel();
    }
  };
  signal.addEventListener("abort", cancel, { once: true });

  return Promise.allSettled(animations.map((animation) => animation.finished)).finally(
    () => signal.removeEventListener("abort", cancel),
  );
}
