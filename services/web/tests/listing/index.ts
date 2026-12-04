import type { QuestionListItemDto } from "@atlas/core";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";

import { QuestionCard } from "../../src/pages/practice/questions/card";
import { question } from "../bank";

export function renderQuestionCard(fields: Partial<QuestionListItemDto>) {
  return renderToStaticMarkup(
    createElement(
      MemoryRouter,
      {},
      createElement(QuestionCard, { item: { ...question, ...fields } }),
    ),
  );
}
