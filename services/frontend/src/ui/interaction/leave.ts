import { useLayoutEffect, useRef, useState } from "react";
import { motionDuration, motionEasing } from "./tokens";

export interface Entry<T> {
  key: string;
  item: T;
  leaving: boolean;
}

const id = "atlas-leave";

export function useLeaving<T, E extends HTMLElement = HTMLElement>(
  items: readonly T[],
  keyOf: (item: T) => string,
) {
  const list = useRef<E>(null);
  const shown = useRef<Entry<T>[]>([]);
  const [gone, setGone] = useState<ReadonlySet<string>>(() => new Set());
  const current = items.map((item) => ({ key: keyOf(item), item, leaving: false }));
  const entries = merge(current, shown.current, gone);

  useLayoutEffect(() => {
    shown.current = entries;
    const rows = list.current?.children;

    entries.forEach((entry, index) => {
      const node = rows?.[index];
      const left = () => setGone((done) => new Set(done).add(entry.key));

      if (!(node instanceof HTMLElement)) {
        if (entry.leaving) {
          left();
        }

        return;
      }

      if (entry.leaving) {
        leave(node, left);
      } else {
        restore(node);
      }
    });

    const keys = new Set(entries.map(({ key }) => key));
    setGone((done) => prune(done, keys));
  });

  return { list, entries };
}

function prune(done: ReadonlySet<string>, keys: Set<string>) {
  const kept = [...done].filter((key) => keys.has(key));

  return kept.length === done.size ? done : new Set(kept);
}

function merge<T>(
  current: Entry<T>[],
  previous: Entry<T>[],
  gone: ReadonlySet<string>,
) {
  const result = [...current];
  let anchor = -1;

  for (const entry of previous) {
    const at = result.findIndex(({ key }) => key === entry.key);

    if (at >= 0) {
      anchor = at;
    } else if (!gone.has(entry.key)) {
      anchor += 1;
      result.splice(anchor, 0, { ...entry, leaving: true });
    }
  }

  return result;
}

function leave(node: HTMLElement, done: () => void) {
  if (node.dataset.exiting !== undefined) {
    return;
  }

  node.dataset.exiting = "";
  node.inert = true;
  const duration = motionDuration("--duration-base", 180);

  if (duration <= 0 || typeof node.animate !== "function") {
    done();
    return;
  }

  const style = getComputedStyle(node);
  const motion = node.animate(
    [
      {
        opacity: style.opacity,
        height: `${node.offsetHeight}px`,
        paddingTop: style.paddingTop,
        paddingBottom: style.paddingBottom,
        marginTop: style.marginTop,
        marginBottom: style.marginBottom,
      },
      {
        opacity: 0,
        height: "0px",
        paddingTop: "0px",
        paddingBottom: "0px",
        marginTop: "0px",
        marginBottom: "0px",
      },
    ],
    { id, duration, easing: motionEasing("--ease-in", "ease-in"), fill: "forwards" },
  );

  node.style.overflow = "clip";
  void motion.finished.then(finish, finish);

  function finish() {
    if (node.dataset.exiting !== undefined) {
      done();
    }
  }
}

function restore(node: HTMLElement) {
  if (node.dataset.exiting === undefined) {
    return;
  }

  delete node.dataset.exiting;
  node.inert = false;
  node.style.removeProperty("overflow");

  for (const animation of node.getAnimations()) {
    if (animation.id === id) {
      animation.cancel();
    }
  }
}
