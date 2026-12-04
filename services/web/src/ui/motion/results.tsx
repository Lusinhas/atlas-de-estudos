import { type ReactNode, useLayoutEffect, useRef } from "react";
import { usePanelMotion } from "./panel";

export function FilterResults({
  selection,
  className,
  children,
  resizeOnInteraction = false,
}: {
  selection: string;
  className?: string;
  children: ReactNode;
  resizeOnInteraction?: boolean;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const previous = useRef(selection);
  const interactive = useRef(false);

  usePanelMotion(
    frame,
    body,
    true,
    240,
    interactive,
    "[data-leaving], [data-resizing]",
  );
  useLayoutEffect(() => {
    const content = body.current;

    if (previous.current === selection || !content) {
      return;
    }

    previous.current = selection;
    interactive.current = true;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");

    if (motion.matches || typeof content.animate !== "function") {
      return;
    }

    const animation = content.animate([{ opacity: 0.55 }, { opacity: 1 }], {
      duration: 220,
      easing: "ease-out",
    });
    const stop = () => animation.cancel();
    motion.addEventListener("change", stop);

    return () => {
      motion.removeEventListener("change", stop);
      stop();
    };
  }, [selection]);

  return (
    <div
      ref={frame}
      className="filteredResults"
      onClickCapture={
        resizeOnInteraction
          ? () => {
              interactive.current = true;
            }
          : undefined
      }
    >
      <div ref={body} className={className}>
        {children}
      </div>
    </div>
  );
}
