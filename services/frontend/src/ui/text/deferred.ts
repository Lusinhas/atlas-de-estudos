import { lazy } from "react";

export const Markdown = lazy(() => import("./markdown"));
export const Formula = lazy(() =>
  import("./formats").then(({ Formula }) => ({ default: Formula })),
);
