import type { SettingsGroup, SettingsMenu } from "~/ui/settings";
import { accountGroup } from "./links";

interface Viewer {
  name?: string;
  editorial?: boolean;
}

export function accountMenu(
  viewer: Viewer | undefined,
  staff: readonly SettingsGroup[],
): SettingsMenu {
  const groups = viewer?.editorial ? [accountGroup, ...staff] : [accountGroup];

  return {
    label: "Configurações da conta",
    context: viewer?.name,
    groups,
  };
}
