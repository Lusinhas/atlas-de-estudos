declare global {
  interface Window {
    atlasDependencies: (root: Document | ShadowRoot, names: string[]) => string[];
  }
}

export function installDependencies() {
  const scopes = new WeakMap<Document | ShadowRoot, Map<string, Set<string>>>();

  function inspect(root: Document | ShadowRoot) {
    const index = new Map<string, Set<string>>();

    function declaration(style: CSSStyleDeclaration) {
      for (const field of style) {
        const expression = style.getPropertyValue(field);
        for (const match of expression.matchAll(/var\(\s*(--[\w-]+)/g)) {
          const targets = index.get(match[1]) ?? new Set<string>();
          targets.add(field);
          index.set(match[1], targets);
        }
      }
    }

    function visit(rules: CSSRuleList) {
      for (const rule of rules) {
        if (rule instanceof CSSStyleRule) {
          declaration(rule.style);
        }

        if (rule instanceof CSSGroupingRule || rule instanceof CSSStyleRule) {
          visit(rule.cssRules);
        } else if (rule instanceof CSSImportRule && rule.styleSheet) {
          visit(rule.styleSheet.cssRules);
        }
      }
    }

    for (const sheet of [...root.styleSheets, ...root.adoptedStyleSheets]) {
      try {
        visit(sheet.cssRules);
      } catch (error) {
        if (!(error instanceof DOMException && error.name === "SecurityError")) {
          throw error;
        }

        index.set("*", new Set(["transform", "opacity", "height", "width", "color"]));
      }
    }

    for (const node of root.querySelectorAll<HTMLElement>('[style*="var("]')) {
      declaration(node.style);
    }

    scopes.set(root, index);
    return index;
  }

  window.atlasDependencies = (root, names) => {
    const index = scopes.get(root) ?? inspect(root);
    const fields = new Set(index.get("*"));
    const variables = new Set(names);
    for (const variable of variables) {
      for (const field of index.get(variable) ?? []) {
        if (field.startsWith("--")) {
          variables.add(field);
        } else if (!/^(?:animation|transition|will-change)/.test(field)) {
          fields.add(field.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase()));
        }
      }
    }

    return [...fields].flatMap(window.atlasStyles.channels);
  };
}
