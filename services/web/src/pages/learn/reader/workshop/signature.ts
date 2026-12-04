import { exerciseKey } from "../practice/key";
import { type Chapter, passages } from "../structure";

export function exerciseSignature(chapter: Chapter) {
  const feedback = passages(chapter).find((part) => part.solution);
  const prompt = feedback ? chapter.blocks.slice(0, feedback.offset) : chapter.blocks;

  return exerciseKey("", "", prompt);
}
