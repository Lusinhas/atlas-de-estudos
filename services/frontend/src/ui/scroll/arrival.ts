import { afterMotion } from "~/ui/motion";

let settle: (() => void) | undefined;

export function depart() {
  settle?.();
  for (const box of document.querySelectorAll<HTMLElement>("[data-arrived]")) {
    delete box.dataset.arrived;
  }
}

export function arrive(target: HTMLElement, href: string) {
  const box = target.closest<HTMLElement>("[data-glide]");

  location.replace(href);

  if (box) {
    box.dataset.arrived = "";
    settle = afterMotion(box, () => delete box.dataset.arrived);
  }
}
