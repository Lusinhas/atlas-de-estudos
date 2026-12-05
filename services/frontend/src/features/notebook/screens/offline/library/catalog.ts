export interface Choice {
  id: string;
  title: string;
  readingMinutes: number;
}

export async function readCatalog(
  request: () => Promise<Response>,
): Promise<{ items: Choice[] | null }> {
  try {
    const response = await request();

    if (response.ok) {
      const data = await response.json();

      if (Array.isArray(data?.items) && data.items.every(isChoice)) {
        return { items: data.items };
      }
    }
  } catch {
    return { items: null };
  }

  return { items: null };
}

function isChoice(item: unknown): item is Choice {
  return (
    typeof item === "object" &&
    item !== null &&
    "id" in item &&
    typeof item.id === "string" &&
    "title" in item &&
    typeof item.title === "string" &&
    "readingMinutes" in item &&
    typeof item.readingMinutes === "number"
  );
}
