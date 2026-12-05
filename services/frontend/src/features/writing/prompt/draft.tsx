import type { MouseEvent } from "react";
import { useLocation } from "react-router";
import { WritingLink } from "@/ui/actions";

export function DraftLink() {
  const { pathname, search } = useLocation();

  return (
    <WritingLink
      to={{ pathname, search, hash: "#rascunho" }}
      preventScrollReset
      onClick={focusWriting}
    >
      Ir ao rascunho
    </WritingLink>
  );
}

function focusWriting(event: MouseEvent<HTMLAnchorElement>) {
  if (
    event.button ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey
  ) {
    return;
  }

  const field = document.querySelector<HTMLTextAreaElement>("textarea#rascunho");

  if (field) {
    field.focus({ preventScroll: true });
    requestAnimationFrame(() => field.scrollIntoView({ block: "start" }));
  }
}
