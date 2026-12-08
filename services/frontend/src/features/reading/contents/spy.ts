import { useEffect, useState } from "react";

export function useCurrent(ids: readonly string[]) {
  const [current, setCurrent] = useState<string>();

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      setCurrent(locate(ids));
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(measure);
    };

    measure();
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);

    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
    };
  }, [ids]);

  return current;
}

function locate(ids: readonly string[]) {
  const targets = ids.flatMap((id) => document.getElementById(id) ?? []);

  if (ended()) {
    return targets.at(-1)?.id;
  }

  const line = threshold();
  const passed = targets.filter((target) => target.getBoundingClientRect().top <= line);

  return (passed.at(-1) ?? targets[0])?.id;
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
