import type { LessonStudyDto } from "../../../contracts/reading";
import { rawEquation } from "./equations";

type Pair = [string, string];
type Format = (text: string) => string;

export function formatStudyTables(
  study: LessonStudyDto,
  format: Format,
): LessonStudyDto {
  const { guided, formulaGuide, formulaRelation, unit } = study;
  const result = { ...study };

  if (guided) {
    const steps = guided.steps.map((step) => ({
      ...step,
      rows: pairs(step.rows, format, format),
    }));
    result.guided = { ...guided, steps };
  }

  if (formulaGuide) {
    result.formulaGuide = {
      ...formulaGuide,
      equations: formulaGuide.equations.map(rawEquation),
      symbols: pairs(formulaGuide.symbols, format),
      ...(formulaGuide.example && {
        example: {
          ...formulaGuide.example,
          steps: formulaGuide.example.steps.map(rawEquation),
        },
      }),
    };
  }

  if (formulaRelation) {
    result.formulaRelation = {
      ...formulaRelation,
      terms: pairs(formulaRelation.terms, format),
    };
  }

  if (unit) {
    result.unit = { ...unit, terms: pairs(unit.terms, format, format) };
  }

  return result;
}

function pairs(values: Pair[], description: Format, label?: Format): Pair[] {
  return values.map(([name, meaning]) => [
    label ? label(name) : name,
    description(meaning),
  ]);
}
