import { editorMenu, staffGroups } from "~/features/editor/navigation";
import { accountMenu } from "~/features/identity/settings";
import { notebookMenu } from "~/features/notebook/layout";
import type { SettingsMenu } from "~/ui/settings";
import type { Snapshot } from "./request";

type Student = Snapshot["student"];
type Builder = (
  path: string,
  student: Student,
  data?: unknown,
) => SettingsMenu | undefined;

const builders: readonly (readonly [prefix: string, build: Builder])[] = [
  ["/conta", (_, student, data) => accountMenu(student, staffGroups(data))],
  ["/admin", (_, student, data) => editorMenu(student, data)],
  ["/caderno", notebookMenu],
];

export function settingsMenu(path: string, student: Student, data?: unknown) {
  for (const [prefix, build] of builders) {
    if (path === prefix || path.startsWith(`${prefix}/`)) {
      return build(path, student, data);
    }
  }

  return undefined;
}
