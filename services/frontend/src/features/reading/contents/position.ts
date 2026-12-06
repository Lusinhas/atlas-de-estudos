import { useEffect, useRef } from "react";

export function usePosition() {
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLElement>(null);

  useEffect(() => {
    const panel = menu.current;
    const button = trigger.current;

    if (!panel || !button || CSS.supports("top", "anchor(bottom)")) {
      return;
    }

    const position = () => {
      const bounds = button.getBoundingClientRect();
      const width = Math.min(384, innerWidth - 48);
      const height = Math.min(432, innerHeight * 0.56);
      const column = button.closest(".st-reading");
      const narrow = (column?.clientWidth ?? innerWidth) <= 768;
      const left = narrow ? bounds.left : bounds.right - width;
      const top = bounds.bottom + 6.4;
      const alternate = bounds.top - height - 6.4;
      const fitted =
        top + height <= innerHeight || alternate < 0
          ? Math.max(8, Math.min(top, innerHeight - height - 8))
          : alternate;

      panel.style.left = `${Math.max(12, Math.min(left, innerWidth - width - 12))}px`;
      panel.style.top = `${fitted}px`;
    };

    const follow = () => {
      if (panel.matches(":popover-open")) {
        position();
      }
    };

    panel.addEventListener("beforetoggle", position);
    window.addEventListener("resize", follow);
    window.addEventListener("scroll", follow, { passive: true });

    return () => {
      panel.removeEventListener("beforetoggle", position);
      window.removeEventListener("resize", follow);
      window.removeEventListener("scroll", follow);
    };
  }, []);

  return { trigger, menu };
}
