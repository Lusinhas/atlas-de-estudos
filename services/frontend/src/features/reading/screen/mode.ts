import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { type Mode, modeLink } from "~/features/reading/layout";

function selected(url: URL, modes: readonly Mode[]): Mode {
  const value = url.searchParams.get("modo") ?? "teoria";
  return modes.find((mode) => mode === value) ?? "teoria";
}

export function useReaderMode(initial: URL, path: string, modes: readonly Mode[]) {
  const [requested, update] = useState(() => selected(initial, modes));
  const mode = modes.includes(requested) ? requested : "teoria";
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

    const forward = modes.indexOf(mode) > modes.indexOf(from);
    const arrival = slide(surface, forward);

    return () => arrival?.cancel();
  }, [mode, modes]);

  useEffect(() => {
    const restore = () => update(selected(new URL(location.href), modes));
    window.addEventListener("popstate", restore);

    return () => window.removeEventListener("popstate", restore);
  }, [modes]);

  function change(next: Mode) {
    if (next === mode) {
      return;
    }

    history.pushState(null, "", modeLink(path, next));
    update(next);
  }

  return { mode, change, panel };
}

function slide(surface: HTMLElement, forward: boolean) {
  const bounds = surface.getBoundingClientRect();
  const space = forward
    ? document.documentElement.clientWidth - bounds.right
    : bounds.left;
  const distance = Math.min(Math.max(16, Math.round(bounds.width * 0.035)), space);

  if (distance <= 0) {
    return;
  }

  const offset = forward ? distance : -distance;
  const tokens = getComputedStyle(document.documentElement);

  return surface.animate(
    [
      { transform: `translateX(${offset}px)`, opacity: 0 },
      { transform: "translateX(0)", opacity: 1 },
    ],
    {
      duration: milliseconds(tokens.getPropertyValue("--duration-page")),
      easing: tokens.getPropertyValue("--ease-out").trim() || "ease-out",
    },
  );
}

function milliseconds(token: string) {
  const value = Number.parseFloat(token);
  const scale = token.trim().endsWith("ms") ? 1 : 1000;

  return Number.isFinite(value) ? value * scale : 0;
}
