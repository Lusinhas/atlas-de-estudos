export function withinDepth(input: unknown, depth = 0): boolean {
  if (
    !input ||
    typeof input !== "object" ||
    !("type" in input) ||
    input.type !== "subitems"
  ) {
    return true;
  }

  if (depth >= 64) {
    return false;
  }

  if (!("items" in input) || !Array.isArray(input.items)) {
    return true;
  }

  return (
    input.items.length <= 30 &&
    input.items.every((item) => {
      if (!item || !Array.isArray(item.blocks)) {
        return true;
      }

      return (
        item.blocks.length <= 40 &&
        item.blocks.every((block: unknown) => withinDepth(block, depth + 1))
      );
    })
  );
}
