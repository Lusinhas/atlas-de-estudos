import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useNavigate } from "react-router";

import { revealOption, useFinderFocus } from "../behavior";
import { useMatches } from "../catalog";

export function useFinder(initial: string) {
  const id = useId();
  const field = useRef<HTMLInputElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const navigate = useNavigate();
  const [value, setValue] = useState(initial);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(-1);
  const term = value.trim();
  const matches = useMatches(term, open);
  const show = useCallback(() => {
    setOpen(true);
  }, []);
  const dismiss = useCallback(() => {
    setOpen(false);
    setSelected(-1);
  }, []);

  useFinderFocus(field, form, show, dismiss, open);

  useEffect(() => {
    if (open && selected >= 0) {
      revealOption(`${id}-${selected}`);
    }
  }, [id, selected, open]);

  function change(next: string) {
    setValue(next);
    setSelected(-1);
    show();
  }

  function select(index: number) {
    setSelected(index);
    show();
  }

  function follow() {
    const match = matches.items[selected];

    if (match) {
      dismiss();
      void navigate(match.href);
    }
  }

  return {
    id,
    field,
    form,
    value,
    term,
    open,
    matches,
    selected,
    show,
    dismiss,
    change,
    select,
    follow,
  };
}
