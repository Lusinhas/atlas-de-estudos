import { contextOf } from "../practice/prompt";
import type { Chapter } from "../structure";

import { feedback, isBody, isQuestion } from "./feedback";

export function worked(chapter: Chapter): Chapter[] {
  if (chapter.title !== "Resolução comentada") {
    return [application(chapter)];
  }

  const [demonstration, check, ...content] = chapter.blocks;
  const example = content[0];

  if (isQuestion(example)) {
    content.shift();
  }

  const steps = content.pop();

  if (
    demonstration?.type !== "list" ||
    !demonstration.ordered ||
    !isQuestion(check) ||
    steps?.type !== "list" ||
    !steps.ordered ||
    !content.length ||
    !content.every(isBody)
  ) {
    return [chapter];
  }

  const blocks = isQuestion(example)
    ? [...contextOf(example), demonstration]
    : [demonstration];
  const prompt = contextOf(check);
  const practice = {
    ...chapter,
    id: `${chapter.id}-pratica`,
    style: "exercise" as const,
    title: "Primeiro exercício",
    level: Math.min(4, chapter.level + 1),
    companionOf: chapter.id,
    answerKey: chapter.answerKey ? `${chapter.answerKey}-pratica` : "first-practice",
    anchor: undefined,
    solutionFrom: prompt.length,
    blocks: [...prompt, ...feedback(steps, content)],
  };

  return [{ ...chapter, style: "example", blocks }, practice];
}

function application(chapter: Chapter): Chapter {
  const [question, reasoning, caution, ...rest] = chapter.blocks;

  if (
    chapter.style === "theory" &&
    isQuestion(question) &&
    reasoning?.type === "list" &&
    reasoning.ordered &&
    caution?.type === "callout" &&
    caution.tone === "warning" &&
    !rest.length
  ) {
    const prompt = contextOf(question);

    return {
      ...chapter,
      blocks: [...prompt, reasoning, caution],
      title: chapter.title ?? "Pratique",
      feedbackLabel: "Conferir resposta",
      style: "exercise",
      solutionFrom: prompt.length,
    };
  }

  if (chapter.solutionFrom !== undefined && isQuestion(question)) {
    return { ...chapter, style: "exercise" };
  }

  if (!chapter.title && (isQuestion(question) || chapter.style === "exercise")) {
    return { ...chapter, title: "Pratique" };
  }

  return chapter;
}
