import { conflicts, type Name, type Row } from "../../content";

const alternates: Partial<Record<Name, string[][]>> = {
  assets: [["source_path"]],
  exams: [["institution_id", "year", "phase", "booklet"]],
  lessons: [["slug"]],
  essay_prompts: [["slug"]],
  essay_models: [["slug"]],
  essay_repertoires: [["slug"]],
  training_items: [["stage_id", "position"]],
};

export class IdentityRules {
  readonly columns: string[];
  readonly collisions: string[];
  private readonly keys: { columns: readonly string[]; seen: Set<string> }[];

  constructor(readonly name: Name) {
    const natural: readonly string[] = conflicts[name];
    const alternate = alternates[name] ?? [];
    const keys = [natural, ...alternate];

    if (name !== "course_lessons" && !natural.includes("id")) {
      keys.unshift(["id"]);
    }

    this.columns = [...new Set(keys.flat())];
    this.keys = keys.map((columns) => ({ columns, seen: new Set() }));
    this.collisions = this.predicates(natural, alternate);
  }

  validate(row: Row) {
    for (const { columns, seen } of this.keys) {
      const parts = columns.map((column) => row[column]);

      if (parts.some((part) => part == null)) {
        continue;
      }

      const key = JSON.stringify(parts);

      if (seen.has(key)) {
        throw new Error(`Chave repetida em ${this.name} (${columns.join(", ")}).`);
      }

      seen.add(key);
    }
  }

  private predicates(natural: readonly string[], alternate: string[][]) {
    if (this.name === "course_lessons") {
      return [];
    }

    const predicates = alternate.map(otherId);

    if (!natural.includes("id")) {
      const different = natural.map((key) => `t.${key} IS NOT i.${key}`).join(" OR ");
      predicates.push(`t.id=i.id AND (${different})`);

      if (this.name !== "institutions") {
        predicates.push(otherId(natural));
      }
    }

    return predicates;
  }
}

function otherId(keys: readonly string[]) {
  const same = keys.map((key) => `t.${key}=i.${key}`).join(" AND ");

  return same + " AND t.id<>i.id";
}
