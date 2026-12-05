import type { EditorialRecord, Field } from "../schema";

export function fieldValue(item: EditorialRecord | undefined, field: Field) {
  const value = item?.[field.key];

  if (field.kind === "document" && Array.isArray(value)) {
    if (!value.every(isPlainParagraph)) {
      return { text: "", locked: true };
    }

    return { text: value.map((block) => block.text).join("\n\n"), locked: false };
  }

  return {
    text: typeof value === "string" || typeof value === "number" ? String(value) : "",
    locked: false,
  };
}

function isPlainParagraph(
  value: unknown,
): value is { type: "paragraph"; text: string } {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  return (
    "type" in value &&
    value.type === "paragraph" &&
    "text" in value &&
    typeof value.text === "string" &&
    Object.keys(value).every((key) => key === "type" || key === "text")
  );
}
