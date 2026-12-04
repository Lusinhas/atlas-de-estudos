import { mountNotebook } from "@atlas/notebook";
import { useEffect } from "react";

export function NotebookRuntime() {
  useEffect(() => {
    let stop: (() => void) | undefined;

    function start() {
      try {
        stop = mountNotebook();
        window.removeEventListener("online", start);
      } catch {
        window.addEventListener("online", start);
      }
    }

    start();

    return () => {
      window.removeEventListener("online", start);
      stop?.();
    };
  }, []);

  return null;
}
