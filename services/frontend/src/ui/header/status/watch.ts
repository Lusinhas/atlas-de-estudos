import { watchMotion } from "./motion";

export function watchConnection() {
  const root = document.documentElement;
  const update = () => root.toggleAttribute("data-offline", !navigator.onLine);

  update();
  window.addEventListener("online", update);
  window.addEventListener("offline", update);
  watchMotion(root);
}
