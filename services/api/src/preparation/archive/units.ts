import { join } from "node:path";
import { read } from "../source";
import { type Extension, extensions, laboratories, type Unit, units } from "./schemas";

export class Units {
  private constructor(
    readonly summaries: Unit[],
    private readonly additions: Extension[],
    private readonly labs: Awaited<ReturnType<typeof laboratories.parse>>,
    private readonly links: Map<string, string>,
  ) {}

  static async load(root: string) {
    const summaries = await read(join(root, "resumos.json"), units);
    const additions = await read(join(root, "indice-ampliacoes.json"), extensions);
    const labs = await read(join(root, "laboratorios.json"), laboratories);
    const courses = await Bun.file(join(root, "..", "cursos.js")).text();
    const section = courses.match(/const unitLabs = \{([\s\S]*?)\n\};/u)?.[1];
    const links = new Map<string, string>();

    if (!section) {
      throw new Error("Mapa editorial de laboratórios ausente.");
    }

    for (const [, unit, id] of section.matchAll(/'([^']+)':\s*(\d+),/gu)) {
      if (unit && id && labs[id]) {
        links.set(unit, id);
      }
    }

    return new Units(summaries, additions, labs, links);
  }

  ordered(unit: Unit) {
    const linked = this.additions.filter(
      (item) =>
        item.subject === unit.subject &&
        item.unit === unit.unit &&
        item.track === "discursivas",
    );

    return unit.topics.flatMap((topic) => [
      topic.chapter,
      ...linked
        .filter((item) => item.afterChapter === topic.chapter)
        .map((item) => item.title),
    ]);
  }

  guide(unit: string) {
    const id = this.links.get(unit);

    return id ? (this.labs[id] ?? null) : null;
  }
}
