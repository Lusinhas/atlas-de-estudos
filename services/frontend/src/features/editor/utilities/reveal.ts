import { useEffect, useState } from "react";

const hash = "#criar";
const opener = `a[href$="${hash}"]`;

export function useCreation() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const sync = () => {
      const wanted = location.hash === hash;

      setOpen(wanted);
      if (wanted) {
        requestAnimationFrame(() => document.getElementById("criar-titulo")?.focus());
      }
    };

    const follow = (event: MouseEvent) => {
      if ((event.target as Element).closest?.(opener)) {
        queueMicrotask(sync);
      }
    };

    sync();
    addEventListener("hashchange", sync);
    document.addEventListener("click", follow);

    return () => {
      removeEventListener("hashchange", sync);
      document.removeEventListener("click", follow);
    };
  }, []);

  const close = () => {
    history.replaceState(history.state, "", location.pathname + location.search);
    setOpen(false);
    document.querySelector<HTMLElement>(opener)?.focus();
  };

  return { open, close };
}
