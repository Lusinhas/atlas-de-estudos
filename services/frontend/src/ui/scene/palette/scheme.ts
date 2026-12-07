type Listener = () => void;

const listeners = new Set<Listener>();
let watching = false;

export function onScheme(listener: Listener) {
  watch();
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

function watch() {
  if (watching) {
    return;
  }

  const notify = () => {
    for (const listener of listeners) {
      listener();
    }
  };

  watching = true;
  new MutationObserver(notify).observe(document.documentElement, {
    attributeFilter: ["data-theme"],
  });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", notify);
}
