import type { SourceBlock } from "@atlas/core";

import { safeUrl } from "@/ui/material";

export function citation(source: SourceBlock) {
  const href = safeUrl(source.url);
  const labels = (source.text ?? "").split(" · ").filter(Boolean);
  let publisher = source.provider;
  const exam = /^Questão \d+$/iu.test(labels[0] ?? "")
    ? labels.findIndex((label, index) => index >= 2 && /\S+ \d{4}$/u.test(label))
    : -1;
  let note: string | undefined;

  if (exam >= 2 && exam < labels.length - 1) {
    note = labels.splice(exam + 1).join(" · ");
  } else if (labels.length > 1 && /[.!…]$/u.test(labels.at(-1) ?? "")) {
    note = labels.pop();
  }

  if (labels.length > 1 && (!publisher || publisher === labels[0])) {
    publisher = labels.shift();
  }

  const title = labels.join(" · ") || publisher || source.url || "Fonte";
  const domain = href && /^https?:\/\//.test(href) ? new URL(href).hostname : undefined;

  return {
    href,
    title,
    publisher: publisher && publisher !== title ? publisher : domain,
    note,
    page: source.page,
    accessedAt: source.accessedAt,
  };
}
