import { type CSSProperties, useEffect, useRef } from "react";
import { Icon } from "~/ui/elements/icons";
import type { Model } from "~/ui/scene/presets";
import { watch } from "./loader";
import { type Choice, marks, resolve } from "./settings";

type SceneProps = Choice & {
  model: Model;
  size?: number;
  width?: number;
  height?: number;
  label?: string;
  className?: string;
};

const symbols: Partial<Record<Model, string>> = {
  clipboard: "exam",
  pencil: "edit",
  papers: "note",
  stopwatch: "clock",
  target: "track",
  magnifier: "search",
  gear: "settings",
  notebook: "notebook",
  padlock: "lock",
};

export function Scene(props: SceneProps) {
  const frame = useRef<HTMLDivElement>(null);
  const width = props.width ?? props.size ?? 240;
  const height = props.height ?? props.size ?? width;
  const settings = resolve(props.model, props);
  const { model, preset, still, orbit, floor, variant } = settings;

  useEffect(() => {
    const element = frame.current;
    const chosen = { model, preset, still, orbit, floor, variant };

    return element ? watch(element, chosen) : undefined;
  }, [model, preset, still, orbit, floor, variant]);

  return (
    <div
      ref={frame}
      className={props.className ? `scene ${props.className}` : "scene"}
      style={dimensions(width, height)}
      {...naming(props.label)}
      {...marks(settings)}
    >
      <canvas
        key={`${model}:${still}:${variant}`}
        width={pixels(width)}
        height={pixels(height)}
      />
      {preset !== "hero" && <Icon name={symbols[props.model] ?? "book"} />}
    </div>
  );
}

function naming(label?: string) {
  return label ? { role: "img", "aria-label": label } : { "aria-hidden": true };
}

function dimensions(width: number, height: number) {
  const ratio = width === height ? undefined : `${width} / ${height}`;

  return { "--scene-size": `${width}px`, "--scene-ratio": ratio } as CSSProperties;
}

function pixels(length: number) {
  return Math.max(1, Math.round(length));
}
