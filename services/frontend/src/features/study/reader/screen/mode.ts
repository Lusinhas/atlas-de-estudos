import { useEffect, useState } from "react";
import { labels, type Mode, modeLink } from "~/features/study/reader/layout";

function selected(url: URL): Mode {
  const value = url.searchParams.get("modo") ?? "teoria";
  return Object.hasOwn(labels, value) ? (value as Mode) : "teoria";
}

export function useReaderMode(initial: URL, path: string) {
  const [mode, update] = useState(() => selected(initial));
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

  return { mode, change };
}
