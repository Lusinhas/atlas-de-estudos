import type { Row, Table } from "../../content/schema";
import { type Division, fields } from "../catalog";
import { acceptedParent, existingChild } from "./identity";
import { requireMedia } from "./media";
import { insertAfter } from "./order";
import { DivisionSeed } from "./seed";

export class DivisionArchive extends DivisionSeed {
  readonly accepted: Division[] = [];
  private readonly lessons: Row[];
  private readonly links: Row[];

  constructor(tables: Table[], catalog: Division[], include: boolean) {
    super();
    const rows = (name: string) => tables.find((t) => t.name === name)?.rows ?? [];
    this.lessons = rows("lessons");
    this.links = rows("course_lessons");

    for (const entry of catalog) {
      const [first, second] = entry.parts;
      const parent = this.lessons.find((r) => r.source_key === first.sourceKey);
      const module = rows("modules").find((r) => r.id === parent?.module_id);
      const course = rows("courses").find((r) => r.id === module?.course_id);

      if (!parent || course?.slug !== entry.course) {
        continue;
      }

      if (parent.id !== first.id || parent.slug !== first.slug) {
        throw new Error(`Identidade incompatível na divisão: ${first.sourceKey}`);
      }

      this.keep(first.id, second.id);
      this.protect(parent);
      this.rememberOrder(this.lessons, "module_id", parent.module_id);

      for (const link of this.links.filter((r) => r.lesson_id === parent.id)) {
        this.rememberOrder(this.links, "course_id", link.course_id);
      }

      this.project(entry, parent, include);
    }

    requireMedia(rows("assets"), this.accepted);
  }

  private project(entry: Division, parent: Row, include: boolean) {
    const [first, second] = entry.parts;
    const existing = existingChild(this.lessons, parent, second);

    if (existing) {
      this.protect(existing);
    }

    if (!include || !acceptedParent(entry, parent)) {
      return;
    }

    this.accepted.push(entry);
    Object.assign(parent, fields(first));
    const child = existing ?? {
      ...parent,
      ...fields(second),
      id: second.id,
      slug: second.slug,
      source_key: second.sourceKey,
      cover_asset_id: null,
    };

    if (!existing) {
      this.lessons.push(child);
      this.derive(child);
    }

    if (child.position === parent.position) {
      insertAfter(this.lessons, "module_id", "id", parent, child);
    }

    for (const link of this.links.filter((r) => r.lesson_id === parent.id)) {
      this.membership(link, second.id);
    }
  }

  private membership(parent: Row, id: string) {
    const existing = this.links.find(
      (row) => row.lesson_id === id && row.course_id === parent.course_id,
    );
    const child = existing ?? { ...parent, lesson_id: id };

    if (!existing) {
      this.links.push(child);
      this.derive(child);
    }

    if (parent.position === child.position) {
      insertAfter(this.links, "course_id", "lesson_id", parent, child);
    }
  }
}
