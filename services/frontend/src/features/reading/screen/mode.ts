import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { labels, type Mode, modeLink } from "~/features/reading/layout";

function selected(url: URL): Mode {
  const value = url.searchParams.get("modo") ?? "teoria";
  return Object.hasOwn(labels, value) ? (value as Mode) : "teoria";
}

export function useReaderMode(initial: URL, path: string) {
  const [mode, update] = useState(() => selected(initial));
  const panel = useRef<HTMLDivElement>(null);
  const previous = useRef(mode);

  useLayoutEffect(() => {
    const from = previous.current;
    previous.current = mode;
    const surface = panel.current;

    if (
      !surface ||
      from === mode ||
      !matchMedia("(prefers-reduced-motion: no-preference)").matches
    ) {
      return;
    }

    const order = Object.keys(labels);
    const width = surface.getBoundingClientRect().width;
    const distance = Math.max(16, Math.round(width * 0.035));
    const offset = order.indexOf(mode) > order.indexOf(from) ? distance : -distance;
    const arrival = surface.animate(
      [{ transform: `translateX(${offset}px)` }, { transform: "translateX(0)" }],
      { duration: 230, easing: "cubic-bezier(0.22, 0.78, 0.28, 1)" },
    );

    return () => arrival.cancel();
  }, [mode]);

  useEffect(() => {
    const restore = () => update(selected(new URL(location.href)));
    window.addEventListener("popstate", restore);

    return () => window.removeEventListener("popstate", restore);
  }, []);
  function change(next: Mode) {
    if (next === mode) {
      return;
    }

    history.pushState(null, "", modeLink(path, next));
    update(next);
  }

  return { mode, change, panel };
}
