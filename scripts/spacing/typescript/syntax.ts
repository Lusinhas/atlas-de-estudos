import type { Declaration, Spacing } from "../source/index.ts";

export type Node = {
  kind: number;
  pos: number;
  end: number;
  text?: string;
  name?: Node;
  body?: Node;
  modifiers?: Node[];
  members?: Node[];
  statements?: Node[];
  declarations?: Node[];
  declarationList?: Node;
  initializer?: Node;
  forEachChild: (visitor: (child: Node) => void) => void;
  getStart: (source: Node, includeJsDoc?: boolean) => number;
};

export type CompilerAst = {
  SyntaxKind: Record<string, number>;
  getLeadingCommentRanges: (text: string, pos: number) => { pos: number }[] | undefined;
};

export function inspect(ast: CompilerAst, file: Node, scope: Node, edit: Spacing) {
  const members = scope.statements ?? scope.members;
  if (members) {
    edit.separate(members.map((node) => declaration(ast, file, node, edit)));
    for (const node of members) {
      attach(ast, file, node, edit);
    }
  }

  scope.forEachChild((child) => inspect(ast, file, child, edit));
}

function declaration(
  ast: CompilerAst,
  source: Node,
  node: Node,
  edit: Spacing,
): Declaration {
  const kind = ast.SyntaxKind;
  const next = node.getStart(source, true);
  const comments = ast.getLeadingCommentRanges(edit.source, node.pos);
  const name = node.name?.text;
  const span = { start: Math.min(next, comments?.[0]?.pos ?? next), end: node.end };

  const imports = [kind.ImportDeclaration, kind.ImportEqualsDeclaration];
  if (imports.includes(node.kind)) {
    return { ...span, kind: "import" };
  }

  const functions = [
    kind.Constructor,
    kind.FunctionDeclaration,
    kind.GetAccessor,
    kind.MethodDeclaration,
    kind.SetAccessor,
  ];
  if (functions.includes(node.kind)) {
    return { ...span, kind: "function", name, overload: !node.body };
  }

  const variable = node.declarationList?.declarations?.[0]?.initializer;
  const expressions = [kind.ArrowFunction, kind.FunctionExpression];
  if (variable && expressions.includes(variable.kind)) {
    return { ...span, kind: "function" };
  }

  return { ...span, kind: "other" };
}

function attach(ast: CompilerAst, source: Node, node: Node, edit: Spacing) {
  const modifiers = node.modifiers ?? [];
  for (let index = 0; index < modifiers.length; index++) {
    const modifier = modifiers[index];
    if (modifier.kind !== ast.SyntaxKind.Decorator) {
      continue;
    }
    const adjacent = modifiers[index + 1]?.getStart(source);
    const next = adjacent ?? afterDecorator(modifier, edit);
    edit.attach(modifier.end, next);
  }
}

function afterDecorator(modifier: Node, edit: Spacing): number {
  const trailing = edit.source.slice(modifier.end);
  const whitespace = trailing.match(/^[ \t\r\n]*/)?.[0] ?? "";

  return modifier.end + whitespace.length;
}
