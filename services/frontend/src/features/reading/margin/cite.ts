export interface Cited {
  title: string;
  author?: string;
  note?: string;
  href?: string;
}

export function cite(label: string, url?: string): Cited {
  const parts = label.split(/\s+·\s+/);
  const author = parts.length > 1 ? parts.shift() : undefined;
  const note = parts.length > 1 ? parts.pop() : undefined;
  const href = url && /^https?:\/\//i.test(url) ? url : undefined;

  return { title: parts.join(" · "), author, note, href };
}
