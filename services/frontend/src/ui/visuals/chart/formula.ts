export type Evaluator = (vars: Record<string, number>) => number;

type Token =
  | { kind: "num"; value: number }
  | { kind: "id"; value: string }
  | { kind: "op"; value: string }
  | { kind: "lp" }
  | { kind: "rp" };

const constants: Record<string, number> = { pi: Math.PI, e: Math.E };
const blocked = new Set(["constructor", "__proto__", "prototype"]);
const maxDepth = 64;
const tokenPattern =
  /\s+|([a-zA-Z_][a-zA-Z0-9_]*)|(\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?)|([+\-*/^()])/gy;

const functions: Record<string, (x: number) => number> = {
  sin: Math.sin,
  sen: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  sqrt: Math.sqrt,
  abs: Math.abs,
  exp: Math.exp,
  ln: (x) => (x > 0 ? Math.log(x) : NaN),
  log: (x) => (x > 0 ? Math.log10(x) : NaN),
};

class Parser {
  private pos = 0;
  private depth = 0;

  constructor(private readonly tokens: Token[]) {}

  parse(): Evaluator | null {
    const root = this.expression();

    if (!root || this.pos !== this.tokens.length) {
      return null;
    }

    return (vars) => {
      const value = root(vars);

      return Number.isFinite(value) ? value : NaN;
    };
  }

  private expression(): Evaluator | null {
    return this.binary("+-", () => this.term());
  }

  private term(): Evaluator | null {
    return this.binary("*/", () => this.unary());
  }

  private binary(ops: string, next: () => Evaluator | null): Evaluator | null {
    let left = next();

    while (left) {
      const op = this.peekOp();

      if (!op || !ops.includes(op)) {
        break;
      }

      this.pos += 1;

      const right = next();

      if (!right) {
        return null;
      }

      left = combine(op, left, right);
    }

    return left;
  }

  private unary(): Evaluator | null {
    let sign = 1;

    while (this.peekOp() === "+" || this.peekOp() === "-") {
      if (this.tokens[this.pos]?.kind === "op" && this.peekOp() === "-") {
        sign = -sign;
      }

      this.pos += 1;
    }

    const inner = this.power();

    if (!inner) {
      return null;
    }

    return sign === -1 ? (vars) => -inner(vars) : inner;
  }

  private power(): Evaluator | null {
    const base = this.atom();

    if (!base || this.peekOp() !== "^") {
      return base;
    }

    if (this.depth >= maxDepth) {
      return null;
    }

    this.pos += 1;
    this.depth += 1;

    const exponent = this.unary();

    this.depth -= 1;

    if (!exponent) {
      return null;
    }

    return (vars) => {
      const value = base(vars) ** exponent(vars);

      return Number.isFinite(value) ? value : NaN;
    };
  }

  private atom(): Evaluator | null {
    if (this.depth > maxDepth) {
      return null;
    }

    this.depth += 1;

    const token = this.tokens[this.pos];
    let node: Evaluator | null = null;

    if (token?.kind === "num") {
      this.pos += 1;
      node = () => token.value;
    } else if (token?.kind === "lp") {
      this.pos += 1;
      node = this.parenthesized();
    } else if (token?.kind === "id") {
      this.pos += 1;
      node = this.identifier(token.value);
    }

    this.depth -= 1;

    return node;
  }

  private parenthesized(): Evaluator | null {
    const inner = this.expression();

    if (!inner || this.tokens[this.pos]?.kind !== "rp") {
      return null;
    }

    this.pos += 1;

    return inner;
  }

  private identifier(name: string): Evaluator | null {
    if (this.tokens[this.pos]?.kind === "lp") {
      if (!Object.hasOwn(functions, name)) {
        return null;
      }

      this.pos += 1;

      const fn = functions[name];
      const arg = this.parenthesized();

      return arg ? (vars) => fn(arg(vars)) : null;
    }

    if (Object.hasOwn(functions, name)) {
      return null;
    }

    if (Object.hasOwn(constants, name)) {
      const constant = constants[name];

      return () => constant;
    }

    return (vars) =>
      Object.hasOwn(vars, name) && Number.isFinite(vars[name]) ? vars[name] : NaN;
  }

  private peekOp(): string {
    const token = this.tokens[this.pos];

    return token?.kind === "op" ? token.value : "";
  }
}

export function compile(source: string): Evaluator | null {
  if (typeof source !== "string" || source.length > 2000) {
    return null;
  }

  const tokens = tokenize(source);

  if (!tokens || tokens.length === 0) {
    return null;
  }

  return new Parser(tokens).parse();
}

function combine(op: string, left: Evaluator, right: Evaluator): Evaluator {
  if (op === "+") {
    return (vars) => left(vars) + right(vars);
  }

  if (op === "-") {
    return (vars) => left(vars) - right(vars);
  }

  if (op === "*") {
    return (vars) => left(vars) * right(vars);
  }

  return (vars) => {
    const den = right(vars);

    return den === 0 ? NaN : left(vars) / den;
  };
}

function tokenize(source: string): Token[] | null {
  const tokens: Token[] = [];
  let cursor = 0;

  tokenPattern.lastIndex = 0;

  while (cursor < source.length) {
    const match = tokenPattern.exec(source);

    if (!match || match.index !== cursor) {
      return null;
    }

    cursor = tokenPattern.lastIndex;

    const [, id, num, op] = match;

    if (id) {
      if (blocked.has(id)) {
        return null;
      }

      pushToken(tokens, { kind: "id", value: id });
    } else if (num) {
      const value = Number(num);

      if (!Number.isFinite(value)) {
        return null;
      }

      pushToken(tokens, { kind: "num", value });
    } else if (op) {
      const token: Token =
        op === "("
          ? { kind: "lp" }
          : op === ")"
            ? { kind: "rp" }
            : { kind: "op", value: op };

      pushToken(tokens, token);
    }
  }

  return tokens;
}

function pushToken(tokens: Token[], token: Token) {
  const prev = tokens.at(-1);

  if (
    prev &&
    ((prev.kind === "num" && (token.kind === "id" || token.kind === "lp")) ||
      (prev.kind === "rp" && token.kind !== "op" && token.kind !== "rp"))
  ) {
    tokens.push({ kind: "op", value: "*" });
  }

  tokens.push(token);
}
