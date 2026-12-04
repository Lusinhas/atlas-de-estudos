import { realpathSync } from "node:fs";
import type { ZodType } from "zod";
import * as formats from "../contracts";
import { assetPath, readText } from "../files";
import { readRows } from "./rows";

export type SourcePackage = ReturnType<typeof loadPackage>;
export type MediaPackage = ReturnType<typeof loadMedia>;

export function loadPackage(directory?: string) {
  return new PackageReader(directory).load();
}

export function loadMedia(directory?: string) {
  return new PackageReader(directory).media();
}

class PackageReader {
  private readonly root: string;
  private readonly manifest: ReturnType<typeof formats.manifest.parse>;

  constructor(root = process.env.CONTENT_SOURCE) {
    if (!root?.trim()) {
      throw new Error("Informe o diretório do pacote em CONTENT_SOURCE.");
    }

    this.root = realpathSync(root);
    const path = assetPath(this.root, "manifest.json");
    const document: unknown = JSON.parse(readText(path));
    this.manifest = formats.manifest.parse(document);
  }

  load() {
    return {
      ...this.media(),
      institutions: this.rows("institutions", formats.institution),
      subjects: this.rows("subjects", formats.subject),
      exams: this.rows("exams", formats.exam),
      questions: this.rows("questions", formats.question),
      courses: this.rows("courses", formats.course),
      modules: this.rows("modules", formats.module),
      lessons: this.rows("lessons", formats.lesson),
      courseLessons: this.rows("course-lessons", formats.courseLesson),
      prompts: this.rows("essay-prompts", formats.prompt),
      models: this.rows("essay-models", formats.model),
      repertoires: this.rows("essay-repertoires", formats.repertoire),
      tracks: this.rows("training-tracks", formats.track),
      stages: this.rows("training-stages", formats.stage),
      coverage: this.rows("question-coverage", formats.coverage),
    };
  }

  media() {
    const assets = this.rows("assets", formats.asset);
    formats.verifyMedia(assets, this.manifest.assets);

    return {
      root: this.root,
      manifest: this.manifest,
      assets,
    };
  }

  private rows<T>(name: string, schema: ZodType<T>): T[] {
    const filename = `${name}.ndjson`;
    const entry = this.manifest.files[filename];

    if (!entry) {
      throw new Error(`Arquivo ausente do manifesto: ${filename}`);
    }

    return readRows(assetPath(this.root, filename), entry, schema);
  }
}
