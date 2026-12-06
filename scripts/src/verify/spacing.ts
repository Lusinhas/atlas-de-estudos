const functionStart = /^(?:export |pub(?:\([^)]*\))? )?(?:async )?(?:function |fn )/;
const methodStart =
  /^(?:(?:private|protected|public|static|async|get|set) )*[\w$]+\([^;]*\)(?:\s*:[^{]+)?\s*\{$/;
const nextPhase = /^(?:let |const |if\b|for\b|while\b|return\b|Ok\(|Err\()/;

const packedProperties = /^\s*"[^"]+"\s*:\s*\{[^\n]*?\},\s*"[^"]+"\s*:/;

export function separation(source: string, path: string) {
  if (!/\.(?:rs|[cm]?[jt]sx?)$/.test(path)) {
    return [];
  }

  const issues: string[] = [];
  const lines = source.split("\n");

  for (const [index, line] of lines.entries()) {
    if (path.endsWith(".rs") && packedProperties.test(line)) {
      issues.push(`${path}:${index + 1} separe as propriedades JSON compostas.`);
    }

    const closed = /^(\s*)}(;?)$/.exec(lines[index - 1] ?? "");

    if (!closed) {
      continue;
    }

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
