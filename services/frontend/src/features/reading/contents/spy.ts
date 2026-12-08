import { useEffect, useState } from "react";

export interface ReadState {
  current?: string;
  read: ReadonlySet<string>;
}

interface Spot {
  current?: string;
  furthest: number;
}

export function useReadState(ids: readonly string[], complete: boolean): ReadState {
  const [spot, setSpot] = useState<Spot>({ furthest: -1 });

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      setSpot((previous) => advance(previous, locate(ids)));
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(measure);
    };

    setSpot({ furthest: -1 });
    measure();
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);

    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
    };
  }, [ids]);

  const reached = complete ? ids.length - 1 : spot.furthest;

  return { current: spot.current, read: new Set(ids.slice(0, reached + 1)) };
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
