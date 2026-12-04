import { type Atom, type Style, tokens } from "./lexer";

export type MarkupNode = Atom | { type: Style; children: MarkupNode[] };
type Layer = { style: Style; nodes: MarkupNode[] };

export function parseAtlasMarkup(input: string): MarkupNode[] {
  if (!hasMarkup(input)) {
    return input ? [{ type: "text", value: input }] : [];
  }

  const tree = new MarkupTree();

  for (const token of tokens(input)) {
    if (token.type !== "tag") {
      tree.append(token);
    } else if (token.closing) {
      tree.close(token.style);
    } else {
      tree.open(token.style);
    }
  }

  return tree.root;
}

export function plainTextFromMarkup(input: string): string {
  if (!hasMarkup(input)) {
    return normalizeSpaces(input);
  }

  const words: string[] = [];

  for (const token of tokens(input)) {
    if (token.type === "text") {
      words.push(token.value);
    } else if (token.type === "math") {
      words.push(" ", token.tex, " ");
    }
  }

  return normalizeSpaces(words.join(""));
}

function hasMarkup(input: string) {
  return input.includes("[") || input.includes("\\(");
}

function normalizeSpaces(text: string) {
  return text.replace(/\s{2,}|[^\S ]/g, " ").trim();
}

class MarkupTree {
  readonly root: MarkupNode[] = [];
  private readonly layers: Layer[] = [];
  private readonly counts = new Map<Style, number>();

  append(atom: Atom) {
    const nodes = this.current();
    const last = nodes.at(-1);

    if (atom.type === "text" && last?.type === "text") {
      last.value += atom.value;
    } else {
      nodes.push(atom);
    }
  }

  open(style: Style) {
    const children: MarkupNode[] = [];
    const total = (this.counts.get(style) ?? 0) + 1;

    this.current().push({ type: style, children });
    this.layers.push({ style, nodes: children });
    this.counts.set(style, total);
  }

  close(target: Style) {
    if (!this.counts.get(target)) {
      return;
    }

    for (let layer = this.layers.pop(); layer; layer = this.layers.pop()) {
      const remaining = (this.counts.get(layer.style) ?? 1) - 1;

      this.counts.set(layer.style, remaining);

      if (layer.style === target) {
        return;
      }
    }
  }

  private current() {
    return this.layers.at(-1)?.nodes ?? this.root;
  }
}
