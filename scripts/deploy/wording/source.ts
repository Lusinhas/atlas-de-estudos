import type { Bank } from "../content/schema";

export function sourceNotices(questions: Bank["questions"]) {
  const notices = new Map<string, string>();

  for (const item of questions) {
    const notice = item.metadata?.wording;

    if (typeof notice === "string" && notice.trim()) {
      notices.set(item.sourceKey, notice);
    }
  }

  return notices;
}
