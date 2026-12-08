import { watchMotion } from "./motion";
import { watchTheme } from "./theme";

export { Appearance, MotionToggle, ThemeChoice } from "./panel";
export * from "./preference";

export function watchAppearance() {
  const root = document.documentElement;

  watchTheme(root);
  watchMotion(root);
}
