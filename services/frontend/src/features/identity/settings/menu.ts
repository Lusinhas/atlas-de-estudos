import type { SettingsGroup, SettingsMenu } from "~/ui/settings";
import { accountGroup } from "./links";

interface Viewer {
  editorial?: boolean;
}

export function accountMenu(
  viewer: Viewer | undefined,
  staff: readonly SettingsGroup[],
): SettingsMenu {
  const groups = viewer?.editorial ? [accountGroup, ...staff] : [accountGroup];

  return {
    label: "Configurações da conta",
    groups,
  };
}
