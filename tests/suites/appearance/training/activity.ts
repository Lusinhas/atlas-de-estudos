import type { Locator } from "@playwright/test";
import { readActivity } from "./row";

type Side = "legacy" | "compact";
const markup = {
  legacy: {
    list: "ol.trackActivities",
    number: ".activityNumber",
    title: ".activityCopy strong",
    details: ".activityCopy small",
    action: ":scope > div + div a",
  },
  compact: {
    list: "ol.st-box",
    number: ".st-number",
    title: ".st-lesson-title, .st-activity-name strong",
    details: ".st-activity-name :is(small, time, .st-activity-note)",
    action: ".st-activity-actions a",
  },
};

export async function activityGroups(stage: Locator, side: Side) {
  if ((await stage.count()) !== 1 || !(await stage.isVisible())) {
    return;
  }

  const groups = await stage.locator(":scope > section").all();
  if (!groups.length) {
    return;
  }

  const data = await Promise.all(groups.map((group) => readGroup(group, side)));

  return data.every((group) => group !== undefined) ? data : undefined;
}

async function readGroup(group: Locator, side: Side) {
  const selectors = markup[side];
  const heading = group.locator(":scope > h3");
  const list = group.locator(`:scope > ${selectors.list}`);
  if (
    (await heading.count()) !== 1 ||
    (await list.count()) !== 1 ||
    (await group.locator(":scope > ol").count()) !== 1
  ) {
    return;
  }

  const rows = await list.locator(":scope > li").all();
  const start = Number((await list.getAttribute("start")) ?? 1);
  const items = await Promise.all(
    rows.map((row, offset) => readActivity(row, selectors, start + offset)),
  );
  if (!items.length || !items.every((item) => item !== undefined)) {
    return;
  }

  return { heading: await heading.textContent(), items };
}
