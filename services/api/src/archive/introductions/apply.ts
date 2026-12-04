import type { LessonIntroductionDto } from "@atlas/core";
import { isRow } from "../../runtime";
import { openingHeading, previousAnchor } from "./anchors";
import type { OpeningPlan } from "./schema";
import { signature } from "./signature";

interface Reading {
  content: unknown;
  introduction?: LessonIntroductionDto;
}

export async function applyIntroduction(
  content: unknown,
  plan?: OpeningPlan,
  projected: unknown = content,
): Promise<Reading> {
  if (!plan || !Array.isArray(content) || !Array.isArray(projected)) {
    return { content: projected };
  }

  const { start, order, heading } = plan;
  const end = start + order.length;
  const previousEnd = end - Number(heading !== undefined);

  if (
    content.length >= previousEnd &&
    (await signature(content.slice(start, previousEnd))) === plan.before
  ) {
    return arrange(projected, plan, false);
  }

  if (
    content.length >= end &&
    (await signature(content.slice(start, end))) === plan.after
  ) {
    return arrange(projected, plan, true);
  }

  return { content: projected };
}

function arrange(content: unknown[], plan: OpeningPlan, aligned: boolean) {
  const { start, order, heading } = plan;
  const end = start + order.length;
  const previousEnd = end - Number(heading !== undefined);
  const opening = order.map((previous, index) => {
    const block = content[start + (aligned ? index : previous)];

    if (previous === -1 && heading) {
      return aligned && isRow(block) && block.id
        ? block
        : openingHeading(heading, content);
    }

    return previousAnchor(block, start + previous, start + index);
  });
  const suffix = content.slice(aligned ? end : previousEnd);
  const remaining = heading
    ? suffix.map((block, index) =>
        previousAnchor(block, previousEnd + index, end + index),
      )
    : suffix;

  return {
    content: [...content.slice(0, start), ...opening, ...remaining],
    introduction: range(start, opening),
  };
}

function range(start: number, blocks: unknown[]) {
  const breaks: number[] = [];

  for (let i = 2; i < blocks.length; i++) {
    const previous = blocks[i - 1];
    const current = blocks[i];

    if (
      isRow(previous) &&
      previous.type === "paragraph" &&
      isRow(current) &&
      current.type === "paragraph"
    ) {
      breaks.push(start + i);
    }
  }

  return { start, end: start + blocks.length, ...(breaks.length > 0 && { breaks }) };
}
