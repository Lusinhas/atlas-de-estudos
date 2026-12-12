import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { type Mode, modeLink } from "~/features/reader/modes";
import { motionDuration, motionEasing } from "~/ui/interaction";
import { reducedMotion, useAnimatedSize } from "~/ui/motion";

export type Change = (next: Mode, anchor?: string) => void;

interface Arrival {
  anchor?: string;
  focus: boolean;
}

export function useReaderMode(initial: URL, path: string, modes: readonly Mode[]) {
  const [requested, update] = useState(() => selected(initial, modes));
  const mode = modes.includes(requested) ? requested : "teoria";
  const body = useAnimatedSize<HTMLDivElement>(mode);
  const label = useRef<HTMLParagraphElement>(null);
  const previous = useRef(mode);
  const arrival = useRef<Arrival>(undefined);

  useLayoutEffect(() => {
    const from = previous.current;
    const target = arrival.current;

    previous.current = mode;
    arrival.current = undefined;

    if (from === mode) {
      return;
    }

    settle(target, label.current);

    const motion = body.current && slide(body.current, modes, from, mode);

    return () => motion?.cancel();
  }, [body, mode, modes]);

  useEffect(() => {
    const restore = () => update(selected(new URL(location.href), modes));
    window.addEventListener("popstate", restore);

    return () => window.removeEventListener("popstate", restore);
  }, [modes]);

  const change: Change = (next, anchor) => {
    if (next === mode && !anchor) {
      return;
    }

    history.pushState(null, "", modeLink(path, next) + (anchor ? `#${anchor}` : ""));

    if (next === mode && anchor) {
      reveal(anchor);
      return;
    }

    arrival.current = { anchor, focus: fromPanel() };
    update(next);
  };

  return { mode, change, body, label };
}

function selected(url: URL, modes: readonly Mode[]): Mode {
  const value = url.searchParams.get("modo") ?? "teoria";
  return modes.find((mode) => mode === value) ?? "teoria";
}

function settle(target: Arrival | undefined, label: HTMLElement | null) {
  if (target?.anchor) {
    reveal(target.anchor);
    return;
  }

  const panel = label?.closest<HTMLElement>(".st-stage");

  if (panel && panel.getBoundingClientRect().top < 0) {
    panel.scrollIntoView({ block: "start", behavior: moving() ? "smooth" : "instant" });
  }

  if (target?.focus) {
    label?.focus({ preventScroll: true });
  }
}

function fromPanel() {
  return !!document.activeElement?.closest(".st-stage");
}

function reveal(id: string) {
  const target = document.getElementById(id);
  const action = target?.querySelector<HTMLElement>("button:not([disabled]), a[href]");

  target?.scrollIntoView({ block: "start", behavior: moving() ? "smooth" : "instant" });
  action?.focus({ preventScroll: true });
}

function moving() {
  return !reducedMotion();
}

function slide(surface: HTMLElement, modes: readonly Mode[], from: Mode, to: Mode) {
  if (!moving()) {
    return undefined;
  }

  const forward = modes.indexOf(to) > modes.indexOf(from);
  const offset = forward ? 24 : -24;

  return surface.animate(
    [
      { transform: `translateX(${offset}px)`, opacity: 0 },
      { transform: "translateX(0)", opacity: 1 },
    ],
    {
      id: "atlas-reader",
      duration: motionDuration("--duration-page", 220),
      easing: motionEasing("--ease-out", "ease-out"),
    },
  );
}
