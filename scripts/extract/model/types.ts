export type Box = [number, number, number, number];
export type Columns = "auto" | "one" | "two";
export type Kind = "auto" | "objective" | "written" | "sum";

export interface Line {
  page: number;
  box: Box;
  text: string;
  rich: string;
  block: number;
  column: number;
}

export interface Page {
  number: number;
  width: number;
  height: number;
  lines: Line[];
  graphics: Box[];
  images?: Box[];
  ocr?: boolean;
  scan?: boolean;
}

export interface Extracted {
  ambiguousNumber?: true;
  number: number;
  label: string;
  context: Line[];
  statement: Line[];
  choices: { letter: string; lines: Line[] }[];
  parts: { label: string; lines: Line[] }[];
  issues: string[];
}
