import { z } from "zod";
import { id } from "../fields";

export const itemId = z.string().min(1).max(128);
export const version = z.string().min(1).max(128);
export const identity = { lessonId: id, version };
export const letter = z.enum(["A", "B", "C", "D", "E"]);
export const itemCount = 3;

export function distinctItems(items: { id: string }[]) {
  return new Set(items.map((item) => item.id)).size === items.length;
}
