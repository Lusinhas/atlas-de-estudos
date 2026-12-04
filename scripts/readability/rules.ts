import { parse } from "@babel/parser";
import { type Statement, traverseFast } from "@babel/types";

const controls = new Set([
  "IfStatement",
  "ForOfStatement",
  "ForStatement",
  "ForInStatement",
  "WhileStatement",
  "DoWhileStatement",
  "SwitchStatement",
  "TryStatement",
]);

function separates(before: Statement, after: Statement) {
  if (before.type === "ImportDeclaration") {
    return after.type !== "ImportDeclaration";
  }

  if (before.type === "FunctionDeclaration" || after.type === "FunctionDeclaration") {
    return true;
  }

  return (
    controls.has(before.type) ||
    controls.has(after.type) ||
    after.type === "ReturnStatement"
  );
}

export function missingSpaces(code: string, path: string) {
  const source = parse(code, {
    sourceType: "module",
    plugins: path.endsWith("tsx") ? ["typescript", "jsx"] : ["typescript"],
  });

  const lines = new Set<number>();

  traverseFast(source, (node) => {
    if (node.type !== "BlockStatement" && node.type !== "Program") {
      return;
    }

    for (let index = 1; index < node.body.length; index++) {
      const before = node.body[index - 1];
      const after = node.body[index];

      if (!before?.loc || !after?.loc || !separates(before, after)) {
        continue;
      }

      if (after.loc.start.line === before.loc.end.line + 1) {
        lines.add(after.loc.start.line - 1);
      }
    }
  });

  return [...lines].sort((a, b) => b - a);
}
