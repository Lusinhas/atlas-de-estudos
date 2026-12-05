export function revealRoute(target: HTMLElement, direction: number) {
  const gate = target.querySelector<HTMLElement>(".courseAccess[data-checking]");

  if (!gate) {
    return reveal(target, direction);
  }

  let cancel: (() => void) | undefined;
  const observer = new MutationObserver(() => {
    if (!gate.hasAttribute("data-checking")) {
      observer.disconnect();
      cancel = reveal(target, direction);
    }
  });
  observer.observe(gate, { attributeFilter: ["data-checking"] });

  return () => {
    observer.disconnect();
    cancel?.();
  };
}

export function reveal(target: HTMLElement, direction: number) {
  const document = target.ownerDocument;
  const native = (
    document as Document & {
      activeViewTransition?: { ready: Promise<void> };
    }
  ).activeViewTransition;

  if (!native) {
    return paint(target, direction);
  }

  let active = true;
  let cancel: (() => void) | undefined;
  const ready = () => {
    if (active) {
      cancel = paint(target, direction);
    }
  };

  void native.ready.then(ready, ready);

  return () => {
    active = false;
    cancel?.();
  };
}

function paint(target: HTMLElement, direction: number) {
  const page = target.ownerDocument;
  const media = page.defaultView?.matchMedia("(prefers-reduced-motion: reduce)");

  if (!media || media.matches || typeof target.animate !== "function") {
    return;
  }

  const root = page.documentElement;
  const animation = entrance(target, direction);
  const finish = () => {
    delete root.dataset.sweeping;
  };

  const cancel = () => {
    animation.cancel();
    finish();
  };

  root.dataset.sweeping = "";
  animation.onfinish = finish;
  media.addEventListener("change", cancel);

  return () => {
    media.removeEventListener("change", cancel);
    cancel();
  };
}

function entrance(target: HTMLElement, direction: number) {
  const distance = Math.min(36, Math.max(16, Math.round(target.clientWidth * 0.035)));
  const frames = [
    { transform: `translateX(${direction * distance}px)` },
    { transform: "translateX(0)" },
  ];

  return target.animate(frames, {
    duration: 230,
    easing: "cubic-bezier(0.22, 0.78, 0.28, 1)",
  });
}
