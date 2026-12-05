import { Inline } from "@/ui/material/content/inline";
import type { Suggestion } from "../catalog";

export function ResultTitle({ item }: { item: Suggestion }) {
  if (!item.title.includes("[") && !item.title.includes("\\")) {
    return item.title;
  }

  return <Inline text={item.title} />;
}
