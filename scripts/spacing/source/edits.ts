type Change = { start: number; end: number; text: string };
export type Declaration = {
  kind: string;
  start: number;
  end: number;
  name?: string;
  overload?: boolean;
};

export class Spacing {
  readonly changes = new Map<number, Change>();
  readonly newline: string;
  readonly source: string;

  constructor(source: string) {
    this.source = source;
    this.newline = source.includes("\r\n") ? "\r\n" : "\n";
  }

  separate(items: Declaration[]) {
    for (let index = 1; index < items.length; index++) {
      const previous = items[index - 1];
      const next = items[index];
      const afterImport = previous.kind === "import" && next.kind !== "import";
      const afterFunction = previous.kind === "function" && next.kind === "function";
      const sameOverload = previous.overload && previous.name === next.name;

      if (afterImport || (afterFunction && !sameOverload)) {
        this.blankBefore(next.start);
      }
    }
  }

  attach(before: number, after: number) {
    const gap = this.source.slice(before, after);
    if (!/^[ \t\r\n]*$/.test(gap) || gap.split("\n").length < 3) {
      return;
    }

    const indent = gap.slice(gap.lastIndexOf("\n") + 1);
    const text = this.newline + indent;
    this.changes.set(before, { start: before, end: after, text });
  }

  lines(): number[] {
    return this.sorted().map(({ start }) => {
      return this.source.slice(0, start).split("\n").length;
    });
  }

  apply(): string {
    let output = this.source;

    for (const { start, end, text } of this.sorted().reverse()) {
      output = output.slice(0, start) + text + output.slice(end);
    }

    return output;
  }

  private blankBefore(position: number) {
    const start = this.source.lastIndexOf("\n", position - 1) + 1;
    const prefix = this.source.slice(start, position);
    if (!prefix.trim()) {
      const previous = this.source.lastIndexOf("\n", start - 2) + 1;
      if (start === 0 || !this.source.slice(previous, start).trim()) {
        return;
      }
      this.changes.set(start, { start, end: start, text: this.newline });
      return;
    }

    const spaces = prefix.match(/[ \t]*$/)?.[0].length ?? 0;
    const indent = prefix.match(/^[ \t]*/)?.[0] ?? "";
    this.changes.set(position - spaces, {
      start: position - spaces,
      end: position,
      text: this.newline.repeat(2) + indent,
    });
  }

  private sorted(): Change[] {
    return [...this.changes.values()].sort((a, b) => a.start - b.start);
  }
}
