type Motion = "paused" | "running";

const key = "atlas-motion";

export function watchMotion(root: HTMLElement) {
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const set = (motion: Motion) => {
    root.dataset.motion = motion;

    if (motion === "paused" || media.matches) {
      settle();
    }
  };

  set(stored());
  media.addEventListener("change", ({ matches }) => {
    if (matches) {
      settle();
    }
  });

  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;

    if (target?.closest("[data-motion-toggle]")) {
      const next = root.dataset.motion === "paused" ? "running" : "paused";

      set(next);
      store(next);
    }
  });

  window.addEventListener("storage", (event) => {
    if (event.key === key) {
      set(parse(event.newValue));
    }
  });
}

function settle() {
  document.activeViewTransition?.skipTransition();

  for (const animation of document.getAnimations()) {
    const owned =
      animation.id.startsWith("atlas-") ||
      animation.id === "toggle-width" ||
      (typeof CSSTransition !== "undefined" && animation instanceof CSSTransition);

    if (owned && animation.playbackRate && animation.playState !== "finished") {
      animation.finish();
    }
  }
}

function stored(): Motion {
  try {
    return parse(localStorage.getItem(key));
  } catch {
    return "running";
  }
}

function store(motion: Motion) {
  try {
    localStorage.setItem(key, motion);
  } catch {
    return false;
  }

  return true;
}

function parse(value: string | null): Motion {
  return value === "paused" ? "paused" : "running";
}
