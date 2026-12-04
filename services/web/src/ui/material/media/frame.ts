import type { QuestionDetailDto } from "@atlas/core";
import { createContext } from "react";

export const InsideFigure = createContext(false);
export const FigurePreview = createContext(false);
export const QuestionFigureExam = createContext<QuestionDetailDto["exam"] | null>(null);
