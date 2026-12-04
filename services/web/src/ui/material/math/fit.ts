import { useLayoutEffect, useRef } from "react";

export function useFormulaFit() {
  const frame = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const box = frame.current;
    const ink = box?.querySelector<HTMLElement>(".katex-html");

    if (!box || !ink) {
      return;
    }

    let live = true;
    let width = -1;

    function fit(force = false) {
      if (!live || !box || !ink || !box.isConnected || !box.clientWidth) {
        return;
      }

      if (
        width === box.clientWidth &&
        !force &&
        ink.getBoundingClientRect().width <= width - 1
      ) {
        return;
      }

      width = box.clientWidth;
      box.style.setProperty("--math-ratio", "1");
      const natural = ink.getBoundingClientRect().width;

      if (natural > width) {
        let ratio = (width - 2) / natural;

        for (let attempt = 0; attempt < 4; attempt += 1) {
          box.style.setProperty("--math-ratio", String(ratio));
          const painted = ink.getBoundingClientRect().width;

          if (painted <= width - 1) {
            break;
          }

          ratio *= ((width - 4) / painted) * 0.985;
        }
      }
    }

    const resize = () => fit();
    const observer =
      typeof ResizeObserver === "function" ? new ResizeObserver(resize) : null;
    fit();
    observer?.observe(box);
    observer?.observe(ink);
    window.addEventListener("resize", resize);
    void document.fonts.ready.then(() => fit(true));

    return () => {
      live = false;
      observer?.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, []);

  return frame;
}
