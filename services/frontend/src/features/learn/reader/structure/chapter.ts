import type { ContentBlock, FractionModelDto, HeadingBlock } from "@atlas/core";
import { reviewTarget } from "../review/links";
import type { Activity } from "../workshop/labels";

export interface Chapter {
  kind: "chapter";
  id: string;
  title?: string;
  exampleTitle?: string;
  exerciseTitle?: string;
  activity?: Activity;
  aliases?: string[];
  appendTo?: string;
  contextMode?: "exemplos";
  reading?: "opening" | "topic";
  level: number;
  style: "theory" | "example" | "exercise";
  answerKey?: string;
  sourceMarker?: true;
  anchor?: string;
  companionOf?: string;
  theoryAnchor?: string;
  feedbackLabel?: string;
  fractionModel?: FractionModelDto;
  solutionFrom?: number;
  blocks: ContentBlock[];
}

export class Headings {
  private readonly levels: number[] = [];
  private readonly used: Set<string>;

  constructor(blocks: ContentBlock[]) {
    this.used = new Set(
      blocks.flatMap((block) =>
        block.type === "heading" && block.id ? [block.id] : [],
      ),
    );
  }

  introduce(title: string) {
    const id = this.available("resumo-da-aula");
    const heading: HeadingBlock = { type: "heading", id, text: title, level: 2 };

    return this.open(0, heading, "opening");
  }

  open(offset: number, heading?: HeadingBlock, reading?: Chapter["reading"]): Chapter {
    const id = heading?.id || this.available(`aula-secao-${offset + 1}`);
    const level = this.level(heading);
    const anchor = heading && reviewTarget(heading.text)?.anchor;
    const exampleTitle =
      heading?.level === 2
        ? /^Exemplo resolvido\s+·\s+(\S.*)$/iu.exec(heading.text.trim())?.[1]
        : undefined;
    const exerciseTitle =
      heading?.level === 2
        ? /^Exercício\s+·\s+(\S.*)$/iu.exec(heading.text.trim())?.[1]
        : undefined;
    const chapter: Chapter = {
      kind: "chapter",
      id,
      level,
      reading,
      title: heading?.text,
      exampleTitle,
      exerciseTitle,
      answerKey: heading?.id,
      style: exampleTitle
        ? "example"
        : exerciseTitle
          ? "exercise"
          : reading
            ? "theory"
            : chapterStyle(heading?.text),
      blocks: [],
    };

    if (anchor && !this.used.has(anchor)) {
      this.used.add(anchor);
      chapter.anchor = anchor;
    }

    return chapter;
  }

  private available(base: string) {
    let id = base;

    while (this.used.has(id)) {
      id += "-leitura";
    }

    this.used.add(id);

    return id;
  }

  private level(heading?: HeadingBlock) {
    if (heading) {
      while (this.levels.length && (this.levels.at(-1) ?? 0) >= heading.level) {
        this.levels.pop();
      }

      this.levels.push(heading.level);
    }

    return Math.min(4, this.levels.length + 1);
  }
}

function chapterStyle(title?: string): Chapter["style"] {
  if (/^(Exemplo|Exemplo resolvido|Exemplo passo a passo)$/i.test(title ?? "")) {
    return "example";
  }

  if (/^(Problema de aprofundamento|Exercício da aula|Sua vez)$/i.test(title ?? "")) {
    return "exercise";
  }

  return "theory";
}
