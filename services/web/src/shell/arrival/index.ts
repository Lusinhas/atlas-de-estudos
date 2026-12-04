import { type RefObject, useLayoutEffect, useRef } from "react";

import { arrive } from "./visit";

export function useArrival(main: RefObject<HTMLElement | null>, key: string) {
  const initial = useRef<string | null>(key);

  useLayoutEffect(() => {
    if (key !== initial.current) {
      initial.current = null;
    }

    if (main.current && initial.current !== null) {
      return arrive(main.current);
    }
  }, [main, key]);
}
