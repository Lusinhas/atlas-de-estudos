import { useLayoutEffect, useRef } from "react";
import { SelectionRail } from "./indicator";

export function useRail(selected: string, pending?: string) {
  const rail = useRef<HTMLDivElement>(null);
  const indicator = useRef<SelectionRail | null>(null);

  useLayoutEffect(() => {
    if (!rail.current) {
      return;
    }

    const selection = new SelectionRail(rail.current);
    indicator.current = selection;

    return () => {
      selection.dispose();
      indicator.current = null;
    };
  }, []);

  useLayoutEffect(() => {
    indicator.current?.select(selected, pending);
  }, [selected, pending]);

  return rail;
}
