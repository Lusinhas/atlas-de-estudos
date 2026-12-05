export function separation(text: string, path: string) {
  const lines = text.split("\n");
  const issues: string[] = [];

  for (let i = 1; i < lines.length; i++) {
    const before = lines[i - 1];
    const next = lines[i];
    if (
      /^\s*}\s*;?\s*$/.test(before) &&
      /^\s*(export |pub(?:\([^)]*\))? )?(?:async )?(?:function |fn )/.test(next)
    ) {
      issues.push(`${path}:${i + 1} precisa de espaço entre funções.`);
    }
  }

  return issues;
}
