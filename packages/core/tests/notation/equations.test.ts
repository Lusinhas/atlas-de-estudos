import { expect, test } from "bun:test";
import { formatStudyTables } from "@atlas/core/notation";
import type { LessonStudyDto } from "../../src/contracts/reading";

test("guias recuperam TeX de equações e passos de leituras antigas", () => {
  const raw = String.raw`\frac{1}{2}`;
  const incomplete = String.raw`\\(x+1`;
  const study: LessonStudyDto = {
    examples: [],
    guided: null,
    concept: null,
    unit: null,
    formulaGuide: {
      idea: "",
      equations: [String.raw`\\[\\frac{1}{2}\\]`, raw, incomplete],
      symbols: [],
      notes: [],
      example: {
        prompt: "",
        method: "",
        steps: [String.raw`\\(x+1\\)`, String.raw`\(x+2\)`],
        notes: [],
        answer: "",
      },
    },
  };

  const guide = formatStudyTables(study, (text) => text).formulaGuide;

  expect(guide?.equations).toEqual([raw, raw, incomplete]);
  expect(guide?.example?.steps).toEqual(["x+1", "x+2"]);
});
