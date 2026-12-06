interface Element {
  type: string;
  value?: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: Element[];
}

const tags = { b: "strong", i: "em", u: "u", sup: "sup", sub: "sub" } as const;

export function inline() {
  return function render(tree: Element) {
    function visit(node: Element) {
      if (node.tagName === "code" || !node.children) {
        return;
      }

      node.children = node.children.flatMap((child) => {
        if (child.type === "text") {
          return split(child.value ?? "");
        }

        visit(child);

        return [child];
      });
    }

    visit(tree);
  };
}

function split(text: string): Element[] {
  const result: Element[] = [];
  const pattern = /\[(b|i|u|sup|sub)\]([\s\S]*?)\[\/\1\]/gi;
  let offset = 0;

  for (const match of text.matchAll(pattern)) {
    result.push({ type: "text", value: text.slice(offset, match.index) });
    result.push({
      type: "element",
      properties: {},
      tagName: tags[match[1].toLowerCase() as keyof typeof tags],
      children: split(match[2]),
    });
    offset = (match.index ?? 0) + match[0].length;
  }

  result.push({ type: "text", value: text.slice(offset) });

  return result;
}
