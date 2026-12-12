import { createElement, type ReactElement } from "react";
import { isModel, Scene } from "~/ui/scene";

export type Island = [box: HTMLElement, scene: ReactElement];

export function emblemScenes(root: ParentNode): Island[] {
  const boxes = root.querySelectorAll<HTMLElement>("[data-emblem]");

  return Array.from(boxes).flatMap((box): Island[] => {
    const { emblem: model, size, label, variant } = box.dataset;
    const width = Number(size);

    if (!isModel(model) || !(width > 0)) {
      return [];
    }

    const glyph = variant === "glyph" ? { variant: "glyph" as const } : {};
    const scene = createElement(Scene, {
      model,
      still: true,
      size: width,
      label,
      ...glyph,
    });

    return [[box, scene]];
  });
}
