import { useLayoutEffect, useRef } from "react";
import { paintTabs } from "~/ui/tabs";

export function useTabIndicator() {
  const nav = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (nav.current) {
      return paintTabs(nav.current);
    }
  }, []);

  return nav;
}
