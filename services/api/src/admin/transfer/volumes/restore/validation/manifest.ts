import { invalid, isRow } from "../../../../../runtime";
import type { Entries } from "../../../archive";
import { packageJson } from "../../../catalog/format/manifest";
import { isCollection } from "../../catalog";
import { capacity } from "../../planning";

export function volumeContents(files: Entries, info: unknown) {
  if (
    !isRow(info) ||
    !isCollection(info.section) ||
    typeof info.number !== "number" ||
    !Number.isSafeInteger(info.number) ||
    info.number < 1 ||
    typeof info.revision !== "string" ||
    !/^[a-f0-9]{32}-\d+$/u.test(info.revision)
  ) {
    invalid("Identificação da parte inválida.");
  }

  const name = info.section;
  const rows = packageJson(files, `content/${name}.json`);

  if (
    !Array.isArray(rows) ||
    !rows.length ||
    rows.length > capacity(name) ||
    !rows.every(isRow) ||
    files.size !== 2 + (name === "assets" ? rows.length : 0)
  ) {
    invalid("Conteúdo da parte inválido.");
  }

  return { name, rows };
}
