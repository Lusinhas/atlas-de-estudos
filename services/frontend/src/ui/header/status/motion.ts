type Motion = "paused" | "running";

const key = "atlas-motion";

export function watchMotion(root: HTMLElement) {
  root.dataset.motion = stored();

  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;

    if (target?.closest("[data-motion-toggle]")) {
      const next = root.dataset.motion === "paused" ? "running" : "paused";

      root.dataset.motion = next;
      store(next);
    }
  });

  window.addEventListener("storage", (event) => {
    if (event.key === key) {
      root.dataset.motion = parse(event.newValue);
    }
  });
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
