import type { Row } from "../../runtime";
import { withSourceCredit } from "../credits";
import { moveInstruction } from "./directions";
import { labelFigure } from "./figures";
import { positionTitle, writingInstructions } from "./materials";

export function questionReading(detail: Row) {
  const question = withSourceCredit(detail);
  let context = question.context;
  let statement = question.statement;

  if (Array.isArray(context)) {
    context = labelFigure(positionTitle(context));
  }

  if (Array.isArray(context) && Array.isArray(statement)) {
    ({ context, statement } = moveInstruction(context, statement));
  }

  if (question.kind === "redacao" && Array.isArray(statement)) {
    statement = writingInstructions(statement);
  }

  return { ...question, context, statement };
}

export function essayReading(essay: Row) {
  if (!Array.isArray(essay.context)) {
    return essay;
  }

  const context = writingInstructions(positionTitle(essay.context));

  return { ...essay, context };
}
