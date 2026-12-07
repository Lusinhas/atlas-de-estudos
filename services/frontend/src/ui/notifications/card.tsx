import { useEffect, useRef, useState } from "react";
import { Icon } from "~/ui/elements/icons";
import type { Notice } from "./notice";

const icons = { success: "check", error: "alert", info: "info" };
const displayTime = 6000;
interface Props {
  notice: Notice;
  leaving: boolean;
  close: () => void;
  finish: () => void;
}

export function Card({ notice, leaving, close, finish }: Props) {
  const card = useRef<HTMLDivElement>(null);
  const previous = useRef<HTMLElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!notice.message || leaving || hovered || focused) {
      return;
    }

    const timer = window.setTimeout(close, displayTime);
    return () => window.clearTimeout(timer);
  }, [notice, leaving, hovered, focused, close]);

  useEffect(() => {
    if (!leaving || !card.current) {
      return;
    }

    let cancelled = false;
    const animations = card.current.getAnimations();
    void Promise.allSettled(animations.map((animation) => animation.finished)).then(
      () => {
        if (!cancelled) {
          finish();
        }
      },
    );

    return () => {
      cancelled = true;
    };
  }, [leaving, finish]);

  function dismiss(button: HTMLButtonElement) {
    if (
      button.ownerDocument.activeElement === button &&
      previous.current?.isConnected
    ) {
      previous.current.focus({ preventScroll: true });
    }

    close();
  }

  return (
    <div
      ref={card}
      className="toast-card"
      data-tone={notice.tone}
      data-closing={leaving || undefined}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") {
          setHovered(true);
        }
      }}
      onPointerLeave={() => setHovered(false)}
    >
      <span className="toast-mark">
        <Icon name={icons[notice.tone]} size={16} />
      </span>
      <p aria-hidden="true">{notice.message}</p>
      <button
        type="button"
        className="toast-close"
        aria-label="Fechar aviso"
        onFocus={({ relatedTarget }) => {
          setFocused(true);
          previous.current =
            relatedTarget instanceof HTMLElement ? relatedTarget : null;
        }}
        onBlur={() => setFocused(false)}
        onClick={(event) => dismiss(event.currentTarget)}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            dismiss(event.currentTarget);
          }
        }}
      >
        <Icon name="close" size={16} />
      </button>
    </div>
  );
}
