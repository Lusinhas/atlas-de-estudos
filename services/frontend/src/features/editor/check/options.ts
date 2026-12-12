import { useLayoutEffect, useRef, useState } from "react";
import { useAnimatedSize } from "~/ui/motion";
import { type CheckDraft, letters } from "./values";

function initial(draft: CheckDraft) {
  const items = letters.map((letter, key) => ({
    key,
    text: draft.choices.get(letter),
    correct: draft.answer === letter,
  }));

  return items.slice(0, Math.max(2, items.findLastIndex((item) => item.text) + 1));
}

export function useChoices(draft: CheckDraft) {
  const [items, setItems] = useState(() => initial(draft));
  const list = useAnimatedSize<HTMLOListElement>(items.length);
  const next = useRef(items.length);
  const focus = useRef<number | null>(null);

  useLayoutEffect(() => {
    if (focus.current !== null) {
      const index = Math.min(focus.current, items.length - 1);
      const row = list.current?.children[index];
      row?.querySelector("textarea")?.focus();
      focus.current = null;
    }
  }, [items.length, list]);

  function add() {
    focus.current = items.length;
    setItems([...items, { key: next.current++, text: "", correct: false }]);
  }

  function remove(index: number) {
    focus.current = index;
    setItems(items.filter((_, i) => i !== index));
  }

  return { add, items, list, remove };
}
