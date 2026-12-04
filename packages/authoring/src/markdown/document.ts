import { contentSchema } from "@atlas/core";

export function documentBlocks(input: unknown) {
  const parsed = contentSchema.safeParse(input);

  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const location = issue?.path.join(" → ") || "conteúdo";

    throw new TypeError(`Confira os campos do documento em ${location}.`);
  }

  return parsed.data;
}

export function isDocumentArray(source: string) {
  return /^\s*\[\s*[\]{]/.test(source);
}

export function readJson(source: string): unknown {
  try {
    return JSON.parse(source);
  } catch {
    throw new SyntaxError("Confira a sintaxe do JSON no bloco de conteúdo.");
  }
}
