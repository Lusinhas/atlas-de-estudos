import type { Token } from "../../../spacing/rust/index.ts";
import { isRaw, pathSeparator } from "../grammar/index.ts";

type Binding = { name: string; alias: string; start: number; end: number };
type Reference = { alias: string; index: number };

export class Bindings {
  private readonly declarations: Binding[] = [];
  private readonly references: Reference[] = [];

  add(binding: Binding) {
    this.declarations.push(binding);
  }

  visit(tokens: Token[], index: number) {
    if (explicitUse(tokens, index)) {
      this.references.push({ alias: tokens[index].value, index });
    }
  }

  *repeated() {
    const counts = new Map<Binding, number>();
    const declarations = [...this.declarations].sort((left, right) => {
      return right.start - left.start;
    });

    for (const { alias, index } of this.references) {
      const binding = declarations.find(
        (item) => item.alias === alias && item.start <= index && index < item.end,
      );
      if (!binding) {
        continue;
      }

      const count = (counts.get(binding) ?? 0) + 1;
      counts.set(binding, count);
      if (count === 2) {
        yield binding.name;
      }
    }
  }
}

export function importBinding(tokens: Token[], start: number, end: number) {
  const tree = tokens.slice(start + 1, end);
  const marker = tree.findIndex(({ value }) => value === "as");
  const position = marker < 0 ? tree.length - 1 : marker + 1;

  return tree[isRaw(tree, position + 2) ? position + 2 : position]?.value;
}

function explicitUse(tokens: Token[], index: number) {
  if (!/^[\p{ID_Start}_]/u.test(tokens[index].value)) {
    return false;
  }

  const start = isRaw(tokens, index) ? index - 2 : index;
  const previous = tokens[start - 1]?.value;
  const next = tokens[index + 1]?.value;

  return (
    previous !== "." &&
    previous !== "fn" &&
    previous !== "$" &&
    !pathSeparator(tokens, start - 2) &&
    (next === "(" || next === "!" || pathSeparator(tokens, index + 1))
  );
}
