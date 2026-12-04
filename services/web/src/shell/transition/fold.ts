export interface FoldMotion {
  opening: boolean;
  animation: Animation;
  body: HTMLElement;
}

export function animateFold(
  panel: HTMLDetailsElement,
  body: HTMLElement,
  previous: FoldMotion | undefined,
  done: () => void,
) {
  const opening = !(previous?.opening ?? panel.open);
  const height = panel.open ? body.getBoundingClientRect().height : 0;
  const opacity = panel.open ? getComputedStyle(body).opacity : "0";

  previous?.animation.cancel();
  panel.open = true;
  panel.dataset.folding = opening ? "opening" : "closing";

  const end = opening ? body.getBoundingClientRect().height : 0;
  body.style.overflow = "hidden";

  const reading = panel.classList.contains("readingPanel");
  const frames: Keyframe[] = [
    { height: `${height}px`, opacity },
    { height: `${end}px`, opacity: opening ? 1 : 0 },
  ];

  const animation = body.animate(frames, {
    duration: reading ? 320 : 330,
    easing: reading ? "ease-in-out" : "cubic-bezier(.22,.68,.22,1)",
    fill: "both",
  });

  animation.onfinish = () => {
    panel.open = opening;
    animation.cancel();
    delete panel.dataset.folding;
    body.style.removeProperty("overflow");
    done();
  };

  return { opening, animation, body };
}
