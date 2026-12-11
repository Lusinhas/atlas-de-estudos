import type { ReactNode } from "react";
import { Canvas } from "~/ui/visuals/canvas";
import { Chart } from "~/ui/visuals/chart";
import { Circuit } from "~/ui/visuals/circuit";
import { Diagram } from "~/ui/visuals/diagram";
import { Graph } from "~/ui/visuals/graph";
import { Mindmap } from "~/ui/visuals/mindmap";
import { Molecule } from "~/ui/visuals/molecule";
import { Space } from "~/ui/visuals/space";

const visualKinds = new Set([
  "chart",
  "model",
  "scene",
  "mindmap",
  "diagram",
  "canvas",
  "circuit",
  "molecule",
  "graph",
]);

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
    case "canvas":
      return <Canvas item={item} caption={caption} />;
    case "circuit":
      return <Circuit item={item} caption={caption} />;
    case "molecule":
      return <Molecule item={item} caption={caption} />;
    case "graph":
      return <Graph item={item} caption={caption} />;
    default:
      return null;
  }
}
