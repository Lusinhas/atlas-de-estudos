import type { Token } from "../../../spacing/rust/index.ts";
import {
  externalRoot,
  groupMode,
  importEnd,
  isImport,
  type Mode,
  rustTokens,
} from "../grammar/index.ts";
import { Bindings, importBinding } from "./bindings.ts";
import { importSymbol, Occurrences, symbol } from "./symbol.ts";

type Issue = { line: number; message: string };

export class ImportCheck {
  readonly issues: Issue[] = [];
  private readonly tokens: Token[];
  private readonly occurrences = new Occurrences();
  private readonly bindings = new Bindings();

  constructor(source: string, crates: Set<string>) {
    this.source = source;
    this.crates = crates;
    this.tokens = rustTokens(source);
    this.scan(0, this.tokens.length, "module");
    this.occurrences.markRepeated(this.bindings.repeated());
    for (const { index, message } of this.occurrences.diagnostics()) {
      this.report(index, message);
    }
  }

  private readonly source: string;
  private readonly crates: Set<string>;

  private scan(start: number, end: number, mode: Mode) {
    let prelude = mode === "module";

    for (let index = start; index < end; index++) {
      const { value, close } = this.tokens[index];
      const next = this.tokens[index + 1]?.value;

      if (value === "use" && next !== "<" && isImport(this.tokens, index, mode)) {
        index = this.recordImport(index, start, end, mode, prelude);
        continue;
      }
      if (externalRoot(this.tokens, index, this.crates)) {
        this.occurrences.add(symbol(this.tokens, index), index);
      }
      this.bindings.visit(this.tokens, index);
      if (close !== undefined) {
        const group = groupMode(this.tokens, index, mode);
        if (group) {
          this.scan(index + 1, close, group);
        }
        index = close;
        if (group === "opaque" && (value === "[" || value === "(")) {
          continue;
        }
      }
      if (value !== "#" && value !== "!" && value !== "pub") {
        prelude = false;
      }
    }
  }

  private recordImport(
    index: number,
    start: number,
    end: number,
    mode: Mode,
    prelude: boolean,
  ) {
    const finish = importEnd(this.tokens, index, end);
    if (mode === "module") {
      if (!prelude) {
        this.report(index, "Mova o use para o início do módulo.");
      }

      return finish;
    }

    const name = importSymbol(this.tokens, index, finish);
    if (name) {
      this.occurrences.add(name, index);
      const alias = importBinding(this.tokens, index, finish);
      if (alias && alias !== "_") {
        this.bindings.add({ name, alias, start, end });
      }
    } else {
      this.report(index, "Mova o use agrupado ou glob para o início do módulo.");
    }

    return finish;
  }

  private report(index: number, message: string) {
    const line = this.source.slice(0, this.tokens[index].start).split("\n").length;
    this.issues.push({ line, message });
  }
}
