import { useLayoutEffect, useRef } from "react";

export function useTabIndicator(section: string) {
  const nav = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const rail = nav.current;
    const links = [...(rail?.querySelectorAll("a") ?? [])];
    const selected = links.find((link) => link.pathname === `/admin/${section}`);
    if (!rail || !selected) {
      return;
    }

    const match = (url?: string | null) => {
      if (!url) {
        return;
      }

      const destination = new URL(url, location.href);
      return links.find(
        ({ origin, pathname }) =>
          origin === destination.origin && pathname === destination.pathname,
      );
    };
    let target = selected;
    const paint = () => {
      const active = target.getBoundingClientRect();
      const bounds = links.map((link) => link.getBoundingClientRect());
      links.forEach((link, index) => {
        const box = bounds[index];
        const edges = [
          active.top - box.top,
          box.right - active.right,
          box.bottom - active.bottom,
          active.left - box.left,
        ];
        const inset = edges.map((edge) => `${edge}px`).join(" ");
        link.style.setProperty("--editor-tab", `inset(${inset} round 7px)`);
      });
      rail.dataset.painted = "";
    };
    const restore = () => {
      target = selected;
      paint();
    };
    const previous = match(window.navigation?.activation?.from?.url);
    if (previous && previous !== selected) {
      target = previous;
      paint();
      getComputedStyle(selected, "::before").clipPath;
    }
    restore();

    const navigate = (event: NavigateEvent) => {
      const next = match(event.destination.url);
      if (next && event.canIntercept && !event.downloadRequest) {
        target = next;
        paint();
        event.signal.addEventListener("abort", restore, { once: true });
      }
    };
    window.navigation?.addEventListener("navigate", navigate);
    window.addEventListener("pageshow", restore);
    const observer = new ResizeObserver(paint);
    for (const element of [rail, ...links]) {
      observer.observe(element);
    }

    return () => {
      observer.disconnect();
      window.navigation?.removeEventListener("navigate", navigate);
      window.removeEventListener("pageshow", restore);
    };
  }, [section]);

  return nav;
}
