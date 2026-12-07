import type { Block } from "~/features/reading/publication";
import type { Chapter } from "./chapters";
import {
  asksQuestion,
  calloutExample,
  commentedPrompt,
  type Lane,
  questionChapter,
  titleLane,
} from "./lanes";

type Origin = Pick<Chapter, "id" | "title">;

export class ChapterSorter {
  readonly lanes: Record<Lane, Chapter[]> = { theory: [], examples: [], exercises: [] };
  private chapter: Chapter = { id: "abertura", title: "Como aplicar", blocks: [] };
  private active: Lane = "theory";
  private parent: Lane = "theory";
  private group = 0;
  private readonly keyed = new Map<string, Chapter>();

  constructor() {
    this.lanes.theory.push(this.chapter);
  }

  add(block: Block, index: number, following?: Block) {
    const mark = block.activity;

    if (mark) {
      const key = mark.appendTo ?? mark.id;
      const title = mark.title ?? this.chapter.title;
      const lane = mark.kind === "exercise" ? "exercises" : "examples";
      this.append(key, { id: key, title }, lane, block);

      if (!block.retain) {
        return 0;
      }
    }

    if (calloutExample(block, this.active)) {
      const { id, title } = this.chapter;
      this.append(`callout:${id}`, { id, title }, "examples", block);
    } else if (block.type === "heading") {
      this.open(block, index);
    } else if (asksQuestion(block, this.chapter, this.active)) {
      return this.question(block, index, following);
    } else {
      this.chapter.blocks.push(block);
    }

    return 0;
  }

  private append(key: string, origin: Origin, lane: Lane, block: Block) {
    let entry = this.keyed.get(key);

    if (!entry) {
      entry = { ...origin, blocks: [] };
      this.keyed.set(key, entry);
      this.lanes[lane].push(entry);
    }

    entry.blocks.push(block);
  }

  private open(block: Block, index: number) {
    const title = block.text ?? "";
    const level = block.level ?? 3;
    const lane = titleLane(title) ?? (level > 3 ? this.parent : "theory");

    if (level <= 3) {
      this.parent = lane;
    }

    if (level === 2 || (lane === "theory" && this.active !== "theory")) {
      this.group = index;
    }

    const id = block.id ?? `secao-${index}`;
    this.chapter = { id, title, blocks: [], level, group: this.group };
    this.active = lane;
    this.lanes[lane].push(this.chapter);
  }

  private question(block: Block, index: number, following?: Block) {
    const example = this.active === "examples";
    const task = questionChapter(block, index, this.chapter, example);
    const prompt = commentedPrompt(this.chapter, following);

    if (prompt) {
      this.chapter.blocks.unshift(...prompt);
    }

    this.lanes.exercises.push(task);
    this.chapter = task;
    this.active = "exercises";

    return prompt ? 1 : 0;
  }
}
