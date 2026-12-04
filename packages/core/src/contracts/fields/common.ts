import { z } from "zod";

export const text = z.string();
export const nullableText = text.nullable();
export const id = z.uuid();
export const number = z.int();
export const instant = z.iso.datetime();
export const metadata = z.record(text, z.unknown());
export const titled = z.object({ id, slug: text, title: text });

export function pageOf<Item extends z.ZodType>(item: Item) {
  return z.object({
    items: item.array(),
    page: number,
    pageSize: number,
    total: number,
  });
}
