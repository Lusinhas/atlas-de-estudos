import { contentSchema, plainTextFromBlocks } from "@atlas/core";
import { references } from "../../../../media/references";
import { invalid, isRow, type Row } from "../../../../runtime";
import type { Entries } from "../../archive";
import { packageJson } from "../../catalog/format/manifest";
import { type ExampleEdit, parseExamples } from "../examples/input";
import { lessonBases } from "./bases";
import { validateKey } from "./identity";
import { knownFields, type Window, window } from "./validation";

export interface LessonEdit {
  sourceKey: string;
  before: string;
  previous?: string;
  content: unknown[];
  introduction?: Window;
  bankExamples?: ExampleEdit;
  search: string;
}

const path = "content/lessons.json";

export function readEdits(files: Entries, header: Row) {
  if (
    header.lessonEdits !== 1 ||
    header.volume !== undefined ||
    !isRow(header.files) ||
    header.files.lessons !== path ||
    Object.keys(header.files).length !== 1 ||
    files.size !== 2
  ) {
    invalid("Manifesto de revisão de aulas inválido.");
  }

  const data = packageJson(files, path);
  files.clear();

  if (!Array.isArray(data) || !data.length || data.length > 2000) {
    invalid("O pacote deve conter entre uma e 2.000 revisões de aula.");
  }

  const keys = new Set<string>();
  const media = new Set<string>();
  const edits = data.map((row) => readLesson(row, keys, media));
  const bases = lessonBases(header.lessonBases, keys);

  return { edits, bases, media: [...media] };
}

function readLesson(value: unknown, keys: Set<string>, media: Set<string>): LessonEdit {
  const row = validateKey(value, keys);

  const result = contentSchema.safeParse(row.content);

  if (
    !result.success ||
    !Array.isArray(row.content) ||
    !result.data.length ||
    !knownFields(row.content, result.data)
  ) {
    invalid(`Conteúdo de aula inválido: ${row.sourceKey}.`);
  }

  keys.add(row.sourceKey);

  for (const value of references(result.data)) {
    media.add(value);
  }

  return {
    sourceKey: row.sourceKey,
    before: row.before,
    previous: row.previous,
    content: row.content,
    introduction: window(row.introduction),
    bankExamples: parseExamples(row.bankExamples),
    search: plainTextFromBlocks(result.data),
  };
}
