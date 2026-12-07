import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { type Mode, modeLink } from "~/features/reading/layout";
import { motionDuration, motionEasing } from "~/ui/interaction";

export type Change = (next: Mode, anchor?: string) => void;

function selected(url: URL, modes: readonly Mode[]): Mode {
  const value = url.searchParams.get("modo") ?? "teoria";
  return modes.find((mode) => mode === value) ?? "teoria";
}

export function useReaderMode(initial: URL, path: string, modes: readonly Mode[]) {
  const [requested, update] = useState(() => selected(initial, modes));
  const mode = modes.includes(requested) ? requested : "teoria";
  const panel = useRef<HTMLDivElement>(null);
  const previous = useRef(mode);
  const anchor = useRef<string>(undefined);

  useLayoutEffect(() => {
    const from = previous.current;
    previous.current = mode;
    const surface = panel.current;
    const target = anchor.current;
    anchor.current = undefined;

    if (target) {
      reveal(target);
    }

    if (!surface || from === mode || !moving()) {
      return;
    }

    const arrival = slide(surface, modes.indexOf(mode) > modes.indexOf(from));

    return () => arrival?.cancel();
  }, [mode, modes]);

  useEffect(() => {
    const restore = () => update(selected(new URL(location.href), modes));
    window.addEventListener("popstate", restore);

    return () => window.removeEventListener("popstate", restore);
  }, [modes]);

  const change: Change = (next, target) => {
    if (next === mode && !target) {
      return;
    }

    history.pushState(null, "", modeLink(path, next) + (target ? `#${target}` : ""));

    if (next === mode && target) {
      reveal(target);
      return;
    }

    anchor.current = target;
    update(next);
  };

  return { mode, change, panel };
}

function reveal(id: string) {
  const target = document.getElementById(id);
  const action = target?.querySelector<HTMLElement>("button:not([disabled]), a[href]");

  target?.scrollIntoView({ block: "start", behavior: moving() ? "smooth" : "instant" });
  action?.focus({ preventScroll: true });
}

function moving() {
  return matchMedia("(prefers-reduced-motion: no-preference)").matches;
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

  return surface.animate(
    [
      { transform: `translateX(${offset}px)`, opacity: 0 },
      { transform: "translateX(0)", opacity: 1 },
    ],
    {
      duration: motionDuration("--duration-page", 280),
      easing: motionEasing("--ease-out", "ease-out"),
    },
  );
}
