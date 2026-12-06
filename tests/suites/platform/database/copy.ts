import { constants } from "node:fs";
import { cp, mkdir } from "node:fs/promises";
import { join } from "node:path";

export async function copySchema(
  state: string,
  source = process.env.ATLAS_TEST_SCHEMA,
) {
  if (!source) {
    return false;
  }

  const root = join(state, "v3");
  await mkdir(root, { recursive: true });
  await cp(source, join(root, "d1"), {
    mode: constants.COPYFILE_FICLONE,
    recursive: true,
    force: false,
    errorOnExist: true,
  });

  return true;
}
