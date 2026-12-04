import { ParagraphReading } from "../../src/archive/paragraphs";
import { digest } from "../../src/runtime";

export const paragraph = (text: string) => ({ type: "paragraph", role: "body", text });

export async function reading(text: string, ...cuts: number[]) {
  return new ParagraphReading({ [await digest(text)]: [text.length, ...cuts] });
}
