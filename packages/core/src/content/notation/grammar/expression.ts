import { symbol, type Token, units } from "../scan/atoms";
import { Primary, type Value } from "./primary";

const operators: Record<string, [number, string]> = {
  "=": [1, "="],
  "<": [1, "<"],
  ">": [1, ">"],
  "≠": [1, "\\ne "],
  "≥": [1, "\\ge "],
  "≤": [1, "\\le "],
  "≈": [1, "\\approx "],
  "+": [2, "+"],
  "−": [2, "-"],
  "-": [2, "-"],
  "±": [2, "\\pm "],
  "*": [3, "\\cdot "],
  "×": [3, "\\times "],
  "·": [3, "\\cdot "],
  "÷": [3, "\\div "],
  "/": [3, "/"],
};

export class Expression {
  private readonly primary: Primary;

  constructor(
    private readonly input: Token[],
    private readonly math: boolean,
  ) {
    this.primary = new Primary(input, math, (at, depth) => this.read(at, 1, depth));
  }

  read(at: number, level = 1, depth = 0): Value | undefined {
    let value = this.factor(at, depth);

    while (value && value.next - at < 120) {
      const token = this.input[value.next];
      const operation =
        token && Object.hasOwn(operators, token.text) && operators[token.text];

      if (!operation || operation[0] < level) {
        break;
      }

      const right = this.read(value.next + 1, operation[0] + 1, depth + 1);

      if (!right) {
        break;
      }

      const operator = operation[1];
      const tex =
        operator === "/"
          ? fraction(value.tex, right.tex)
          : value.tex + operator + right.tex;

      value = { tex, next: right.next, marked: true, kind: "other" };
    }

    return value;
  }

  private factor(at: number, depth: number): Value | undefined {
    let value = this.primary.power(at, depth);

    while (value && value.next - at < 120) {
      const token = this.input[value.next];
      const previous = this.input[value.next - 1];

      if (!token || !previous) {
        break;
      }

      const measured =
        units.has(token.text) &&
        (token.start > previous.end ||
          token.text.length > 1 ||
          token.text === "°" ||
          !this.math);

      if (value.kind === "number" && (measured || token.text === "%")) {
        const unit = this.primary.unit(value.next);
        value = {
          tex: `${value.tex}\\,${unit.tex}`,
          next: unit.next,
          marked: true,
          kind: "other",
        };
        break;
      }

      const argument =
        /^\\operatorname\{[a-z]+\}(?:_\{[a-z\d]+\})?$/u.test(value.tex) &&
        !/^[aeo]$/u.test(token.text) &&
        (symbol(token.text, this.math) || /^\d/u.test(token.text));
      const joined =
        argument ||
        (token.start === previous.end &&
          (token.tuple ||
            token.text === "(" ||
            token.text === "√" ||
            ((value.kind === "number" || previous.text === ")") &&
              symbol(token.text, this.math))));
      const next = joined && this.primary.power(value.next, depth + 1);

      if (!next) {
        break;
      }

      value = {
        tex: value.tex + (argument ? " " : "") + next.tex,
        next: next.next,
        marked: true,
        kind: "other",
      };
    }

    return value;
  }
}

function fraction(left: string, right: string) {
  const unit = right.indexOf("\\,");

  if (unit < 0) {
    return `\\frac{${left}}{${right}}`;
  }

  if (/^\d+(?:\{,\}\d+)?$/u.test(left) && /^\d+$/u.test(right.slice(0, unit))) {
    return `\\frac{${left}}{${right.slice(0, unit)}}${right.slice(unit)}`;
  }

  return `${left}/${right}`;
}
