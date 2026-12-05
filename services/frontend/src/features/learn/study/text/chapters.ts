import { notation } from "@atlas/core/notation";
import type { Chapter } from "../../reader/structure";

export class WrittenText {
  private readonly passages: string[] = [];

  constructor(
    chapters: Chapter[],
    private readonly course?: string,
  ) {
    for (const chapter of chapters) {
      let run: string[] = [];

      for (const block of chapter.blocks) {
        if (block.type === "paragraph") {
          run.push(block.text);
        } else {
          if (run.length) {
            this.add(run.join(" "));
            run = [];
          }

          if (block.type === "callout") {
            this.add(block.text);
          } else if (block.type === "list") {
            for (const line of block.items) {
              this.add(line);
            }
          }
        }
      }

      if (run.length) {
        this.add(run.join(" "));
      }
    }
  }

  has(text: string) {
    const needle = this.normalized(text);

    return this.passages.some((passage) => passage.includes(needle));
  }

  add(text: string) {
    this.passages.push(this.normalized(text));
  }

  private normalized(text: string) {
    const marked = this.course ? notation(text, this.course) : text;
    const line = marked.replace(/\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|\s+/gu, (part) =>
      part.startsWith("\\") ? part : " ",
    );

    return ` ${line.trim()} `;
  }
}
