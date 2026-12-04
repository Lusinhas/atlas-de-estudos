import type { Insert } from "../../study/types";
import type { Chapter, References } from "../structure";

export type Role =
  | "method"
  | "theory"
  | "preface"
  | "review"
  | "opening"
  | "concept"
  | "example"
  | "exercise";

export interface Card {
  kind: "card";
  id: string;
  role: Role;
  chapters: Chapter[];
}

export type Surface = Card | References | Insert;
