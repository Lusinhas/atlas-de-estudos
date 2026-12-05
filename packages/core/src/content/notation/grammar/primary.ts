import { script, symbol, type Token, units, unitTex } from "../scan/atoms";

export interface Value {
  tex: string;
  next: number;
  marked: boolean;
  kind: "number" | "letter" | "group" | "other";
}

export class Primary {
  constructor(
    private readonly input: Token[],
    private readonly math: boolean,
    private readonly group: (at: number, depth: number) => Value | undefined,
  ) {}

  power(at: number, depth: number): Value | undefined {
    const value = this.atom(at, depth);

    if (!value) {
      return;
    }

    const first = this.postfix(value.next, depth);

    if (!first) {
      return value;
    }

    const second = this.postfix(first.next, depth);
    const pair = second && first.tex[0] !== second.tex[0] ? second : undefined;
    const tex = attach(value.tex, first.tex);

    return {
      tex: pair ? attach(tex, pair.tex) : tex,
      next: pair?.next ?? first.next,
      marked: true,
      kind: "other",
    };
  }

  unit(at: number) {
    const unit = this.input[at]?.text ?? "";
    let tex = unit === "%" ? "\\%" : unitTex(unit);
    let next = at + 1;
    const exponent = script(this.input[next]?.text ?? "");

    if (exponent) {
      tex += exponent;
      next++;
    }

    while (["/", "·", "×"].includes(this.input[next]?.text ?? "")) {
      const component = this.input[next + 1]?.text ?? "";

      if (!units.has(component)) {
        break;
      }

      const operation = this.input[next]?.text === "/" ? "/" : "\\cdot ";
      const power = script(this.input[next + 2]?.text ?? "");
      tex += operation + unitTex(component) + power;
      next += power ? 3 : 2;
    }

    return { tex, next };
  }

  private postfix(at: number, depth: number) {
    const postfix = this.input[at]?.text ?? "";
    const exponent = script(postfix);

    if (exponent) {
      return { tex: exponent, next: at + 1 };
    }

    if (postfix === "^" || postfix === "_") {
      const value = this.atom(at + 1, depth + 1);

      return value && { tex: `${postfix}{${value.tex}}`, next: value.next };
    }
  }

  private atom(at: number, depth: number): Value | undefined {
    const token = this.input[at];
    const text = token?.text;

    if (!text || depth > 24) {
      return;
    }

    if (token?.tuple) {
      return { tex: token.tuple, next: at + 1, marked: true, kind: "group" };
    }

    if (/^\d/u.test(text)) {
      return {
        tex: text.replace(",", "{,}"),
        next: at + 1,
        marked: false,
        kind: "number",
      };
    }

    if (text === "(") {
      const value = this.group(at + 1, depth + 1);

      if (value && this.input[value.next]?.text === ")") {
        return {
          tex: `(${value.tex})`,
          next: value.next + 1,
          marked: value.marked,
          kind: "group",
        };
      }
    }

    if (text === "√" || text === "−" || text === "-") {
      const value = this.power(at + 1, depth + 1);

      if (
        value &&
        (text !== "-" || this.input[at]?.end === this.input[at + 1]?.start)
      ) {
        const tex = text === "√" ? `\\sqrt{${value.tex}}` : `-${value.tex}`;

        return { ...value, tex, marked: true };
      }
    }

    const tex = symbol(text, this.math);

    if (tex) {
      return { tex, next: at + 1, marked: false, kind: "letter" };
    }
  }
}

function attach(base: string, suffix: string) {
  if (suffix.startsWith("_{") && /^\\mathrm\{p\}K_\{\\mathrm\{[ab]\}\}$/u.test(base)) {
    return `${base.slice(0, -1)},${suffix.slice(2)}`;
  }

  return base.includes("_{") && suffix.startsWith("_")
    ? `{${base}}${suffix}`
    : base + suffix;
}
