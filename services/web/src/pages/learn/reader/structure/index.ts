import type { Chapter } from "./chapter";
import type { References } from "./sources";

export { passages } from "./answers";
export type { Chapter } from "./chapter";
export { outline } from "./outline";
export type { References } from "./sources";
export type Part = Chapter | References;
