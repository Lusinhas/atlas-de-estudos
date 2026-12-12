import { useEffect, useState } from "react";

export interface ReadState {
  current?: string;
  read: ReadonlySet<string>;
}

interface Spot {
  current?: string;
  furthest: number;
}

type Listener = (event: Event) => void;

const scrollKeys = new Set([
  "ArrowDown",
  "ArrowUp",
  "PageDown",
  "PageUp",
  "Home",
  "End",
  " ",
]);

export function useReadState(ids: readonly string[], complete: boolean): ReadState {
  const [spot, setSpot] = useState<Spot>({ furthest: -1 });

  useEffect(() => {
    setSpot({ furthest: -1 });

    return watch(ids, (next) => setSpot((previous) => advance(previous, next)));
  }, [ids]);

  const reached = complete ? ids.length - 1 : spot.furthest;

  return { current: spot.current, read: new Set(ids.slice(0, reached + 1)) };
}

function watch(ids: readonly string[], report: (spot: Spot) => void) {
  let frame = 0;
  let chosen = target(ids);
  const measure = () => {
    frame = 0;
    report(chosen ? { ...locate(ids), current: chosen } : locate(ids));
  };
  const schedule = () => {
    frame ||= requestAnimationFrame(measure);
  };
  const follow = () => {
    chosen = target(ids);
    schedule();
  };
  const release = (event: Event) => {
    if (!(event instanceof KeyboardEvent) || scrollKeys.has(event.key)) {
      chosen = undefined;
      schedule();
    }
  };
  const unbind = bind([
    ["scroll", schedule],
    ["resize", schedule],
    ["hashchange", follow],
    ["wheel", release],
    ["touchmove", release],
    ["keydown", release],
  ]);

  measure();

  return () => {
    cancelAnimationFrame(frame);
    unbind();
  };
}

function bind(events: [string, Listener][]) {
  for (const [name, listener] of events) {
    addEventListener(name, listener, { passive: true });
  }

  return () => {
    for (const [name, listener] of events) {
      removeEventListener(name, listener);
    }
  };
}

function target(ids: readonly string[]) {
  const id = decodeURIComponent(location.hash.slice(1));

  return ids.includes(id) ? id : undefined;
}

function advance(previous: Spot, next: Spot): Spot {
  const furthest = Math.max(previous.furthest, next.furthest);

  if (previous.current === next.current && previous.furthest === furthest) {
    return previous;
  }

  return { current: next.current, furthest };
}

function locate(ids: readonly string[]): Spot {
  const targets = ids.flatMap((id) => document.getElementById(id) ?? []);

  if (!targets.length) {
    return { furthest: -1 };
  }

  if (ended()) {
    return { current: targets.at(-1)?.id, furthest: ids.length - 1 };
  }

  const line = threshold();
  const passed = targets.filter((target) => target.getBoundingClientRect().top <= line);
  const current = (passed.at(-1) ?? targets[0])?.id;

  return { current, furthest: current ? ids.indexOf(current) - 1 : -1 };
}

function ended() {
  const page = document.documentElement;
  const scrollable = page.scrollHeight > innerHeight + 2;

  return scrollable && scrollY > 0 && innerHeight + scrollY >= page.scrollHeight - 2;
}

function threshold() {
  const padding = getComputedStyle(document.documentElement).scrollPaddingTop;

  return (Number.parseFloat(padding) || 0) + 24;
}
