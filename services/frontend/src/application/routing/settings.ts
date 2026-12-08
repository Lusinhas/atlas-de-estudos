import { adminGroups, editorMenu } from "~/features/editor/navigation";
import { accountMenu } from "~/features/identity/account";
import type { SettingsMenu } from "~/ui/settings";
import type { Snapshot } from "./request";

type Student = Snapshot["student"];
type Builder = (path: string, student: Student) => SettingsMenu | undefined;

const builders: readonly (readonly [prefix: string, build: Builder])[] = [
  ["/conta", (_, student) => accountMenu(student, adminGroups(true))],
  ["/admin", (_, student) => editorMenu(student)],
];

export function settingsMenu(path: string, student: Student) {
  for (const [prefix, build] of builders) {
    if (path === prefix || path.startsWith(`${prefix}/`)) {
      return build(path, student);
    }
  }

  return undefined;
}
