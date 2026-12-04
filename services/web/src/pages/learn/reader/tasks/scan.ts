import type { ContentBlock } from "@atlas/core";

interface Task {
  start: number;
  answer: number;
  end: number;
  caution: boolean;
}

export function learningTasks(blocks: ContentBlock[]) {
  const tasks: Task[] = [];

  for (const [at, prompt] of blocks.entries()) {
    if (prompt.type !== "paragraph" || !["question", "lead"].includes(prompt.role)) {
      continue;
    }

    const answer = at + 1;
    const next = blocks[answer];
    const steps = next?.type === "list" && next.ordered;
    const end = answer + Number(steps);
    const result = blocks[end];

    if (result?.type !== "callout") {
      continue;
    }

    const caution = steps && prompt.role === "question" && result.tone === "warning";
    const solution =
      result.tone === "success" && /^(resposta|gabarito)$/i.test(result.title ?? "");

    if (solution || caution) {
      const before = blocks[at - 1];
      const context = before?.type === "paragraph" && before.role === "lead";
      tasks.push({ start: at - Number(context), answer, end: end + 1, caution });
    }
  }

  return tasks;
}
