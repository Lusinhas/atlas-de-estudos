export function measureLabel(summary: HTMLElement) {
  if (!summary.matches(".lessonSolution > .foldAction")) {
    return;
  }

  return measureWidth(summary, "answer-label-width");
}

export function measureWidth(
  element: HTMLElement,
  id: string,
  duration = 180,
  easing = "ease-out",
) {
  const motion = element.ownerDocument.defaultView?.matchMedia(
    "(prefers-reduced-motion: reduce)",
  );

  if (motion?.matches) {
    return;
  }

  const from = element.getBoundingClientRect().width;

  for (const animation of element.getAnimations()) {
    if (animation.id === id) {
      animation.cancel();
    }
  }

  return () => {
    const to = element.getBoundingClientRect().width;

    if (!motion?.matches && from !== to) {
      element.animate([{ width: `${from}px` }, { width: `${to}px` }], {
        id,
        duration,
        easing,
        fill: "backwards",
      });
    }
  };
}
