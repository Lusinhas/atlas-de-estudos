import type { ReactNode } from "react";
import { Chart } from "~/ui/visuals/chart";
import { Diagram } from "~/ui/visuals/diagram";
import { Mindmap } from "~/ui/visuals/mindmap";
import { Space } from "~/ui/visuals/space";

const visualKinds = new Set(["chart", "model", "scene", "mindmap", "diagram"]);

export function isVisual(type: unknown): boolean {
  return typeof type === "string" && visualKinds.has(type);
}

export function Visual({
  item,
  caption,
}: {
  item: Record<string, unknown>;
  caption?: ReactNode;
}) {
  switch (item.type) {
    case "chart":
      return <Chart item={item} caption={caption} />;
    case "model":
    case "scene":
      return <Space item={item} caption={caption} />;
    case "mindmap":
      return <Mindmap item={item} caption={caption} />;
    case "diagram":
      return <Diagram item={item} caption={caption} />;
    default:
      return null;
  }
}
