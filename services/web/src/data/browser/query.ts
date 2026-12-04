import { useLayoutEffect, useRef } from "react";

export function useQueryForm(
  search: string,
  observe?: (node: HTMLFormElement) => void,
) {
  const form = useRef<HTMLFormElement>(null);
  const previous = useRef(search);

  useLayoutEffect(() => {
    const node = form.current;

    if (!node) {
      return;
    }

    if (previous.current !== search) {
      previous.current = search;
      const query = new URLSearchParams(search);

      for (const field of node.elements) {
        if (field instanceof HTMLSelectElement) {
          field.value = field.dataset.selection ?? query.get(field.name) ?? "";
        } else if (field instanceof HTMLInputElement && field.type !== "hidden") {
          field.value = query.get(field.name) ?? "";
        }
      }
    }

    observe?.(node);
  }, [search, observe]);

  return form;
}
