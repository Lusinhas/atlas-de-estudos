import type { Part } from "../../reader/structure";

export function firstLook(parts: Part[]) {
  const index = parts.findIndex(
    (part) => part.kind === "chapter" && part.title === "Primeiro olhar",
  );
  const opening = parts[index];
  const next = parts[index + 1];

  if (opening?.kind !== "chapter") {
    return null;
  }

  const scene = opening.blocks.find((block) => block.type === "paragraph");
  const steps = opening.blocks.find((block) => block.type === "list" && block.ordered);

  if (!scene || steps?.type !== "list") {
    return null;
  }

  const child = next?.kind === "chapter" && next.level > opening.level ? next : null;
  const first = child?.blocks[0];
  const definition =
    first?.type === "paragraph" && first.role === "body" ? first : null;
  const term = definition ? child : null;
  const aliases = [opening.id, opening.anchor, term?.id, term?.anchor].filter(
    (id): id is string => Boolean(id),
  );

  return { scene, steps, opening, term, definition, aliases };
}

export type Opening = NonNullable<ReturnType<typeof firstLook>>;
