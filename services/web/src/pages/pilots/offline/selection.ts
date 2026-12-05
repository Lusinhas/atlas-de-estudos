export interface Selection {
  id: string;
  requested?: string;
}

export function downloadId(
  items: readonly { id: string }[],
  requested?: string,
  choice?: Selection,
) {
  const preferred = choice?.requested === requested ? choice?.id : undefined;

  return (
    items.find(({ id }) => id === preferred)?.id ??
    items.find(({ id }) => id === requested)?.id ??
    items[0]?.id ??
    ""
  );
}
