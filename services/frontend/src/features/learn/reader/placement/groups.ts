import type { ContentBlock } from "@atlas/core";
import type { Chapter } from "../structure";
import { append, destination } from "./attach";
import { annotation, type Mark } from "./marks";

export function distribute(
  theory: Chapter[],
  examples: Chapter[],
  practice: Chapter[],
  source: Chapter[],
) {
  return new Activities(source).place(theory, examples, practice);
}

class Activities {
  private readonly order: Map<string, number>;
  private readonly groups = new Map<string, { mark: Mark; chapter: Chapter }>();

  constructor(source: Chapter[]) {
    this.order = new Map(source.map((chapter, i) => [chapter.id, i]));
  }

  place(theory: Chapter[], examples: Chapter[], practice: Chapter[]) {
    const reading = theory.flatMap((item) => this.extract(item));
    const worked = examples.flatMap((item) => this.extract(item));
    const exercises = practice.flatMap((item) => this.extract(item));

    for (const { mark, chapter } of this.groups.values()) {
      const targets = mark.kind === "exercise" ? exercises : worked;
      const target = targets.find(
        (item) =>
          item.id === mark.appendTo ||
          (mark.appendTo && item.answerKey === mark.appendTo),
      );

      if (target) {
        append(target, chapter);
      } else {
        targets.push(chapter);
      }
    }

    worked.sort((a, b) => (this.order.get(a.id) ?? 0) - (this.order.get(b.id) ?? 0));

    return { theory: reading, examples: worked, practice: exercises };
  }

  private extract(chapter: Chapter): Chapter[] {
    const blocks: ContentBlock[] = [];
    let first: Chapter | undefined;

    for (const [at, block] of chapter.blocks.entries()) {
      const mark = annotation(block, chapter, at);

      if (
        !mark ||
        chapter.id === mark.appendTo ||
        (chapter.style === mark.kind && chapter.id === mark.id)
      ) {
        blocks.push(block);
        continue;
      }

      if (mark.retain) {
        blocks.push(block);
      }

      const group = this.groups.get(mark.id) ?? { mark, chapter: destination(mark) };
      group.chapter.blocks.push(block);
      this.groups.set(mark.id, group);
      this.order.set(
        mark.id,
        this.order.get(mark.id) ?? this.order.get(chapter.id) ?? 0,
      );
      first ??= group.chapter;
    }

    if (first && !blocks.length) {
      const aliases = [chapter.id, chapter.anchor].filter(
        (id): id is string => !!id && id !== first.id,
      );
      first.aliases = [...(first.aliases ?? []), ...aliases];

      return [];
    }

    return [{ ...chapter, blocks }];
  }
}
