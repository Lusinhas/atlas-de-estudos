const functionStart =
  /^(?:export |pub(?:\([^)]*\))? )?(?:async )?(?:function |fn )/;
const methodStart =
  /^(?:(?:private|protected|public|static|async|get|set) )*[\w$]+\([^;]*\)(?:\s*:[^{]+)?\s*\{$/;
const nextPhase = /^(?:let |const |if\b|for\b|while\b|return\b|Ok\(|Err\()/;

export function separation(source: string, path: string) {
  if (!/\.(?:rs|[cm]?[jt]sx?)$/.test(path)) {
    return [];
  }

  const issues: string[] = [];
  const lines = source.split("\n");

  for (let index = 1; index < lines.length; index++) {
    const closed = /^(\s*)}(;?)$/.exec(lines[index - 1]);

    if (!closed) {
      continue;
    }

    const line = lines[index];
    const next = line.trimStart();
    const sibling = line === closed[1] + next;

    if (functionStart.test(next) || (sibling && methodStart.test(next))) {
      issues.push(`${path}:${index + 1} precisa de espaço entre funções.`);
    } else if (sibling && closed[1] && !closed[2] && nextPhase.test(next)) {
      issues.push(`${path}:${index + 1} separe o bloco da próxima etapa.`);
    }
  }

  return issues;
}
